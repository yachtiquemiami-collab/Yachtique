// GET /yachts/:handle
// One page per yacht, built from the live fleet (/api/fleet) so it always matches the home page.
// Rendered on the server so WhatsApp, iMessage and Google see the yacht's name, price and photo.
import { SITE, WA, V, loadFleet, simCard, unavailable, page, html, esc, json, money, priceTag, sized, shortDur, list, payBadges, FOOD_URL } from "../lib/site.mjs";

// Start times on the form: every half hour from 9am to 6pm, so a 4-hour charter ends by 10pm (YCN's hours)
const START_OPTIONS = `<option value="" data-i18n="form.flexible">Flexible</option>${["9:00 am", "9:30 am", "10:00 am", "10:30 am", "11:00 am", "11:30 am", "12:00 pm", "12:30 pm", "1:00 pm", "1:30 pm", "2:00 pm", "2:30 pm", "3:00 pm", "3:30 pm", "4:00 pm", "4:30 pm", "5:00 pm", "5:30 pm", "6:00 pm"].map((t) => `<option>${t}</option>`).join("")}`;

export default async (req, context) => {
  const handle = (context.params && context.params.handle) || "";
  if (!handle) return Response.redirect(new URL("/#fleet", req.url), 302);

  const fleet = await loadFleet(req);
  if (!fleet) {
    return html(page({ title: "Yachtique", body: unavailable(), canonical: `${SITE}/yachts/${handle}` }), 503, "no-store");
  }

  const y = fleet.find((x) => x.handle === handle);
  if (!y) {
    return html(page({ title: "Yacht not found | Yachtique", body: notFound(), canonical: `${SITE}/yachts/`, robots: "noindex" }), 404, "no-store");
  }
  return html(page({
    title: `${y.name} · ${y.feet}ft ${y.builder} yacht charter in Miami | Yachtique`,
    description: `${y.name}, a ${y.feet}ft ${y.builder} ${y.type.toLowerCase()} for private charter${y.guests ? ` for up to ${y.guests} guests` : ""}. From ${money(y.from)}. Live availability and booking with Yachtique Miami.`,
    image: y.images[0] ? sized(y.images[0], 1200) : `${SITE}/assets/img/og-image.png`,
    canonical: `${SITE}/yachts/${y.handle}`,
    jsonld: productLd(y),
    body: yachtBody(y, similar(fleet, y)),
    bodyAttrs: `data-yacht="${esc(y.handle)}"`,
    es: {
      _title: `${y.name} · Alquiler de yate ${y.builder} de ${y.feet} pies en Miami | Yachtique`,
      "y.sub": `${esc(y.builder)} · ${y.feet} ft${y.guests ? ` · hasta ${y.guests} invitados` : ""}${(y.locations || [])[0] ? ` · ${esc(y.locations[0])}` : ""}`,
      "y.allphotos": `Ver las ${y.images.length} fotos`,
    },
  }), 200);
};

export const config = { path: ["/yachts", "/yachts/", "/yachts/:handle"] };

// ---------- page sections ----------

