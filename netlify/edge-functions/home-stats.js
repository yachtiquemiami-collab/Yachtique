// Homepage fleet stats, filled in on the server.
// index.html has three stats (number of yachts, size range, departure points). The page script
// recalculates them in the browser from /api/fleet, but search engines, link previews and slow
// connections see what is in the HTML. This edge function writes the live values into the HTML
// before it is sent, so the numbers never need updating by hand when yachts are added or removed.
// /api/fleet is cached by Netlify's CDN, so this adds very little time. If it is slow or fails,
// the page is sent unchanged with the values already written in index.html.

const TIMEOUT_MS = 1500;

export default async (request, context) => {
  const response = await context.next();
  if (!(response.headers.get("content-type") || "").includes("text/html")) return response;

  const stats = await fleetStats(request);
  if (!stats) return response;

  let html = await response.text();
  for (const [key, value] of Object.entries(stats)) {
    html = html.replace(new RegExp(`(data-stat="${key}">)[^<]*`), `$1${value}`);
  }
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  return new Response(html, { status: response.status, headers });
};

async function fleetStats(request) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(new URL("/api/fleet", request.url), { signal: controller.signal });
    if (!res.ok) return null;
    const fleet = (await res.json()).yachts || [];
    if (!fleet.length) return null;
    return calculate(fleet);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// Same calculation as fillStats() in assets/js/main.js, so the numbers don't change when the page script runs
export function calculate(fleet) {
  const feet = fleet.map((y) => y.feet);
  const marinas = {};
  fleet.forEach((y) => {
    (y.locations || []).forEach((l) => {
      if (!/private house/i.test(l)) {
        marinas[l.replace(/\s*\(.*\)/, "").replace(/bay ?street/i, "Bay Street").toLowerCase()] = 1;
      }
    });
  });
  return {
    count: fleet.length,
    range: Math.min(...feet) + "–" + Math.max(...feet) + " ft",
    marinas: Object.keys(marinas).length,
  };
}

export const config = { path: ["/", "/index.html"] };
