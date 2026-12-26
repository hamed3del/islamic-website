/* Same-origin streaming proxy for Abdulrahman Masaad's 13 complete
   surahs, so they start playing at once on the website (Hamed,
   27 Dec: «لما بشغّل السور المتاحة للشيخ عبد الرحمن مسعد على
   الموقع مش بتشتغل على طول»). The files live on archive.org,
   whose download host took 1.3-3.2s before the first byte for
   every one of the 13 surahs when measured on 2026-12-27 (a 302
   redirect, then a slow storage host), while the other reciters
   stream from a fast CDN. Through this proxy the browser talks
   only to the site's own domain, and the long shared cache lets
   Vercel's CDN serve repeat plays from its edge instead of
   archive.org. Range requests are forwarded untouched so seeking
   and iPhone Safari playback keep working. Only Masaad's 13
   available surahs are allowed. */
export const config = { runtime: "edge" };

const ALLOWED = new Set([
  15, 32, 49, 67, 73, 78, 87, 88, 100, 107, 112, 113, 114
]);

export default async function handler(request) {
  const url = new URL(request.url);
  const surah = parseInt(url.searchParams.get("surah") || "", 10);
  if (!ALLOWED.has(surah)) {
    return new Response("Not found", { status: 404 });
  }
  const file = ("00" + surah).slice(-3) + ".mp3";
  const headers = {
    "User-Agent": "Mozilla/5.0 (compatible; Mataab/1.0)"
  };
  const range = request.headers.get("range");
  if (range) headers["Range"] = range;
  const ifRange = request.headers.get("if-range");
  if (ifRange) headers["If-Range"] = ifRange;

  /* archive.org's download redirector answered 502 through this
     proxy on Vercel (measured 2026-12-27) although the same fetch
     works elsewhere, so try the item's storage hosts directly
     first and keep the redirector as the last resort. */
  const upstreams = [
    "https://dn721504.ca.archive.org/0/items/AbdulrahmanMassaad/" + file,
    "https://ia803203.us.archive.org/15/items/AbdulrahmanMassaad/" + file,
    "https://ia903203.us.archive.org/15/items/AbdulrahmanMassaad/" + file,
    "https://archive.org/download/AbdulrahmanMassaad/" + file
  ];
  let upstream = null, lastStatus = 0;
  for (const target of upstreams) {
    try {
      const res = await fetch(target, { signal: request.signal, headers });
      if ((res.ok || res.status === 206) && res.body) {
        upstream = res;
        break;
      }
      lastStatus = res.status;
      if (res.body) { try { await res.body.cancel(); } catch (e) {} }
    } catch (err) {
      if (request.signal && request.signal.aborted) throw err;
      lastStatus = 0;
    }
  }
  if (!upstream) {
    return new Response("Upstream error", {
      status: 502,
      headers: {
        "Cache-Control": "no-store",
        "X-Upstream-Status": String(lastStatus)
      }
    });
  }
  const out = new Headers();
  out.set("Content-Type", "audio/mpeg");
  out.set("Accept-Ranges", "bytes");
  const len = upstream.headers.get("content-length");
  if (len) out.set("Content-Length", len);
  const contentRange = upstream.headers.get("content-range");
  if (contentRange) out.set("Content-Range", contentRange);
  const etag = upstream.headers.get("etag");
  if (etag) out.set("ETag", etag);
  out.set("Content-Disposition", 'inline; filename="masaad-' + file + '"');
  /* The recordings never change: let the browser and Vercel's CDN
     keep them, so a surah played once starts instantly after. */
  out.set("Cache-Control",
    "public, max-age=31536000, s-maxage=31536000, immutable");
  return new Response(upstream.body, { status: upstream.status, headers: out });
}