function yachtBody(y, others) {
  const first = y.durations[0];
  const label = `${y.name} (${y.feet}ft ${y.builder})`;
  // [label key, English label, value HTML]
  const facts = [
    ["f.length", "Length", `${y.feet} ft`],
    y.guests ? ["f.guests", "Guests", `<span data-i18n="f.upto">Up to</span> ${y.guests}`] : null,
    y.cabins ? ["f.cabins", "Cabins", esc(y.cabins)] : null,
    y.sleeps ? ["f.sleeps", "Sleeps", esc(y.sleeps)] : null,
    y.baths ? ["f.baths", "Bathrooms", esc(y.baths)] : null,
    y.crew && y.crew.length ? ["f.crew", "Crew", y.crew.length] : null,
    ["f.builder", "Builder", esc(y.builder)],
  ].filter(Boolean);
  const photos = y.images.slice(0, 5);
  const wa = `https://wa.me/${WA}?text=${encodeURIComponent(`Hi Yachtique, I'm interested in ${label}.`)}`;
  const waEs = `Hola Yachtique, me interesa ${label}.`;

  return `
<main class="ypage">
  <div class="container">
    <nav class="ypage__crumbs" aria-label="Breadcrumb"><a href="/#fleet" data-i18n="crumb.fleet">The Fleet</a><span>/</span>${esc(y.name)}</nav>

    <div class="ygallery" data-count="${photos.length}">
      ${photos.map((src, i) => `<button type="button" class="ygallery__item js-photo" data-i="${i}" aria-label="View photo ${i + 1}"><img src="${esc(sized(src, i ? 900 : 1600))}" alt="${esc(label)}${i ? ` photo ${i + 1}` : ""}"${i ? ' loading="lazy"' : ' fetchpriority="high"'}></button>`).join("")}
    </div>
    <div class="ygallery__bar">
      <button type="button" class="save save--text" data-save="${esc(y.handle)}" aria-pressed="false" aria-label="Save to shortlist"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.5 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.5 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg><span class="save__txt">Save</span></button>
      ${y.images.length > 1 ? `<button type="button" class="ygallery__all js-photo" data-i="0" data-i18n="y.allphotos">View all ${y.images.length} photos</button>` : ""}
    </div>

    <div class="ypage__grid">
      <article class="ypage__main">
        <p class="eyebrow" data-i18n="type:${esc(y.type)}">${esc(y.type)}</p>
        <h1 class="ypage__title">${esc(y.name)}</h1>
        <p class="ypage__sub" data-i18n="y.sub">${esc(y.builder)} · ${y.feet} ft${y.guests ? ` · up to ${y.guests} guests` : ""}${(y.locations || [])[0] ? ` · ${esc(y.locations[0])}` : ""}</p>

        <ul class="yfacts">${facts.map(([key, k, v]) => `<li><b>${v}</b><span data-i18n="${key}">${k}</span></li>`).join("")}</ul>

        <section class="ysection">
          <h2 data-i18n="y.theyacht">The yacht</h2>
          <p class="muted yabout__note" data-i18n="y.english"></p>
          <div class="yabout">${(y.about && y.about.length ? y.about : [{ p: y.summary }]).map((b) => (b.h ? `<h3>${esc(b.h)}</h3>` : `<p>${esc(b.p)}</p>`)).join("")}</div>
        </section>

        <section class="ysection">
          <h2 data-i18n="y.rates">Rates</h2>
          ${y.weekday ? `<p class="yrates__head" data-i18n="y.weekend">Friday to Sunday</p>` : ""}
          <ul class="ydlg__prices yrates">${y.durations.map((d) => `<li><span data-dur>${esc(d.label)}</span><b>${priceTag(d.price, d.was)}</b></li>`).join("")}</ul>
          ${y.weekday ? `<p class="yrates__head" data-i18n="y.weekdays">Monday to Thursday</p>
          <ul class="ydlg__prices yrates">${Object.entries(y.weekday).map(([l, p]) => `<li><span data-dur>${esc(l)}</span><b>${priceTag(p, (y.weekdayWas || {})[l])}</b></li>`).join("")}</ul>` : ""}
          ${y.direct && y.gratuityIncluded
            ? `<p class="muted ydlg__small" data-i18n="y.ratesnotedirect">Gratuity for the crew is included. A 4% service fee and sales tax apply. Your final quote is confirmed on inquiry.</p>`
            : `<p class="muted ydlg__small" data-i18n="y.ratesnote">Starting rates from the lowest-priced pickup point. A 4% service fee and sales tax apply. Gratuity is not included: 15–18% is customary, given directly to the captain on the day, not through Yachtique. Your final quote is confirmed on inquiry.</p>`}
          ${y.durations.some((d) => /(^|\D)(2[4-9]|[3-9]\d|\d{3,}) hours|week/i.test(d.label)) ? `<p class="muted ydlg__small" data-i18n="y.apa">For charters of 24 hours or more, an Advance Provisioning Allowance (APA) of 35% of the charter price is collected in advance for fuel, docking, food and drinks. Anything unused is returned.</p>` : ""}
        </section>

        <section class="ysection">
          <h2 data-i18n="y.onboard">On board</h2>
          <dl class="ydlg__meta">
            <dt data-i18n="y.departs">Departs from</dt><dd>${list(y.locations)}</dd>
            <dt data-i18n="f.crew">Crew</dt><dd>${list(y.crew)}</dd>
            ${y.included && y.included.length ? `<dt data-i18n="y.onboardinc">Included</dt><dd>${list(y.included)}</dd>` : ""}
            <dt data-i18n="y.toys">Toys</dt><dd>${list(y.toys)}</dd>
            <dt data-i18n="y.gratuity">Gratuity</dt>${y.gratuityIncluded ? `<dd data-i18n="y.included">Included</dd>` : `<dd data-i18n="y.notincluded">Not included</dd>`}
          </dl>
        </section>

        <section class="ysection yfood">
          <h2 data-i18n="y.food">Food on board</h2>
          <p data-i18n="y.food.p">Chef-made boards, sliders and sushi from Yacht Bites, delivered to the dock before you sail. Order by 4pm the day before.</p>
          <a class="btn btn--ghost" href="${FOOD_URL}" target="_blank" rel="noopener" data-i18n="y.food.btn">See the menu</a>
        </section>

        <section class="ysection">
          <h2 data-i18n="y.availability">Availability</h2>
          ${y.busy ? `<div class="ycals" id="yachtCals"></div>` : `<p class="muted" data-i18n="y.noavail">Live availability for this yacht is confirmed on inquiry.</p>`}
        </section>
      </article>

      <aside class="ybook" id="book">
        <div class="ybook__card">
          <p class="ybook__from"><span data-i18n="card.From">From</span> <b>${priceTag(first.price, first.was)}</b> / <span data-from-dur>${esc(shortDur(first.label))}</span></p>
          <form class="form ybook__form" name="enquiry" method="POST" action="/thank-you.html" data-netlify="true" netlify-honeypot="bot-field">
            <input type="hidden" name="form-name" value="enquiry">
            <input type="hidden" name="yacht" value="${esc(label)}">
            <p class="hidden" aria-hidden="true"><label>Leave empty <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
            <div class="form__row">
              <label><span data-i18n="form.date">Date</span><input type="date" name="date" id="ybDate"></label>
              <label><span data-i18n="form.guests">Guests</span><input type="number" name="guests" min="1" max="${y.guests || 100}" inputmode="numeric"></label>
            </div>
            <small class="form__note" id="ybNote" hidden></small>
            ${(y.departures || []).length ? `<label><span data-i18n="form.departure">Departure</span>
              <select name="departure" id="ybDeparture">${y.departures.map((p) => `<option value="${esc(p.name)}">${esc(p.name)}${p.prices[first.label] ? ` · ${money(p.prices[first.label])}` : ""}</option>`).join("")}</select>
            </label>` : ""}
            <label><span data-i18n="form.start">Start time</span>
              <select name="start">${START_OPTIONS}</select>
            </label>
            <fieldset class="ydurs">
              <legend data-i18n="form.duration">Duration</legend>
              <div class="ydurs__grid">${y.durations.map((d, i) => `<label class="ydur"><input type="radio" name="duration" value="${esc(d.label)}"${i ? "" : " checked"}><span><i data-dur>${esc(d.label)}</i><b data-dur-price="${esc(d.label)}">${priceTag(d.price, d.was)}</b></span></label>`).join("")}<label class="ydur ydur--unsure"><input type="radio" name="duration" value="Not sure yet"><span><i data-i18n="form.notsure">Not sure yet</i></span></label></div>
            </fieldset>
            <fieldset class="form__checks ybook__extras">
              <legend data-i18n="x.title">Add to your day</legend>
              <label><input type="checkbox" name="extras" value="Food on board"> <span data-i18n="x.food">Food on board</span></label>
              <label><input type="checkbox" name="extras" value="Transport"> <span data-i18n="x.transport">Transport to the marina</span></label>
              <label><input type="checkbox" name="extras" value="Decorations"> <span data-i18n="x.decor">Decorations</span></label>
              <label><input type="checkbox" name="extras" value="DJ"> <span data-i18n="x.dj">DJ</span></label>
              <label><input type="checkbox" name="extras" value="Water toys"> <span data-i18n="x.toys">Water toys (jet ski, Seabob)</span></label>
              <label><input type="checkbox" name="extras" value="Photographer"> <span data-i18n="x.photo">Photographer</span></label>
              <label><input type="checkbox" name="extras" value="Security"> <span data-i18n="x.security">Security</span></label>
            </fieldset>
            <label><span data-i18n="form.name">Name</span><input type="text" name="name" required autocomplete="name"></label>
            <label><span data-i18n="form.phone">Phone / WhatsApp</span><input type="tel" name="phone" required autocomplete="tel"></label>
            <label><span data-i18n="form.email">Email</span><input type="email" name="email" required autocomplete="email"></label>
            <label><span data-i18n="form.else">Anything else?</span><textarea name="message" rows="3" placeholder="Occasion, pickup point, special requests…" data-i18n-attr="placeholder:form.else.ph"></textarea></label>
            <button type="submit" class="btn btn--gold btn--block"><span data-i18n="y.request">Request</span> ${esc(y.name)}</button>
          </form>
          <a href="${esc(wa)}" data-wa-es="${esc(waEs)}" data-yacht="${esc(y.handle)}" class="btn btn--wa btn--block" target="_blank" rel="noopener"><svg viewBox="0 0 32 32" aria-hidden="true"><use href="#icon-wa"/></svg><span data-i18n="wa.ask">Ask on WhatsApp</span></a>
          <p class="ybook__note" data-i18n="y.nopay">No payment now. We reply with options, usually within the hour.</p>
          ${payBadges()}
        </div>
      </aside>
    </div>

    ${others.length ? `
    <section class="ysimilar">
      <h2 class="title" data-i18n="y.similar">Similar yachts</h2>
      <div class="fleet__grid">${others.map(simCard).join("")}</div>
    </section>` : ""}
  </div>
</main>

<div class="ylight" id="ylight" hidden>
  <button type="button" class="ylight__close js-lclose" aria-label="Close">&times;</button>
  <button type="button" class="ylight__nav ylight__nav--prev js-lprev" aria-label="Previous photo">‹</button>
  <img class="ylight__img" id="ylightImg" alt="${esc(label)}">
  <button type="button" class="ylight__nav ylight__nav--next js-lnext" aria-label="Next photo">›</button>
  <p class="ylight__count" id="ylightCount"></p>
</div>

<div class="mobilebar">
  <a href="${esc(wa)}" data-wa-es="${esc(waEs)}" data-yacht="${esc(y.handle)}" target="_blank" rel="noopener"><svg viewBox="0 0 32 32" aria-hidden="true"><use href="#icon-wa"/></svg>WhatsApp</a>
  <a href="#book" class="mobilebar__gold js-tobook" data-i18n="mb.request">Request</a>
</div>

<script type="application/json" id="yachtData">${json({ name: y.name, images: y.images, busy: y.busy || null, busyHours: y.busyHours || null, durations: y.durations, departures: y.departures || [], weekday: y.weekday || null, weekdayWas: y.weekdayWas || null }).replace(/</g, "\\u003c")}</script>
<script src="/assets/js/datepicker.js?v=${V}" defer></script>
<script src="/assets/js/yacht.js?v=${V}" defer></script>`;
}


