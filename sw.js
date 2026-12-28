/* Mataab service worker — adhan notifications + offline nasheeds.
   Hamed, 26 Dec: the kids nasheeds are stored with the site so they
   play at once even with the net off, after the site opens once.
   The page itself stays network-first so the newest version always
   loads when there is net; the stored copy is only the offline
   fallback. Nasheed audio is cache-first. */
var NASHEED_CACHE = "mataab-nasheed-v1";
var SITE_CACHE = "mataab-site-v19";
var MUSHAF_CACHE = "mataab-mushaf-pages-v1";
var NASHEED_URLS = [
  "https://archive.org/download/alkayedalhareth_gmail_Badr_201505/badr.mp3",
  "https://archive.org/download/afassy_qalby_sghir/qalby_sghir.mp3",
  "https://archive.org/download/Anachid-Afasy-Up-By-mUSLEm/taiba.mp3",
  "https://archive.org/download/Islamic_Tape-760_uP_bY_mUSLEm/012-.mp3",
  "https://archive.org/download/Islamic_Tape-760_uP_bY_mUSLEm/021-.mp3",
  "https://archive.org/download/Islamic_Tape-760_uP_bY_mUSLEm/040-.mp3",
  "https://archive.org/download/Anachid-Afasy-Up-By-mUSLEm/ElaSalatyChildren-.mp3"
];
var SHELL = [
  "./", "index.html", "manifest.webmanifest",
  "assets/fonts.css", "assets/icon.svg",
  "assets/kids-art.js", "assets/kids-calendar.js", "assets/kids-calendar.css",
  "assets/quran-data.js", "assets/mushaf.css", "assets/mushaf.js",
  "assets/mushaf-starts-0.js", "assets/mushaf-starts-1.js",
  "assets/mushaf-starts-2.js", "assets/mushaf-starts-3.js",
  "assets/mushaf-starts-4.js", "assets/mushaf-starts-5.js",
  "assets/mushaf-starts-6.js", "assets/mushaf-starts-7.js",
  "assets/mushaf-logo.js", "assets/mushaf-medina-data.js",
  "assets/mushaf-tafsir-sample.js", "assets/occasion-designs.js",
  "assets/reciters-photos.js"
];
self.addEventListener("install", function(e){
  e.waitUntil(
    caches.open(SITE_CACHE).then(function(cache){
      return Promise.all(SHELL.map(function(u){
        return cache.add(u).catch(function(){});
      }));
    }).then(function(){ return self.skipWaiting(); })
  );
});
self.addEventListener("activate", function(e){
  /* Drop older site-shell caches so a reopened site can never fall
     back to a stale page (old section icons) when offline. Other
     caches (nasheeds, downloads) are untouched. */
  e.waitUntil(
    caches.keys().then(function(names){
      return Promise.all(names.map(function(name){
        if(name.indexOf("mataab-site-") === 0 && name !== SITE_CACHE)
          return caches.delete(name);
      }));
    }).then(function(){ return self.clients.claim(); })
  );
});

function rangeResponse(response, range){
  return response.clone().arrayBuffer().then(function(buf){
    var m = /bytes=(\d*)-(\d*)/.exec(range || "");
    if(!m) return response;
    var start = m[1] ? parseInt(m[1], 10) : 0;
    var end = m[2] ? parseInt(m[2], 10) : buf.byteLength - 1;
    if(end >= buf.byteLength) end = buf.byteLength - 1;
    if(start > end) return response;
    return new Response(buf.slice(start, end + 1), {
      status: 206,
      headers: {
        "Content-Type": response.headers.get("Content-Type") || "audio/mpeg",
        "Content-Range": "bytes " + start + "-" + end + "/" + buf.byteLength,
        "Content-Length": String(end - start + 1),
        "Accept-Ranges": "bytes"
      }
    });
  });
}

self.addEventListener("fetch", function(e){
  if(e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if(NASHEED_URLS.indexOf(url.href) !== -1){
    e.respondWith(
      caches.open(NASHEED_CACHE).then(function(cache){
        return cache.match(url.href).then(function(hit){
          if(hit) return rangeResponse(hit, e.request.headers.get("range"));
          return fetch(url.href).then(function(res){
            if(res.ok) cache.put(url.href, res.clone());
            return rangeResponse(res, e.request.headers.get("range"));
          });
        });
      })
    );
    return;
  }
  /* Mushaf page chunks: cache-first once a chunk has loaded, so
     reopening a surah never waits on the net again (Hamed, 27 Dec:
     a slow/failed chunk left a blank dark page). Only real JS is
     stored — an HTML fallback page is never cached as a chunk. */
  if(url.origin === self.location.origin &&
     url.pathname.indexOf("/assets/mushaf-pages/") !== -1){
    var chunkKey = url.origin + url.pathname;
    e.respondWith(
      caches.open(MUSHAF_CACHE).then(function(cache){
        return cache.match(chunkKey).then(function(hit){
          if(hit) return hit;
          return fetch(e.request).then(function(res){
            var type = res.headers.get("Content-Type") || "";
            if(res.ok && type.indexOf("javascript") !== -1)
              cache.put(chunkKey, res.clone());
            return res;
          });
        });
      })
    );
    return;
  }
  if(url.origin === self.location.origin &&
     url.pathname.indexOf("/api/") === -1){
    e.respondWith(
      fetch(e.request).then(function(res){
        if(res.ok){
          var copy = res.clone();
          caches.open(SITE_CACHE).then(function(cache){
            cache.put(e.request, copy);
          }).catch(function(){});
        }
        return res;
      }).catch(function(){
        return caches.open(SITE_CACHE).then(function(cache){
          return cache.match(e.request, {ignoreSearch:true}).then(function(hit){
            if(hit) return hit;
            if(e.request.mode === "navigate")
              return cache.match(new URL("./", self.location.href).href, {ignoreSearch:true});
            return Response.error();
          });
        });
      })
    );
    return;
  }
  e.respondWith(fetch(e.request));
});

self.addEventListener("notificationclick", function(e){
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({type:"window", includeUncontrolled:true}).then(function(list){
      for(var i=0;i<list.length;i++){
        if("focus" in list[i]) return list[i].focus();
      }
      if(self.clients.openWindow) return self.clients.openWindow("./");
    })
  );
});
