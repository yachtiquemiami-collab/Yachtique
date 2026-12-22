// GET /api/fleet
// Pulls the YCN Miami fleet (yachts, photos, prices) from their Shopify store and each yacht's
// availability from its public Google Calendar, applies the Yachtique markup from
// ../fleet-config.mjs and returns one JSON list for the site. Netlify's CDN caches it for an hour.
import settings from "../fleet-config.mjs";

const STORE = "https://ycn.yachts";
const SKIP_TYPES = ["catering", "water toys"];
const TZ = "America/New_York";
const DAYS_AHEAD = 180;

export default async (req) => {
  // /api/fleet-private: prices with what YCN charges us (cost), for our own functions only (the inquiry email
  // and the Accept page). It needs the shared secret and is never cached; /api/fleet never carries costs.
  if (new URL(req.url).pathname === "/api/fleet-private") return costsOnly(req);
  try {
    const [products, cards] = await Promise.all([fetchProducts(), fetchBrokerCards()]);
    const hidden = new Set(settings.hide || []);

    const yachts = products
      .filter((p) => !SKIP_TYPES.includes(String(p.product_type).toLowerCase()))
      .filter((p) => !hidden.has(p.handle))
      .filter((p) => !settings.brokerListedOnly || p.handle in cards)
      .map((p) => ({ ...toYacht(p), ...(cards[p.handle] || {}), ...onboard(p.handle) }))
      .filter((y) => y.durations.length);
    // Yachts we get straight from their owner (fleet-config.mjs "direct")
    yachts.push(...directYachts().filter((y) => !hidden.has(y.handle)));

    // During a promo (fleet-config.mjs "promo") each price also carries its regular price ("was"), so the site
    // can show it crossed out next to the promo price. Same yachts, priced again without the promo.
    if (promoRate() != null) {
      ignorePromo = true;
      const regular = {};
      try {
        for (const p of products) if (yachts.some((y) => y.handle === p.handle)) regular[p.handle] = toYacht(p);
        for (const y of directYachts()) regular[y.handle] = y;
      } finally { ignorePromo = false; }
      yachts.forEach((y) => addWas(y, regular[y.handle]));
    }

    await Promise.all(
      yachts.map(async (y) => {
        const cal = y.calendar || (settings.calendars || {})[y.handle];
        const match = y.calendarMatch;
        delete y.calendar;
        delete y.calendarMatch;
        const cal2 = cal ? await fetchBusy(cal, match) : null;
        // A calendar with no bookings at all is most likely not kept up to date: treat it as no live calendar
        const kept = cal2 && Object.keys(cal2.busy).length;
        y.busy = kept ? cal2.busy : null;
        // Partly booked days: when the yacht is taken, as [from, to] minutes after midnight in Miami
        y.busyHours = kept ? cal2.hours : null;
        // Dates set by hand in fleet-config ("blocked"), e.g. while the owner's calendar isn't connected yet
        if (y.blocked) {
          const today = nyDate(new Date());
          const limit = nyDate(new Date(Date.now() + DAYS_AHEAD * 864e5));
          for (const [a, b] of y.blocked) {
            for (let d = a; d <= b; d = addDays(d, 1)) {
              if (d < today || d > limit) continue;
              y.busy = y.busy || {};
              y.busy[d] = "full";
            }
          }
        }
        delete y.blocked;
      })
    );

    // Costs stay private (see costsOnly)
    yachts.forEach((y) => {
      y.durations.forEach((d) => { delete d.cost; });
      (y.departures || []).forEach((p) => { delete p.costs; });
      delete y.weekdayCosts;
    });
    // One-line card taglines (fleet-config.mjs "taglines"): [English, Spanish, Portuguese]
    yachts.forEach((y) => {
      const tl = (settings.taglines || {})[y.handle];
      if (tl) { y.tagline = tl[0]; y.taglineEs = tl[1] || ""; y.taglinePt = tl[2] || ""; }
    });
    // Always lowest starting price to highest (then smaller first on a tie)
    yachts.sort((a, b) => a.from - b.from || a.feet - b.feet);
    const featured = settings.featured || [];
    yachts.forEach((y) => { y.featured = featured.indexOf(y.handle); });

    return json({ updated: new Date().toISOString(), yachts }, 200, {
      "Netlify-CDN-Cache-Control": "public, durable, s-maxage=3600, stale-while-revalidate=86400",
      "Cache-Control": "public, max-age=300",
    });
  } catch (err) {
    console.error(err);
    return json({ error: "Fleet temporarily unavailable" }, 502, { "Cache-Control": "no-store" });
  }
};

