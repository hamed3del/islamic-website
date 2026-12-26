/* Redirect to Abdulrahman Masaad's 13 complete surahs on
   archive.org's storage host, so they start playing at once on
   the website and his download works (Hamed, 27 Dec: «السور
   بتتأخر على ما تشتغل في الموقع» and «تحميل الشيخ عبد الرحمن
   مسعد مش بيشتغل», screenshot of Al-Hijr stuck at 0:00).

   This used to stream the file through this function with
   "Cache-Control: public, max-age=31536000, s-maxage=31536000,
   immutable". That poisoned Vercel's CDN cache: the player's
   warm-up range request (bytes=0-131071) was cached under the
   plain URL, and a later full request for surah 15 was answered
   from cache as "206 Partial Content, Content-Range:
   bytes 0-131071/24866037" — only the first 128KB, measured
   2026-12-27. The player then sat at 0:00 and the download
   fetched a truncated file. The proxied response also lost its
   Content-Length, which Safari needs for progressive playback.

   A redirect avoids both: the browser talks straight to the
   storage host (the same host archive.org's own redirector
   sends it to), which answers range requests with a proper
   Content-Length and allows cross-origin reads, so playback
   seeking and the in-site download fetch both work. The
   redirect itself is never cached, so no partial response can
   ever be stored under this URL again. Only Masaad's 13
   available surahs are allowed. */
export const config = { runtime: "edge" };

const ALLOWED = new Set([
  15, 32, 49, 67, 73, 78, 87, 88, 100, 107, 112, 113, 114
]);

export default function handler(request) {
  const url = new URL(request.url);
  const surah = parseInt(url.searchParams.get("surah") || "", 10);
  if (!ALLOWED.has(surah)) {
    return new Response("Not found", {
      status: 404,
      headers: { "Cache-Control": "no-store" }
    });
  }
  const file = ("00" + surah).slice(-3) + ".mp3";
  return new Response(null, {
    status: 307,
    headers: {
      "Location":
        "https://dn721504.ca.archive.org/0/items/AbdulrahmanMassaad/" + file,
      "Cache-Control": "no-store"
    }
  });
}