function notFound() {
  return `
<main class="ypage">
  <div class="container ypage__empty">
    <p class="eyebrow" data-i18n="crumb.fleet">The Fleet</p>
    <h1 class="ypage__title" data-i18n="y.notfound">This yacht isn't available</h1>
    <p class="lead" data-i18n="y.notfound.p">It may have left the fleet. Have a look at the yachts we can offer today.</p>
    <a href="/#fleet" class="btn btn--gold" data-i18n="btn.viewfleet">View the fleet</a>
  </div>
</main>`;
}

function similar(fleet, y) {
  return fleet
    .filter((x) => x.handle !== y.handle && x.images && x.images.length && x.durations.length)
    .sort((a, b) => Math.abs(a.feet - y.feet) - Math.abs(b.feet - y.feet))
    .slice(0, 3);
}

function productLd(y) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${y.name} – ${y.feet}ft ${y.builder} yacht charter`,
    description: y.summary,
    image: y.images.slice(0, 5).map((s) => sized(s, 1200)),
    brand: { "@type": "Brand", name: "Yachtique" },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice: Math.min(...y.durations.map((d) => d.price)),
      highPrice: Math.max(...y.durations.map((d) => d.price)),
      offerCount: y.durations.length,
      url: `${SITE}/yachts/${y.handle}`,
    },
  };
}