export const config = { path: ["/api/fleet", "/api/fleet-private"] };

async function costsOnly(req) {
  const secret = Netlify.env.get("SHEETS_SECRET");
  if (!secret || req.headers.get("x-yachtique-key") !== secret) return json({ error: "Not found" }, 404, { "Cache-Control": "no-store" });
  try {
    const yachts = (await fetchProducts())
      .filter((p) => !SKIP_TYPES.includes(String(p.product_type).toLowerCase()))
      .map((p) => { const y = toYacht(p); return { handle: y.handle, name: y.name, durations: y.durations, departures: y.departures }; });
    for (const y of directYachts()) {
      yachts.push({ handle: y.handle, name: y.name, durations: y.durations, departures: y.departures, weekday: y.weekday, weekdayCosts: y.weekdayCosts });
    }
    return json({ yachts }, 200, { "Cache-Control": "no-store", "Netlify-CDN-Cache-Control": "no-store" });
  } catch (err) {
    console.error(err);
    return json({ error: "Fleet temporarily unavailable" }, 502, { "Cache-Control": "no-store" });
  }
}

// ---------- YCN products ----------

async function fetchProducts() {
  const all = [];
  for (let page = 1; page <= 5; page++) {
    const res = await fetch(`${STORE}/products.json?limit=250&page=${page}`);
    if (!res.ok) throw new Error(`products.json ${res.status}`);
    const { products } = await res.json();
    all.push(...products);
    if (products.length < 250) break;
  }
  return all;
}

function toYacht(p) {
  // Titles look like "45ft Axopar | Bimini Blue"
  const [left, right] = decode(p.title).split("|").map((s) => s.trim());
  const name = right || left;
  const feet = parseInt((left.match(/(\d{2,3})\s*ft/i) || [])[1], 10) || 0;
  const builder = left.replace(/\d{2,3}\s*ft/i, "").trim();

  const durIdx = p.options.findIndex((o) => /duration/i.test(o.name));
  const locIdx = p.options.findIndex((o) => /location|pickup/i.test(o.name));
  const overrides = (settings.priceOverrides || {})[p.handle] || {};

  // Lowest price per duration across all pickup locations
  const best = {};
  for (const v of p.variants) {
    const dur = durIdx >= 0 ? v[`option${durIdx + 1}`] : "Charter";
    const price = parseFloat(v.price);
    if (!price) continue;
    if (!(dur in best) || price < best[dur]) best[dur] = price;
  }
  const order = durIdx >= 0 ? p.options[durIdx].values : Object.keys(best);
  const durations = order
    .filter((d) => d in best)
    .map((d) => ({ label: d, price: overrides[d] != null ? overrides[d] : markup(best[d]), cost: brokerCost(best[d]) }));

  // Some yachts cost more from some marinas (Caprice: Haulover $1,765, Nassau $6,765 for 4 hours).
  // departures: each pickup point with its price per duration, cheapest first. An override moves every
  // marina by the same amount, so the differences between them stay.
  const at = {}, costs = {};
  if (locIdx >= 0) {
    for (const v of p.variants) {
      const dur = durIdx >= 0 ? v[`option${durIdx + 1}`] : "Charter";
      const place = v[`option${locIdx + 1}`];
      const price = parseFloat(v.price);
      if (!price || !(dur in best)) continue;
      // YCN added a third option ("Hours/Days", Nov 2026) whose other values multiply the price: the real
      // price for a duration and marina is the lowest of its variants, as for `best` above
      const value = overrides[dur] != null ? overrides[dur] + markup(price) - markup(best[dur]) : markup(price);
      const prices = (at[place] = at[place] || {});
      if (!(dur in prices) || value < prices[dur]) {
        prices[dur] = value;
        (costs[place] = costs[place] || {})[dur] = brokerCost(price);
      }
    }
  }
  const departures = Object.keys(at)
    .map((name) => ({ name, prices: at[name], costs: costs[name] }))
    .sort((a, b) => Math.min(...Object.values(a.prices)) - Math.min(...Object.values(b.prices)));

  const text = decode(String(p.body_html || "").replace(/<\/(p|h\d|li)>/gi, "\n").replace(/<[^>]+>/g, " "))
    .split("\n").map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean);
  const guests = parseGuests(text.join(" "));

  return {
    handle: p.handle,
    name,
    builder,
    feet,
    type: p.product_type,
    guests,
    summary: (text.find((s) => s.length > 80) || "").replace(/\bYCN( Miami)?\b/gi, "Yachtique"),
    // Full description for the yacht page: short lines without a full stop are subheadings
    about: text
      .map((t) => t.replace(/\bYCN( Miami)?\b/gi, "Yachtique"))
      .filter((t) => !/^(rates?|price|book|reserve)\b/i.test(t))
      .slice(0, 24)
      .map((t) => (t.length < 70 && !/[.!?]$/.test(t) ? { h: t } : { p: t })),
    images: (p.images || []).slice(0, 14).map((i) => i.src),
    durations,
    from: durations.length ? Math.min(...durations.map((d) => d.price)) : 0,
    locations: locIdx >= 0 ? p.options[locIdx].values : [],
    departures,
  };
}

