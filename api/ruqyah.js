/* Same-origin streaming proxy for the ruqyah mp3 files on quran.tv,
   so the website can download them in-page with progress and a stop
   button (like the Quran reciter download). quran.tv sends no CORS
   headers, so a direct in-page fetch is blocked by the browser.
   Only the ten known ruqyah files are allowed. */
export const config = { runtime: "edge" };

const ALLOWED = new Set([
  "001.mp3","002.mp3","003.mp3","004.mp3","005.mp3",
  "007.mp3","008.mp3","009.mp3","010.mp3","011.mp3"
]);

export default async function handler(request) {
  const url = new URL(request.url);
  const file = url.searchParams.get("file") || "";
  if (!ALLOWED.has(file)) {
    return new Response("Not found", { status: 404 });
  }
  const upstream = await fetch("https://quran.tv/mp3/roqya/files/" + file, {
    signal: request.signal,
    headers: { "User-Agent": "Mozilla/5.0 (compatible; Mataab/1.0)" }
  });
  if (!upstream.ok || !upstream.body) {
    return new Response("Upstream error", { status: 502 });
  }
  const headers = new Headers();
  headers.set("Content-Type", "audio/mpeg");
  const len = upstream.headers.get("content-length");
  if (len) headers.set("Content-Length", len);
  headers.set("Content-Disposition",
    'attachment; filename="ruqyah-' + file + '"');
  headers.set("Cache-Control", "no-store");
  return new Response(upstream.body, { status: 200, headers });
}