const WORDS = { six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, twenty: 20 };
function parseGuests(text) {
  // Day-charter capacity only: sentences about overnight/sleeping are skipped
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    if (/overnight|sleep|stateroom|cabin/i.test(sentence)) continue;
    const m = sentence.match(/(?:up to|welcomes|carries|for|accommodates?|cruising)\s+(\d{1,2}|[a-z]+)\s+(?:guests|passengers|people)/i)
      || sentence.match(/(\d{1,2}|[a-z]+)\s+(?:guests|passengers)\s+(?:cruising|for day|on day)/i);
    const n = m && (parseInt(m[1], 10) || WORDS[m[1].toLowerCase()]);
    if (n && n <= 150) return n;
  }
  return null;
}

// What YCN charges us: its broker price, a fixed share of the public price
function brokerCost(price) {
  return Math.round(price * (settings.brokerShare || 0.85) * 100) / 100;
}

// fleet-config.mjs "promo": a lower markup until the end of its `until` day, Miami time
function promoRate() {
  const p = settings.promo;
  if (!p || p.markup == null || !p.until) return null;
  const today = new Date().toLocaleDateString("en-CA", { timeZone: TZ });
  return today <= p.until ? p.markup : null;
}

// The regular price of a price during a promo: higher only (an override or fixed price stays the same)
function addWas(y, reg) {
  if (!reg) return;
  const was = (now, then) => (then > now ? then : undefined);
  y.durations.forEach((d) => {
    const r = reg.durations.find((x) => x.label === d.label);
    const w = r && was(d.price, r.price);
    if (w) d.was = w;
  });
  const fw = was(y.from, reg.from);
  if (fw) y.fromWas = fw;
  if (y.weekday && reg.weekday) {
    const m = {};
    for (const [l, v] of Object.entries(y.weekday)) { const w = was(v, reg.weekday[l]); if (w) m[l] = w; }
    if (Object.keys(m).length) y.weekdayWas = m;
  }
  (y.departures || []).forEach((dep) => {
    const r = (reg.departures || []).find((x) => x.name === dep.name);
    if (!r) return;
    const m = {};
    for (const [l, v] of Object.entries(dep.prices)) { const w = was(v, r.prices[l]); if (w) m[l] = w; }
    if (Object.keys(m).length) dep.was = m;
  });
}

let ignorePromo = false;

function markup(price, rate) {
  const step = settings.roundTo || 1;
  let r = rate != null ? rate : settings.markup || 0;
  const promo = ignorePromo ? null : promoRate();
  if (promo != null) r = Math.min(r, promo);
  return Math.ceil((price * (1 + r)) / step) * step;
}

// ---------- Yachts straight from their owner ----------

// fleet-config.mjs "direct": NET prices (our cost), sold at the same margin as YCN yachts.
// A YCN yacht costs us brokerShare × its public price and sells at public × (1 + markup),
// so a net price sells at net ÷ brokerShare × (1 + markup), rounded up the same way.
function directYachts() {
  const share = settings.brokerShare || 0.85;
  return Object.entries(settings.direct || {}).map(([handle, c]) => {
    // A yacht can set its own markup (e.g. 0.15) instead of the fleet-wide one
    const sell = (n) => markup(n / share, c.markup);
    const net = c.net || {};
    // sell: a fixed selling price per duration (e.g. the yacht's own public rate), used instead of the margin
    const durations = Object.keys(net).map((label) => ({ label, price: c.sell && c.sell[label] != null ? c.sell[label] : sell(net[label]), cost: net[label] }));
    const weekNet = c.netWeekday || null;
    const weekday = weekNet ? Object.fromEntries(Object.keys(weekNet).map((l) => [l, sell(weekNet[l])])) : null;
    const prices = Object.fromEntries(durations.map((d) => [d.label, d.price]));
    const costs = Object.fromEntries(durations.map((d) => [d.label, d.cost]));
    return {
      handle,
      name: c.name,
      builder: c.builder,
      feet: c.feet || 0,
      year: c.year || null,
      type: c.type || "Motor Yacht",
      guests: c.guests || null,
      summary: c.summary || "",
      tagline: c.tagline || "",
      taglineEs: c.taglineEs || "",
      taglinePt: c.taglinePt || "",
      about: c.about || [],
      images: (c.images || []).slice(0, 14),
      durations,
      // Monday–Thursday prices, when the owner has them; the listed rates are Friday–Sunday
      weekday,
      weekdayCosts: weekNet ? { ...weekNet } : null,
      from: durations.length ? Math.min(...durations.map((d) => d.price)) : 0,
      locations: c.departure ? [c.departure] : [],
      departures: c.departure ? [{ name: c.departure, prices, costs }] : [],
      toys: c.toys || [],
      crew: c.crew || [],
      rules: c.rules || [],
      gratuityIncluded: !!c.gratuityIncluded,
      cabins: c.cabins || null,
      sleeps: c.sleeps || null,
      direct: true,
      calendar: c.calendar || null,
      calendarMatch: c.calendarMatch || null,
      blocked: c.blocked || null,
    };
  }).filter((y) => y.name && y.durations.length);
}

// ---------- Calendars ----------

// YCN's broker page has one card per yacht (<article id="ycn-yacht-HANDLE">) with its
// toys, crew, gratuity, cabins and Google Calendar.
async function fetchBrokerCards() {
  try {
    const res = await fetch(`${STORE}/pages/brokers`);
    if (!res.ok) return {};
    const html = await res.text();
    const cards = {};
    for (const chunk of html.split('<article id="ycn-yacht-').slice(1)) {
      const handle = chunk.slice(0, chunk.indexOf('"'));
      const card = chunk.slice(0, chunk.indexOf("</article>"));
      const info = {};
      const cal = card.match(/calendar\/embed\?src=([^&"\\]+)/);
      if (cal) info.calendar = decodeURIComponent(cal[1]);
      const text = decode(card.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");
      const m = text.match(/Toys (.*?) Crew (.*?) Gratuity (.*?) Configuration (.*?) (?:Photos|Live calendar|Brochure|Share)/);
      if (m) {
        const list = (s) => s.split("•").map((x) => x.trim()).filter((x) => x && x !== "—");
        info.toys = list(m[1]);
        info.crew = list(m[2]);
        info.gratuityIncluded = /^included/i.test(m[3].trim());
        info.cabins = parseInt((m[4].match(/(\d+)\s*cabin/i) || [])[1], 10) || null;
        info.sleeps = parseInt((m[4].match(/sleeps\s*(\d+)/i) || [])[1], 10) || null;
      }
      cards[handle] = info;
    }
    return cards;
  } catch {
    return {};
  }
}

// Returns { "2026-10-30": "full" | "partial" } for the next DAYS_AHEAD days.
// Only dates are read from the calendar. Event titles are only checked against `match` (a calendar that
// holds several boats: only events naming this yacht count) and are never stored or shown.
async function fetchBusy(calendarId, match) {
  // Calendar.online public calendars: "calendar.online:<id from the share link>"
  if (String(calendarId).startsWith("calendar.online:")) return fetchCalendarOnline(calendarId.slice(16), match);
  const url = `https://calendar.google.com/calendar/ical/${encodeURIComponent(calendarId)}/public/basic.ics`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    return parseIcs(await res.text(), match);
  } catch {
    return null;
  }
}

// Calendar.online's public JSON feed (what its share page loads). Times are Miami wall clock.
async function fetchCalendarOnline(id, match) {
  const words = Array.isArray(match) && match.length ? match.map((w) => String(w).toLowerCase()) : null;
  const today = nyDate(new Date());
  const limit = nyDate(new Date(Date.now() + DAYS_AHEAD * 864e5));
  const q = new URLSearchParams({ timeZone: TZ, startDate: `${today} 00:00:00`, endDate: `${addDays(limit, 1)} 00:00:00`, capabilityId: id });
  try {
    const res = await fetch(`https://api.calendar.online/event?${q}`, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const events = await res.json();
    if (!Array.isArray(events)) return null;
    const busy = {}, hours = {};
    const mark = (day, kind, from, to) => {
      if (day < today || day > limit) return;
      if (busy[day] !== "full") busy[day] = kind;
      if (kind === "partial" && from != null) (hours[day] = hours[day] || []).push([from, to]);
    };
    const pt = (v) => {
      const [, y, mo, d, h, mi] = String(v).match(/(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/) || [];
      return y ? { day: `${y}-${mo}-${d}`, t: Date.UTC(+y, mo - 1, +d, +h, +mi) } : null;
    };
    for (const e of events) {
      if (words && !words.some((w) => String(e.title || "").toLowerCase().includes(w))) continue;
      const start = pt(e.start_date), end = pt(e.end_date);
      if (!start) continue;
      if (e.wholeDay) {
        // End is the last day itself, or midnight after it
        const last = end ? (end.t % 864e5 === 0 && end.day > start.day ? addDays(end.day, -1) : end.day) : start.day;
        addEvent({ start: { allDay: true, day: start.day }, end: { allDay: true, day: addDays(last, 1) } }, mark);
      } else addEvent({ start, end }, mark);
    }
    for (const day of Object.keys(hours)) {
      if (busy[day] !== "partial") delete hours[day];
      else hours[day].sort((a, b) => a[0] - b[0]);
    }
    return { busy, hours };
  } catch {
    return null;
  }
}

function parseIcs(ics, match) {
  const words = Array.isArray(match) && match.length ? match.map((w) => String(w).toLowerCase()) : null;
  const lines = ics.replace(/\r?\n[ \t]/g, "").split(/\r?\n/);
  const today = nyDate(new Date());
  const limit = nyDate(new Date(Date.now() + DAYS_AHEAD * 864e5));
  const busy = {}, hours = {};
  const mark = (day, kind, from, to) => {
    if (day < today || day > limit) return;
    if (busy[day] !== "full") busy[day] = kind;
    if (kind === "partial" && from != null) (hours[day] = hours[day] || []).push([from, to]);
  };

  let ev = null;
  for (const line of lines) {
    if (line === "BEGIN:VEVENT") ev = {};
    else if (line === "END:VEVENT") {
      // Google marks all-day events as "free" by default, so TRANSP is ignored on purpose
      const ours = !words || words.some((w) => String((ev && ev.summary) || "").toLowerCase().includes(w));
      if (ev && ev.start && ev.status !== "CANCELLED" && ours) {
        // A repeating booking ("every Saturday") counts on every date it repeats, not just the first
        for (const occ of occurrences(ev, limit)) addEvent(occ, mark);
      }
      ev = null;
    } else if (ev) {
      const i = line.indexOf(":");
      const key = line.slice(0, i);
      const val = line.slice(i + 1);
      if (key.startsWith("DTSTART")) ev.start = parseDt(key, val);
      else if (key.startsWith("DTEND")) ev.end = parseDt(key, val);
      else if (key === "STATUS") ev.status = val;
      else if (words && key.startsWith("SUMMARY")) ev.summary = val;
      else if (key === "RRULE") ev.rrule = val;
      else if (key.startsWith("EXDATE")) (ev.exdates = ev.exdates || []).push(...val.split(",").map((v) => v.slice(0, 8)));
    }
  }
  // Times only matter on days that stayed partly booked
  for (const day of Object.keys(hours)) {
    if (busy[day] !== "partial") delete hours[day];
    else hours[day].sort((a, b) => a[0] - b[0]);
  }
  return { busy, hours };
}

// Minutes after midnight, Miami wall clock, for a timed start or end
function wallMinutes(p) {
  if (p.z) {
    const [h, m] = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(p.t)).split(":").map(Number);
    return h * 60 + m;
  }
  const d = new Date(p.t);
  return d.getUTCHours() * 60 + d.getUTCMinutes();
}

// All-day → { allDay, day }; timed → { day (NY date), t (ms, comparable within one event) }
function parseDt(key, val) {
  if (/VALUE=DATE(?!-)/.test(key) || /^\d{8}$/.test(val)) {
    return { allDay: true, day: `${val.slice(0, 4)}-${val.slice(4, 6)}-${val.slice(6, 8)}` };
  }
  const [, y, mo, d, h, mi, s] = val.match(/(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})/) || [];
  if (!y) return null;
  if (val.endsWith("Z")) {
    const date = new Date(Date.UTC(+y, mo - 1, +d, +h, +mi, +s));
    return { day: nyDate(date), t: date.getTime(), z: true };
  }
  // Local time (TZID=...): keep the wall-clock date; times are only compared to each other
  return { day: `${y}-${mo}-${d}`, t: Date.UTC(+y, mo - 1, +d, +h, +mi, +s) };
}

// Expands a repeating event (DAILY / WEEKLY / MONTHLY, INTERVAL, COUNT, UNTIL, BYDAY, EXDATE) up to `limit`
function occurrences(ev, limit) {
  if (!ev.rrule) return [ev];
  const r = Object.fromEntries(ev.rrule.split(";").map((p) => p.split("=")));
  const freq = r.FREQ, step = Math.max(1, +r.INTERVAL || 1), count = +r.COUNT || 0;
  if (!/^(DAILY|WEEKLY|MONTHLY)$/.test(freq)) return [ev];
  const until = r.UNTIL ? `${r.UNTIL.slice(0, 4)}-${r.UNTIL.slice(4, 6)}-${r.UNTIL.slice(6, 8)}` : null;
  const DAYS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
  const byday = r.BYDAY ? r.BYDAY.split(",").map((d) => DAYS.indexOf(d.slice(-2))).filter((d) => d >= 0) : null;
  const skip = new Set(ev.exdates || []);
  const first = ev.start.day, span = ev.end ? daysBetween(first, ev.end.day) : 0;
  const len = ev.start.t && ev.end && ev.end.t ? ev.end.t - ev.start.t : 0;
  const out = [];
  const add = (day) => {
    if (skip.has(day.replace(/-/g, ""))) return;
    const shift = daysBetween(first, day) * 864e5;
    out.push({
      start: { ...ev.start, day, t: ev.start.t ? ev.start.t + shift : undefined },
      end: ev.end ? { ...ev.end, day: addDays(day, span), t: ev.end.t ? ev.end.t + shift : undefined } : undefined,
    });
  };
  let n = 0;
  for (let i = 0; i < 1000; i++) {
    let days;
    if (freq === "DAILY") days = [addDays(first, i * step)];
    else if (freq === "WEEKLY") {
      const weekStart = addDays(first, i * 7 * step - new Date(first + "T12:00:00Z").getUTCDay());
      days = (byday || [new Date(first + "T12:00:00Z").getUTCDay()]).map((d) => addDays(weekStart, d)).sort();
    } else {
      const [y, m, d] = first.split("-").map(Number);
      const dt = new Date(Date.UTC(y, m - 1 + i * step, d));
      days = dt.getUTCDate() === d ? [dt.toISOString().slice(0, 10)] : [];
    }
    for (const day of days) {
      if (day < first) continue;
      if ((until && day > until) || day > limit || (count && n >= count)) return out;
      n++;
      add(day);
    }
  }
  return out;
}

function daysBetween(a, b) {
  return Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 864e5);
}

function addEvent(ev, mark) {
  const { start, end } = ev;
  if (start.allDay) {
    // DTEND is exclusive for all-day events
    const last = end && end.allDay ? addDays(end.day, -1) : start.day;
    for (let day = start.day; day <= last; day = addDays(day, 1)) mark(day, "full");
    return;
  }
  const hours = end && end.t ? (end.t - start.t) / 36e5 : 0;
  if (hours >= 20) {
    for (let day = start.day; day <= end.day; day = addDays(day, 1)) mark(day, "full");
  } else {
    const from = wallMinutes(start);
    const to = end && end.t ? (end.day > start.day ? 24 * 60 : wallMinutes(end)) : null;
    mark(start.day, "partial", from, to != null && to > from ? to : null);
  }
}

// ---------- helpers ----------

function nyDate(date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

function addDays(day, n) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function decode(s) {
  return String(s)
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&rsquo;|&lsquo;/g, "'").replace(/&ldquo;|&rdquo;/g, '"').replace(/&ndash;|&mdash;/g, "-");
}

function json(body, status, headers) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers },
  });
}

// What YCN sends brokers on WhatsApp but doesn't publish (fleet-config.mjs "onboard"): amenities, toys, baths
function onboard(handle) {
  const o = (settings.onboard || {})[handle];
  if (!o) return {};
  const out = {};
  if (Array.isArray(o.included) && o.included.length) out.included = o.included;
  if (Array.isArray(o.toys) && o.toys.length) out.toys = o.toys;
  if (o.baths) out.baths = o.baths;
  return out;
}
