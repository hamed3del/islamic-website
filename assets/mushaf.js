/* Mataab website: occasion cards + mushaf reading + listening,
   ported from mataab beta-16 (preview layer). Bottom bar,
   settings and duas search/favourites are NOT included. */
(function(){
"use strict";
function $(id){ return document.getElementById(id); }
function arN(n){ return window.arNum ? arNum(n) : String(n); }
function reciterPhoto(r){
  if(!r || !r.photo) return "";
  var key = r.photo.split("/").pop().replace(/\.jpg$/, "");
  return (window.RECITER_PHOTOS && window.RECITER_PHOTOS[key]) || r.photo;
}
var STAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8Z"/></svg>';
/* Website: mushaf pages ship as base64 chunks of 10 pages
   (assets/mushaf-pages/pNN.js). The first page of every surah
   ships separately in assets/mushaf-starts-*.js and loads as soon
   as the site opens, so tapping any surah to read it shows its
   page ready at once instead of a loading screen (Hamed,
   27 Dec: «أول ما أدوس على السورة عشان أقراها تبقى متحملة
   جاهزة»). The chunk holding the opened page (and the next
   one) then loads behind it so flipping stays instant too.
   A slow or failed chunk must never leave a blank dark page:
   retry the chunk with a fresh URL, show a clear loading state
   on the page itself, and if the net is really down say so
   with a retry button instead of a broken image icon. A failed
   load is never cached as "done", so the next tap tries again. */
var __mpLoading = {};
function __mpChunk(idx){ return Math.floor(idx / 10); }
function __mpHave(idx){
  return (window.MUSHAF_PAGES && window.MUSHAF_PAGES[idx]) || "";
}
function __mpChunkHave(c){
  if(!window.MUSHAF_PAGES) return false;
  for(var i = c * 10; i < Math.min(604, c * 10 + 10); i++)
    if(!window.MUSHAF_PAGES[i]) return false;
  return true;
}
var __mpStartsLoading = null;
function __mpLoadStartsPart(part){
  if(window.__MUSHAF_STARTS_PARTS &&
     window.__MUSHAF_STARTS_PARTS[part])
    return Promise.resolve(true);
  var attempt = 0;
  function tryOnce(){
    return new Promise(function(resolve){
      var sc = document.createElement("script");
      var done = false;
      var timer = setTimeout(function(){ finish(false); }, 30000);
      function finish(ok){
        if(done) return;
        done = true;
        clearTimeout(timer);
        if(sc.parentNode) sc.parentNode.removeChild(sc);
        resolve(!!(ok && window.__MUSHAF_STARTS_PARTS &&
          window.__MUSHAF_STARTS_PARTS[part]));
      }
      sc.onload = function(){ finish(true); };
      sc.onerror = function(){ finish(false); };
      sc.src = "assets/mushaf-starts-" + part +
        ".js?v=20261227starts1" +
        (attempt ? "&r=" + attempt + "&t=" + Date.now() : "");
      document.head.appendChild(sc);
    }).then(function(ok){
      if(ok || attempt >= 3) return ok;
      attempt++;
      return new Promise(function(r){
        setTimeout(r, attempt * 700);
      }).then(tryOnce);
    });
  }
  return tryOnce();
}
function __mpLoadStarts(){
  if(window.__MUSHAF_STARTS_READY) return Promise.resolve(true);
  if(__mpStartsLoading) return __mpStartsLoading;
  var parts = [];
  for(var part = 0; part < 8; part++)
    parts.push(__mpLoadStartsPart(part));
  __mpStartsLoading = Promise.all(parts).then(function(results){
    var ok = results.every(function(result){ return result; });
    if(ok) window.__MUSHAF_STARTS_READY = true;
    else __mpStartsLoading = null;
    return ok;
  });
  return __mpStartsLoading;
}
window.__mushafStartsReady = __mpLoadStarts();
function __mpAttempt(c, attempt){
  return new Promise(function(resolve){
    var sc = document.createElement("script");
    var done = false;
    var timer = setTimeout(function(){ finish(false); }, 20000);
    function finish(ok){
      if(done) return;
      done = true;
      clearTimeout(timer);
      if(sc.parentNode) sc.parentNode.removeChild(sc);
      resolve(ok && __mpChunkHave(c));
    }
    sc.onload = function(){ finish(true); };
    sc.onerror = function(){ finish(false); };
    sc.src = "assets/mushaf-pages/p" + (c < 10 ? "0" : "") + c +
      ".js?v=medina2" + (attempt ? "&r=" + attempt + "&t=" + Date.now() : "");
    document.head.appendChild(sc);
  });
}
function __mpLoadChunk(c){
  if(__mpChunkHave(c)) return Promise.resolve(true);
  if(!__mpLoading[c]){
    __mpLoading[c] = (function(){
      var attempt = 0;
      function tryOnce(){
        return __mpAttempt(c, attempt).then(function(ok){
          if(ok || attempt >= 3) return ok;
          attempt++;
          return new Promise(function(r){
            setTimeout(r, attempt * 700);
          }).then(tryOnce);
        });
      }
      return tryOnce().then(function(ok){
        if(!ok) delete __mpLoading[c];
        return ok;
      });
    })();
  }
  return __mpLoading[c];
}
function __mpLoad(idx){
  if(__mpHave(idx)) return Promise.resolve(__mpHave(idx));
  return __mpLoadChunk(__mpChunk(idx)).then(function(){
    return __mpHave(idx);
  });
}
/* Medina mushaf (QuranFlash Medina2, Hamed's link 2026-12-26):
   ayah-rect data pages are the printed page numbers 1..604 while
   the shipped page images are numbered 0..603. */
function __mpImgIdx(idx){ return Math.max(0, Math.min(603, idx - 1)); }
function __mpOverlay(img, state, idx){
  var host = img.closest ? img.closest("#mushafReal") : null;
  if(!host) return;
  var old = host.querySelector(".mushaf-loading");
  if(old) old.parentNode.removeChild(old);
  if(!state) return;
  var box = document.createElement("div");
  box.className = "mushaf-loading" + (state === "error" ? " error" : "");
  box.setAttribute("role", "status");
  if(state === "error"){
    box.innerHTML = "<p>تعذر تحميل صفحة المصحف، تأكد من الإنترنت وحاول مرة أخرى.</p>" +
      '<button type="button" class="mushaf-retry">حاول مرة أخرى</button>';
    box.querySelector(".mushaf-retry").addEventListener("click", function(){
      window.__mushafSetImg(img, idx + 1);
    });
  }else{
    box.innerHTML = '<span class="mushaf-spinner" aria-hidden="true"></span>' +
      "<p>جار تحميل صفحة المصحف…</p>";
  }
  host.appendChild(box);
}
/* Behind the page on screen, load its whole chunk and the next
   one so the following pages are already ready when flipping. */
function __mpWarmAround(idx){
  setTimeout(function(){
    __mpLoadChunk(__mpChunk(idx));
    if(idx + 10 <= 603) __mpLoadChunk(__mpChunk(idx + 10));
    if(idx % 10 <= 1 && idx >= 10)
      __mpLoadChunk(__mpChunk(idx - 10));
  }, 350);
}
window.__mushafSetImg = function(img, idx){
  if(!img) return;
  idx = __mpImgIdx(idx);
  img.classList.add("mushaf-img-loading");
  img.onload = function(){
    img.classList.remove("mushaf-img-loading");
    __mpOverlay(img, null, idx);
  };
  img.onerror = function(){
    if(img.getAttribute("src")) __mpOverlay(img, "error", idx);
  };
  var have = __mpHave(idx);
  if(have){
    __mpOverlay(img, null, idx);
    img.src = have;
    if(img.complete && img.naturalWidth){
      img.classList.remove("mushaf-img-loading");
    }
    __mpWarmAround(idx);
    return;
  }
  __mpOverlay(img, "loading", idx);
  __mpLoad(idx).then(function(src){
    if(!img.isConnected) return;
    if(src){ img.src = src; }
    else{
      img.classList.remove("mushaf-img-loading");
      __mpOverlay(img, "error", idx);
    }
  });
  __mpWarmAround(idx);
};
window.__mushafPageData = function(idx){ return __mpLoad(__mpImgIdx(idx)); };

/* ---------- 2) Ramadan countdown card under the next prayer ---------- */
function ramadanTarget(){
  try{
    var fmt = new Intl.DateTimeFormat("en-u-ca-islamic", {day:"numeric", month:"numeric"});
    var today = new Date(); today.setHours(12,0,0,0);
    for(var i = 0; i < 400; i++){
      var d = new Date(today.getTime() + i * 86400000);
      var parts = {};
      fmt.formatToParts(d).forEach(function(p){ parts[p.type] = +p.value; });
      if(parts.month === 9 && parts.day === 1){
        var t = new Date(d); t.setHours(0,0,0,0); return t;
      }
      if(parts.month === 9 && i === 0) return null; /* already Ramadan */
    }
  }catch(e){}
  return null;
}
function daysToRamadan(){
  try{
    var fmt = new Intl.DateTimeFormat("en-u-ca-islamic", {day:"numeric", month:"numeric"});
    var today = new Date(); today.setHours(12,0,0,0);
    for(var i = 0; i < 400; i++){
      var d = new Date(today.getTime() + i * 86400000);
      var parts = {};
      fmt.formatToParts(d).forEach(function(p){ parts[p.type] = +p.value; });
      if(parts.month === 9 && parts.day === 1) return i;
      if(parts.month === 9 && i === 0) return 0; /* already Ramadan */
    }
  }catch(e){}
  return null;
}
var heroInner = document.querySelector(".hero-inner");
if(heroInner){
  /* 1448 AH occasions (Egypt), verified:
     Ramadan: Mon 8 Feb 2027 (1 Ramadan) – Mon 8 Mar 2027 (29 Ramadan), 29 days.
     Eid al-Fitr: Tue 9 Mar 2027 (1 Shawwal) – Thu 11 Mar 2027 (3 Shawwal), 3 days.
     Eid al-Adha: Sun 16 May 2027 (10 Dhul Hijjah) – Wed 19 May 2027 (13 Dhul Hijjah), 4 days. */
  var lanternSvg = '<svg viewBox="0 0 60 122" aria-hidden="true">' +
    '<defs><radialGradient id="rcLamp" cx=".5" cy=".45" r=".65">' +
    '<stop offset="0" stop-color="#fff3cf"/><stop offset=".55" stop-color="#ffd98f"/>' +
    '<stop offset="1" stop-color="#e8a94e"/></radialGradient></defs>' +
    '<circle cx="30" cy="76" r="24" fill="rgba(255,205,120,.20)"/>' +
    '<g fill="none" stroke="#e9c987" stroke-width="2.2" stroke-linecap="round">' +
    '<path d="M30 0v26"/><circle cx="30" cy="31" r="4.5"/>' +
    '<path d="M30 36q-3 5-9 7M30 36q3 5 9 7"/>' +
    '<path d="M15 54Q30 38 45 54" fill="rgba(233,201,135,.25)"/>' +
    '<path d="M13 54h34"/></g>' +
    '<path d="M18 54h24l4 40q-16 9-32 0Z" fill="url(#rcLamp)"/>' +
    '<g fill="none" stroke="#b98a3e" stroke-width="2">' +
    '<path d="M18 54h24l4 40q-16 9-32 0Z"/>' +
    '<path d="M30 54v43M23 54q-3 22 1 42M37 54q3 22-1 42M16 68h28M17 84h26"/></g>' +
    '<ellipse cx="30" cy="76" rx="4.5" ry="9" fill="#fff8e2"/>' +
    '<path d="M20 100h20l-3 7H23Z" fill="#c9973f"/>' +
    '<path d="M30 107v6" stroke="#e9c987" stroke-width="2.2" stroke-linecap="round"/>' +
    '<circle cx="30" cy="117" r="3" fill="#e9c987"/></svg>';
  var khatamSvg = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1l2.2 6.1L20 4.5l-2.6 5.7L24 12l-6.6 1.8L20 19.5l-5.8-2.6L12 23l-2.2-6.1L4 19.5l2.6-5.7L0 12l6.6-1.8L4 4.5l5.8 2.6Z" transform="scale(.92) translate(1,1)"/></svg>';
  var balloonSvg = function(color){
    var gid = "rcBal" + color.replace(/[^a-z0-9]/gi, "");
    return '<svg viewBox="0 0 60 104" aria-hidden="true">' +
      '<defs><radialGradient id="' + gid + '" cx=".35" cy=".3" r=".85">' +
      '<stop offset="0" stop-color="#ffffff" stop-opacity=".75"/>' +
      '<stop offset=".35" stop-color="' + color + '"/>' +
      '<stop offset="1" stop-color="' + color + '"/></radialGradient></defs>' +
      '<ellipse cx="30" cy="34" rx="21" ry="27" fill="url(#' + gid + ')"/>' +
      '<g fill="none" stroke="rgba(246,223,174,.75)" stroke-width="1.6">' +
      '<path d="M14 22q16 10 32 0M12 40q18 11 36 0M30 8v52"/>' +
      '<circle cx="30" cy="32" r="6"/></g>' +
      '<ellipse cx="22" cy="22" rx="6" ry="11" fill="rgba(255,255,255,.45)"/>' +
      '<path d="M26 60h8l-4 7Z" fill="' + color + '"/>' +
      '<g stroke="#e9c987" stroke-width="1.8" stroke-linecap="round" fill="none">' +
      '<path d="M30 67v8M24 66q-2 8 0 14M36 66q2 8 0 14"/></g>' +
      '<g fill="#e9c987"><path d="M27 75h6l-1.5 12h-3Z"/>' +
      '<path d="M21 80h6l-1.5 12h-3Z"/><path d="M33 80h6l-1.5 12h-3Z"/></g></svg>';
  };
  var kaabaSvg =
    '<svg viewBox="0 0 90 92" aria-hidden="true">' +
      '<circle cx="45" cy="46" r="34" fill="rgba(255,214,140,.16)"/>' +
      '<path d="M52 2a11 11 0 1 0 6 19A13 13 0 0 1 52 2Z" fill="#f0c264"/>' +
      '<path d="M45 26 80 42v34L45 88 10 76V42Z" fill="#241c16"/>' +
      '<path d="M45 26 80 42 45 56 10 42Z" fill="#3d322a"/>' +
      '<path d="M10 50 45 64 80 50v9L45 73 10 59Z" fill="#c9973f"/>' +
      '<g fill="#7a5a1e"><circle cx="24" cy="58" r="1.8"/><circle cx="36" cy="63" r="1.8"/>' +
      '<circle cx="54" cy="63" r="1.8"/><circle cx="66" cy="58" r="1.8"/></g>' +
      '<path d="M45 56v32" stroke="#120d09" stroke-width="2"/>' +
      '<path d="M60 65v17h9V61Z" fill="#c9973f"/></svg>';
  var sheepSvg =
    '<svg viewBox="0 0 84 76" aria-hidden="true">' +
      '<g fill="#f7ead2"><ellipse cx="42" cy="64" rx="34" ry="10"/>' +
      '<circle cx="20" cy="60" r="10"/><circle cx="64" cy="60" r="10"/>' +
      '<circle cx="42" cy="58" r="12"/></g>' +
      '<g fill="#fff6e3"><circle cx="42" cy="40" r="19"/><circle cx="26" cy="48" r="12"/>' +
      '<circle cx="58" cy="48" r="12"/><circle cx="32" cy="28" r="12"/>' +
      '<circle cx="52" cy="28" r="12"/><circle cx="42" cy="24" r="11"/></g>' +
      '<path d="M24 34q-8-6-4-13 8-1 10 7M60 34q8-6 4-13-8-1-10 7" fill="none" ' +
      'stroke="#c9a06a" stroke-width="4" stroke-linecap="round"/>' +
      '<ellipse cx="42" cy="44" rx="10" ry="12" fill="#f2d7bd"/>' +
      '<circle cx="38" cy="42" r="1.8" fill="#4a3826"/><circle cx="46" cy="42" r="1.8" fill="#4a3826"/>' +
      '<path d="M39 50q3 2.5 6 0" fill="none" stroke="#4a3826" stroke-width="1.8" stroke-linecap="round"/>' +
      '<ellipse cx="35" cy="47" rx="3" ry="2" fill="#f0b8a0"/><ellipse cx="49" cy="47" rx="3" ry="2" fill="#f0b8a0"/>' +
      '<g fill="#f2d7bd"><rect x="30" y="52" width="5" height="9" rx="2.4"/>' +
      '<rect x="49" y="52" width="5" height="9" rx="2.4"/></g>' +
      '<path d="M42 56l-7-4v8ZM42 56l7-4v8Z" fill="#c9973f"/><circle cx="42" cy="56" r="2.6" fill="#a87c2e"/></svg>';
var cornerSvg =
    '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">' +
    '<path d="M2 62V14Q2 2 14 2h48" opacity=".55"/>' +
    '<path d="M8 62V20Q8 8 20 8h42" opacity=".8"/>' +
    '<path d="M14 34q-8-14 6-20 12-5 16 5 3 9-5 12-7 2-9-4-2-5 3-7"/>' +
    '<path d="M34 14q-14-8-20 6"/>' +
    '<path d="M20 44q10-2 12-12M44 20q-2 10-12 12"/>' +
    '<circle cx="20" cy="20" r="2.4" fill="currentColor" stroke="none"/>' +
    '<path d="M48 8l3 5-3 5-3-5Z" fill="currentColor" stroke="none" opacity=".85"/>' +
    '<path d="M8 48l5 3-5 3-5-3Z" fill="currentColor" stroke="none" opacity=".85"/></svg>';
  var crescentSvg =
    '<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">' +
    '<defs><linearGradient id="rcGold3" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#ffe9b0"/><stop offset=".55" stop-color="#f0c264"/><stop offset="1" stop-color="#c98f35"/></linearGradient></defs>' +
    '<path d="M44 6a26 26 0 1 0 14 44A30 30 0 0 1 44 6Z" fill="url(#rcGold3)"/></svg>';
  /* beta-9: occasions are computed for every Hijri year, so a
     card never sits at zero: before the occasion it counts down,
     during Ramadan it shows suhoor/iftar from the user's city
     prayer times, during an Eid it greets and names the day, and
     after it ends the countdown to next year starts at once.
     1448 dates are the verified Egypt anchors; later years come
     from the computed Hijri calendar (may shift a day with the
     crescent sighting). */
  function hijriParts(d){
    var parts = {};
    try{
      new Intl.DateTimeFormat("en-u-ca-islamic",
        {day:"numeric", month:"numeric", year:"numeric"})
        .formatToParts(d).forEach(function(x){ parts[x.type] = +x.value; });
    }catch(e){}
    return parts;
  }
  function occasionDates(){
    var found = {ramadan:{}, fitr:{}, adha:{}};
    var base = new Date(2026, 0, 1, 12);
    for(var i = 0; i < 2600; i++){
      var d = new Date(base.getTime() + i * 86400000);
      var h = hijriParts(d);
      var key = h.month + "/" + h.day;
      var kind = key === "9/1" ? "ramadan" : key === "10/1" ? "fitr" :
                 key === "12/10" ? "adha" : null;
      if(kind && !found[kind][h.year]){
        var t = new Date(d); t.setHours(0,0,0,0);
        found[kind][h.year] = t;
      }
    }
    /* Egypt anchor: Ramadan 1448 starts Mon 8 Feb 2027 (29 days) */
    found.ramadan[1448] = new Date(2027, 1, 8);
    found.fitr[1448] = new Date(2027, 2, 9);
    found.adha[1448] = new Date(2027, 4, 16);
    return found;
  }
  var OCC_DATES = occasionDates();
  var MONTHS_AR = ["يناير","فبراير","مارس","أبريل","مايو","يونيو",
                   "يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  var DAYS_AR = ["الأحد","الإثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
  function dateTxt(d){ return DAYS_AR[d.getDay()] + " " + arN(d.getDate()) + " " + MONTHS_AR[d.getMonth()]; }
  function occasionState(kind, at){
    var today = at ? new Date(at) : new Date(); today.setHours(0,0,0,0);
    var years = Object.keys(OCC_DATES[kind]).map(Number).sort(function(a,b){ return a-b; });
    for(var i = 0; i < years.length; i++){
      var y = years[i], start = OCC_DATES[kind][y];
      var end;
      if(kind === "ramadan"){
        var fitr = OCC_DATES.fitr[y];
        end = fitr ? new Date(fitr.getTime() - 86400000) :
                     new Date(start.getTime() + 28 * 86400000);
      }else{
        end = new Date(start.getTime() + (kind === "fitr" ? 2 : 3) * 86400000);
      }
      if(today <= end){
        return {hijriYear:y, start:start, end:end,
                during: today >= start,
                day: Math.floor((today - start) / 86400000) + 1,
                total: Math.round((end - start) / 86400000) + 1};
      }
    }
    return null;
  }
  var OCCASIONS = [
    {kind:"ramadan", cls:"rc-ramadan", name:"رمضان",
     img:"assets/occasion-ramadan.jpg", fs:4.7,
     pos:[[15.47,69.3],[38.48,69.3],[61.45,69.3],[84.45,69.3]],
     dua:"اللهم بلغنا رمضان", duaDuring:"تقبل الله صيامكم وقيامكم",
     left:lanternSvg, right:lanternSvg, mid:crescentSvg},
    {kind:"fitr", cls:"rc-fitr", name:"عيد الفطر",
     img:"assets/occasion-fitr.jpg", fs:4.7,
     pos:[[15.47,69.3],[38.48,69.3],[61.45,69.3],[84.45,69.3]],
     dua:"عيد فطر مبارك، تقبل الله منا ومنكم صالح الأعمال", duaDuring:"تقبل الله منا ومنكم صالح الأعمال",
     left:balloonSvg("#e8a07a"), right:balloonSvg("#1f9d74"), mid:crescentSvg},
    {kind:"adha", cls:"rc-adha", name:"عيد الأضحى",
     img:"assets/occasion-adha.jpg", fs:4.7,
     pos:[[15.47,69.3],[38.48,69.3],[61.45,69.3],[84.45,69.3]],
     dua:"عيد أضحى مبارك، تقبل الله منا ومنكم", duaDuring:"تقبل الله منا ومنكم صالح الأعمال",
     left:sheepSvg, right:sheepSvg, mid:kaabaSvg}
  ];
  OCCASIONS.forEach(function(o){ o.state = occasionState(o.kind); });
  function prayerClock(id){
    var card = document.getElementById(id);
    if(!card) return null;
    var t = card.querySelector(".p-time"), per = card.querySelector(".p-period");
    if(!t) return null;
    var txt = t.textContent.trim();
    var western = txt.replace(/[٠-٩]/g, function(c){ return "٠١٢٣٤٥٦٧٨٩".indexOf(c); });
    var m = western.match(/(\d+):(\d+)/);
    if(!m) return {txt:txt, minutes:null};
    var hh = +m[1], mm = +m[2];
    var period = per ? per.textContent.trim() : "";
    if(/م|مساء/.test(period) && hh < 12) hh += 12;
    if(/ص|صباح/.test(period) && hh === 12) hh = 0;
    return {txt:txt + (period ? " " + period : ""), minutes:hh * 60 + mm};
  }
  function cityName(){
    var sel = document.getElementById("citySelect");
    if(sel && sel.selectedIndex >= 0 && sel.options[sel.selectedIndex])
      return sel.options[sel.selectedIndex].textContent.trim();
    return "";
  }
  var DAY_ORD = ["الأول","الثاني","الثالث","الرابع"];
  function renderOccasion(o){
    var st = o.state; if(!st) return;
    var title, datesHtml, duration, dua;
    if(st.during && o.kind === "ramadan"){
      var fajr = prayerClock("card-Fajr"), maghrib = prayerClock("card-Maghrib");
      title = "رمضان مبارك";
      datesHtml =
        '<span class="rc-date"><small>السحور · الإمساك</small><b>' +
          (fajr ? fajr.txt : "--") + '</b><span>أذان الفجر</span></span>' +
        '<span class="rc-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5"/><path d="M11 6l-6 6 6 6"/></svg></span>' +
        '<span class="rc-date"><small>الإفطار</small><b>' +
          (maghrib ? maghrib.txt : "--") + '</b><span>أذان المغرب</span></span>';
      duration = "اليوم " + arN(st.day) + " من رمضان" +
                 (cityName() ? " · " + cityName() : "");
      dua = o.duaDuring;
    }else if(st.during){
      title = o.kind === "fitr" ? "عيد فطر مبارك" : "عيد أضحى مبارك";
      datesHtml =
        '<span class="rc-date"><small>بدأ</small><b>' + dateTxt(st.start) + '</b></span>' +
        '<span class="rc-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5"/><path d="M11 6l-6 6 6 6"/></svg></span>' +
        '<span class="rc-date"><small>ينتهي</small><b>' + dateTxt(st.end) + '</b></span>';
      duration = "نحن في اليوم " + (DAY_ORD[st.day - 1] || arN(st.day)) +
                 " من العيد · " + arN(st.hijriYear) + " هـ";
      dua = o.duaDuring;
    }else{
      title = (o.kind === "ramadan" ? "كم باقي على رمضان " :
               "كم متبقي على " + o.name + " ") + arN(st.start.getFullYear());
      var hijriStart = o.kind === "ramadan" ? arN(1) + " رمضان" :
                       o.kind === "fitr" ? arN(1) + " شوال" : arN(10) + " ذو الحجة";
      var hijriEnd = o.kind === "ramadan" ? arN(st.total) + " رمضان" :
                     o.kind === "fitr" ? arN(3) + " شوال" : arN(13) + " ذو الحجة";
      datesHtml =
        '<span class="rc-date"><small>يبدأ</small><b>' + dateTxt(st.start) + '</b><span>' + hijriStart + '</span></span>' +
        '<span class="rc-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5"/><path d="M11 6l-6 6 6 6"/></svg></span>' +
        '<span class="rc-date"><small>ينتهي</small><b>' + dateTxt(st.end) + '</b><span>' + hijriEnd + '</span></span>';
      duration = (o.kind === "ramadan" ? "مدة الصيام: " : "مدة العيد: ") +
                 arN(st.total) + (st.total === 3 || st.total === 4 ? " أيام" : " يومًا") +
                 " · " + arN(st.hijriYear) + " هـ";
      dua = o.dua;
    }
    o.title = title;
    /* beta-16: the occasion word in the title glows with the same
       colour and light as the countdown numbers; rest stays white */
    var occWord = o.kind === "ramadan" ? "رمضان" :
                  o.kind === "fitr" ? (st.during ? "عيد فطر" : "عيد الفطر") :
                                      (st.during ? "عيد أضحى" : "عيد الأضحى");
    var titleHtml = title.replace(occWord,
      '<span class="rc-occ">' + occWord + '</span>');
    wrap.querySelectorAll("." + o.cls).forEach(function(card){
      /* Hamed's ready designs (1448 AH) are the card itself, with
         live numbers over the drawn ones; during the occasion or
         in other years the drawn title/dates would be wrong, so
         the coded card takes over again. */
      /* Hamed: his design stays during the occasion too — only the
         words change (text-erased base + live text over it, same
         gold Amiri look). Other years: the coded card, because the
         artwork itself is dated 1448/2027. */
      var design = window.OCCASION_DESIGNS && window.OCCASION_DESIGNS[o.kind];
      card.classList.toggle("rc-photo-on", st.hijriYear === 1448 && !!design);
      card.classList.toggle("rc-during", !!(st.during && st.hijriYear === 1448 && design));
      var baseImg = card.querySelector(".rc-photo > img");
      if(baseImg && design){
        var want = (st.during && design.during) ? design.during :
                   (design.base || design);
        if(baseImg.getAttribute("src") !== want) baseImg.src = want;
      }
      var dt = card.querySelector(".rc-d-title");
      if(dt) dt.textContent = title;
      var dd = card.querySelector(".rc-d-duration");
      if(dd) dd.textContent = duration;
      var ddu = card.querySelector(".rc-d-dua");
      if(ddu) ddu.textContent = dua;
      if(o.kind === "ramadan"){
        var fajr2 = prayerClock("card-Fajr"), maghrib2 = prayerClock("card-Maghrib");
        var dr = card.querySelector(".rc-d-right");
        if(dr) dr.innerHTML = '<small>السحور · الإمساك</small><b>' +
          (fajr2 ? fajr2.txt : "--") + '</b><span>أذان الفجر</span>';
        var dl = card.querySelector(".rc-d-left");
        if(dl) dl.innerHTML = '<small>الإفطار</small><b>' +
          (maghrib2 ? maghrib2.txt : "--") + '</b><span>أذان المغرب</span>';
      }
      var t = card.querySelector(".rc-title"); if(t) t.innerHTML = titleHtml;
      var d = card.querySelector(".rc-dates"); if(d) d.innerHTML = datesHtml;
      var du = card.querySelector(".rc-duration"); if(du) du.textContent = duration;
      var da = card.querySelector(".rc-dua"); if(da) da.textContent = dua;
    });
  }
  var wrap = document.createElement("div");
  wrap.className = "occasion-wrap"; wrap.id = "occasionWrap";
  var track = document.createElement("div");
  track.className = "occasion-track";
  OCCASIONS.forEach(function(o, i){
    var card = document.createElement("div");
    card.className = "ramadan-card " + o.cls;
    if(i === 0) card.id = "ramadanCard";
    card.innerHTML =
      '<span class="rc-frame" aria-hidden="true">' +
        '<i class="rc-corner rc-corner-tl">' + cornerSvg + '</i>' +
        '<i class="rc-corner rc-corner-tr">' + cornerSvg + '</i>' +
        '<i class="rc-corner rc-corner-bl">' + cornerSvg + '</i>' +
        '<i class="rc-corner rc-corner-br">' + cornerSvg + '</i>' +
      '</span>' +
      '<span class="rc-stars" aria-hidden="true">' +
        '<i style="top:9%;inset-inline-start:12%"></i><i style="top:16%;inset-inline-end:11%"></i>' +
        '<i style="top:38%;inset-inline-start:4%"></i><i style="top:52%;inset-inline-end:4%"></i>' +
        '<i style="top:80%;inset-inline-start:7%"></i><i style="top:86%;inset-inline-end:8%"></i>' +
        '<i style="top:12%;inset-inline-start:30%"></i><i style="top:7%;inset-inline-end:28%"></i>' +
        '<i style="top:26%;inset-inline-start:16%"></i><i style="top:30%;inset-inline-end:18%"></i>' +
        '<i style="top:58%;inset-inline-start:10%"></i><i style="top:64%;inset-inline-end:12%"></i>' +
        '<i style="top:92%;inset-inline-start:24%"></i><i style="top:90%;inset-inline-end:26%"></i>' +
        '<em class="rc-khatam" style="top:30%;inset-inline-start:6%">' + khatamSvg + '</em>' +
        '<em class="rc-khatam" style="top:64%;inset-inline-end:5%">' + khatamSvg + '</em>' +
      '</span>' +
      '<span class="rc-head">' +
        '<span class="rc-lantern rc-lantern-a" aria-hidden="true">' + o.left + '</span>' +
        '<span class="rc-head-mid">' +
          '<span class="rc-crescent" aria-hidden="true">' + o.mid + '</span>' +
          '<span class="rc-title"></span>' +
        '</span>' +
        '<span class="rc-lantern rc-lantern-b" aria-hidden="true">' + o.right + '</span>' +
      '</span>' +
      '<span class="rc-dates"></span>' +
      '<span class="rc-duration"></span>' +
      '<span class="rc-boxes" dir="ltr">' +
        '<span class="rc-box"><b id="rc' + i + 'D">--</b><small>يوم</small></span>' +
        '<span class="rc-box"><b id="rc' + i + 'H">--</b><small>ساعة</small></span>' +
        '<span class="rc-box"><b id="rc' + i + 'M">--</b><small>دقيقة</small></span>' +
        '<span class="rc-box"><b id="rc' + i + 'S">--</b><small>ثانية</small></span>' +
      '</span>' +
      '<span class="rc-dua"></span>' +
      '<span class="rc-photo"><img alt="" draggable="false" src="' +
        ((window.OCCASION_DESIGNS && window.OCCASION_DESIGNS[o.kind] &&
          (window.OCCASION_DESIGNS[o.kind].base || window.OCCASION_DESIGNS[o.kind])) || o.img) + '">' +
        ((window.OCCASION_DESIGNS && window.OCCASION_DESIGNS[o.kind] &&
          window.OCCASION_DESIGNS[o.kind].parts) || []).map(function(p){
          return '<img class="rc-part rc-part-' + p.cls + '" alt="" draggable="false" src="' + p.src +
            '" style="left:' + p.left + '%;top:' + p.top + '%;width:' + p.width +
            '%;transform-origin:' + p.origin + '">';
        }).join("") +
        (o.kind === "ramadan"
          ? '<span class="rc-photo-stars" aria-hidden="true">' +
            [[18,8],[32,5.5],[68,5.5],[82,8],[13.5,31],[86.5,31],
             [38,35],[62,35],[7.5,50],[92.5,50],[27,57.5],[73,57.5],
             [6.5,89],[93.5,89]].map(function(xy){
              return '<i style="left:' + xy[0] + '%;top:' + xy[1] + '%"></i>';
            }).join("") + '</span>'
          : "") +
        o.pos.map(function(xy, j){
          return '<span class="rc-live" id="rc' + i + "DHMS"[j] +
            '" style="left:' + xy[0] + '%;top:' + xy[1] +
            '%;font-size:' + o.fs + 'cqw">--</span>';
        }).join("") +
        '<span class="rc-during-text rc-d-title"></span>' +
        (o.kind === "ramadan"
          ? '<span class="rc-during-text rc-d-side rc-d-right"></span>' +
            '<span class="rc-during-text rc-d-side rc-d-left"></span>' : "") +
        '<span class="rc-during-text rc-d-duration"></span>' +
        '<span class="rc-during-text rc-d-dua"></span>' +
      '</span>';
    track.appendChild(card);
  });
  wrap.appendChild(track);
  var dots = document.createElement("div");
  dots.className = "occasion-dots";
  OCCASIONS.forEach(function(o, i){
    var d = document.createElement("button");
    d.type = "button"; d.className = "occasion-dot" + (i === 0 ? " active" : "");
    d.setAttribute("aria-label", o.name);
    d.addEventListener("click", function(){ goSlide(i); });
    dots.appendChild(d);
  });
  wrap.appendChild(dots);
  /* beta-8: endless loop — clones of the last/first card sit at both
     ends, so swiping past Adha lands on Ramadan (and the reverse)
     with the same motion; the track then jumps silently to the
     real card. Countdown ids stay duplicated on purpose: tick()
     updates every copy. */
  var firstClone = track.children[0].cloneNode(true);
  var lastClone = track.children[OCCASIONS.length - 1].cloneNode(true);
  firstClone.removeAttribute("id"); lastClone.removeAttribute("id");
  track.appendChild(firstClone);
  track.insertBefore(lastClone, track.children[0]);
  heroInner.appendChild(wrap);
  OCCASIONS.forEach(renderOccasion);
  /* Ramadan interface (Hamed, approved preview 2): deep purple
     night + gold, original lanterns only, small crescent, a
     twinkling string of lights and the banner. It turns on only
     during Ramadan — the very same occasionState dates the cards
     use, so the interface and the card can never disagree — and
     turns itself off when Eid comes. Outside Ramadan the banner
     and lights stay display:none and the site is unchanged. */
  var ramadanBanner = document.createElement("div");
  ramadanBanner.className = "ramadan-banner";
  ramadanBanner.setAttribute("role", "status");
  ramadanBanner.innerHTML =
    '<p class="rb-title">رمضان مبارك</p>' +
    '<p class="rb-sub"></p>';
  heroInner.insertBefore(ramadanBanner, wrap);
  var ramadanLights = document.createElement("div");
  ramadanLights.className = "ramadan-lights";
  ramadanLights.setAttribute("aria-hidden", "true");
  (function buildLights(){
    var W = 1200, seg = 6, sw = W / seg, d = "", bulbs = "";
    for(var s = 0; s < seg; s++){
      var x0 = s * sw, x1 = x0 + sw, sag = 34;
      d += (s === 0 ? "M" + x0 + ",6" : "") +
           " Q" + (x0 + sw / 2) + "," + (6 + sag * 2) + " " + x1 + ",6";
      for(var i = 1; i <= 4; i++){
        var t = i / 5, x = x0 + sw * t;
        var y = (1-t)*(1-t)*6 + 2*(1-t)*t*(6+sag*2) + t*t*6; /* on the sag curve */
        var delay = ((s * 4 + i) % 9) * 0.37;
        var dur = 2.4 + ((s * 4 + i) % 5) * 0.35;
        bulbs += '<circle class="rl-bulb" cx="' + x.toFixed(1) +
          '" cy="' + (y + 5).toFixed(1) + '" r="3.4" style="animation-delay:' +
          delay.toFixed(2) + 's;animation-duration:' + dur.toFixed(2) + 's"/>';
      }
    }
    var crescents = "";
    [0.16, 0.5, 0.84].forEach(function(f){
      var x = W * f, y = 30;
      crescents += '<path class="rl-crescent" transform="translate(' + x +
        ',' + y + ') scale(.62)" d="M8,-9a10,10 0 1 0 5,17A12,12 0 0 1 8,-9Z"/>';
    });
    ramadanLights.innerHTML =
      '<svg viewBox="0 0 ' + W + ' 72" preserveAspectRatio="none" aria-hidden="true">' +
      '<path class="rl-wire" d="' + d + '"/>' + bulbs + crescents + '</svg>';
  })();
  var heroEl = document.querySelector("header.hero");
  if(heroEl) heroEl.appendChild(ramadanLights);
  function applyRamadanUi(){
    var st = occasionState("ramadan");
    var on = !!(st && st.during);
    document.body.classList.toggle("ramadan-ui", on);
    if(on){
      ramadanBanner.querySelector(".rb-sub").textContent =
        "اليوم " + arN(st.day) + " من رمضان · تقبل الله صيامكم وقيامكم";
    }
    return on;
  }
  /* Read-only, for local date testing from the console; nothing
     shows to a visitor outside Ramadan. */
  window.__mataabRamadanState = function(iso){
    return occasionState("ramadan", iso ? new Date(iso) : undefined);
  };
  applyRamadanUi();
  setInterval(applyRamadanUi, 60000);

  /* beta-6: background shapes must not sit behind the top of home
     (living sky / next prayer / occasion cards); they start below
     the occasion cards and continue downward. Off home the layer is
     hidden and the original body pattern serves the sections.
     beta-15: the layer is absolutely positioned in the document,
     starting at the cards' bottom edge, so it scrolls with the page
     and can never lag behind it. (The old fixed layer was re-clipped
     from a scroll handler: on a fast flick up the clip was a frame
     stale, shapes showed behind the top interface, and the layout
     read every frame made scrolling feel stuck.) Position is synced
     only when layout changes — never on scroll. */
  var shapeLayer = document.createElement("div");
  shapeLayer.className = "pv-shape-layer";
  shapeLayer.setAttribute("aria-hidden", "true");
  document.body.appendChild(shapeLayer);
  var shapeRaf = null, shapeTop = -1, shapeHeight = -1;
  window.__pvSyncShapeClip = function(){
    if(shapeRaf) return;
    shapeRaf = requestAnimationFrame(function(){
      shapeRaf = null;
      if(document.body.classList.contains("pv-home-hidden")) return;
      var top = Math.round(wrap.getBoundingClientRect().bottom + window.scrollY);
      var footer = document.querySelector("footer");
      /* +104 = body bottom padding for the bottom bar (preview.css),
         so the pattern also covers the band under the footer */
      var end = footer
        ? Math.round(footer.getBoundingClientRect().bottom + window.scrollY) + 104
        : document.documentElement.scrollHeight;
      var height = Math.max(0, end - top);
      if(top === shapeTop && height === shapeHeight) return;
      shapeTop = top; shapeHeight = height;
      shapeLayer.style.top = top + "px";
      shapeLayer.style.height = height + "px";
    });
  };
  window.addEventListener("resize", window.__pvSyncShapeClip);
  if(window.ResizeObserver){
    var shapeRO = new ResizeObserver(window.__pvSyncShapeClip);
    shapeRO.observe(wrap);
    shapeRO.observe(heroInner);
  }
  setTimeout(window.__pvSyncShapeClip, 60);
  setTimeout(window.__pvSyncShapeClip, 600);
  var slide = 0;
  function paintSlide(animate){
    track.style.transition = animate ? "" : "none";
    /* physical index = logical + 1 (last-card clone sits first) */
    track.style.transform = "translateX(" + (-(slide + 1) * 100) + "%)";
    if(!animate){
      void track.offsetWidth; /* commit the jump before re-enabling motion */
      track.style.transition = "";
    }
    /* wrap height follows the visible card, so a taller coded
       card beside a design card leaves no gap under the design */
    var cur = track.children[slide + 1];
    if(cur) wrap.style.height = (cur.offsetHeight + dots.offsetHeight) + "px";
    var logical = ((slide % OCCASIONS.length) + OCCASIONS.length) % OCCASIONS.length;
    dots.querySelectorAll(".occasion-dot").forEach(function(d, j){
      d.classList.toggle("active", j === logical);
    });
  }
  function goSlide(i){
    if(i < -1 || i > OCCASIONS.length) return;
    slide = i;
    paintSlide(true);
    if(window.__occAutoReset) window.__occAutoReset();
  }
  track.addEventListener("transitionend", function(e){
    if(e.propertyName !== "transform") return;
    if(slide === OCCASIONS.length){ slide = 0; paintSlide(false); }
    else if(slide === -1){ slide = OCCASIONS.length - 1; paintSlide(false); }
  });
  paintSlide(false);
  /* gentle swipe between cards without fighting page scroll */
  var tx = null, ty = null;
  wrap.addEventListener("touchstart", function(e){
    tx = e.touches[0].clientX; ty = e.touches[0].clientY;
  }, {passive:true});
  wrap.addEventListener("touchend", function(e){
    if(tx === null) return;
    var dx = e.changedTouches[0].clientX - tx;
    var dy = e.changedTouches[0].clientY - ty;
    tx = ty = null;
    if(Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4)
      goSlide(slide + (dx < 0 ? 1 : -1));
  }, {passive:true});
  /* desktop: drag the cards with the mouse, following the pointer,
     then settle on the next/previous card (dots still work) */
  var dragX = null, dragDx = 0;
  wrap.addEventListener("pointerdown", function(e){
    if(e.pointerType !== "mouse" || e.button !== 0) return;
    if(e.target.closest && e.target.closest(".occasion-dot")) return;
    dragX = e.clientX; dragDx = 0;
    wrap.classList.add("dragging");
    track.style.transition = "none";
    try{ wrap.setPointerCapture(e.pointerId); }catch(err){}
    e.preventDefault();
  });
  wrap.addEventListener("pointermove", function(e){
    if(dragX === null) return;
    dragDx = e.clientX - dragX;
    track.style.transform =
      "translateX(calc(" + (-(slide + 1) * 100) + "% + " + dragDx + "px))";
  });
  function endDrag(){
    if(dragX === null) return;
    var dx = dragDx;
    dragX = null; dragDx = 0;
    wrap.classList.remove("dragging");
    if(Math.abs(dx) > 48) goSlide(slide + (dx < 0 ? 1 : -1));
    else paintSlide(true);
  }
  wrap.addEventListener("pointerup", endDrag);
  wrap.addEventListener("pointercancel", endDrag);
  /* Hamed: the cards move on their own — Ramadan first, then Fitr,
     then Adha, and loop — while a hand swipe/drag still works and
     restarts the wait. Paused off-screen, hidden, or under a hand. */
  var autoTimer = null, autoVisible = true, autoHold = false;
  function scheduleAuto(){
    clearTimeout(autoTimer);
    if(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    autoTimer = setTimeout(function(){
      if(!document.hidden && autoVisible && !autoHold &&
         !document.body.classList.contains("pv-home-hidden")){
        if(slide >= OCCASIONS.length){ slide = 0; paintSlide(false); }
        else if(slide <= -1){ slide = OCCASIONS.length - 1; paintSlide(false); }
        goSlide(slide + 1);
      }
      scheduleAuto();
    }, 4200);
  }
  window.__occAutoReset = scheduleAuto;
  ["touchstart", "pointerdown", "mouseenter"].forEach(function(ev){
    wrap.addEventListener(ev, function(){ autoHold = true; clearTimeout(autoTimer); }, {passive:true});
  });
  ["touchend", "touchcancel", "pointerup", "pointercancel", "mouseleave"].forEach(function(ev){
    wrap.addEventListener(ev, function(){ autoHold = false; scheduleAuto(); }, {passive:true});
  });
  if(window.IntersectionObserver){
    new IntersectionObserver(function(en){
      autoVisible = en[0].isIntersecting;
      if(autoVisible) scheduleAuto();
    }, {threshold: 0.35}).observe(wrap);
  }
  document.addEventListener("visibilitychange", scheduleAuto);
  scheduleAuto();
  /* live countdowns: glowing boxes ticking every second, text-only
     updates, paused while home/app is hidden */
  var pad = function(n){ return (n < 10 ? "٠" : "") + arN(n); };
  var lastStateSig = "";
  var tick = function(){
    if(document.hidden || document.body.classList.contains("pv-home-hidden")) return;
    /* roll over at midnight / when the occasion starts or ends */
    var sig = OCCASIONS.map(function(o){
      var st = occasionState(o.kind);
      return st ? o.kind + st.hijriYear + (st.during ? "d" + st.day : "b") : o.kind;
    }).join("|") + "|" + cityName();
    if(sig !== lastStateSig){
      lastStateSig = sig;
      OCCASIONS.forEach(function(o){
        o.state = occasionState(o.kind);
        renderOccasion(o);
      });
      applyRamadanUi();
    }
    OCCASIONS.forEach(function(o, i){
      var st = o.state; if(!st) return;
      var target;
      if(!st.during){
        target = st.start.getTime();
      }else if(o.kind === "ramadan"){
        /* boxes count down to iftar, then to suhoor (Fajr) */
        var fajr = prayerClock("card-Fajr"), maghrib = prayerClock("card-Maghrib");
        var now = new Date();
        var nowMin = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
        var base = new Date(now); base.setHours(0,0,0,0);
        if(maghrib && maghrib.minutes !== null && nowMin < maghrib.minutes &&
           (!fajr || fajr.minutes === null || nowMin >= fajr.minutes)){
          target = base.getTime() + maghrib.minutes * 60000;
        }else if(fajr && fajr.minutes !== null){
          target = base.getTime() + fajr.minutes * 60000 +
                   (nowMin >= fajr.minutes ? 86400000 : 0);
        }else{
          target = st.end.getTime() + 86400000;
        }
      }else{
        target = st.end.getTime() + 86400000;
      }
      var sec = Math.max(0, Math.floor((target - Date.now()) / 1000));
      var vals = {D: arN(Math.floor(sec / 86400)),
                  H: pad(Math.floor(sec % 86400 / 3600)),
                  M: pad(Math.floor(sec % 3600 / 60)),
                  S: pad(sec % 60)};
      ["D","H","M","S"].forEach(function(k){
        /* loop clones share the countdown ids — update every copy */
        wrap.querySelectorAll("#rc" + i + k).forEach(function(el){
          el.textContent = vals[k];
        });
      });
    });
  };
  tick();
  setInterval(tick, 1000);
}
/* ---------- 3) Duas search + favourites ---------- */
var FAV_KEY = "pv_fav_duas";
function loadFavs(){
  try{ return JSON.parse(localStorage.getItem(FAV_KEY) || "[]"); }catch(e){ return []; }
}
function saveFavs(f){ try{ localStorage.setItem(FAV_KEY, JSON.stringify(f)); }catch(e){} }
var favs = loadFavs();
var duasQuery = "";

var adhkarTabs = $("adhkarTabs");
var duasChip = adhkarTabs ? adhkarTabs.querySelector('[data-group="duas"]') : null;
var favChip = null;
if(adhkarTabs && duasChip){
  favChip = document.createElement("button");
  favChip.className = "chip"; favChip.type = "button";
  favChip.setAttribute("data-group", "favorites");
  favChip.setAttribute("aria-pressed", "false");
  favChip.innerHTML = '<svg class="chip-star" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8Z"/></svg>المفضلة';
  duasChip.after(favChip);
  favChip.addEventListener("click", function(){
    window.currentGroup = "favorites";
    adhkarTabs.querySelectorAll(".chip").forEach(function(x){
      x.setAttribute("aria-pressed", x === favChip ? "true" : "false");
    });
    renderAdhkar();
  });
  /* original chip handler only knows its own chips; clear favourites state */
  adhkarTabs.querySelectorAll(".chip").forEach(function(c){
    if(c === favChip) return;
    c.addEventListener("click", function(){
      if(favChip) favChip.setAttribute("aria-pressed", "false");
    });
  });
}

/* search box above the duas list */
var duasTools = document.createElement("div");
duasTools.className = "duas-tools"; duasTools.id = "duasTools";
duasTools.innerHTML =
  '<div class="duas-search" id="duasSearchWrap">' +
    '<span class="ds-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg></span>' +
    '<input type="search" id="duasSearch" placeholder="ابحث عن دعاء… مثال: الهم" aria-label="بحث في الأدعية" />' +
    '<button class="ds-clear" id="duasSearchClear" type="button" aria-label="مسح البحث">✕</button>' +
  '</div>';
var adhkarListEl = $("adhkarList");
if(adhkarListEl) adhkarListEl.before(duasTools);
var duasSearchInput = $("duasSearch");
if(duasSearchInput){
  duasSearchInput.addEventListener("input", function(){
    duasQuery = this.value.trim();
    $("duasSearchWrap").classList.toggle("has-text", !!duasQuery);
    renderDuasList();
  });
  $("duasSearchClear").addEventListener("click", function(){
    duasSearchInput.value = ""; duasQuery = "";
    $("duasSearchWrap").classList.remove("has-text");
    renderDuasList(); duasSearchInput.focus();
  });
}

function normalizeAr(s){
  return String(s).replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[إأآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
}
function renderDuasList(){
  var isFav = window.currentGroup === "favorites";
  var items = window.ADHKAR.duas.items;
  var q = normalizeAr(duasQuery);
  var html = "";
  var shown = 0;
  items.map(function(item, i){ return {item:item, i:i}; })
    .sort(function(a, b){ return a.item.t.length - b.item.t.length || a.i - b.i; })
    .forEach(function(e){ var item = e.item, i = e.i;
    if(isFav && favs.indexOf(i) === -1) return;
    if(q && normalizeAr(item.t + " " + (item.note || "")).indexOf(q) === -1) return;
    shown++;
    var isF = favs.indexOf(i) !== -1;
    html += '<article class="dhikr-item dua-item">' +
      '<button class="dua-fav" type="button" data-fav="' + i + '" aria-pressed="' + isF + '" ' +
        'aria-label="' + (isF ? "إزالة من المفضلة" : "إضافة إلى المفضلة") + '">' + STAR + '</button>' +
      '<button class="dua-fav dua-copy" type="button" data-dcopy="' + i + '" aria-label="نسخ الدعاء">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15H4.5A2.5 2.5 0 0 1 2 12.5v-8A2.5 2.5 0 0 1 4.5 2h8A2.5 2.5 0 0 1 15 4.5V5"/></svg></button>' +
      (item.note ? '<span class="dua-title">' + esc(item.note) + '</span>' : '') +
      '<span class="dhikr-text">' + esc(item.t) + '</span>' +
    '</article>';
  });
  if(!shown){
    html = '<div class="duas-empty">' + (isFav && !duasQuery
      ? 'لا توجد أدعية في المفضلة بعد، اضغط النجمة بجانب أي دعاء ليظهر هنا.'
      : 'لا يوجد دعاء مطابق لبحثك.') + '</div>';
  }
  adhkarListEl.innerHTML = html;
  adhkarListEl.querySelectorAll("[data-dcopy]").forEach(function(btn){
    btn.addEventListener("click", function(){
      var item = items[+btn.getAttribute("data-dcopy")];
      var text = (item.note ? item.note + "\n" : "") + item.t +
        "\nمن موقع متاب: https://mataab-official.vercel.app";
      if(window.copyText) window.copyText(text, function(ok){
        showToast(ok ? "نُسخ الدعاء" : "تعذر النسخ، حاول مرة أخرى");
      });
    });
  });
  adhkarListEl.querySelectorAll("[data-fav]").forEach(function(btn){
    btn.addEventListener("click", function(){
      var i = +btn.getAttribute("data-fav");
      var at = favs.indexOf(i);
      if(at === -1) favs.push(i); else favs.splice(at, 1);
      saveFavs(favs);
      renderDuasList();
    });
  });
}

/* wrap the app's own renderer: duas/favourites get search + stars,
   every other group keeps the original behaviour untouched */
var originalRenderAdhkar = window.renderAdhkar;
window.renderAdhkar = function(){
  var g = window.currentGroup;
  if(g === "duas" || g === "favorites"){
    $("adhkarProgressText").style.display = "none";
    $("adhkarProgressLine").style.display = "none";
    $("adhkarReset").style.display = "none";
    duasTools.classList.add("show");
    renderDuasList();
  } else {
    duasTools.classList.remove("show");
    originalRenderAdhkar();
  }
};

/* ---------- 4) Quran: reading / listening choice + mushaf page ---------- */
var quranMode = null; /* null = choice, "read", "listen" */

/* ---------- 4) Quran: reading / listening choice + mushaf page ---------- */
var quranMode = null; /* null = choice, "read", "listen" */
var surahBrowser = $("surahBrowser");
var choiceWrap = null, modeRow = null, mushafView = null;

if(surahBrowser){
  choiceWrap = document.createElement("div");
  choiceWrap.className = "quran-choice"; choiceWrap.id = "quranChoice";
  choiceWrap.innerHTML =
    '<button class="qc-card read" type="button" id="qcRead">' +
      '<span class="qc-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6c-1.8-1.6-4.2-2.4-8-2.4v14c3.8 0 6.2.8 8 2.4 1.8-1.6 4.2-2.4 8-2.4v-14c-3.8 0-6.2.8-8 2.4Z"/><path d="M12 6v14"/></svg></span>' +
      '<h3>قراءة</h3><p>مصحف صفحة صفحة بشكل المصحف المدني الراقي، ومعه التفسير الميسر.</p>' +
      '<span class="qc-go">افتح المصحف</span></button>' +
    '<button class="qc-card listen" type="button" id="qcListen">' +
      '<span class="qc-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12"/></svg></span>' +
      '<h3>استماع</h3><p>الآيات والسورة كاملة، استمع إلى السورة كلها مرة واحدة بأصوات ١٦ قارئًا.</p>' +
      '<span class="qc-go">استمع الآن</span></button>';
  var sub = surahBrowser.querySelector(".section-sub");
  /* 2 Jan: the radio card sits at the very top of المصحف والتلاوة,
     above the reading/listening choice, as in the app */
  var radioCard = surahBrowser.querySelector(".radio-card");
  if(radioCard) radioCard.after(choiceWrap);
  else if(sub) sub.after(choiceWrap); else surahBrowser.prepend(choiceWrap);

  modeRow = document.createElement("div");
  modeRow.className = "quran-mode-row"; modeRow.id = "quranModeRow";
  modeRow.innerHTML =
    '<span class="qm-label">اختر الطريقة:</span>' +
    '<div class="chip-row" role="group" aria-label="قراءة أو استماع">' +
      '<button class="chip" type="button" id="qmRead" aria-pressed="false">قراءة</button>' +
      '<button class="chip" type="button" id="qmListen" aria-pressed="false">استماع</button>' +
    '</div>';
  choiceWrap.after(modeRow);

  mushafView = document.createElement("div");
  mushafView.className = "mushaf-view"; mushafView.id = "mushafView";
  mushafView.innerHTML =
    '<button class="btn" type="button" id="mushafBack" style="margin-bottom:14px">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 5l7 7-7 7"/></svg>' +
      'العودة إلى قائمة السور</button>' +
    '<div class="mushaf-topbar">' +
      '<button class="mt-btn" type="button" id="mtList" aria-label="قائمة السور"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.6" cy="6.5" r="1.35" fill="currentColor" stroke="none"/><circle cx="4.6" cy="12" r="1.35" fill="currentColor" stroke="none"/><circle cx="4.6" cy="17.5" r="1.35" fill="currentColor" stroke="none"/></svg></button>' +
      '<button class="mt-btn" type="button" id="mtSearch" aria-label="بحث"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.8" cy="10.8" r="6.4"/><path d="m15.6 15.6 4.6 4.6"/><path d="M8.2 10.8h5.2" stroke-width="1.6" opacity=".65"/></svg></button>' +
    '</div>' +
    '<div class="mushaf-page" id="mushafPage"></div>' +
    '<div class="mushaf-tools">' +
      '<button class="btn" type="button" id="mushafPrev">السابقة</button>' +
      '<span class="spacer"></span>' +
      '<button class="btn gold" type="button" id="mushafTafsirBtn" aria-pressed="false">التفسير الميسر</button>' +
      '<span class="spacer"></span>' +
      '<button class="btn" type="button" id="mushafNext">التالية</button>' +
    '</div>' +
    '<div class="mushaf-tafsir" id="mushafTafsir"></div>';
  $("panel-quran").appendChild(mushafView);

  function setQuranMode(mode){
    quranMode = mode;
    choiceWrap.style.display = mode ? "none" : "";
    modeRow.classList.toggle("show", !!mode);
    $("qmRead").setAttribute("aria-pressed", mode === "read" ? "true" : "false");
    $("qmListen").setAttribute("aria-pressed", mode === "listen" ? "true" : "false");
    var showList = !!mode;
    if($("bookmarkCard")) $("bookmarkCard").style.display = "";
    if(window.__mataabBookmarkCard) window.__mataabBookmarkCard();
    surahBrowser.querySelector(".quran-tools").style.display = showList ? "" : "none";
    $("searchResults").style.display = showList ? "" : "none";
    $("surahArea").style.display = showList ? "" : "none";
    if(mode && window.loadSurahList) loadSurahList();
  }
  $("qcRead").addEventListener("click", function(){ setQuranMode("read"); });
  $("qcListen").addEventListener("click", function(){ setQuranMode("listen"); });
  $("qmRead").addEventListener("click", function(){ setQuranMode("read"); });
  $("qmListen").addEventListener("click", function(){ setQuranMode("listen"); });
  setQuranMode(null);

  /* Mushaf: every page of the Medina book from Hamed's QuranFlash
     link (Medina2, 2026-12-26), with ayah rectangles derived from
     the printed ayah-number markers (assets/mushaf-medina-data.js),
     so the transparent highlight lands on the ayah itself. Side
     (thumn/hizb) marks are cleaned out of the page images. */
  var mushaf = {surah: null, pageIdx: 0};
  /* beta-6: in these surah openings the book's ayah-1 rectangle is
     ~2.5% too wide and cuts the first word of ayah 2 (تنزيل/تلك/
     والكتاب…) out of its highlight, share crop and tap target.
     Shift the shared boundary right by the measured amount. */
  /* beta-9: the old per-surah boundary shift is retired — the
     beta-8 white-gap boundary refinement already puts every
     same-line boundary between the words, and the shift was
     cutting short first ayat (حم in Ad-Dukhan) in the share. */
  var RECT_SHIFT = {};
  window.__pvRectShift = RECT_SHIFT;
  var MD = window.MUSHAF_MEDINA || {starts:[], ends:[], pages:{}};
  /* Medina mushaf is Hafs: the printed ayah number is the Hafs
     number, so printed/Hafs mapping is the identity. */
  window.__printedToHafs = function(surah, printed){
    var arr = MD.hafs && MD.hafs[surah];
    return (arr && arr[printed - 1]) || printed;
  };
  window.__hafsToPrinted = function(surah, hafs){
    var arr = (MD.hafs && MD.hafs[surah]) || [], out = [];
    arr.forEach(function(h, i){ if(h === hafs) out.push(i + 1); });
    return out.length ? out : [hafs];
  };
  function mushafRange(n){ return [MD.starts[n], MD.ends[n]]; }
  /* Hamed: flipping continues straight into the next surah
     («خلي التقليب يكمل علي السورة اللي بعدها عطول») — the whole
     book is one run of pages 1..604, surah context follows. */
  function mushafGo(delta){
    var idx = mushaf.pageIdx + delta;
    if(idx < 1 || idx > 604) return false;
    mushaf.pageIdx = idx;
    var n = mushaf.surah.n;
    while(n < 114 && idx > MD.ends[n]) n++;
    while(n > 1 && idx < MD.starts[n]) n--;
    mushaf.surah = window.QURAN_DATA[n - 1];
    renderMushafPage();
    return true;
  }
  function pageAyahs(idx){ return MD.pages[idx] || []; }
  /* Bookmark glow centre on the printed ayah-number marker itself.
     Measured from the page images across the whole mushaf: the
     marker centre sits right of the last segment's left edge by an
     amount that grows with that edge, and lower in its line band
     the further down the page the line is. The old fixed
     (left+2%, band centre) put the glow below/right of the number
     near the top of a page and at a line end (An-Nisa 163). */
  window.__bookmarkGlowPos = bookmarkGlowPos;
  function bookmarkGlowPos(left, top, height){
    /* Medina: last segment's left edge is the marker's left edge;
       the marker centre sits ~1.9% right of it, mid-line. */
    return { x: left + 1.9, y: top + height * 0.5 };
  }
  function findAyahPage(n, ayah){
    var r = mushafRange(n);
    for(var idx = r[0]; idx <= r[1]; idx++){
      var found = pageAyahs(idx).some(function(e){ return e[0] === n && e[1] === ayah; });
      if(found) return idx;
    }
    return r[0];
  }
  function clampAyah(s, ayah){ return Math.max(1, Math.min(ayah, s.ayahs.length)); }
  /* beta-10: ayah search works with no tashkeel at all — strip every
     diacritic/mark from both the query and the ayah text, and unify
     common letter forms (alif variants, ى/ي, ة/ه, ؤ/و, ئ/ي). The
     dagger alif (ٰ) is matched both ways, so الرحمن finds
     ٱلرَّحْمَٰن and مالك finds مَٰلِك. */
  function normQBase(s, dagger){
    return String(s).replace(/\u0670/g, dagger)
      .replace(/[\u0610-\u061A\u064B-\u065F\u0640\u0674\u06D6-\u06ED\u08D3-\u08FF]/g, "")
      .replace(/[ٱإأآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ء/g, "")
      .replace(/[،؛؟?!.,:«»"\u201c\u201d'()\[\]{}<>|/\\_\-]+/g, " ")
      .replace(/\s+/g, " ").trim();
  }
  function normQ(s){ return normQBase(s, ""); }
  /* Uthmani spellings a plain query misses: الصلوة/الزكوة/الحيوة
     for الصلاة/الزكاة/الحياة, الربوا for الربا — match those too */
  function normQVariant(x){
    return x.replace(/واه(?= |$)/g, "اه").replace(/وه(?= |$)/g, "اه").replace(/ربوا(?= |$)/g, "ربا");
  }
  function normQForms(text){
    var p = normQBase(text, ""), a = normQBase(text, "ا");
    return [p, a, normQVariant(p), normQVariant(a)];
  }

  /* Hamed (26 Dec): results must contain the searched word itself —
     «كل» must not surface كلام/يكلم. A token matches when it IS the
     word, allowing the usual clitics around it (و/ف/ب/ك/ل/ال before,
     pronoun suffixes after: كلها، وكل، لكل). Substring hits inside
     a different word never count. */
  function wordForms(w, isQuery){
    var out = {}, list = [w];
    for(var i = 0; i < list.length; i++){
      var x = list[i];
      if(out[x]) continue; out[x] = 1;
      if(/^[وف]/.test(x) && x.length > 2) list.push(x.slice(1));
      if(!isQuery && /^[بكلس]/.test(x) && x.length > 2) list.push(x.slice(1));
      if(x.indexOf("ال") === 0 && x.length > 3) list.push(x.slice(2));
      var suf = ["هما","ها","هم","هن","كم","كن","ني","نا","ه","ك","ي"];
      for(var j = 0; j < suf.length; j++){
        var sf = suf[j];
        if(x.length > sf.length + 1 && x.slice(-sf.length) === sf)
          list.push(x.slice(0, -sf.length));
      }
    }
    return out;
  }
  function wordEq(token, q){
    if(!token || !q) return false;
    var tf = wordForms(token), qf = wordForms(q, true);
    for(var k in qf) if(tf[k]) return true;
    return false;
  }
  function ayahMatches(text, nq){
    var qw = nq.split(" ").filter(Boolean);
    if(!qw.length) return false;
    var forms = normQForms(text).map(function(f){ return f.split(" "); });
  /* walk tokens against query words; one mushaf token may
       carry several query words joined (يٰٓأيها = يا أيها) */
    function walk(ti, qi){
      if(qi === qw.length) return true;
      if(ti >= forms[0].length) return false;
      for(var k = 1; qi + k <= qw.length; k++){
        var want = qw.slice(qi, qi + k).join("");
        for(var f = 0; f < forms.length; f++){
          if(wordEq(forms[f][ti], want) && walk(ti + 1, qi + k)) return true;
        }
      }
      return false;
    }
    for(var i = 0; i < forms[0].length; i++) if(walk(i, 0)) return true;
    return false;
  }

  /* beta-13: highlight the searched word/phrase in the ayah text —
     whole word tokens wrapped so joining/tashkeel stay intact,
     matched on the same normalized forms as the search (no
     tashkeel, dagger alif both ways: الله marks ٱللَّه). */
  function highlightSearchText(text, needle){
    var qw = needle.split(" ").filter(Boolean);
    if(!qw.length) return esc(text);
    var parts = String(text).split(/(\s+)/);
    var words = [];
    parts.forEach(function(p, i){ if(p && !/^\s+$/.test(p)) words.push(i); });
    var plain = words.map(function(i){ return normQVariant(normQBase(parts[i], "")); });
    var alif  = words.map(function(i){ return normQVariant(normQBase(parts[i], "ا")); });
    var marked = {};
    for(var i = 0; i + qw.length <= words.length; ){
      var ok = true;
      for(var j = 0; j < qw.length; j++){
        if(!wordEq(plain[i + j], qw[j]) && !wordEq(alif[i + j], qw[j])){
          ok = false; break;
        }
      }
      if(ok){
        for(var k = 0; k < qw.length; k++) marked[words[i + k]] = true;
        i += qw.length;
      } else i++;
    }
    return parts.map(function(p, i){
      return marked[i] ? '<span class="search-hit">' + esc(p) + '</span>' : esc(p);
    }).join("");
  }

  /* side drawers inside the mushaf: surah list + ayah search */
  var drawerWrap = document.createElement("div");
  drawerWrap.className = "mushaf-drawer-wrap"; drawerWrap.id = "mushafDrawerWrap";
  drawerWrap.innerHTML = '<div class="md-bg" id="mdBg"></div>' +
    '<aside class="mushaf-drawer" id="mushafDrawer" aria-label="قائمة داخل المصحف">' +
    '<div class="md-head"><h3 id="mdTitle"></h3>' +
    '<button class="md-close" type="button" id="mdClose" aria-label="إغلاق">✕</button></div>' +
    '<div class="md-tabs" id="mdTabs" role="group" aria-label="السور أو الأجزاء">' +
    '<button type="button" id="mdTabSurahs">السور</button>' +
    '<button type="button" id="mdTabJuz">الأجزاء</button></div>' +
    '<div class="md-search"><input type="search" id="mdInput" />' +
    '<button class="md-clear" type="button" id="mdClear" aria-label="مسح البحث" hidden>✕</button></div>' +
    '<div class="md-list" id="mdList"></div></aside>';
  mushafView.appendChild(drawerWrap);
  var drawerMode = null;
  function closeDrawer(){ drawerWrap.classList.remove("show"); drawerMode = null; }
  $("mdBg").addEventListener("click", closeDrawer);
  $("mdClose").addEventListener("click", closeDrawer);
  function openDrawer(mode){
    drawerMode = mode;
    $("mdTitle").textContent = mode === "surahs" ? "السور" :
      mode === "juz" ? "الأجزاء" : "بحث في الآيات";
    $("mdTabs").style.display = mode === "search" ? "none" : "";
    $("mdTabSurahs").classList.toggle("active", mode === "surahs");
    $("mdTabJuz").classList.toggle("active", mode === "juz");
    var input = $("mdInput");
    input.value = ""; $("mdClear").hidden = true;
    input.placeholder = mode === "surahs" ? "ابحث عن سورة…" :
      mode === "juz" ? "ابحث برقم الجزء أو اسمه…" :
      "ابحث عن آية أو برقم الصفحة…";
    drawerWrap.classList.add("show");
    if(mode === "surahs") renderSurahDrawer("");
    else if(mode === "juz") renderJuzDrawer("");
    else $("mdList").innerHTML = '<div class="md-empty">اكتب كلمات من الآية دون تشكيل وستظهر لك هنا، أو اكتب رقم الصفحة (من ١ إلى ٦٠٤) للانتقال إليها مباشرة.</div>';
    setTimeout(function(){ input.focus(); }, 250);
  }
  $("mdTabSurahs").addEventListener("click", function(){ openDrawer("surahs"); });
  $("mdTabJuz").addEventListener("click", function(){ openDrawer("juz"); });

  /* beta-10: browse by juz — the 30 ajza with their starting
     surah/ayah; tapping one opens the mushaf at its first page */
  var JUZ = [
    ["الم",1,1],["سيقول",2,142],["تلك الرسل",2,253],["لن تنالوا",3,93],
    ["والمحصنات",4,24],["لا يحب الله",4,148],["وإذا سمعوا",5,82],
    ["ولو أننا",6,111],["قال الملأ",7,88],["واعلموا",8,41],
    ["يعتذرون",9,93],["وما من دابة",11,6],["وما أبرئ",12,53],
    ["ربما",15,1],["سبحان الذي",17,1],["قال ألم",18,75],
    ["اقترب للناس",21,1],["قد أفلح",23,1],["وقال الذين",25,21],
    ["أمن خلق",27,56],["اتل ما أوحي",29,46],["ومن يقنت",33,31],
    ["وما لي",36,28],["فمن أظلم",39,32],["إليه يرد",41,47],
    ["حم",46,1],["قال فما خطبكم",51,31],["قد سمع الله",58,1],
    ["تبارك الذي",67,1],["عم يتساءلون",78,1]
  ];
  function renderJuzDrawer(q){
    var nq = normQ(q).replace(/[٠-٩]/g, function(d){
      return "٠١٢٣٤٥٦٧٨٩".indexOf(d);
    });
    var html = "";
    JUZ.forEach(function(j, i){
      var s = window.QURAN_DATA[j[1] - 1];
      var surahName = s ? cleanSurahName(s.name)
        .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF]/g, "") : "";
      if(nq && String(i + 1) !== nq &&
         normQ(j[0]).indexOf(nq) === -1 &&
         normQ(surahName).indexOf(nq) === -1) return;
      html += '<button class="md-item" type="button" data-surah="' + j[1] +
        '" data-ayah="' + j[2] + '">' +
        '<span class="md-num">' + arN(i + 1) + '</span>' +
        '<span class="md-name">الجزء ' + arN(i + 1) + ' · ' + esc(j[0]) + '</span>' +
        '<span class="md-meta">' + esc(surahName) + ' ' + arN(j[2]) + '</span></button>';
    });
    $("mdList").innerHTML = html || '<div class="md-empty">لا يوجد جزء بهذا الرقم أو الاسم</div>';
    $("mdList").querySelectorAll(".md-item").forEach(function(b){
      b.addEventListener("click", function(){
        var n = +b.getAttribute("data-surah"), a = +b.getAttribute("data-ayah");
        closeDrawer();
        openMushaf(n, a, true);
      });
    });
  }
  function renderSurahDrawer(q){
    var nq = normQ(q);
    var html = "";
    window.QURAN_DATA.forEach(function(s){
      if(nq && normQ(cleanSurahName(s.name)).indexOf(nq) === -1 &&
         normQ(s.name).indexOf(nq) === -1) return;
      html += '<button class="md-item' + (mushaf.surah && s.n === mushaf.surah.n ? " current" : "") +
        '" type="button" data-surah="' + s.n + '">' +
        '<span class="md-num">' + arN(s.n) + '</span>' +
        '<span class="md-name">' + esc(cleanSurahName(s.name)) + '</span>' +
        '<span class="md-meta">' + arN(s.ayahs.length) + ' آية</span></button>';
    });
    $("mdList").innerHTML = html || '<div class="md-empty">لا توجد سورة بهذا الاسم</div>';
    $("mdList").querySelectorAll(".md-item").forEach(function(b){
      b.addEventListener("click", function(){
        closeDrawer();
        openMushaf(+b.getAttribute("data-surah"));
      });
    });
  }
  function renderAyahSearch(q){
    var nq = normQ(q.trim());
    /* beta-11: clearing the in-mushaf ayah search restores the
       drawer's starting hint instead of leaving results behind */
    if(!nq){
      $("mdList").innerHTML = '<div class="md-empty">اكتب كلمات من الآية دون تشكيل وستظهر لك هنا، أو اكتب رقم الصفحة (من ١ إلى ٦٠٤) للانتقال إليها مباشرة.</div>';
      return;
    }
    var pageNum = nq.replace(/^صفحة\s*/, "")
      .replace(/[٠-٩]/g, function(d){ return "٠١٢٣٤٥٦٧٨٩".indexOf(d); });
    if(/^\d+$/.test(pageNum)){
      var pg = parseInt(pageNum, 10);
      if(pg >= 1 && pg <= 604){
        $("mdList").innerHTML =
          '<button class="md-item" type="button" id="mdGoPage">' +
          '<span class="md-num">' + arN(pg) + '</span>' +
          '<span class="md-name">الصفحة ' + arN(pg) + '</span>' +
          '<span class="md-meta">اضغط للانتقال إليها</span></button>';
        $("mdGoPage").addEventListener("click", function(){
          closeDrawer(); goToMushafPage(pg);
        });
      } else {
        $("mdList").innerHTML = '<div class="md-empty">رقم الصفحة من ١ إلى ٦٠٤.</div>';
      }
      return;
    }
    if(nq.length < 2){
      $("mdList").innerHTML = '<div class="md-empty">اكتب حرفين على الأقل من الآية، أو رقم الصفحة.</div>';
      return;
    }
    var html = "", shown = 0;
    for(var si = 0; si < window.QURAN_DATA.length && shown < 40; si++){
      var s = window.QURAN_DATA[si];
      for(var ai = 0; ai < s.ayahs.length && shown < 40; ai++){
        /* beta-12: match against ayahText(), which drops the
           opening basmala merged into ayah 1 of every surah but
           Al-Fatiha (where it IS ayah 1) and At-Tawba (none) —
           the basmala must never surface as a search result
           labelled an ayah of e.g. Al-Baqarah. */
        if(!ayahMatches(ayahText(s, ai + 1), nq)) continue;
        shown++;
        html += '<button class="md-item md-ayah" type="button" data-surah="' + s.n +
          '" data-ayah="' + (ai + 1) + '">' +
          '<span class="md-meta">' + esc(ayahRef(s, ai + 1)) + '</span>' +
          '<span class="md-ayah-text">' + highlightSearchText(ayahText(s, ai + 1), nq) + '</span></button>';
      }
    }
    $("mdList").innerHTML = html || '<div class="md-empty">لا توجد آية مطابقة لبحثك</div>';
    $("mdList").querySelectorAll(".md-item").forEach(function(b){
      b.addEventListener("click", function(){
        var n = +b.getAttribute("data-surah"), a = +b.getAttribute("data-ayah");
        closeDrawer();
        openMushaf(n, a, true);
      });
    });
  }
  /* surahs/juz re-render their full list on empty; ayah search
     restores its hint — clearing always brings the list back */
  ["input", "search"].forEach(function(ev){
    $("mdInput").addEventListener(ev, function(){
      $("mdClear").hidden = !this.value;
      if(drawerMode === "surahs") renderSurahDrawer(this.value);
      else if(drawerMode === "juz") renderJuzDrawer(this.value);
      else if(drawerMode === "search") renderAyahSearch(this.value);
    });
  });
  /* ✕ clears the word and the results, back to the full list */
  $("mdClear").addEventListener("click", function(){
    var input = $("mdInput");
    input.value = ""; this.hidden = true;
    if(drawerMode === "surahs") renderSurahDrawer("");
    else if(drawerMode === "juz") renderJuzDrawer("");
    else if(drawerMode === "search") renderAyahSearch("");
    input.focus();
  });

  /* Thumn (ثمن) margin marks: Hamed had them removed from the whole
     mushaf in the beta; the larger beta-16 page scans brought them
     back. Covers re-detected from every shipped page image
     (460 pages carry a margin mark; the two opening ornament
     pages are excluded). Cover each detected mark with page-white so
     the page reads clean and centred (rects in % of the page). */
  var THUMN_COVERS = {}; /* side marks cleaned from the Medina page images */
  function addThumnCovers(host, pageIdx){
    /* covers are keyed by image index; pageIdx is book numbering */
    (THUMN_COVERS[pageIdx - 1] || []).forEach(function(r){
      var d = document.createElement("div");
      d.className = "thumn-cover";
      d.setAttribute("aria-hidden", "true");
      /* pad a little so no sliver of the mark survives */
      d.style.left = (r[0] > 50 ? 93.9 : 0) + "%";
      d.style.top = Math.max(0, r[1] - 1.4) + "%";
      d.style.width = "6.1%"; d.style.height = (r[3] + 2.8) + "%";
      host.appendChild(d);
    });
  }
  function renderMushafPage(highlightAyah){
    var s = mushaf.surah, idx = mushaf.pageIdx;
    var range = mushafRange(s.n);
    var page = $("mushafPage");
    page.classList.add("real");
    if(window.__mushafResetZoom) window.__mushafResetZoom();
    page.innerHTML = '<div class="mushaf-real-frame"><div class="mushaf-real" id="mushafReal">' +
      '<img alt="صفحة من مصحف المدينة"></div></div>';
    window.__mushafSetImg(page.querySelector("img"), idx);
    var host = $("mushafReal");
    addThumnCovers(host, idx);
    var bm = loadBookmark();
    pageAyahs(idx).forEach(function(entry, entryIdx){
      var sn = entry[0], ayah = entry[1], rects = entry[2];
      rects.forEach(function(r, rectIdx){
        var b = document.createElement("button");
        b.type = "button";
        b.className = "ayah-hot ayah-rect";
        b.setAttribute("data-surah", sn);
        b.setAttribute("data-ayah", ayah);
        b.setAttribute("aria-label", "خيارات الآية " + arN(ayah));
        /* The printed ayah-number marker sits on the boundary between
           this ayah and the next. Extend the last segment left over
           the marker, and let the earlier ayah win the overlap, so
           tapping the number selects the ayah it ends — not the next. */
        var left = r[0], width = r[2];
        var shift = RECT_SHIFT[sn] || 0;
        if(shift && rectIdx === 0){
          if(ayah === 2) width += shift;
          else if(ayah === 1){ left += shift; width -= shift; }
        }
        /* beta-8: the exact ayah bounds, kept apart from the wider
           tap target below — the highlight must cover this ayah
           only, never a word of the next one (Hamed: «كيف» of
           Al-Baqarah 28 leaked into 27's share/highlight) */
        b.setAttribute("data-x", left);
        b.setAttribute("data-y", r[1]);
        b.setAttribute("data-w", width);
        b.setAttribute("data-h", r[3]);
        /* beta-16: printed-marker data already includes the marker
           inside its ayah's last segment, so no left extension —
           extending would eat the next ayah's first word. */
        b.style.left = left + "%"; b.style.top = r[1] + "%";
        b.style.width = width + "%"; b.style.height = r[3] + "%";
        b.style.zIndex = 60 - entryIdx;
        b.addEventListener("click", function(){
          var surahObj = window.QURAN_DATA[sn - 1];
          openAyahMenu(surahObj, ayah, b);
        });
        host.appendChild(b);
      });
    });
    /* bookmark: a glowing ring on the printed ayah-number marker
       only — the ayah text itself is never washed/highlighted */
    if(bm){
      var bmPrinted = bm.printed ? bm.ayah
        : window.__hafsToPrinted(bm.surah, bm.ayah)[0];
      var bmEntry = null;
      pageAyahs(idx).forEach(function(entry){
        if(entry[0] === bm.surah && entry[1] === bmPrinted) bmEntry = entry;
      });
      if(bmEntry && bmEntry[2].length){
        var lr = bmEntry[2][bmEntry[2].length - 1];
        var glow = document.createElement("div");
        glow.className = "bookmark-glow";
        glow.setAttribute("aria-hidden", "true");
        var gp = bookmarkGlowPos(lr[0], lr[1], lr[3]);
        glow.style.left = gp.x + "%";
        glow.style.top = gp.y + "%";
        host.appendChild(glow);
      }
    }
    if(highlightAyah){
      (Array.isArray(highlightAyah) ? highlightAyah : [highlightAyah])
        .forEach(function(pa){
          var target = host.querySelector(
            '.ayah-rect[data-surah="' + s.n + '"][data-ayah="' + pa + '"]');
          if(target) drawAyahHighlight(target, true);
        });
    }
    $("mushafPrev").disabled = idx <= 1;
    $("mushafNext").disabled = idx >= 604;
    var seen = {};
    var tafsirHtml = '<button class="mushaf-tafsir-close" type="button" id="mushafTafsirClose" aria-label="إغلاق التفسير">✕</button>' +
      '<h4>التفسير الميسر — ' + esc(cleanSurahName(s.name)) + '</h4>';
    pageAyahs(idx).forEach(function(entry){
      if(entry[0] !== s.n || seen[entry[1]]) return;
      seen[entry[1]] = true;
      var a = clampAyah(s, window.__printedToHafs(s.n, entry[1]));
      tafsirHtml += '<p><b>الآية ' + arN(entry[1]) + ':</b> ' + esc(s.tafsir[a - 1] || "") + '</p>';
    });
    $("mushafTafsir").innerHTML = tafsirHtml;
  }
  function openMushaf(number, ayah, highlight){
    ensureQuranData(function(ok){
      if(!ok) return;
      var s = window.QURAN_DATA[number - 1];
      mushaf.surah = s;
      var printed = ayah ? window.__hafsToPrinted(number, ayah) : null;
      mushaf.pageIdx = printed ? findAyahPage(number, printed[0])
                               : mushafRange(number)[0];
      surahBrowser.style.display = "none";
      mushafView.classList.add("show");
      document.body.classList.add("pv-mushaf-full");
      $("mushafTafsir").classList.remove("show");
      $("mushafTafsirBtn").setAttribute("aria-pressed", "false");
      renderMushafPage(highlight ? printed : null);
    });
  }
  function closeMushaf(){
    closeDrawer();
    mushafView.classList.remove("show");
    document.body.classList.remove("pv-mushaf-full");
    surahBrowser.style.display = "";
    if(window.__mataabBookmarkCard) window.__mataabBookmarkCard();
    /* Hamed (26 Dec): leaving the mushaf lands on the surah list
       itself, not back at the top of the home page — even when the
       mushaf was opened from the bookmark card or the khatma. */
    var tab = $("tab-quran");
    if(tab && tab.getAttribute("aria-selected") !== "true") tab.click();
    if(typeof setQuranMode === "function" && quranMode !== "read")
      setQuranMode("read");
    /* Land on the mushaf search/list itself (search boxes + surah
       list), clear of the sticky tabs — not the top of the page. */
    requestAnimationFrame(function(){
      requestAnimationFrame(function(){
        surahBrowser.scrollIntoView({block:"start", behavior:"auto"});
      });
    });
  }
  /* return-to-bookmark: the «أكمل من حيث توقفت» card opens the
     mushaf page of the saved ayah, highlighted */
  /* khatma wird button opens the full mushaf at the wird position */
  window.__mataabOpenMushaf = function(surah, ayah){ openMushaf(surah, ayah, true); };
  /* 2 Jan (Hamed): search by mushaf page number — type the page
     and go straight to it (printed pages 1..604) */
  function goToMushafPage(idx){
    idx = Math.max(1, Math.min(604, idx|0));
    ensureQuranData(function(ok){
      if(!ok) return;
      var n = 1;
      while(n < 114 && idx > MD.ends[n]) n++;
      mushaf.surah = window.QURAN_DATA[n - 1];
      mushaf.pageIdx = idx;
      surahBrowser.style.display = "none";
      mushafView.classList.add("show");
      document.body.classList.add("pv-mushaf-full");
      renderMushafPage();
    });
  }
  window.__mataabOpenMushafPage = goToMushafPage;
  window.__mataabOpenBookmark = function(){
    var bm = loadBookmark();
    if(!bm) return false;
    var hafs = bm.printed ? window.__printedToHafs(bm.surah, bm.ayah) : bm.ayah;
    openMushaf(bm.surah, hafs, true);
    return true;
  };
  $("mushafBack").addEventListener("click", closeMushaf);
  var mtClose = document.createElement("button");
  mtClose.className = "mt-btn"; mtClose.type = "button"; mtClose.id = "mtClose";
  mtClose.setAttribute("aria-label", "إغلاق المصحف");
  mtClose.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  mtClose.addEventListener("click", closeMushaf);
  document.querySelector(".mushaf-topbar").appendChild(mtClose);
  $("mtList").addEventListener("click", function(){ openDrawer("surahs"); });
  $("mtSearch").addEventListener("click", function(){ openDrawer("search"); });
  $("mushafNext").addEventListener("click", function(){ mushafGo(1); });
  $("mushafPrev").addEventListener("click", function(){ mushafGo(-1); });

  /* beta-16: mushaf gestures — pinch zoom (for weak eyesight) with
     one-finger pan while zoomed, and a real page-turn by hand at
     natural size. The السابقة/التالية buttons keep their plain
     page change. A tap that does not travel still opens the ayah
     menu, zoomed or not (hotspots are DOM, they follow the zoom). */
  (function(){
    var pageEl = $("mushafPage");
    var pointers = {};
    var mode = null;            /* pinch | pan | flip */
    var start = null;           /* gesture start snapshot */
    var zoom = {s:1, tx:0, ty:0};
    var animating = false, suppressClickUntil = 0;
    var flip = null;            /* {delta, layer, under, shadow, angle} */

    var resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "mushaf-zoom-reset";
    resetBtn.textContent = "الحجم الطبيعي";
    resetBtn.setAttribute("aria-label", "العودة إلى حجم الصفحة الطبيعي");
    mushafView.appendChild(resetBtn);
    resetBtn.addEventListener("click", function(){ animateZoom(1, 0, 0); });

    function real(){ return pageEl.querySelector(".mushaf-real"); }
    function frame(){ return pageEl.querySelector(".mushaf-real-frame"); }
    function canGo(delta){
      if(!mushaf.surah) return false;
      var idx = mushaf.pageIdx + delta;
      return idx >= 1 && idx <= 604;
    }
    function clampPan(){
      var f = frame();
      var w = (f && f.clientWidth) || pageEl.clientWidth || 1;
      var h = (f && f.clientHeight) || pageEl.clientHeight || 1;
      zoom.tx = Math.min(0, Math.max(w - w * zoom.s, zoom.tx));
      zoom.ty = Math.min(0, Math.max(h - h * zoom.s, zoom.ty));
      if(zoom.s <= 1){ zoom.s = 1; zoom.tx = 0; zoom.ty = 0; }
    }
    function applyZoom(){
      var r = real(); if(!r) return;
      clampPan();
      r.style.transform = zoom.s > 1
        ? "translate(" + zoom.tx + "px," + zoom.ty + "px) scale(" + zoom.s + ")"
        : "";
      resetBtn.classList.toggle("show", zoom.s > 1.01);
    }
    function animateZoom(s, tx, ty){
      var from = {s:zoom.s, tx:zoom.tx, ty:zoom.ty}, t0 = null;
      function step(ts){
        if(!t0) t0 = ts;
        var k = Math.min(1, (ts - t0) / 240);
        k = 1 - Math.pow(1 - k, 3);
        zoom.s = from.s + (s - from.s) * k;
        zoom.tx = from.tx + (tx - from.tx) * k;
        zoom.ty = from.ty + (ty - from.ty) * k;
        applyZoom();
        if(k < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    /* renderMushafPage calls this so a new page starts at natural size */
    window.__mushafResetZoom = function(){
      zoom = {s:1, tx:0, ty:0};
      resetBtn.classList.remove("show");
    };

    function buildFlip(delta){
      var f = frame(), r = real();
      if(!f || !r) return null;
      var layer = document.createElement("div");
      layer.className = "mushaf-flip-layer";
      var under = null, shadow = document.createElement("div");
      shadow.className = "mushaf-flip-shadow";
      var front = document.createElement("div");
      front.className = "mushaf-flip-front";
      var back = document.createElement("div");
      back.className = "mushaf-flip-back";
      var backImg = document.createElement("img");
      backImg.alt = "";
      back.appendChild(backImg);
      if(delta > 0){
        /* next: current page turns over the right spine, the next
           page is revealed underneath */
        under = document.createElement("img");
        under.className = "mushaf-flip-under";
        window.__mushafSetImg(under, mushaf.pageIdx + 1);
        under.alt = "";
        f.insertBefore(under, r);
        addThumnCovers(f, mushaf.pageIdx + 1);
        var clone = r.cloneNode(true);
        clone.removeAttribute("id");
        clone.style.transform = "";
        /* no stale bookmark glow riding the turning page */
        clone.querySelectorAll(".bookmark-glow").forEach(function(g){ g.remove(); });
        front.appendChild(clone);
        window.__mushafSetImg(backImg, mushaf.pageIdx);
        addThumnCovers(back, mushaf.pageIdx);
        r.style.visibility = "hidden";
      }else{
        /* previous: the previous page turns in from the right over
           the current one */
        var img = document.createElement("img");
        window.__mushafSetImg(img, mushaf.pageIdx - 1);
        img.alt = "";
        front.appendChild(img);
        addThumnCovers(front, mushaf.pageIdx - 1);
        window.__mushafSetImg(backImg, mushaf.pageIdx - 1);
        addThumnCovers(back, mushaf.pageIdx - 1);
      }
      [front, back].forEach(function(face){
        var shade = document.createElement("div");
        shade.className = "mushaf-flip-shade";
        face.appendChild(shade);
        layer.appendChild(face);
      });
      f.appendChild(shadow);
      f.appendChild(layer);
      return {delta:delta, layer:layer, under:under, shadow:shadow,
              angle: delta > 0 ? 0 : 180};
    }
    function paintFlip(){
      if(!flip) return;
      var a = flip.angle;
      var lift = Math.sin(a * Math.PI / 180);
      /* paper bend: slight tilt + scale as the leaf lifts, so it
         reads as a turning page, not a rigid board */
      flip.layer.style.transform = "rotateY(" + a + "deg)";
      flip.layer.style.setProperty("--flip-shade", (lift * 0.38).toFixed(3));
      flip.shadow.style.opacity = (lift * 0.45).toFixed(3);
    }
    function clearFlip(){
      if(!flip) return;
      if(flip.under) flip.under.remove();
      flip.shadow.remove();
      flip.layer.remove();
      var r = real(); if(r) r.style.visibility = "";
      flip = null;
    }
    function settleFlip(commit){
      var delta = flip.delta;
      var target = commit ? (delta > 0 ? 180 : 0)
                          : (delta > 0 ? 0 : 180);
      var from = flip.angle, t0 = null;
      animating = true;
      function step(ts){
        if(!t0) t0 = ts;
        var k = Math.min(1, (ts - t0) / 420);
        k = 1 - Math.pow(1 - k, 3);
        if(flip){ flip.angle = from + (target - from) * k; paintFlip(); }
        if(k < 1){ requestAnimationFrame(step); return; }
        clearFlip();
        animating = false;
        if(commit){ mushafGo(delta); }
      }
      requestAnimationFrame(step);
    }

    pageEl.addEventListener("click", function(e){
      if(Date.now() < suppressClickUntil){
        e.stopPropagation(); e.preventDefault();
      }
    }, true);
    pageEl.addEventListener("dragstart", function(e){ e.preventDefault(); });
    pageEl.addEventListener("gesturestart", function(e){ e.preventDefault(); });

    function gestureDown(id, cx, cy){
      if(animating || !mushaf.surah) return;
      if(drawerWrap.classList.contains("show")) return;
      pointers[id] = {x:cx, y:cy};
      var ids = Object.keys(pointers);
      if(ids.length === 2){
        /* second finger: pinch takes over from pan/flip */
        if(flip){ clearFlip(); }
        mode = "pinch";
        var a = pointers[ids[0]], b = pointers[ids[1]];
        start = {
          dist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
          mx:(a.x + b.x) / 2, my:(a.y + b.y) / 2,
          s:zoom.s, tx:zoom.tx, ty:zoom.ty
        };
        suppressClickUntil = Date.now() + 500;
      }else if(ids.length === 1){
        mode = null;
        start = {x:cx, y:cy, t0:Date.now(),
                 tx:zoom.tx, ty:zoom.ty, w:(frame() && frame().clientWidth) || pageEl.clientWidth || 1};
      }
    }
    function gestureMove(id, cx, cy, prevent){
      if(!pointers[id] || !start) return;
      pointers[id] = {x:cx, y:cy};
      var ids = Object.keys(pointers);
      if(mode === "pinch" && ids.length >= 2){
        var a = pointers[ids[0]], b = pointers[ids[1]];
        var dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
        var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        var rect = (frame() || pageEl).getBoundingClientRect();
        var s = Math.min(4, Math.max(1, start.s * dist / start.dist));
        /* keep the page point that was under the fingers' midpoint
           under the midpoint as it moves */
        var cx = (start.mx - rect.left - start.tx) / start.s;
        var cy = (start.my - rect.top - start.ty) / start.s;
        zoom.s = s;
        zoom.tx = mx - rect.left - cx * s;
        zoom.ty = my - rect.top - cy * s;
        applyZoom();
        prevent();
        return;
      }
      if(ids.length !== 1) return;
      var dx = cx - start.x, dy = cy - start.y;
      /* claim horizontal intent early so Safari does not scroll or
         start its own back-swipe instead of the page turn */
      if(Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) prevent();
      if(!mode){
        if(zoom.s > 1.01){
          if(Math.hypot(dx, dy) < 6) return;
          mode = "pan";
          try{ pageEl.setPointerCapture(id); }catch(err){}
        }else{
          if(Math.abs(dy) > 14 && Math.abs(dy) >= Math.abs(dx)){
            start = null; return; /* vertical: not a page turn */
          }
          if(Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
          var delta = dx > 0 ? 1 : -1;
          if(!canGo(delta)){ start = null; return; }
          mode = "flip";
          flip = buildFlip(delta);
          if(!flip){ mode = null; start = null; return; }
          try{ pageEl.setPointerCapture(id); }catch(err){}
        }
      }
      if(mode === "pan"){
        zoom.tx = start.tx + dx;
        zoom.ty = start.ty + dy;
        applyZoom();
        suppressClickUntil = Date.now() + 400;
      }else if(mode === "flip" && flip){
        var p = Math.min(1, Math.abs(dx) / (start.w * 0.92));
        var deg = Math.acos(Math.max(-1, Math.min(1, 1 - 2 * p))) * 180 / Math.PI;
        flip.angle = flip.delta > 0 ? deg : 180 - deg;
        paintFlip();
        suppressClickUntil = Date.now() + 400;
      }
      prevent();
    }

    function gestureUp(id, cx, cancelled){
      var wasPinch = mode === "pinch";
      delete pointers[id];
      if(Object.keys(pointers).length > 0){
        /* one finger left after pinch: re-anchor pan from here */
        if(wasPinch){
          var id = Object.keys(pointers)[0];
          mode = zoom.s > 1.01 ? "pan" : null;
          start = {x:pointers[id].x, y:pointers[id].y, t0:Date.now(),
                   tx:zoom.tx, ty:zoom.ty, w:(frame() && frame().clientWidth) || pageEl.clientWidth || 1};
          suppressClickUntil = Date.now() + 500;
        }
        return;
      }
      if(mode === "flip" && flip && start){
        var dx = cx - start.x;
        var velocity = Math.abs(dx) / Math.max(1, Date.now() - start.t0);
        var p = Math.min(1, Math.abs(dx) / (start.w * 0.92));
        var commit = !cancelled && (p > 0.3 || (velocity > 0.5 && p > 0.12));
        suppressClickUntil = Date.now() + 500;
        settleFlip(commit);
      }else if(mode === "pinch" || mode === "pan"){
        suppressClickUntil = Date.now() + 500;
        if(zoom.s <= 1.01) animateZoom(1, 0, 0);
      }
      mode = null; start = null;
    }
    /* mouse/pen through pointer events; touch through touch events
       (iOS Safari intercepts pointer-based pinch/swipe) */
    pageEl.addEventListener("pointerdown", function(e){
      if(e.pointerType === "touch") return;
      if(e.pointerType === "mouse" && e.button !== 0) return;
      gestureDown(e.pointerId, e.clientX, e.clientY);
    });
    pageEl.addEventListener("pointermove", function(e){
      if(e.pointerType === "touch") return;
      gestureMove(e.pointerId, e.clientX, e.clientY, function(){
        if(e.cancelable) e.preventDefault();
      });
    });
    pageEl.addEventListener("pointerup", function(e){
      if(e.pointerType !== "touch") gestureUp(e.pointerId, e.clientX, false);
    });
    pageEl.addEventListener("pointercancel", function(e){
      if(e.pointerType !== "touch") gestureUp(e.pointerId, e.clientX, true);
    });
    /* desktop/laptop: mouse wheel zooms around the cursor,
       double-click toggles zoom, arrow keys turn pages
       (RTL: left = next, right = previous), Escape closes */
    function zoomAt(cx, cy, s){
      var rect = (frame() || pageEl).getBoundingClientRect();
      s = Math.min(4, Math.max(1, s));
      var px = (cx - rect.left - zoom.tx) / zoom.s;
      var py = (cy - rect.top - zoom.ty) / zoom.s;
      zoom.s = s;
      zoom.tx = cx - rect.left - px * s;
      zoom.ty = cy - rect.top - py * s;
      applyZoom();
    }
    pageEl.addEventListener("wheel", function(e){
      if(!mushaf.surah || animating) return;
      e.preventDefault();
      zoomAt(e.clientX, e.clientY, zoom.s * Math.exp(-e.deltaY * 0.0016));
      if(zoom.s <= 1.01) animateZoom(1, 0, 0);
    }, {passive:false});
    pageEl.addEventListener("dblclick", function(e){
      if(!mushaf.surah || animating) return;
      e.preventDefault();
      if(zoom.s > 1.01) animateZoom(1, 0, 0);
      else zoomAt(e.clientX, e.clientY, 2);
    });
    document.addEventListener("keydown", function(e){
      if(!mushafView.classList.contains("show")) return;
      var t = e.target;
      if(t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT")) return;
      if(e.key === "ArrowLeft"){ e.preventDefault(); mushafGo(1); }
      else if(e.key === "ArrowRight"){ e.preventDefault(); mushafGo(-1); }
      else if(e.key === "Escape"){ closeMushaf(); }
    });
    pageEl.addEventListener("touchstart", function(e){
      for(var i = 0; i < e.changedTouches.length; i++){
        var t = e.changedTouches[i];
        gestureDown("t" + t.identifier, t.clientX, t.clientY);
      }
      if(Object.keys(pointers).length >= 2 && e.cancelable) e.preventDefault();
    }, {passive:false});
    pageEl.addEventListener("touchmove", function(e){
      for(var i = 0; i < e.changedTouches.length; i++){
        var t = e.changedTouches[i];
        gestureMove("t" + t.identifier, t.clientX, t.clientY, function(){
          if(e.cancelable) e.preventDefault();
        });
      }
    }, {passive:false});
    function touchEnd(e, cancelled){
      for(var i = 0; i < e.changedTouches.length; i++){
        var t = e.changedTouches[i];
        gestureUp("t" + t.identifier, t.clientX, cancelled);
      }
    }
    pageEl.addEventListener("touchend", function(e){ touchEnd(e, false); });
    pageEl.addEventListener("touchcancel", function(e){ touchEnd(e, true); });
    /* let the ayah menu forward touches too, so a pan/pinch that
       starts on the menu still moves/zooms the page */
    window.__mushafGesture = {down:gestureDown, move:gestureMove, up:gestureUp};
  })();
  $("mushafTafsirBtn").addEventListener("click", function(){
    var t = $("mushafTafsir");
    var show = !t.classList.contains("show");
    t.classList.toggle("show", show);
    this.setAttribute("aria-pressed", show ? "true" : "false");
  });
  /* 2 Jan (Hamed): clear close button inside the tafsir sheet */
  $("mushafTafsir").addEventListener("click", function(e){
    if(!e.target.closest("#mushafTafsirClose")) return;
    this.classList.remove("show");
    $("mushafTafsirBtn").setAttribute("aria-pressed", "false");
  });
  /* Android back: drawer first, then the mushaf, then the app's own layers */
  if(window.__mataabHandleBack){
    var originalBack = window.__mataabHandleBack;
    window.__mataabHandleBack = function(){
      if(drawerWrap.classList.contains("show")){ closeDrawer(); return true; }
      if(mushafView.classList.contains("show")){ closeMushaf(); return true; }
      return originalBack();
    };
  }

  /* in reading mode a surah tap opens the mushaf page, not the ayah reader */
  $("surahArea").addEventListener("click", function(e){
    if(quranMode !== "read") return;
    var card = e.target.closest(".surah-card");
    if(!card) return;
    e.stopPropagation(); e.preventDefault();
    openMushaf(+card.getAttribute("data-surah"));
  }, true);
}


/* ---------- Ayah menu sheet: tafsir / bookmark / listen / share ---------- */
var sheetWrap = document.createElement("div");
sheetWrap.className = "pv-sheet-wrap"; sheetWrap.id = "pvSheetWrap";
sheetWrap.innerHTML = '<div class="pv-sheet-bg" id="pvSheetBg"></div>' +
  '<div class="pv-sheet" role="dialog" aria-modal="true">' +
  '<div class="pv-grab-wrap" id="pvGrabWrap"><div class="grab"></div></div>' +
  '<div id="pvSheetBody"></div></div>';
document.body.appendChild(sheetWrap);
var popupWrap = document.createElement("div");
popupWrap.className = "pv-popup-wrap"; popupWrap.id = "pvPopupWrap";
popupWrap.innerHTML = '<div class="pv-popup-bg" id="pvPopupBg"></div>' +
  '<div class="pv-popup" id="pvPopup" role="menu"><span class="pp-arrow" id="pvPopupArrow"></span>' +
  '<div id="pvPopupBody"></div></div>';
document.body.appendChild(popupWrap);
function closePopup(){
  popupWrap.classList.remove("show");
  clearAyahHighlight();
  document.querySelectorAll(".ayah-mark.selected,.ayah-rect.selected").forEach(function(b){
    b.classList.remove("selected");
  });
}
popupWrap.querySelector("#pvPopupBg").addEventListener("click", closePopup);
(function(){
  var moved = false, sx = 0, sy = 0;
  popupWrap.addEventListener("touchstart", function(e){
    if(!window.__mushafGesture) return;
    var t = e.changedTouches[0]; sx = t.clientX; sy = t.clientY; moved = false;
    for(var i = 0; i < e.changedTouches.length; i++){
      var c = e.changedTouches[i];
      window.__mushafGesture.down("t" + c.identifier, c.clientX, c.clientY);
    }
  }, {passive:true});
  popupWrap.addEventListener("touchmove", function(e){
    if(!window.__mushafGesture) return;
    var t = e.changedTouches[0];
    if(e.touches.length > 1 ||
       Math.hypot(t.clientX - sx, t.clientY - sy) > 10) moved = true;
    for(var i = 0; i < e.changedTouches.length; i++){
      var c = e.changedTouches[i];
      window.__mushafGesture.move("t" + c.identifier, c.clientX, c.clientY,
        function(){ if(e.cancelable) e.preventDefault(); });
    }
    if(moved && e.cancelable) e.preventDefault();
  }, {passive:false});
  function end(e, cancelled){
    if(!window.__mushafGesture) return;
    for(var i = 0; i < e.changedTouches.length; i++){
      var c = e.changedTouches[i];
      window.__mushafGesture.up("t" + c.identifier, c.clientX, cancelled);
    }
  }
  popupWrap.addEventListener("touchend", function(e){
    end(e, false);
    setTimeout(function(){ moved = false; }, 400);
  });
  popupWrap.addEventListener("touchcancel", function(e){ end(e, true); });
  popupWrap.addEventListener("click", function(e){
    if(moved){ e.stopPropagation(); e.preventDefault(); moved = false; }
  }, true);
})();
var popupTapStart = null;
document.addEventListener("touchstart", function(e){
  var t = e.changedTouches[0];
  popupTapStart = {x:t.clientX, y:t.clientY, n:e.touches.length};
}, true);
document.addEventListener("touchmove", function(e){
  if(!popupTapStart) return;
  var t = e.changedTouches[0];
  if(e.touches.length > 1 ||
     Math.hypot(t.clientX - popupTapStart.x, t.clientY - popupTapStart.y) > 10)
    popupTapStart = null; /* pan/pinch: menu stays open */
}, true);
document.addEventListener("click", function(e){
  if(!popupWrap.classList.contains("show")) return;
  if(e.target.closest("#pvPopup") || e.target.closest(".ayah-rect,.ayah-mark")) return;
  if(e.detail && popupTapStart === null && "ontouchstart" in window) return;
  closePopup();
}, true);
var toast = document.createElement("div");
toast.className = "pv-toast"; toast.id = "pvToast";
document.body.appendChild(toast);
var toastTimer = null;
function showToast(text){
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ toast.classList.remove("show"); }, 2600);
}
var sheetCloseTimer = null;
function openSheet(html){
  clearTimeout(sheetCloseTimer);
  var sheet = sheetWrap.querySelector(".pv-sheet");
  sheet.style.transition = ""; sheet.style.transform = "";
  $("pvSheetBody").innerHTML = html;
  sheetWrap.classList.add("show");
  sheet.scrollTop = 0;
}
function closeSheet(){
  var sheet = sheetWrap.querySelector(".pv-sheet");
  document.querySelectorAll(".ayah-mark.selected,.ayah-rect.selected").forEach(function(b){
    b.classList.remove("selected");
  });
  if(sheetAudio){ sheetAudio.pause(); sheetAudio = null; }
  if(!sheetWrap.classList.contains("show")) return;
  sheet.style.transition = "transform .28s cubic-bezier(.3,.7,.3,1)";
  sheet.style.transform = "translateY(105%)";
  clearTimeout(sheetCloseTimer);
  sheetCloseTimer = setTimeout(function(){
    sheetWrap.classList.remove("show");
    sheet.style.transition = ""; sheet.style.transform = "";
  }, 290);
}
$("pvSheetBg").addEventListener("click", closeSheet);

/* drag the grab strip (or sheet head) down to close, like a native sheet */
(function(){
  var sheet = sheetWrap.querySelector(".pv-sheet");
  var grab = $("pvGrabWrap");
  var startY = null, dy = 0, startT = 0;
  function down(e){
    startY = e.clientY; dy = 0; startT = Date.now();
    sheet.style.transition = "none";
    if(grab.setPointerCapture && e.pointerId !== undefined){
      try{ grab.setPointerCapture(e.pointerId); }catch(err){}
    }
  }
  function move(e){
    if(startY === null) return;
    dy = Math.max(0, e.clientY - startY);
    sheet.style.transform = "translateY(" + dy + "px)";
    if(dy > 4 && e.cancelable) e.preventDefault();
  }
  function up(){
    if(startY === null) return;
    var dt = Math.max(1, Date.now() - startT);
    var velocity = dy / dt;
    startY = null;
    if(dy > 90 || (dy > 36 && velocity > 0.55)){
      closeSheet();
    } else {
      sheet.style.transition = "transform .26s cubic-bezier(.22,.9,.3,1)";
      sheet.style.transform = "";
      setTimeout(function(){ sheet.style.transition = ""; }, 280);
    }
    dy = 0;
  }
  grab.addEventListener("pointerdown", down);
  grab.addEventListener("pointermove", move);
  grab.addEventListener("pointerup", up);
  grab.addEventListener("pointercancel", up);
  /* iOS Safari: direct touch handling too — pointer capture on the
     grab strip is unreliable there, which left the sheet stuck */
  grab.addEventListener("touchstart", function(e){
    var t = e.changedTouches[0];
    down({clientY:t.clientY});
    if(e.cancelable) e.preventDefault();
  }, {passive:false});
  grab.addEventListener("touchmove", function(e){
    var t = e.changedTouches[0];
    move({clientY:t.clientY, cancelable:e.cancelable,
          preventDefault:function(){ if(e.cancelable) e.preventDefault(); }});
    if(e.cancelable) e.preventDefault();
  }, {passive:false});
  grab.addEventListener("touchend", function(e){
    up(); if(e.cancelable) e.preventDefault();
  }, {passive:false});
  grab.addEventListener("touchcancel", up);
})();

/* Bookmarks saved on the old Douri mushaf carry its printed ayah
   number (printed:true, no version). Medina is Hafs-numbered, so
   convert once on first read: offset segments [fromPrinted, hafs-
   printed] per surah where Douri numbering differs from Hafs. */
var DOURI_OFFSETS = {"1":[[1,1],[7,0]],"2":[[1,0],[2,1],[197,2],[218,1],[219,2],[256,1]],"3":[[1,0],[2,1],[4,0],[49,1],[92,0]],"4":[[1,0],[45,1]],"5":[[1,0],[2,-1],[17,-2]],"6":[[1,0],[2,-1],[68,0],[74,-1],[163,-2]],"7":[[1,0],[2,1],[29,2],[37,1],[137,0]],"8":[[1,0],[43,-1]],"9":[[1,0],[71,-1]],"11":[[1,0],[55,1],[86,0],[119,1]],"13":[[1,0],[6,-1],[18,-2],[26,-1]],"14":[[1,0],[2,-1],[7,-2],[12,-3],[28,-2]],"17":[[1,0],[108,1]],"18":[[1,0],[33,1],[84,2],[88,3],[90,4],[100,5]],"19":[[1,0],[2,1],[75,0]],"20":[[1,0],[2,1],[39,0],[42,1],[78,2],[85,1],[88,0],[89,1],[92,2],[105,3],[121,2],[130,1]],"21":[[1,0],[67,1]],"22":[[1,0],[20,2]],"23":[[1,0],[46,-1]],"24":[[1,0],[37,1],[43,2]],"26":[[1,0],[2,1],[49,0]],"27":[[1,0],[34,-1],[46,-2]],"28":[[1,0],[2,1],[23,0]],"29":[[1,0],[2,1],[29,0]],"30":[[1,0],[2,1],[55,0]],"31":[[1,0],[2,1]],"32":[[1,0],[2,1],[10,0]],"36":[[1,0],[2,1]],"38":[[1,0],[2,1],[84,2]],"39":[[1,0],[4,-1],[13,0],[15,1],[17,2],[19,1],[36,2],[38,3]],"40":[[1,0],[2,1],[18,0],[74,1]],"41":[[1,0],[2,1]],"42":[[1,0],[2,2],[31,3]],"43":[[1,0],[2,1],[52,0]],"44":[[1,0],[2,1],[34,2],[44,3]],"45":[[1,0],[2,1]],"46":[[1,0],[2,1]],"47":[[1,0],[5,-1]],"52":[[1,0],[2,1],[13,2]],"53":[[1,0],[29,1]],"55":[[1,0],[2,1],[3,2],[34,1]],"56":[[1,0],[9,-1],[11,-2],[28,-1],[29,-2],[44,-3]],"57":[[1,0],[14,1]],"65":[[1,0],[3,1],[10,0]],"67":[[1,0],[10,-1]],"69":[[1,0],[2,1],[25,0]],"71":[[1,0],[24,-1],[27,-2]],"75":[[1,0],[17,1]],"79":[[1,0],[38,1]],"86":[[1,0],[16,1]],"89":[[1,0],[16,-1],[18,-2],[26,-3]],"91":[[1,0],[15,-1]],"96":[[1,0],[16,-1]],"101":[[1,0],[2,1]],"106":[[1,0],[5,-1]]};
function loadBookmark(){
  var bm = null;
  try{ bm = JSON.parse(localStorage.getItem("pv_bookmark") || "null"); }catch(e){ return null; }
  if(bm && bm.printed && !bm.v){
    var pts = DOURI_OFFSETS[bm.surah] || [], off = 0;
    pts.forEach(function(pt){ if(bm.ayah >= pt[0]) off = pt[1]; });
    bm = {surah: bm.surah, ayah: bm.ayah + off, printed: true, v: 2, at: bm.at || Date.now()};
    try{ localStorage.setItem("pv_bookmark", JSON.stringify(bm)); }catch(e){}
  }
  return bm;
}
/* The bookmark card in the Quran section follows the mushaf
   bookmark (pv_bookmark), so returning is one visible tap:
   «أكمل من حيث توقفت — سورة كذا، الآية كذا». */
window.__mataabBookmarkCard = function(){
  var card = document.getElementById("bookmarkCard");
  if(!card) return;
  var bm = loadBookmark();
  if(bm && window.QURAN_DATA && window.QURAN_DATA[bm.surah - 1]){
    var where = document.getElementById("bookmarkWhere");
    var name = window.QURAN_DATA[bm.surah - 1].name.replace(/^(?:سُورَةُ|سورة)\s+/, "");
    if(where) where.textContent = "سورة " + name + " — الآية " +
      String(bm.ayah).replace(/\d/g, function(d){ return "٠١٢٣٤٥٦٧٨٩"[d]; });
    card.classList.add("show");
  } else if(bm){
    card.classList.add("show");
  } else {
    var old = null;
    try{ old = JSON.parse(localStorage.getItem("nur_bookmark") || "null"); }catch(e){}
    if(old && window.QURAN_DATA && window.QURAN_DATA[old.surah - 1]){
      var w2 = document.getElementById("bookmarkWhere");
      if(w2) w2.textContent = cleanSurahName(window.QURAN_DATA[old.surah - 1].name) +
        " — الآية " + String(old.ayah).replace(/\d/g, function(d){ return "٠١٢٣٤٥٦٧٨٩"[d]; });
      card.classList.add("show");
    } else card.classList.remove("show");
  }
};
document.addEventListener("click", function(e){
  var card = e.target.closest ? e.target.closest("#bookmarkCard") : null;
  if(!card) return;
  var pv = loadBookmark();
  var oldBm = null;
  try{ oldBm = JSON.parse(localStorage.getItem("nur_bookmark") || "null"); }catch(err){}
  if(pv && window.__mataabOpenBookmark){
    e.stopPropagation(); e.preventDefault();
    window.__mataabOpenBookmark();
  } else if(oldBm && window.__mataabOpenMushaf){
    e.stopPropagation(); e.preventDefault();
    window.__mataabOpenMushaf(oldBm.surah, oldBm.ayah);
  }
}, true);
if(document.readyState === "loading")
  document.addEventListener("DOMContentLoaded", window.__mataabBookmarkCard);
else window.__mataabBookmarkCard();

var TAFSIRS = [
  {id:"muyassar", name:"التفسير الميسر"},
  {id:"ar.jalalayn", name:"تفسير الجلالين"},
  {id:"ar.waseet", name:"التفسير الوسيط"},
  {id:"ar.baghawi", name:"تفسير البغوي"},
  {id:"ar.qurtubi", name:"تفسير القرطبي"}
];
var tafsirCache = {};
function fetchTafsir(edition, globalNum){
  var key = edition + ":" + globalNum;
  if(tafsirCache[key]) return Promise.resolve(tafsirCache[key]);
  var sample = window.PV_TAFSIR_SAMPLE && window.PV_TAFSIR_SAMPLE[edition];
  if(sample && sample[globalNum]){
    tafsirCache[key] = sample[globalNum];
    return Promise.resolve(sample[globalNum]);
  }
  return fetch("https://api.alquran.cloud/v1/ayah/" + globalNum + "/" + edition)
    .then(function(r){ return r.json(); })
    .then(function(d){
      tafsirCache[key] = d.data.text;
      return d.data.text;
    });
}

var sheetAudio = null;
var ICONS = {
  tafsir:'<img class="pp-icon-img" src="data:image/png;base64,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" alt="" aria-hidden="true">',
  bookmark:'<img class="pp-icon-img" src="data:image/png;base64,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" alt="" aria-hidden="true">',
  listen:'<img class="pp-icon-img" src="data:image/png;base64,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" alt="" aria-hidden="true">',
  share:'<img class="pp-icon-img" src="data:image/png;base64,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" alt="" aria-hidden="true">'
};

function ayahText(s, ayah){
  ayah = Math.max(1, Math.min(ayah, s.ayahs.length));
  var t = s.ayahs[ayah - 1];
  if(ayah === 1 && s.n !== 1 && s.n !== 9){
    var w = t.split(/\s+/);
    if(w.length > 4) t = w.slice(4).join(" ");
  }
  return t;
}
function ayahRef(s, ayah){ return cleanSurahName(s.name) + " — الآية " + arN(ayah); }


/* Highlight over the WHOLE tapped ayah, first line to last.
   Painted on the ayah's own segment buttons (class "hl") rather
   than separate overlay divs: on Hamed's iPhone Safari the overlay
   divs for the upper segments never painted, so a long ayah
   (Al-Baqarah 61, page 9) showed only its last lines washed.
   The segment buttons already sit exactly on the ayah text. */
function clearAyahHighlight(){
  document.querySelectorAll(".ayah-highlight").forEach(function(el){ el.remove(); });
  document.querySelectorAll(".ayah-rect.hl").forEach(function(el){
    el.classList.remove("hl");
  });
}
function drawAyahHighlight(btn, keep){
  if(!keep) clearAyahHighlight();
  if(!btn || !btn.classList.contains("ayah-rect")) return;
  var host = btn.parentElement;
  if(!host) return;
  var sn = btn.getAttribute("data-surah"), ayah = btn.getAttribute("data-ayah");
  host.querySelectorAll('.ayah-rect[data-surah="' + sn + '"][data-ayah="' + ayah + '"]')
    .forEach(function(r){ r.classList.add("hl"); });
}

function openAyahMenu(s, ayah, btn){
  /* beta-16: a tap inside the mushaf carries the printed Douri
     number; tafsir/audio/text resolve through the Hafs mapping,
     while bookmark/share/ref keep the printed number he sees. */
  var printed = (btn && btn.classList.contains("ayah-rect")) ? ayah : null;
  var hafsAyah = printed ? window.__printedToHafs(s.n, printed) : ayah;
  document.querySelectorAll(".ayah-mark.selected,.ayah-rect.selected").forEach(function(b){
    b.classList.remove("selected");
  });
  if(btn) btn.classList.add("selected");
  drawAyahHighlight(btn);
  $("pvPopupBody").innerHTML =
    '<button type="button" id="amTafsir"><span class="pp-icon">' + ICONS.tafsir + '</span>التفسير</button>' +
    '<button type="button" id="amBookmark"><span class="pp-icon">' + ICONS.bookmark + '</span>العلامة المرجعية</button>' +
    '<button type="button" id="amListen"><span class="pp-icon">' + ICONS.listen + '</span>الاستماع للآيات</button>' +
    '<button type="button" id="amShare"><span class="pp-icon">' + ICONS.share + '</span>المشاركة</button>';
  popupWrap.classList.add("show");
  var popup = $("pvPopup"), arrow = $("pvPopupArrow");
  var pw = popup.offsetWidth, ph = popup.offsetHeight;
  var r = btn ? btn.getBoundingClientRect() : {left: innerWidth/2, bottom: innerHeight/3, width: 0};
  var cx = r.left + r.width / 2;
  var left = Math.max(10, Math.min(cx - pw / 2, innerWidth - pw - 10));
  var top = r.bottom + 14;
  if(top + ph > innerHeight - 110) top = Math.max(10, r.top - ph - 14);
  popup.style.left = left + "px";
  popup.style.top = top + "px";
  arrow.style.left = Math.max(14, Math.min(cx - left - 9, pw - 32)) + "px";
  $("amTafsir").addEventListener("click", function(){ closePopup(); openTafsirSheet(s, hafsAyah, printed); });
  $("amBookmark").addEventListener("click", function(){
    var cur = loadBookmark();
    var removing = !!(cur && cur.surah === s.n && cur.ayah === ayah &&
                      !!cur.printed === !!printed);
    try{
      if(removing) localStorage.removeItem("pv_bookmark");
      else localStorage.setItem("pv_bookmark", JSON.stringify(
        {surah:s.n, ayah:ayah, printed:!!printed, v:2, at:Date.now()}));
    }catch(e){}
    if(window.__mataabBookmarkCard) window.__mataabBookmarkCard();
    closePopup();
    document.querySelectorAll(".ayah-mark.bookmarked").forEach(function(b){
      b.classList.remove("bookmarked");
    });
    document.querySelectorAll(".bookmark-glow").forEach(function(g){ g.remove(); });
    if(!removing && btn && btn.classList.contains("ayah-rect") && btn.parentElement){
      var host2 = btn.parentElement;
      var segs = host2.querySelectorAll(
        '.ayah-rect[data-surah="' + s.n + '"][data-ayah="' + ayah + '"]');
      var lastSeg = segs[segs.length - 1];
      if(lastSeg){
        var glow2 = document.createElement("div");
        glow2.className = "bookmark-glow";
        glow2.setAttribute("aria-hidden", "true");
        /* exact segment bounds from the data, so the glow centres
           on the printed ayah-number marker itself */
        var gp2 = window.__bookmarkGlowPos(
          parseFloat(lastSeg.getAttribute("data-x")),
          parseFloat(lastSeg.getAttribute("data-y")),
          parseFloat(lastSeg.getAttribute("data-h")));
        glow2.style.left = gp2.x + "%";
        glow2.style.top = gp2.y + "%";
        host2.appendChild(glow2);
      }
    }
    showToast(removing ? "أُزيلت العلامة من " + ayahRef(s, ayah)
                       : "حُفظت العلامة عند " + ayahRef(s, ayah));
  });
  $("amListen").addEventListener("click", function(){ closePopup(); openListenSheet(s, hafsAyah, printed); });
  $("amShare").addEventListener("click", function(){ closePopup(); openShareSheet(s, ayah, hafsAyah); });
  prewarmShareImage(s, ayah);
}

function openTafsirSheet(s, ayah, printed){
  var globalNum = s.start + ayah - 1;
  var ptext = null; /* Medina printed text = Hafs text */
  openSheet(
    '<h3>تفسير ' + esc(ayahRef(s, printed || ayah)) + '</h3>' +
    '<div class="sheet-ayah">' + esc(ptext || ayahText(s, ayah)) + '</div>' +
    '<div class="sheet-ref">اختر التفسير</div>' +
    '<div class="sheet-chips" id="tafsirChips">' +
      TAFSIRS.map(function(t, i){
        return '<button class="chip" type="button" data-tafsir="' + t.id +
          '" aria-pressed="' + (i === 0) + '">' + t.name + '</button>';
      }).join("") +
    '</div>' +
    '<div class="tafsir-body" id="tafsirBody"></div>');
  function show(edition){
    var body = $("tafsirBody");
    if(edition === "muyassar"){
      body.textContent = s.tafsir[Math.min(ayah, s.ayahs.length) - 1] || "";
      return;
    }
    body.textContent = "جار تحميل التفسير…";
    fetchTafsir(edition, globalNum).then(function(text){
      if($("tafsirBody") === body) body.textContent = text;
    }).catch(function(){
      if($("tafsirBody") === body)
        body.textContent = "هذا التفسير يحتاج إلى اتصال بالإنترنت، حاول مرة أخرى وأنت متصل.";
    });
  }
  $("tafsirChips").querySelectorAll(".chip").forEach(function(c){
    c.addEventListener("click", function(){
      $("tafsirChips").querySelectorAll(".chip").forEach(function(x){
        x.setAttribute("aria-pressed", x === c ? "true" : "false");
      });
      show(c.getAttribute("data-tafsir"));
    });
  });
  show("muyassar");
}

function openListenSheet(s, ayah, printed){
  /* Hamed: all sheikhs in front of the user; choosing one plays the
     ayah in his voice at once — no "listen" button underneath. */
  var globalNum = s.start + ayah - 1;
  var playingId = null;
  openSheet(
    '<h3>الاستماع للآيات</h3>' +
    '<div class="sheet-ref">' + esc(ayahRef(s, printed || ayah)) + '</div>' +
    '<div class="sheet-ayah">' + esc(ayahText(s, ayah)) + '</div>' +
    '<div class="sheet-ref">اختر الشيخ وستُقرأ الآية بصوته مباشرة</div>' +
    '<div class="sheet-chips" id="reciterChips">' +
      RECITERS.filter(function(r){ return !r.surahOnly; }).map(function(r){
        return '<button class="chip chip-reciter" type="button" data-reciter="' + r.id +
          '" aria-pressed="false">' +
          (r.photo ? '<img class="chip-photo" src="' + reciterPhoto(r) + '" alt="" loading="lazy">' : '') +
          esc(r.name) + '</button>';
      }).join("") +
    '</div>' +
    '<div class="listen-status" id="listenStatus"></div>');
  function setStatus(t){ var el = $("listenStatus"); if(el) el.textContent = t; }
  $("reciterChips").querySelectorAll(".chip").forEach(function(c){
    c.addEventListener("click", function(){
      var id = c.getAttribute("data-reciter");
      var name = c.textContent;
      if(playingId === id && sheetAudio && !sheetAudio.paused){
        sheetAudio.pause();
        playingId = null;
        c.setAttribute("aria-pressed", "false");
        setStatus("");
        return;
      }
      $("reciterChips").querySelectorAll(".chip").forEach(function(x){
        x.setAttribute("aria-pressed", x === c ? "true" : "false");
      });
      var prevReciter = window.reciter;
      window.reciter = id;
      var url = audioUrl(globalNum, s.n, ayah);
      window.reciter = prevReciter;
      if(sheetAudio) sheetAudio.pause();
      sheetAudio = new Audio(url);
      playingId = id;
      setStatus("تُقرأ بصوت " + name + "… اضغط عليه مرة أخرى للإيقاف");
      sheetAudio.play().catch(function(){
        playingId = null;
        c.setAttribute("aria-pressed", "false");
        setStatus("");
        showToast("التلاوة تحتاج إلى اتصال بالإنترنت");
      });
      sheetAudio.onended = function(){
        if(playingId === id){ playingId = null; c.setAttribute("aria-pressed", "false"); setStatus(""); }
      };
    });
  });
}

/* rectangular share image (1350x900): the ayah cropped from the ornamented Medina page
   itself (exact ayah rectangles), framed, small Mataab logo in corner */
var __shareCropCache = {};
function ayahPageCrops(s, ayah){
  /* one crop per line segment of the ayah, keeping each segment's
     horizontal offset inside the text block so the shared image
     reads like the mushaf lines themselves.
     2 Jan (Hamed: share image is slow to appear): scan only this
     surah's own page range instead of all 604 pages, and cache. */
  var MD = window.MUSHAF_MEDINA;
  if(!MD || !MD.pages) return [];
  var cacheKey = s.n + ":" + ayah;
  if(__shareCropCache[cacheKey]) return __shareCropCache[cacheKey];
  var segs = [];
  var pageKeys;
  if(MD.starts && MD.ends && MD.starts[s.n] != null && MD.ends[s.n] != null){
    pageKeys = [];
    for(var pk = MD.starts[s.n]; pk <= MD.ends[s.n]; pk++) pageKeys.push(String(pk));
  }else{
    pageKeys = Object.keys(MD.pages);
  }
  pageKeys.forEach(function(k){
    var idx = +k;
    var pageRects = [];
    (MD.pages[k] || []).forEach(function(entry){
      entry[2].forEach(function(r){ pageRects.push(r); });
    });
    var blockL = Math.min.apply(null, pageRects.map(function(r){ return r[0]; }));
    var blockR = Math.max.apply(null, pageRects.map(function(r){ return r[0] + r[2]; }));
    (MD.pages[k] || []).forEach(function(entry){
      if(entry[0] !== s.n || entry[1] !== ayah) return;
      entry[2].forEach(function(r, ri){
        /* marker-only sliver segments (width ~0 at a line end)
           carry no text — never draw them in the share image */
        if(r[2] < 1) return;
        var last = ri === entry[2].length - 1;
        var shift = (window.__pvRectShift && ri === 0)
          ? (window.__pvRectShift[s.n] || 0) : 0;
        var rr = r;
        if(shift && ayah === 2) rr = [r[0], r[1], r[2] + shift, r[3]];
        else if(shift && ayah === 1) rr = [r[0] + shift, r[1], r[2] - shift, r[3]];
        /* beta-8: a segment sharing its line with another ayah is
           clamped at the shared boundary — the old 1.7% left
           extension (meant for the ayah marker) cut into the next
           ayah's first word (Al-Baqarah 27 showed «كيف» from 28).
           No word, or part of a word, from a neighbouring ayah may
           enter the share image, on any page. */
        var x0 = rr[0] - (last ? 1.7 : 0.25);
        var x1 = rr[0] + rr[2] + 0.25;
        (MD.pages[k] || []).forEach(function(other){
          if(other[0] === s.n && other[1] === ayah) return;
          other[2].forEach(function(or){
            if(Math.abs(or[1] - rr[1]) > 1) return; /* different line */
            var oRight = or[0] + or[2];
            if(oRight <= rr[0] + 0.01) x0 = Math.max(x0, oRight + 0.06);
            if(or[0] >= rr[0] + rr[2] - 0.01) x1 = Math.min(x1, or[0] - 0.06);
          });
        });
        segs.push({page: idx,
          /* clamp inside the text block so the page frame lines
             never appear in the shared image */
          x0: Math.max(blockL + 0.12, x0),
          y0: Math.max(0, rr[1] - 0.15),
          x1: Math.min(blockR - 0.12, x1),
          y1: Math.min(100, rr[1] + rr[3] + 0.15),
          relX: rr[0], relW: rr[2], relY: rr[1], relH: rr[3], last: last});
      });
    });
  });
  segs.sort(function(a, b){ return a.page - b.page || a.y0 - b.y0; });
  __shareCropCache[cacheKey] = segs;
  return segs;
}
var __shareImgCache = {};
function loadImg(src){
  /* 2 Jan: cache decoded images — a long ayah's segments all sit
     on the same page, and each segment used to decode that page
     image again from scratch. */
  if(!src) return Promise.resolve(null);
  if(__shareImgCache[src]) return __shareImgCache[src];
  __shareImgCache[src] = new Promise(function(resolve){
    var img = new Image();
    img.onload = function(){ resolve(img); };
    img.onerror = function(){ resolve(null); };
    img.src = src;
  });
  return __shareImgCache[src];
}

/* Share cleanup (Hamed, 2026-12-25: Al-Baqarah 3's share carried a
   triangle of the page frame under the ayah marker, with cut bits
   at the sides). A plain rectangular crop of an ornamented page
   always catches frame corners, the neighbouring ayah's edge and
   the lines above/below. So each segment is analysed in a slightly
   wider window, its ink split into connected components, and only
   the components that belong to this ayah are kept: frame/ornament
   pieces, neighbour words and adjacent-line tips are dropped,
   while the ayah text and its printed number marker stay whole
   (the output box grows to fit kept ink, so the marker and tall
   letters are never clipped). Rules tuned and audited over all
   12,819 segments of the mushaf. */
function cleanSharePiece(img, c){
  var IW = img.naturalWidth, IH = img.naturalHeight;
  /* Printed pages 1-2 (Al-Fatiha / opening Al-Baqarah) sit in the
     narrow ornamented frame: their glyphs are smaller and the scan
     ink is far lighter and more spread out than the rest of the
     mushaf (median ink luminance ~131 vs ~82 on page 3), so the
     normal alpha curve erodes them into faint broken strokes when
     the share image upscales the crop (Hamed, 2026-12-27: share
     from the first two pages is not clear like the rest). Keep
     more of the grey fringe as ink on those two pages only. */
  var strongInk = c.page <= 2;
  var ex0 = c.x0 - (c.last ? 3.5 : 1.2), ey0 = c.y0 - 0.9;
  var ex1 = c.x1 + 1.2, ey1 = c.y1 + 0.9;
  var X0 = Math.round(ex0 / 100 * IW), Y0 = Math.round(ey0 / 100 * IH);
  var X1 = Math.round(ex1 / 100 * IW), Y1 = Math.round(ey1 / 100 * IH);
  var w = X1 - X0, h = Y1 - Y0;
  var cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  var cx2 = cv.getContext("2d");
  cx2.drawImage(img, X0, Y0, w, h, 0, 0, w, h);
  var id = cx2.getImageData(0, 0, w, h), d = id.data;
  var lum = new Float32Array(w * h), ink = new Uint8Array(w * h);
  for(var i = 0; i < w * h; i++){
    lum[i] = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3;
    ink[i] = lum[i] < (strongInk ? 185 : 150) ? 1 : 0;
  }
  /* connected components, 8-connectivity, union-find */
  var lab = new Int32Array(w * h), parent = [0];
  function find(a){ while(parent[a] !== a){ parent[a] = parent[parent[a]]; a = parent[a]; } return a; }
  var x, y, idx;
  for(y = 0; y < h; y++) for(x = 0; x < w; x++){
    idx = y * w + x;
    if(!ink[idx]) continue;
    var best = 0;
    var nb = [[x-1,y],[x-1,y-1],[x,y-1],[x+1,y-1]];
    for(var k = 0; k < 4; k++){
      var nx = nb[k][0], ny = nb[k][1];
      if(nx < 0 || nx >= w || ny < 0) continue;
      var nl = lab[ny * w + nx];
      if(nl && (!best || nl < best)) best = nl;
    }
    if(!best){ best = parent.length; parent.push(best); }
    lab[idx] = best;
    for(var k2 = 0; k2 < 4; k2++){
      var nx2 = nb[k2][0], ny2 = nb[k2][1];
      if(nx2 < 0 || nx2 >= w || ny2 < 0) continue;
      var nl2 = lab[ny2 * w + nx2];
      if(nl2){ var ra = find(best), rb = find(nl2); if(ra !== rb) parent[Math.max(ra, rb)] = Math.min(ra, rb); }
    }
  }
  var zx0 = (c.x0 - ex0) / 100 * IW, zx1 = (c.x1 - ex0) / 100 * IW;
  var zy0 = (c.relY - 0.55 - ey0) / 100 * IH, zy1 = (c.relY + c.relH + 0.55 - ey0) / 100 * IH;
  var oy0 = (c.y0 - ey0) / 100 * IH, oy1 = (c.y1 - ey0) / 100 * IH;
  var stats = {};
  for(y = 0; y < h; y++) for(x = 0; x < w; x++){
    idx = y * w + x;
    if(!lab[idx]) continue;
    var root = find(lab[idx]); lab[idx] = root;
    var st = stats[root];
    if(!st) st = stats[root] = {area:0, inz:0, sx:0, sy:0, bx0:x, bx1:x+1, by0:y, by1:y+1};
    st.area++; st.sx += x; st.sy += y;
    if(x >= zx0 && x < zx1 && y >= zy0 && y < zy1) st.inz++;
    if(x < st.bx0) st.bx0 = x; if(x + 1 > st.bx1) st.bx1 = x + 1;
    if(y < st.by0) st.by0 = y; if(y + 1 > st.by1) st.by1 = y + 1;
  }
  function markerLike(st, wide){
    var cxm = st.sx / st.area, cym = st.sy / st.area;
    return c.last && st.bx1 - st.bx0 >= 17 && st.bx1 - st.bx0 <= 27 &&
      st.by1 - st.by0 >= 28 && st.by1 - st.by0 <= 40 &&
      cym >= zy0 && cym < zy1 && st.bx1 <= zx0 + (wide ? 40 : 26) &&
      (wide || st.bx0 < zx0 + 6) && st.by0 <= zy0 + 24 && st.by1 >= zy1 - 18;
  }
  var markerBox = null;
  Object.keys(stats).forEach(function(key){
    var st = stats[key];
    if(markerLike(st, true) && (!markerBox || st.area > markerBox.area)) markerBox = st;
  });
  var keepLab = {}, keptBoxes = [];
  Object.keys(stats).forEach(function(key){
    var st = stats[key], area = st.area;
    var frac = st.inz / area, cxm = st.sx / area, cym = st.sy / area;
    var edgeL = st.bx0 === 0, edgeR = st.bx1 === w, edgeT = st.by0 === 0, edgeB = st.by1 === h;
    var ml = markerLike(st, false);
    if(area <= 2) return;
    /* anything wholly left of the ayah marker is the next ayah */
    if(markerBox && st.bx1 <= markerBox.bx0 + 2 && area >= 10) return;
    /* wide flat ornament bar under the line (next surah's frame) */
    if(st.bx1 - st.bx0 > 180 && st.by1 - st.by0 <= 22 && st.by0 > zy0 + 30) return;
    if((edgeL || edgeR || edgeT || edgeB) && frac < 0.45 && !ml) return;
    if(edgeT && frac < 0.75 && st.by1 < zy0 + 16) return;
    if(edgeB && frac < 0.75 && st.by0 > zy1 - 16) return;
    if((edgeL || edgeR) && frac < 0.75 && !ml && (st.bx1 < zx0 + 14 || st.bx0 > zx1 - 14)) return;
    if(st.by1 < zy0 + 2 || st.by0 > zy1 - 2) return;
    /* small dots/fragments touching the expanded crop's top or
       bottom edge are the neighbouring lines' diacritics/tops
       (At-Tawba 129 showed dots under the ayah) — never keep them */
    if(edgeB && area <= 60 && st.by0 > oy1 - 6 && !ml) return;
    if(edgeT && area <= 60 && st.by1 < oy0 + 6 && !ml) return;
    if(st.by0 < oy0 && st.by1 - oy0 <= 14 && frac < 0.85 && !ml) return;
    if(st.by1 > oy1 && oy1 - st.by0 <= 14 && frac < 0.85 && !ml) return;
    var smallNear = area <= 45 && st.bx0 >= zx0 - 2 && st.bx1 <= zx1 + 2 &&
      st.by0 >= oy0 - 2 && st.by1 <= oy1 + 2;
    if(frac >= 0.5 || ml ||
       (cxm >= zx0 - 14 && cxm < zx1 + 4 && cym >= zy0 && cym < zy1 && frac >= 0.25) ||
       smallNear){
      keepLab[key] = true;
      if(area >= 60 || ml) keptBoxes.push(st);
    }
  });
  var keep = new Uint8Array(w * h);
  for(i = 0; i < w * h; i++) if(lab[i] && keepLab[lab[i]]) keep[i] = 1;
  /* output box: the segment crop, grown to fit kept ink whole */
  var ox0 = Math.round((c.x0 - ex0) / 100 * IW), oy0i = Math.round(oy0);
  var ox1 = Math.round((c.x1 - ex0) / 100 * IW), oy1i = Math.round(oy1);
  keptBoxes.forEach(function(st){
    ox0 = Math.min(ox0, st.bx0); oy0i = Math.min(oy0i, st.by0);
    ox1 = Math.max(ox1, st.bx1); oy1i = Math.max(oy1i, st.by1);
  });
  var ow = Math.max(2, ox1 - ox0), oh = Math.max(2, oy1i - oy0i);
  var out = document.createElement("canvas"); out.width = ow; out.height = oh;
  var octx = out.getContext("2d");
  var oid = octx.createImageData(ow, oh), od = oid.data;
  for(y = 0; y < oh; y++) for(x = 0; x < ow; x++){
    var gx = ox0 + x, gy = oy0i + y, gi = gy * w + gx;
    /* keep the anti-aliased fringe around kept ink */
    var near = keep[gi] ||
      (gx > 0 && keep[gi - 1]) || (gx < w - 1 && keep[gi + 1]) ||
      (gy > 0 && keep[gi - w]) || (gy < h - 1 && keep[gi + w]);
    var a = strongInk ? (208 - lum[gi]) / 95 : (162 - lum[gi]) / 72;
    a = a <= 0 ? 0 : a >= 1 ? 1 : Math.pow(a, strongInk ? 0.8 : 1.2);
    var oi = (y * ow + x) * 4;
    od[oi] = 43; od[oi + 1] = 30; od[oi + 2] = 18;
    od[oi + 3] = near ? Math.round(a * 255) : 0;
  }
  octx.putImageData(oid, 0, 0);
  return {canvas: out, sw: ow, sh: oh, outX0: ex0 + ox0 / IW * 100};
}

function drawShareImage(s, ayah){
  var crops = ayahPageCrops(s, ayah);
  var pageLoads = crops.map(function(c){
    return window.__mushafPageData(c.page).then(loadImg);
  });
  var fontReady = (document.fonts && document.fonts.load)
    ? document.fonts.load("64px 'AlQalam'").catch(function(){})
    : Promise.resolve();
  return Promise.all(pageLoads.concat([loadImg(window.PV_LOGO || "assets/mataab-logo.png"), loadImg(window.PV_SHARE_BAND || ""), fontReady]))
    .then(function(imgs){
      var logo = imgs[crops.length];
      var bandImg = imgs[crops.length + 1];
      /* long ayat get a taller card so the text stays large
         and clear instead of shrinking into the 900px frame */
      var W = 1350, H = crops.length > 6 ? 1500 : crops.length > 4 ? 1150 : 900;
      var cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      var ctx = cv.getContext("2d");
      /* Hamed's reference design: flat cream ground, an ornate
         band across the top carrying the surah name, then the
         ayah large with its printed marker (he asked on
         2026-12-26 to remove the basmala line under the band).
         The surah name lives in the band only (he objected to it
         appearing twice); the bottom carries the ayah number. */
      ctx.fillStyle = "#f7ecd9"; ctx.fillRect(0, 0, W, H);
      ctx.textAlign = "center"; ctx.direction = "rtl";
      var bandX = 64, bandY = 52, bandW = W - 128, bandH = 140;
      var ink = "#8a5f2c";
      /* ornate band taken from surahquran.com's ayah image, exactly
         as Hamed asked (2026-12-26: the hand-drawn simplification
         read as an eye and was not their ornament). The centre
         cartouche is blank in the asset; the surah name is drawn
         into it below. */
      if(bandImg){
        ctx.drawImage(bandImg, bandX, bandY, bandW, bandH);
      }else{
        ctx.strokeStyle = ink; ctx.lineWidth = 3;
        if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(bandX, bandY, bandW, bandH, 16); ctx.stroke(); }
        else ctx.strokeRect(bandX, bandY, bandW, bandH);
        ctx.lineWidth = 1.4;
        if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(bandX + 9, bandY + 9, bandW - 18, bandH - 18, 11); ctx.stroke(); }
        else ctx.strokeRect(bandX + 9, bandY + 9, bandW - 18, bandH - 18);
      }
      ctx.fillStyle = "#241a10";
      var nameSize = 76;
      ctx.font = nameSize + "px 'AlQalam', Amiri, serif";
      while(ctx.measureText(cleanSurahName(s.name)).width > 400 && nameSize > 40){
        nameSize -= 4;
        ctx.font = nameSize + "px 'AlQalam', Amiri, serif";
      }
      ctx.fillText(cleanSurahName(s.name), W / 2, bandY + bandH / 2 + nameSize * 0.38);

      var pieces = [];
      crops.forEach(function(c, i){
        var img = imgs[i];
        if(!img) return;
        var cleaned = null;
        try{ cleaned = cleanSharePiece(img, c); }catch(e){}
        if(cleaned){
          pieces.push({img: img, canvas: cleaned.canvas, page: c.page,
            sw: cleaned.sw, sh: cleaned.sh, outX0: cleaned.outX0,
            relX: c.relX, relW: c.relW});
        }else{
          pieces.push({img: img, canvas: null, page: c.page,
            sx: c.x0 / 100 * img.naturalWidth, sy: c.y0 / 100 * img.naturalHeight,
            sw: (c.x1 - c.x0) / 100 * img.naturalWidth,
            sh: (c.y1 - c.y0) / 100 * img.naturalHeight,
            outX0: c.x0, relX: c.relX, relW: c.relW});
        }
      });

      if(pieces.length){
        /* text block spans relX..relX+relW across segments; lay the
           segments out at their mushaf offsets, blended into the
           cream ground (multiply) so no crop edges show */
        var blockL = Math.min.apply(null, pieces.map(function(p){ return p.relX; }));
        var blockR = Math.max.apply(null, pieces.map(function(p){ return p.relX + p.relW; }));
        var ayahTop = 262;
        var maxW = W - 180, maxH = H - ayahTop - 132, gap = 10;
        /* cap the upscale so short ayat stay sharp instead of
           blowing a small crop up into a pixelated giant. Pages
           1-2 cap lower still: their narrow text block otherwise
           hits the 4.2 cap and the small light glyphs blur. */
        var firstPages = crops.every(function(c){ return c.page <= 2; });
        var scale = Math.min(firstPages ? 3.3 : 4.2,
          maxW / ((blockR - blockL) / 100 * pieces[0].img.naturalWidth));
        var sumH = pieces.reduce(function(a, p){ return a + p.sh; }, 0);
        if(sumH * scale + gap * (pieces.length - 1) > maxH){
          scale = (maxH - gap * (pieces.length - 1)) / sumH;
        }
        var totalH = sumH * scale + gap * (pieces.length - 1);
        var blockW = (blockR - blockL) / 100 * pieces[0].img.naturalWidth * scale;
        var originX = (W - blockW) / 2;
        var y = ayahTop + Math.max(0, (H - 132 - ayahTop - totalH) / 2);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        pieces.forEach(function(p){
          var w = p.sw * scale, h = p.sh * scale;
          var x = originX + (p.relX - blockL) / 100 * p.img.naturalWidth * scale -
                  (p.outX0 - p.relX) / 100 * p.img.naturalWidth * scale;
          x = Math.max(64, Math.min(x, W - 64 - w));
          if(p.canvas){
            /* ink already extracted and cleaned at native
               resolution by cleanSharePiece */
            ctx.drawImage(p.canvas, x, y, w, h);
          }else{
            var off = document.createElement("canvas");
            off.width = Math.max(2, Math.round(w));
            off.height = Math.max(2, Math.round(h));
            var octx = off.getContext("2d");
            octx.imageSmoothingEnabled = true;
            octx.imageSmoothingQuality = "high";
            octx.drawImage(p.img, p.sx, p.sy, p.sw, p.sh, 0, 0, off.width, off.height);
            try{
              var id = octx.getImageData(0, 0, off.width, off.height);
              var d = id.data;
              for(var i = 0; i < d.length; i += 4){
                var lum = (d[i] + d[i + 1] + d[i + 2]) / 3;
                var strong = p.page <= 2;
                var a = strong ? (208 - lum) / 95 : (162 - lum) / 72;
                a = a <= 0 ? 0 : a >= 1 ? 1 : Math.pow(a, strong ? 0.8 : 1.2);
                d[i] = 43; d[i + 1] = 30; d[i + 2] = 18;
                d[i + 3] = Math.round(a * 255);
              }
              octx.putImageData(id, 0, 0);
            }catch(e){}
            ctx.drawImage(off, x, y, w, h);
          }
          y += h + gap;
        });
      } else {
        var text = ayahText(s, ayah);
        var size = text.length > 220 ? 46 : text.length > 120 ? 54 : 64;
        ctx.font = size + "px 'Amiri Quran', Amiri, serif";
        ctx.fillStyle = "#3d2c1e";
        var words = text.split(/\s+/), lines = [], line = "";
        words.forEach(function(w){
          var test = line ? line + " " + w : w;
          if(ctx.measureText(test).width > W - 260 && line){ lines.push(line); line = w; }
          else line = test;
        });
        if(line) lines.push(line);
        var lh = size * 1.95;
        var ty = 262 +
          Math.max(60, (H - 132 - 262 - lines.length * lh) / 2) +
          size * 0.35;
        lines.forEach(function(l){ ctx.fillText(l, W / 2, ty); ty += lh; });
      }

      /* bottom: ayah number only (surah name is in the band) */
      ctx.fillStyle = "#5c7a54";
      ctx.font = "52px 'AlQalam', Amiri, serif";
      ctx.fillText("الآية " + arN(ayah), W / 2, H - 72);
      if(logo){
        /* Mataab logo, bottom corner on a soft white tile so it
           reads against the cream ground */
        var w2 = 104, lx = 58, ly = H - 52 - w2;
        ctx.save();
        ctx.beginPath();
        if(ctx.roundRect) ctx.roundRect(lx, ly, w2, w2, 24);
        else ctx.rect(lx, ly, w2, w2);
        ctx.fillStyle = "rgba(255,252,244,.92)"; ctx.fill();
        ctx.strokeStyle = "rgba(138,95,44,.45)"; ctx.lineWidth = 2; ctx.stroke();
        ctx.clip();
        ctx.drawImage(logo, lx, ly, w2, w2);
        ctx.restore();
      }
      return cv;
    });
}

/* 2 Jan: build the share image in the background as soon as the
   ayah menu opens, so tapping «المشاركة» shows it at once instead
   of building it after the tap. Keep only the last few canvases. */
var __shareCanvasCache = {}, __shareCanvasOrder = [];
function shareImageReady(s, ayah){
  var key = s.n + ":" + ayah;
  if(!__shareCanvasCache[key]){
    __shareCanvasCache[key] = drawShareImage(s, ayah).then(function(cv){
      return new Promise(function(resolve){
        cv.toBlob(function(blob){ resolve({cv: cv, blob: blob}); }, "image/png");
      });
    });
    __shareCanvasOrder.push(key);
    while(__shareCanvasOrder.length > 4){
      delete __shareCanvasCache[__shareCanvasOrder.shift()];
    }
  }
  return __shareCanvasCache[key];
}
function prewarmShareImage(s, ayah){
  var run = function(){ try{ shareImageReady(s, ayah); }catch(e){} };
  if(window.requestIdleCallback) requestIdleCallback(run, {timeout: 400});
  else setTimeout(run, 60);
}
window.__pvDrawShareImage = drawShareImage;
window.__pvAyahPageCrops = ayahPageCrops;
function openShareSheet(s, ayah, hafsAyah){
  openSheet(
    '<h3 class="share-title">مشاركة الآية</h3>' +
    '<div class="sheet-ref share-ref">' + esc(ayahRef(s, ayah)) + '</div>' +
    '<div class="share-img-wrap"><img id="shareImg" alt="صورة الآية للمشاركة" /></div>' +
    '<div class="share-actions">' +
      '<button type="button" id="shareSave">حفظ الصورة</button>' +
      '<button type="button" class="wa" id="shareWa">مشاركة واتساب</button>' +
    '</div>');
  shareImageReady(s, ayah).then(function(built){
    var cv = built.cv;
    var img = $("shareImg");
    if(!img) return;
    var fileName = "mataab-ayah-" + s.n + "-" + ayah + ".png";
    /* PNG was encoded during prewarm; reuse it for the preview and
       the share File (also keeps iOS Safari's system share sheet,
       «Save Image» into Photos, inside the tap). */
    var shareBlob = built.blob || null;
    var shareFile = shareBlob
      ? new File([shareBlob], fileName, {type:"image/png"}) : null;
    if(shareBlob) img.src = URL.createObjectURL(shareBlob);
    else img.src = cv.toDataURL("image/png");
    var isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    $("shareSave").addEventListener("click", function(){
      var pl = null;
      try{
        pl = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Recitation;
      }catch(e){}
      if(pl && pl.saveImageToGallery){
        /* beta-7: really save into the phone gallery/album (MediaStore,
           Pictures/متاب) instead of an internal WebView download */
        var dataUrl = cv.toDataURL("image/png");
        pl.saveImageToGallery({
          base64: dataUrl.slice(dataUrl.indexOf(",") + 1),
          fileName: fileName
        }).then(function(){
          showToast("حُفظت الصورة في ألبوم الهاتف");
        }).catch(function(){
          showToast("لم تُحفظ الصورة، حاول مرة أخرى");
        });
        return;
      }
      if(isIOS && shareFile && navigator.canShare &&
         navigator.canShare({files:[shareFile]})){
        /* iPhone/iPad Safari: an <a download> never reaches the
           Photos gallery. The system share sheet does — its
           «Save Image» action saves straight into Photos. */
        navigator.share({files:[shareFile]}).catch(function(err){
          if(err && err.name === "AbortError") return;
          var a = document.createElement("a");
          a.href = cv.toDataURL("image/png");
          a.download = fileName;
          a.click();
        });
        showToast("اختر «حفظ الصورة» لتنزل في المعرض");
        return;
      }
      var a = document.createElement("a");
      a.href = cv.toDataURL("image/png");
      a.download = fileName;
      a.click();
      showToast("حُفظت الصورة");
    });
    $("shareWa").addEventListener("click", function(){
      if(shareFile && navigator.canShare && navigator.canShare({files:[shareFile]})){
        navigator.share({files:[shareFile], title: ayahRef(s, ayah)}).catch(function(){});
      }else{
        window.open("https://wa.me/?text=" +
          encodeURIComponent(ayahText(s, hafsAyah || ayah) + "\n" + ayahRef(s, ayah)), "_blank");
      }
    });
  });
}


/* ---------- 5) Listening: surahs only + reciter download (offline) + player ---------- */
var listenView = null, listenSurah = null, listenReciter = null, listenAudio = null;
function dlSet(){
  try{ return JSON.parse(localStorage.getItem("pv_dl_reciters") || "[]"); }catch(e){ return []; }
}
function dlSave(a){ try{ localStorage.setItem("pv_dl_reciters", JSON.stringify(a)); }catch(e){} }
var DL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5v11"/><path d="m7.2 10.2 4.8 4.8 4.8-4.8"/><path d="M4.5 19.5h15"/></svg>';
var STOP_ICON = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>';
var CHECK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 12.5 5 5L19.5 7"/></svg>';
var PLAY_ICON = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.2v13.6c0 .9 1 1.5 1.8 1L20 13a1.15 1.15 0 0 0 0-2L9.8 4.2C9 3.7 8 4.3 8 5.2Z"/></svg>';
var PAUSE_ICON = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4.5" width="4.2" height="15" rx="1.4"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.4"/></svg>';
var FWD_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20.5 3.8v4h-4"/></svg>';
var BACK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M3.5 3.8v4h4"/></svg>';
var REPEAT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2.5 3.5 3.5L17 9.5"/><path d="M20.5 6H8a4.5 4.5 0 0 0-4.5 4.5V12"/><path d="m7 21.5-3.5-3.5L7 14.5"/><path d="M3.5 18H16a4.5 4.5 0 0 0 4.5-4.5V12"/></svg>';

if(surahBrowser){
  listenView = document.createElement("div");
  listenView.className = "listen-view"; listenView.id = "listenView";
  $("panel-quran").appendChild(listenView);

  /* Hamed, 2026-12-26: «نظهر السور المتاحة لعبد الرحمن مسعد إزاي؟»
     A partial reciter's available surahs must be visible in the surah
     list itself, not only after opening a surah. In listen mode a
     reciter picker sits above the list; picking a partial reciter
     badges his surahs «متاحة بصوته», fades the rest «غير متاحة
     بصوته», and offers «المتاحة فقط» to show only his. Same logic
     for any future partial reciter (r.partial). */
  var availOnly = false, availPainting = false;
  var listenBar = document.createElement("div");
  listenBar.className = "listen-reciter-bar"; listenBar.id = "listenReciterBar";
  listenBar.style.display = "none";
  listenBar.innerHTML =
    '<label for="listenReciterSelect">القارئ:</label>' +
    '<select id="listenReciterSelect" aria-label="اختر القارئ"></select>' +
    '<button class="chip" type="button" id="availOnlyBtn" aria-pressed="false" style="display:none">المتاحة فقط</button>' +
    '<span class="lrb-note" id="listenReciterNote"></span>';
  var qTools = surahBrowser.querySelector(".quran-tools");
  if(qTools) qTools.after(listenBar); else surahBrowser.appendChild(listenBar);
  var listenSelect = listenBar.querySelector("#listenReciterSelect");
  (window.RECITERS || []).forEach(function(r){
    var o = document.createElement("option");
    o.value = r.id;
    o.textContent = r.name + (r.partial ? " (" + arN(r.partial.length) + " سورة فقط)" : "");
    listenSelect.appendChild(o);
  });
  function paintSurahAvailability(){
    if(availPainting) return;
    availPainting = true;
    try{
      var r = listenReciter;
      var partial = (quranMode === "listen" && r && r.partial) ? r.partial : null;
      listenBar.style.display = quranMode === "listen" ? "" : "none";
      var btn = $("availOnlyBtn"), note = $("listenReciterNote");
      if(btn){
        btn.style.display = partial ? "" : "none";
        btn.setAttribute("aria-pressed", availOnly && partial ? "true" : "false");
        btn.textContent = partial
          ? "المتاحة فقط (" + arN(partial.length) + ")" : "المتاحة فقط";
      }
      if(note) note.textContent = partial
        ? "متاح له " + arN(partial.length) + " سورة كاملة فقط — المعلّمة «متاحة بصوته»"
        : "";
      if(listenSelect && r && listenSelect.value !== r.id) listenSelect.value = r.id;
      document.querySelectorAll("#surahArea .surah-card").forEach(function(card){
        var badge = card.querySelector(".avail-badge");
        if(!partial){
          card.classList.remove("surah-avail", "surah-unavail");
          card.style.display = "";
          if(badge) badge.remove();
          return;
        }
        var avail = partial.indexOf(+card.getAttribute("data-surah")) !== -1;
        card.classList.toggle("surah-avail", avail);
        card.classList.toggle("surah-unavail", !avail);
        card.style.display = (availOnly && !avail) ? "none" : "";
        if(!badge){
          badge = document.createElement("span");
          badge.className = "avail-badge";
          card.appendChild(badge);
        }
        badge.textContent = avail ? "متاحة بصوته" : "غير متاحة بصوته";
        badge.classList.toggle("no", !avail);
      });
    } finally { availPainting = false; }
  }
  listenSelect.addEventListener("change", function(){
    var r = (window.RECITERS || []).filter(function(x){
      return x.id === listenSelect.value; })[0];
    if(r) listenReciter = r;
    availOnly = false;
    paintSurahAvailability();
  });
  $("availOnlyBtn").addEventListener("click", function(){
    availOnly = !availOnly;
    paintSurahAvailability();
  });
  ["qcRead", "qcListen", "qmRead", "qmListen"].forEach(function(id){
    var el = $(id);
    if(el) el.addEventListener("click", function(){
      setTimeout(paintSurahAvailability, 0);
    });
  });
  /* the grid is rebuilt by the surah search — repaint badges on it */
  new MutationObserver(function(){
    if(!availPainting) paintSurahAvailability();
  }).observe($("surahArea"), {childList:true});

  function fmtTime(sec){
    if(!isFinite(sec) || sec < 0) sec = 0;
    var m = Math.floor(sec / 60), ss = Math.floor(sec % 60);
    return m + ":" + (ss < 10 ? "0" : "") + ss;
  }
  function surahAudioUrl(r, n){
    /* beta-6: the cdn.islamic.network audio-surah links returned
       403 for 7 of the 11 reciters (Sudais, Shuraim, Muaiqly,
       Husary, Minshawi, Ajamy, Abdul Basit at 64k), so play and
       download both failed. Every reciter now streams/downloads
       the full surah from mp3quran's CDN (verified 206 + ID3 for
       surahs 1, 2 and 114 for all 11 on 2026-12-25). */
    var bases = {
      "ar.alafasy": "mishary-alafasy/r1",
      "ar.abdurrahmaansudais": "abdulrahman-sudais/r1",
      "ar.saoodshuraym": "saud-shuraim/r1",
      "ar.mahermuaiqly": "maher-muaiqly/r1",
      "ea.yasser": "yasser-dosari/r1",
      "ea.ghamdi": "saad-ghamdi/r1",
      "ea.qatami": "nasser-qatami/r1",
      "ar.abdulbasitmurattal": "abdulbasit-abdulsamad/r3",
      "ar.husary": "mahmoud-husary/r1",
      "ar.minshawi": "muhammad-minshawi/r1",
      "ar.ahmedajamy": "ahmad-ajmi/r1",
      "ea.basitmujawwad": "abdulbasit-abdulsamad/r1",
      "ea.minshawimujawwad": "muhammad-minshawi/r2",
      "ea.fares": "fares-abbad/r1",
      "mp.islamsobhi": "islam-sobhi/r1"
    };
    if(r.id === "ar.abdulrahmanmossad"){
      /* Hamed, 27 Dec: Masaad's available surahs did not start
         playing at once on the website. His files are the only
         ones not on the fast mp3quran CDN — archive.org took
         1.3-3.2s before the first byte for all 13 surahs when
         measured. On the website /api/masaad now redirects
         straight to archive.org's storage host (streaming the
         file through the function poisoned the CDN cache with a
         128KB partial response — see api/masaad.js). In the app
         his surahs are
         bundled on the device, so the direct link stays there
         only as the never-used fallback. */
      /* v=2: the old proxy URL was cached immutably in browsers
         and on Vercel's CDN as a 128KB partial response (see
         api/masaad.js), so a fresh URL is required to escape
         that poisoned cache entry on Hamed's phone. */
      if(!nativeRec()) return "/api/masaad?surah=" + n + "&v=2";
      return "https://archive.org/download/AbdulrahmanMassaad/" +
        ("00" + n).slice(-3) + ".mp3";
    }
    var base = bases[r.id] || "mishary-alafasy/r1";
    return "https://cdn.mp3quran.net/audio/" + base + "/" +
      ("00" + n).slice(-3) + ".mp3";
  }
  /* beta-8: downloads are compressed on the device to 40kbps mono
     AAC while downloading (Hamed: the sheikh sizes were far too
     big — up to 2.47GB). Sizes below are the stored size after
     compression, estimated from the measured source totals
     (sum of all 114 Content-Lengths, 2026-12-25) and each
     source's bitrate; Abdul Basit's source is already 32kbps,
     so his files are stored as they are. */
  /* website: Hamed asked why the sheikh downloads were not
     compressed like the beta (449MB-2.47GB was far too big).
     The browser now compresses while downloading, like the beta:
     MP3 frames are decoded streaming and re-encoded mono at
     40kbps (Opus where the browser encodes it, AAC otherwise),
     so the stored size is the beta's compressed size below.
     Abdul Basit's source is already 32kbps, stored as it is.
     Browsers with no audio encoder fall back to the original
     mp3 files and the size shown switches back to the source
     total (measured sum of all 114 surahs, 2026-12-25). */
  var RECITER_BYTES = {
    "ar.alafasy":1718021595, "ar.abdurrahmaansudais":1222641102,
    "ar.saoodshuraym":1052844360, "ar.mahermuaiqly":709059785,
    "ea.yasser":1440093508, "ea.ghamdi":1071222518,
    "ea.qatami":1180543034, "ar.abdulbasitmurattal":448977404,
    "ar.husary":2470339875, "ar.minshawi":1670332001,
    "ar.ahmedajamy":1846195086, "ea.basitmujawwad":3492603197,
    "ea.minshawimujawwad":4801207525, "ea.fares":1668996091,
    "mp.islamsobhi":1708985437, "ar.abdulrahmanmossad":86097732
  };
  var RECITER_BYTES_COMPRESSED = {
    "ar.alafasy":536881748, "ar.abdurrahmaansudais":382075344,
    "ar.saoodshuraym":329013862, "ar.mahermuaiqly":443162366,
    "ea.yasser":450029221, "ea.ghamdi":446342716,
    "ea.qatami":491892931, "ar.abdulbasitmurattal":448977404,
    "ar.husary":771981211, "ar.minshawi":521978750,
    "ar.ahmedajamy":461548772, "ea.basitmujawwad":1091438499,
    "ea.minshawimujawwad":1500377352, "ea.fares":521561278,
    "mp.islamsobhi":534057949, "ar.abdulrahmanmossad":22220328
  };
  var webCompressMode = null; /* null=unknown, "opus"|"aac"|"mp3wasm"|"none" */
  var webCompressDetect = null;
  function detectWebCompress(){
    if(webCompressMode) return Promise.resolve(webCompressMode);
    if(webCompressDetect) return webCompressDetect;
    if(nativeRec()){
      webCompressMode = "none";
      return Promise.resolve(webCompressMode);
    }
    function tryCodec(codec, mode, sr){
      if(typeof AudioEncoder === "undefined") return Promise.resolve(null);
      return AudioEncoder.isConfigSupported({codec:codec, sampleRate:sr,
        numberOfChannels:1, bitrate:40000})
        .then(function(r){ return r && r.supported ? mode : null; })
        .catch(function(){ return null; });
    }
    /* Safari on iPhone has no usable AudioEncoder (Hamed's phone
       showed the original 1.72GB sizes), so when WebCodecs
       encoding is missing we fall back to the embedded LAME MP3
       encoder (WebAssembly, self-hosted) at the same 40kbps mono,
       and the sizes shown stay the compressed ones. */
    webCompressDetect = tryCodec("opus", "opus", 48000)
    .then(function(m){ return m || tryCodec("mp4a.40.2", "aac", 44100); })
    .then(function(m){ return m || tryCodec("mp4a.40.2", "aac", 48000); })
    .then(function(m){ return m || tryCodec("mp4a.40.5", "aac", 44100); })
    .then(function(m){
      webCompressMode = m ||
        (typeof WebAssembly !== "undefined" ? "mp3wasm" : "none");
      document.querySelectorAll(".rr-size[data-reciter]").forEach(function(el){
        el.textContent = reciterSizeTxt(el.getAttribute("data-reciter"));
      });
      return webCompressMode;
    });
    return webCompressDetect;
  }
  function fmtBytesTxt(b){
    /* Hamed, 26 Dec: the decimal gigabyte size (١.٥) read as
       ١٠٥ جيجا on his phone, and he wants each sheikh's exact
       size written, not "حوالي". Sizes above are the measured
       source totals (sum of every surah's Content-Length,
       re-measured 2026-12-26) and the 40kbps compressed size
       from the source bitrate/duration; written in whole
       megabytes with no decimal point to misread. */
    return arN(Math.round(b / 1e6)) + " ميجابايت";
  }
  function reciterSizeTxt(id){
    var src = RECITER_BYTES[id];
    if(!src) return "";
    if(nativeRec()) return fmtBytesTxt(RECITER_BYTES_COMPRESSED[id] || src);
    if(webCompressMode === "none") return fmtBytesTxt(src);
    return fmtBytesTxt(RECITER_BYTES_COMPRESSED[id] || src) + " بعد الضغط";
  }
  function nativeRec(){
    return (window.Capacitor && window.Capacitor.Plugins &&
      window.Capacitor.Plugins.Recitation) || null;
  }
  /* HTMLAudio-shaped shim over the native background service, so the
     player UI is unchanged but playback continues with a media
     notification when the user leaves the app */
  function makeNativeAudio(){
    var plug = nativeRec();
    var a = {paused:true, duration:0, _ct:0, _ctAt:0, _loop:false, _src:"", _title:"", _artist:"",
      _queue:null, _index:0, _surah:0, _onSurahChange:null,
      _listeners:{},
      _sync:function(st){
        a.paused = !st.playing;
        a._ct = (st.positionMs || 0) / 1000;
        a._ctAt = Date.now();
        if(st.durationMs > 0) a.duration = st.durationMs / 1000;
      },
      addEventListener:function(ev,fn){ (a._listeners[ev] = a._listeners[ev] || []).push(fn); },
      _emit:function(ev){ (a._listeners[ev] || []).forEach(function(fn){ fn(); }); },
      play:function(){
        /* beta-14: hand the native service the whole surah queue so
           the next surah starts by itself when this one ends (even
           background/screen-off) and the notification buttons move
           between surahs instead of seeking +-10s */
        return plug.play({url:a._src, title:a._title, artist:a._artist,
          queue:a._queue ? JSON.stringify(a._queue) : "",
          index:a._index || 0}).then(function(){
          a.paused = false; a._emit("play");
        });
      },
      pause:function(){ plug.pause(); a.paused = true; a._emit("pause"); }
    };
    Object.defineProperty(a, "src", {
      get:function(){ return a._src; },
      set:function(v){ a._src = v; a._ct = 0; a.duration = 0; }
    });
    Object.defineProperty(a, "currentTime", {
      /* beta-8: interpolate between native polls so the bar and
         timer move smoothly even if a bridge reply is late; the
         native side now reports the live position too (its
         service instance was never assigned, so beta-7's poll
         always read 0 on the phone) */
      get:function(){
        if(a.paused || !a._ctAt) return a._ct;
        var t = a._ct + (Date.now() - a._ctAt) / 1000;
        return a.duration ? Math.min(t, a.duration) : t;
      },
      set:function(v){
        a._ct = v; a._ctAt = Date.now();
        plug.seekTo({ms:Math.round(v * 1000)});
      }
    });
    Object.defineProperty(a, "loop", {
      get:function(){ return a._loop; },
      set:function(v){ a._loop = !!v; plug.setLoop({loop:a._loop}); }
    });
    if(plug.addListener){
      plug.addListener("state", function(st){
        /* beta-8: no playback messages at all, success or failure */
        a._sync(st);
        if(st.surah && st.surah !== a._surah){
          a._surah = st.surah;
          if(a._onSurahChange) a._onSurahChange(st.surah);
        }
        a._emit(st.playing ? "play" : "pause");
        a._emit("timeupdate"); a._emit("loadedmetadata");
      });
    }
    a._poll = setInterval(function(){
      if(!document.body.contains(listenView)) return;
      if(!a.paused) a._emit("timeupdate"); /* interpolated position */
      plug.getState().then(function(st){
        var hadDur = a.duration;
        a._sync(st);
        if(st.surah && st.surah !== a._surah){
          a._surah = st.surah;
          if(a._onSurahChange) a._onSurahChange(st.surah);
        }
        if(a.duration && a.duration !== hadDur) a._emit("loadedmetadata");
        a._emit("timeupdate");
        a._emit(st.playing ? "play" : "pause");
      }).catch(function(){});
    }, 500);
    return a;
  }
  /* ---------- website: download the whole Quran in a reciter's voice ----------
     Hamed, 26 Dec: on the website (mobile AND computer) the sheikh
     download is ONE compressed .zip file that downloads to the
     phone/computer — unlike the app, which stores MP3 files inside
     itself. So every browser now gets a single .zip:
     - Chrome/Edge desktop: File System Access, streamed chunk by
       chunk to the file the user picks.
     - Other browsers (mobile included): streamed into the origin
       private file system when available, then handed to the
       browser as one .zip download; otherwise the zip parts are
       held as Blobs and saved as one .zip at the end.
     The page must stay open until it finishes; the stop button
     aborts at once. One download at a time.
     Then, Hamed 27 Dec: «المفروض إني خلصت تحميل الشيخ عبد الرحمن
     وبردو ما اشتغلش من غير نت على الموقع» and «اظبط تحميل الشيوخ
     كلها على الموقع بحيث لو اتحمّلت تعمل زي الرقية الشرعية يبقى
     فيه علامة صح وبعد كده لو قفلت النت تشتغل عادي» — a .zip on
     the device left the site itself streaming, so nothing played
     offline. Every sheikh now downloads INTO the site (Cache
     Storage, like the ruqyah), the mark becomes a check, tapping
     the check only deletes the stored copy, and playback reads it
     with no net. The .zip above stays only as the fallback for a
     browser with no in-site storage. Stored surahs survive a
     stopped download and the next tap resumes the rest. */
  var webDlActive = null;
  var RECITER_CACHE = "mataab-reciters-v1";
  function reciterTracks(r){
    return r.partial || Array.from({length:114}, function(_, i){ return i + 1; });
  }
  function reciterCacheKey(r, n){
    return new URL("reciter-offline/" + r.id + "/" + ("00" + n).slice(-3),
      window.location.href).href;
  }
  var reciterCachePromise = null;
  function reciterCache(){
    if(!reciterCachePromise){
      reciterCachePromise = caches.open(RECITER_CACHE);
      reciterCachePromise.catch(function(){ reciterCachePromise = null; });
    }
    return reciterCachePromise;
  }
  function reciterCachedBlob(r, n){
    if(!window.caches || nativeRec()) return Promise.resolve(null);
    return reciterCache().then(function(cache){
      return cache.match(reciterCacheKey(r, n));
    }).then(function(res){
      return res ? res.blob() : null;
    }).then(function(blob){
      return blob && blob.size > 0 ? blob : null;
    }).catch(function(){ return null; });
  }
  /* Hamed, 27 Dec: «دلوقتي أنا حمّلت مثلا الشيخ عبد الرحمن
     السديس وقفلت النت وشغّلت بس فيه تأخير في التشغيل... أنا
     محمّله مرة، ما تخلنيش أرجع أحمّله تاني». A downloaded
     sheikh must start at once from inside the site, with no net
     attempt first and no re-download ever: the stored copy is
     warmed the moment a finger lands on the surah card / sheikh
     row (and the next surah while this one plays), so by the
     tap the blob is already in hand. Same cache name and keys
     as the download he already finished — nothing is purged,
     renamed or fetched again. */
  var reciterBlobWarm = null;
  function warmReciterBlob(r, n){
    if(!r || nativeRec() || !window.caches) return null;
    if((inSiteManifest()[r.id] || 0) <= 0) return null;
    var key = r.id + "/" + n;
    if(reciterBlobWarm && reciterBlobWarm.key === key)
      return reciterBlobWarm.promise;
    var promise = reciterCachedBlob(r, n);
    reciterBlobWarm = {key:key, promise:promise};
    return promise;
  }
  function reciterCachedCount(r){
    /* Count from the cache keys only. Materialising every stored
       surah blob just to count them (382MB for Sudais) on every
       player open is exactly the kind of weight that made a
       downloaded sheikh feel slow on the phone. */
    if(!window.caches || nativeRec()) return Promise.resolve(0);
    var prefix = new URL("reciter-offline/" + r.id + "/",
      window.location.href).href;
    return reciterCache().then(function(cache){
      return cache.keys();
    }).then(function(reqs){
      return reqs.filter(function(req){
        return req.url.indexOf(prefix) === 0;
      }).length;
    }).catch(function(){ return 0; });
  }
  function reciterStoreBlob(r, n, blob){
    return caches.open(RECITER_CACHE).then(function(cache){
      return cache.put(reciterCacheKey(r, n), new Response(blob, {
        headers: {"Content-Type": blob.type || "audio/mpeg",
          "Content-Length": String(blob.size)}
      }));
    });
  }
  function reciterDeleteAll(r){
    reciterBlobWarm = null;
    if(!window.caches) return Promise.resolve();
    return caches.open(RECITER_CACHE).then(function(cache){
      return Promise.all(reciterTracks(r).map(function(n){
        return cache.delete(reciterCacheKey(r, n));
      }));
    }).catch(function(){});
  }
  /* Which sheikhs are stored inside the site, and how many surahs
     each — painted at once when the player opens, then verified
     against the real cache in the background (the browser may
     have evicted it). Playback always checks the cache itself. */
  function inSiteManifest(){
    try{ return JSON.parse(localStorage.getItem("pv_in_site_reciters") || "{}"); }
    catch(e){ return {}; }
  }
  function inSiteManifestSet(id, count){
    try{
      var m = inSiteManifest();
      if(count > 0) m[id] = count; else delete m[id];
      localStorage.setItem("pv_in_site_reciters", JSON.stringify(m));
    }catch(e){}
  }
  /* One-time purge, 27 Dec: while /api/masaad streamed through
     the function, its CDN cache served a 128KB partial response
     for full requests (see api/masaad.js), so any Masaad surah
     "downloaded" into the site in that window is a truncated
     few-seconds copy counted as complete — and the resume logic
     would skip it forever. Drop his stored copies once so the
     next download fetches them whole. Other sheikhs were never
     proxied and are untouched. */
  function purgePoisonedMasaadCache(){
    if(nativeRec() || !window.caches) return;
    try{
      if(localStorage.getItem("pv_masaad_cache_fix_v2")) return;
      localStorage.setItem("pv_masaad_cache_fix_v2", "1");
    }catch(e){ return; }
    var r = (window.RECITERS || []).filter(function(x){
      return x.id === "ar.abdulrahmanmossad"; })[0];
    if(!r) return;
    inSiteManifestSet(r.id, 0);
    reciterDeleteAll(r).then(function(){
      if(!listenView) return;
      paintInSiteRow(listenView.querySelector(
        '[data-reciter="' + r.id + '"]'), r, 0);
    });
  }
  function inSiteNote(r){
    return r.partial
      ? "علامة التحميل بتنزّل الـ" + arN(r.partial.length) +
        " سورة المتاحة بصوته داخل الموقع مرة واحدة، وبعد ذلك تعمل دون إنترنت ولن تحتاج إلى تحميلها مرة أخرى"
      : "علامة التحميل تُنزّل القرآن كله بصوته داخل الموقع مرة واحدة، وبعد ذلك يعمل دون إنترنت ولن تحتاج إلى تحميله مرة أخرى";
  }
  function paintInSiteRow(row, r, count){
    if(!row) return;
    var trackCount = reciterTracks(r).length;
    var complete = count >= trackCount;
    var btn = row.querySelector(".rr-dl");
    var state = row.querySelector(".rr-state");
    var note = row.querySelector(".rr-dl-note");
    var bar = row.querySelector(".rr-prog i");
    if(btn){
      btn.innerHTML = complete ? CHECK_ICON : DL_ICON;
      btn.classList.toggle("done", complete);
      btn.dataset.inSite = complete ? "1" : "";
      btn.setAttribute("aria-label", complete
        ? "صوت " + r.name + " محمّل داخل الموقع، اضغط لحذفه"
        : "تحميل صوت " + r.name);
    }
    if(state){
      state.className = "rr-state" + (complete ? " done" : "");
      state.textContent = complete
        ? "محمّل داخل الموقع — يعمل دون إنترنت (اضغط علامة الصح إذا أردت حذفه)"
        : count > 0
          ? "اتحمّل " + arN(count) + " من " + arN(trackCount) +
            " سورة داخل الموقع — اضغط التحميل ليكمل الباقي"
          : r.partial
            ? "متاح له " + arN(r.partial.length) + " سورة كاملة بس" : "";
    }
    if(note) note.textContent = complete
      ? "محمّل داخل الموقع — يعمل دون إنترنت ولن تحتاج إلى تحميله مرة أخرى"
      : inSiteNote(r);
    if(bar) bar.style.width = count > 0
      ? Math.max(1, Math.round(count / trackCount * 100)) + "%" : "0%";
  }
  var CRC_TABLES = null;
  function crc32Update(crc, chunk){
    if(!CRC_TABLES){
      CRC_TABLES = [];
      for(var t = 0; t < 8; t++){
        var table = new Uint32Array(256);
        for(var n = 0; n < 256; n++){
          var c = t === 0 ? n : CRC_TABLES[t - 1][n];
          if(t === 0){
            for(var k = 0; k < 8; k++)
              c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
          } else {
            c = (c >>> 8) ^ CRC_TABLES[0][c & 0xFF];
          }
          table[n] = c >>> 0;
        }
        CRC_TABLES.push(table);
      }
    }
    crc = (crc ^ 0xFFFFFFFF) >>> 0;
    var i = 0, len = chunk.length;
    for(; i + 8 <= len; i += 8){
      var x = (crc ^ (chunk[i] | (chunk[i + 1] << 8) |
        (chunk[i + 2] << 16) | (chunk[i + 3] << 24))) >>> 0;
      crc = (CRC_TABLES[7][x & 0xFF] ^ CRC_TABLES[6][(x >>> 8) & 0xFF] ^
        CRC_TABLES[5][(x >>> 16) & 0xFF] ^ CRC_TABLES[4][(x >>> 24) & 0xFF] ^
        CRC_TABLES[3][chunk[i + 4]] ^ CRC_TABLES[2][chunk[i + 5]] ^
        CRC_TABLES[1][chunk[i + 6]] ^ CRC_TABLES[0][chunk[i + 7]]) >>> 0;
    }
    for(; i < len; i++)
      crc = (CRC_TABLES[0][(crc ^ chunk[i]) & 0xFF] ^ (crc >>> 8)) >>> 0;
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function surahFileName(n, ext){
    var name = "";
    if(window.QURAN_DATA && window.QURAN_DATA[n - 1])
      name = cleanSurahName(window.QURAN_DATA[n - 1].name)
        .replace(/[\u0610-\u061A\u064B-\u065F\u0640\u06D6-\u06ED]/g, "")
        .replace(/^سورة\s*/, "").trim();
    return ("00" + n).slice(-3) + (name ? " - " + name : "") + "." + (ext || "mp3");
  }
  function webDlPaint(active){
    var ui = active.ui;
    if(!ui || !ui.row || !document.body.contains(ui.row)) return;
    ui.bar.style.width = Math.max(1, Math.min(100, active.pct)) + "%";
    ui.state.textContent = active.text;
  }
  function webDlFinish(active, ok, stopped){
    reciterBlobWarm = null;
    var ui = active.ui;
    if(active.wakeLock){ try{ active.wakeLock.release(); }catch(e){} }
    if(webDlActive === active) webDlActive = null;
    if(active.inSite)
      inSiteManifestSet(active.reciter.id,
        ok ? reciterTracks(active.reciter).length : active.stored);
    if(ui && ui.row && document.body.contains(ui.row)){
      ui.row.classList.remove("downloading");
      ui.btn.innerHTML = ok ? CHECK_ICON : DL_ICON;
      if(ok) ui.btn.classList.add("done");
      if(active.inSite) ui.btn.dataset.inSite = ok ? "1" : "";
      ui.btn.setAttribute("aria-label", ok && active.inSite
        ? "سور " + active.reciter.name + " محمّلة داخل الموقع، اضغط لحذفها"
        : "تحميل القرآن كله بصوت " + active.reciter.name);
      ui.state.className = "rr-state" + (ok ? " done" : "");
      ui.state.textContent = ok
        ? (active.inSite
            ? "محمّل داخل الموقع — يعمل دون إنترنت (اضغط علامة الصح إذا أردت حذفه)"
            : active.tracks ? "انتهى تحميل السور المتاحة بصوته" : "انتهى تحميل القرآن كله بصوته")
        : active.inSite && active.quota
          ? "مساحة التخزين داخل الموقع لم تكفِ — ما حُمّل محفوظ، احذف تحميل شيخ آخر واضغط التحميل ليكمل الباقي"
          : active.inSite && active.stored > 0
            ? "توقف التحميل — ما حُمّل محفوظ داخل الموقع، اضغط التحميل ليكمل الباقي"
          : stopped
            ? "توقف التحميل عند سورة " + arN(active.surah) + " — اضغط التحميل إذا أردت البدء من جديد"
            : "حدثت مشكلة في التحميل عند سورة " + arN(active.surah) + " — اضغط التحميل لتحاول مرة أخرى";
      var noteEl = ui.row.querySelector(".rr-dl-note");
      if(noteEl && ok && active.inSite)
        noteEl.textContent = "محمّل داخل الموقع — يعمل دون إنترنت ولن تحتاج إلى تحميله مرة أخرى";
      if(!ok && !(active.inSite && active.stored > 0))
        ui.bar.style.width = "0%";
    }
    showToast(ok
      ? (active.inSite
          ? "حُمّل " + active.reciter.name + " داخل الموقع، وسيعمل بعد ذلك دون إنترنت"
          : "خلص التحميل بصوت " + active.reciter.name)
      : stopped ? "أوقفنا التحميل" : "حدثت مشكلة في التحميل، حاول مرة أخرى");
  }
  /* ---------- in-browser compression, like the beta ----------
     MP3 frames are parsed streaming from the download, decoded
     (WebCodecs AudioDecoder where available, chunked
     decodeAudioData otherwise) and re-encoded mono 40kbps —
     Opus in an .opus (Ogg) file, or AAC in an .aac (ADTS) file.
     Memory stays flat: frames in, packets out, backpressure on
     both queues, so the page does not hang. */
  var MP3_BR_V1 = [0,32,40,48,56,64,80,96,112,128,160,192,224,256,320];
  var MP3_BR_V2 = [0,8,16,24,32,40,48,56,64,80,96,112,128,144,160];
  var MP3_SR = {3:[44100,48000,32000], 2:[22050,24000,16000], 0:[11025,12000,8000]};
  function mp3FrameInfo(b, off){
    if(off + 4 > b.length) return null;
    var h0 = b[off], h1 = b[off + 1], h2 = b[off + 2], h3 = b[off + 3];
    if(h0 !== 0xFF || (h1 & 0xE0) !== 0xE0) return null;
    var ver = (h1 >> 3) & 3, layer = (h1 >> 1) & 3;
    if(ver === 1 || layer !== 1) return null; /* Layer III only */
    var brIdx = (h2 >> 4) & 15, srIdx = (h2 >> 2) & 3;
    if(brIdx === 0 || brIdx === 15 || srIdx === 3) return null;
    var br = (ver === 3 ? MP3_BR_V1 : MP3_BR_V2)[brIdx] * 1000;
    var sr = MP3_SR[ver][srIdx];
    var pad = (h2 >> 1) & 1;
    var len = Math.floor((ver === 3 ? 144 : 72) * br / sr) + pad;
    if(len < 24) return null;
    return {len:len, sr:sr, channels:((h3 >> 6) & 3) === 3 ? 1 : 2,
      samples: ver === 3 ? 1152 : 576};
  }
  var OGG_CRC = null;
  function oggCrc(bytes){
    if(!OGG_CRC){
      OGG_CRC = [];
      for(var n = 0; n < 256; n++){
        var r = n << 24;
        for(var k = 0; k < 8; k++) r = (r & 0x80000000) ? ((r << 1) ^ 0x04c11db7) : (r << 1);
        OGG_CRC[n] = r >>> 0;
      }
    }
    var crc = 0;
    for(var i = 0; i < bytes.length; i++)
      crc = (((crc << 8) >>> 0) ^ OGG_CRC[((crc >>> 24) ^ bytes[i]) & 0xFF]) >>> 0;
    return crc;
  }
  function oggPage(serial, seq, granule, packets, bos, eos){
    var segs = [], bodyLen = 0;
    packets.forEach(function(p){
      bodyLen += p.length;
      var l = p.length;
      while(l >= 255){ segs.push(255); l -= 255; }
      segs.push(l);
    });
    var out = new Uint8Array(27 + segs.length + bodyLen);
    var dv = new DataView(out.buffer);
    out.set([0x4F,0x67,0x67,0x53,0], 0); /* OggS, version 0 */
    out[5] = (bos ? 2 : 0) | (eos ? 4 : 0);
    dv.setUint32(6, granule >>> 0, true);
    dv.setUint32(10, Math.floor(granule / 4294967296), true);
    dv.setUint32(14, serial, true);
    dv.setUint32(18, seq, true);
    out[26] = segs.length;
    out.set(segs, 27);
    var off = 27 + segs.length;
    packets.forEach(function(p){ out.set(p, off); off += p.length; });
    dv.setUint32(22, oggCrc(out), true);
    return out;
  }
  /* Muxer: turns encoded packets into file bytes via emit() */
  function makeMuxer(mode, sr, description, emit){
    if(mode === "aac"){
      var srIdx = [96000,88200,64000,48000,44100,32000,24000,22050,16000,12000,11025,8000,7350].indexOf(sr);
      if(srIdx < 0) srIdx = 4;
      return {
        packet: function(p){
          var len = p.length + 7, h = new Uint8Array(7);
          h[0] = 0xFF; h[1] = 0xF1;
          h[2] = (1 << 6) | (srIdx << 2); /* AAC LC, mono below */
          h[3] = (1 << 6) | (len >> 11);
          h[4] = (len >> 3) & 0xFF;
          h[5] = ((len & 7) << 5) | 0x1F;
          h[6] = 0xFC;
          var out = new Uint8Array(len);
          out.set(h, 0); out.set(p, 7);
          return emit(out);
        },
        finish: function(){ return Promise.resolve(); }
      };
    }
    /* Opus in Ogg */
    var serial = (Math.random() * 0xFFFFFFFF) >>> 0, seq = 0;
    var preskip = 0;
    if(description && description.length >= 12)
      preskip = description[10] | (description[11] << 8);
    var head = new Uint8Array(19);
    head.set([0x4F,0x70,0x75,0x73,0x48,0x65,0x61,0x64,1,1], 0); /* OpusHead v1 mono */
    head[10] = preskip & 0xFF; head[11] = preskip >> 8;
    new DataView(head.buffer).setUint32(12, sr, true);
    var vendor = new TextEncoder().encode("Mataab");
    var tags = new Uint8Array(8 + 4 + vendor.length + 4);
    tags.set([0x4F,0x70,0x75,0x73,0x54,0x61,0x67,0x73], 0); /* OpusTags */
    new DataView(tags.buffer).setUint32(8, vendor.length, true);
    tags.set(vendor, 12);
    var pending = [], pendingSamples = 0, granule = 0, started = false;
    function flush(eos){
      if(!started){
        started = true;
        return emit(oggPage(serial, seq++, 0, [head], true, false))
          .then(function(){ return emit(oggPage(serial, seq++, 0, [tags], false, false)); })
          .then(function(){ return flush(eos); });
      }
      if(!pending.length && !eos) return Promise.resolve();
      var pk = pending, g = granule;
      pending = []; pendingSamples = 0;
      return emit(oggPage(serial, seq++, g, pk, false, eos));
    }
    return {
      packet: function(p, samples){
        pending.push(p);
        pendingSamples += samples;
        granule += Math.round(samples * 48000 / sr);
        if(pending.length >= 50 || pendingSamples >= sr)
          return flush(false);
        return Promise.resolve();
      },
      finish: function(){ return flush(true); }
    };
  }
  function sleepMs(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  /* Compress one surah response stream; emit(Uint8Array) writes
     file bytes in order; onBytes(n) reports source bytes read.
     Resolves with the compressed size. */
  var wasmMp3Encoder = null, wasmMp3Loading = null;
  function loadWasmMp3(){
    if(wasmMp3Encoder) return Promise.resolve(wasmMp3Encoder);
    if(wasmMp3Loading) return wasmMp3Loading;
    wasmMp3Loading = new Promise(function(resolve, reject){
      function loadScript(src){
        return new Promise(function(res, rej){
          var sc = document.createElement("script");
          sc.src = src; sc.onload = res; sc.onerror = rej;
          document.head.appendChild(sc);
        });
      }
      loadScript("assets/mp3-encoder-v1.js")
      .then(function(){ return loadScript("assets/mp3-wasm-v1.js"); })
      .then(function(){
        var bin = atob(window.__MP3_WASM_B64);
        var bytes = new Uint8Array(bin.length);
        for(var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return window.WasmMediaEncoder.createEncoder("audio/mpeg", bytes);
      })
      .then(function(enc){ wasmMp3Encoder = enc; resolve(enc); })
      .catch(reject);
    });
    return wasmMp3Loading;
  }
  function compressSurahStream(res, mode, emit, onBytes, signal){
    if(mode === "mp3wasm" && !wasmMp3Encoder)
      return loadWasmMp3().then(function(){
        return compressSurahStream(res, mode, emit, onBytes, signal);
      });
    var emitChain = Promise.resolve(), emitted = 0, emitErr = null;
    function emitQ(bytes){
      emitted += bytes.length;
      emitChain = emitChain.then(function(){ return emit(bytes); })
        .catch(function(e){ emitErr = e; });
      return emitChain;
    }
    var encoder = null, muxer = null, encSr = 0, tsUs = 0, encErr = null;
    var wasmEnc = null;
    function ensureEncoder(sr){
      if(encoder || wasmEnc) return;
      encSr = sr;
      if(mode === "mp3wasm"){
        wasmEnc = wasmMp3Encoder;
        wasmEnc.configure({sampleRate:sr, channels:1, bitrate:40,
          outputSampleRate:22050});
        return;
      }
      encoder = new AudioEncoder({
        output: function(chunk, meta){
          var buf = new Uint8Array(chunk.byteLength);
          chunk.copyTo(buf);
          if(!muxer){
            var desc = meta && meta.decoderConfig && meta.decoderConfig.description;
            muxer = makeMuxer(mode, encSr,
              desc ? new Uint8Array(desc) : null, emitQ);
          }
          var samples = Math.round((chunk.duration || 20000) * encSr / 1e6);
          muxer.packet(buf, samples);
        },
        error: function(e){ encErr = e; }
      });
      encoder.configure({codec: mode === "opus" ? "opus" : "mp4a.40.2",
        sampleRate: sr, numberOfChannels: 1, bitrate: 40000});
    }
    function feedPcm(mono, sr){
      ensureEncoder(sr);
      if(wasmEnc){
        var out = wasmEnc.encode([mono]);
        if(out.length) emitQ(new Uint8Array(out));
        return;
      }
      var data = new AudioData({format:"f32-planar", sampleRate:sr,
        numberOfFrames:mono.length, numberOfChannels:1,
        timestamp:tsUs, data:mono});
      tsUs += Math.round(mono.length * 1e6 / sr);
      encoder.encode(data);
      data.close();
    }
    function feedDecoded(audioData){
      var sr = audioData.sampleRate, frames = audioData.numberOfFrames;
      var mono = new Float32Array(frames);
      for(var ch = 0; ch < audioData.numberOfChannels; ch++){
        var buf = new Float32Array(frames);
        audioData.copyTo(buf, {planeIndex:ch, format:"f32-planar"});
        for(var i = 0; i < frames; i++) mono[i] += buf[i] / audioData.numberOfChannels;
      }
      audioData.close();
      feedPcm(mono, sr);
    }
    var decoder = null, decErr = null, decChecked = false, useDecoder = false;
    function ensureDecoder(info){
      if(decChecked) return Promise.resolve(useDecoder);
      decChecked = true;
      if(typeof AudioDecoder === "undefined") return Promise.resolve(false);
      return AudioDecoder.isConfigSupported({codec:"mp3",
        sampleRate:info.sr, numberOfChannels:info.channels})
      .then(function(r){
        if(!r || !r.supported) return false;
        decoder = new AudioDecoder({
          output: feedDecoded,
          error: function(e){ decErr = e; }
        });
        decoder.configure({codec:"mp3", sampleRate:info.sr,
          numberOfChannels:info.channels});
        useDecoder = true;
        return true;
      }).catch(function(){ return false; });
    }
    var actx = null, segParts = [], segBytes = 0;
    function decodeSegment(){
      if(!segBytes) return Promise.resolve();
      var seg = new Uint8Array(segBytes), off = 0;
      segParts.forEach(function(p){ seg.set(p, off); off += p.length; });
      segParts = []; segBytes = 0;
      if(!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      return actx.decodeAudioData(seg.buffer).then(function(ab){
        var mono = new Float32Array(ab.length);
        for(var ch = 0; ch < ab.numberOfChannels; ch++){
          var d = ab.getChannelData(ch);
          for(var i = 0; i < ab.length; i++) mono[i] += d[i] / ab.numberOfChannels;
        }
        feedPcm(mono, ab.sampleRate);
      }).catch(function(){ /* a broken segment is skipped, not fatal */ });
    }
    /* Hamed, 26 Dec: reciter downloads took far too long. The old
       loop copied the whole remaining buffer for every MP3 frame
       and chained a promise per frame (millions of frames per
       reciter). Now frames are walked with an offset in a plain
       loop, pausing only when the decode/encode queues are full. */
    var buf = new Uint8Array(0), bufOff = 0, id3Skipped = false, frameTs = 0;
    function append(chunk){
      if(bufOff > 0){ buf = buf.slice(bufOff); bufOff = 0; }
      var nb = new Uint8Array(buf.length + chunk.length);
      nb.set(buf, 0); nb.set(chunk, buf.length);
      buf = nb;
    }
    function processFrames(final){
      function loop(){
        while(true){
          if(signal.aborted) throw new DOMException("aborted", "AbortError");
          if(encErr) throw encErr;
          if(decErr) throw decErr;
          if(emitErr) throw emitErr;
          var avail = buf.length - bufOff;
          if(!id3Skipped){
            if(avail < 10 && !final) return Promise.resolve();
            if(avail >= 10 && buf[bufOff] === 0x49 &&
               buf[bufOff + 1] === 0x44 && buf[bufOff + 2] === 0x33){
              var sz = ((buf[bufOff + 6] & 0x7F) << 21) |
                       ((buf[bufOff + 7] & 0x7F) << 14) |
                       ((buf[bufOff + 8] & 0x7F) << 7) | (buf[bufOff + 9] & 0x7F);
              var total = 10 + sz + ((buf[bufOff + 5] & 0x10) ? 10 : 0);
              if(avail < total && !final) return Promise.resolve();
              bufOff += Math.min(total, avail);
              avail = buf.length - bufOff;
            }
            id3Skipped = true;
          }
          if(avail < 4){
            if(final){ buf = new Uint8Array(0); bufOff = 0; }
            return Promise.resolve();
          }
          var info = mp3FrameInfo(buf, bufOff);
          if(!info){
            var idx = -1;
            for(var i = bufOff + 1; i + 1 < buf.length; i++)
              if(buf[i] === 0xFF && (buf[i + 1] & 0xE0) === 0xE0){ idx = i; break; }
            if(idx < 0){
              if(final){ buf = new Uint8Array(0); bufOff = 0; }
              else if(avail > 65536) bufOff = buf.length - 3;
              return Promise.resolve();
            }
            bufOff = idx;
            continue;
          }
          if(avail < info.len){
            if(final){ buf = new Uint8Array(0); bufOff = 0; }
            return Promise.resolve();
          }
          var frame = buf.slice(bufOff, bufOff + info.len);
          bufOff += info.len;
          if(bufOff > 262144){ buf = buf.slice(bufOff); bufOff = 0; }
          var ts = Math.round(frameTs * 1e6 / info.sr);
          frameTs += info.samples;
          if(useDecoder){
            decoder.decode(new EncodedAudioChunk(
              {type:"key", timestamp:ts, data:frame}));
          } else {
            segParts.push(frame); segBytes += frame.length;
            if(segBytes >= (mode === "mp3wasm" ? 131072 : 524288))
              return decodeSegment().then(loop);
          }
          if((decoder && decoder.decodeQueueSize > 60) ||
             (encoder && encoder.encodeQueueSize > 60))
            return sleepMs(10).then(loop);
        }
      }
      if(decChecked) return loop();
      /* first frame decides the decoder configuration */
      var avail0 = buf.length - bufOff;
      var peekOff = bufOff;
      if(avail0 >= 10 && buf[bufOff] === 0x49 && buf[bufOff + 1] === 0x44 &&
         buf[bufOff + 2] === 0x33){
        var id3Len = 10 + (((buf[bufOff + 6] & 0x7F) << 21) |
          ((buf[bufOff + 7] & 0x7F) << 14) | ((buf[bufOff + 8] & 0x7F) << 7) |
          (buf[bufOff + 9] & 0x7F)) + ((buf[bufOff + 5] & 0x10) ? 10 : 0);
        if(avail0 > id3Len) peekOff = bufOff + id3Len;
      }
      var info0 = avail0 >= 4 ? mp3FrameInfo(buf, peekOff) : null;
      if(!info0 && !final && avail0 < 65536) return Promise.resolve();
      if(!info0) return loop();
      return ensureDecoder(info0).then(loop);
    }
    var reader = res.body && res.body.getReader ? res.body.getReader() : null;
    var readAll;
    if(reader){
      readAll = (function pump(){
        return reader.read().then(function(part){
          if(part.done) return processFrames(true);
          onBytes(part.value.length);
          append(part.value);
          return processFrames(false).then(pump);
        });
      })();
    } else {
      readAll = res.arrayBuffer().then(function(ab){
        onBytes(ab.byteLength);
        append(new Uint8Array(ab));
        return processFrames(true);
      });
    }
    return readAll.then(function(){
      return useDecoder ? decoder.flush() : decodeSegment();
    }).then(function(){
      if(decErr) throw decErr;
      if(wasmEnc){
        var tail = wasmEnc.finalize();
        if(tail.length) emitQ(new Uint8Array(tail));
        return null;
      }
      if(!encoder) throw new Error("no audio decoded");
      return encoder.flush();
    }).then(function(){
      if(encErr) throw encErr;
      return muxer ? muxer.finish() : null;
    }).then(function(){
      return emitChain;
    }).then(function(){
      if(emitErr) throw emitErr;
      if(decoder){ try{ decoder.close(); }catch(e){} }
      if(encoder){ try{ encoder.close(); }catch(e){} }
      if(actx){ try{ actx.close(); }catch(e){} }
      return emitted;
    }).catch(function(err){
      if(decoder){ try{ decoder.close(); }catch(e){} }
      if(encoder){ try{ encoder.close(); }catch(e){} }
      if(actx){ try{ actx.close(); }catch(e){} }
      throw err;
    });
  }
  function startWebDownload(r, row, state, bar, btn){
    if(webDlActive){
      showToast("يوجد تحميل جارٍ الآن، انتظر حتى ينتهي أو أوقفه أولًا");
      return;
    }
    detectWebCompress().then(function(mode){
    /* Abdul Basit's source is already 32kbps: stored as it is */
    var compress = (mode === "opus" || mode === "aac" || mode === "mp3wasm") &&
      r.id !== "ar.abdulbasitmurattal";
    var ext = compress && mode !== "mp3wasm"
      ? (mode === "opus" ? "opus" : "aac") : "mp3";
    var total = RECITER_BYTES[r.id] || 0;
    var tracks = r.partial || null;
    var trackCount = tracks ? tracks.length : 114;
    /* Every sheikh downloads into the site itself (see
       RECITER_CACHE), like the ruqyah; the one-.zip download is
       only the fallback when the browser has no in-site storage. */
    var inSite = !!window.caches;
    var zipMode = !inSite; /* one compressed .zip file, unless in-site */
    var msg = (tracks
        ? "تحميل السور الكاملة المتاحة بصوت " + r.name + " (" + arN(trackCount) + " سورة فقط، مصحفه غير كامل) — "
        : "تحميل القرآن كله (١١٤ سورة) بصوت " + r.name + " — ") +
      reciterSizeTxt(r.id) + ".\n" +
      (compress
        ? "سيُضغط الصوت أثناء التحميل كما في التطبيق لتكون المساحة أصغر، والجودة أقل قليلًا. وستنزل عدة سور معًا لينتهي التحميل بسرعة.\n"
        : mode === "none" && r.id !== "ar.abdulbasitmurattal"
          ? "متصفحك لا يدعم ضغط الصوت، فسينزل بالحجم الأصلي الكبير.\n"
          : "") +
      (inSite
        ? "سينزل داخل الموقع مرة واحدة، وبعد ذلك يعمل دون إنترنت ولن تحتاج إلى تحميله مرة أخرى. سيُحفظ داخل الموقع على الجهاز والمتصفح نفسيهما، وإذا حذفت بيانات الموقع فسيحتاج إلى التحميل مرة أخرى.\n"
        : "سينزل في ملف مضغوط واحد على هاتفك أو حاسوبك.\n") +
      "اترك هذه الصفحة مفتوحة حتى ينتهي، ويمكنك إيقافه في أي وقت من زر الإيقاف.\n\nهل نبدأ التحميل؟";
    if(!window.confirm(msg)) return;
    var active = {reciter:r, tracks:tracks, controller:new AbortController(), surah:0,
      bytes:0, pct:0, doneCount:0, text:"جارٍ التحميل… ٠٪", wakeLock:null,
      inSite:inSite, stored:0,
      ui:{row:row, state:state, bar:bar, btn:btn}};
    webDlActive = active;
    row.classList.add("downloading");
    btn.innerHTML = STOP_ICON;
    btn.setAttribute("aria-label", "إيقاف تحميل القرآن بصوت " + r.name);
    bar.style.width = "1%";
    state.className = "rr-state";
    state.textContent = active.text;
    if(navigator.wakeLock && navigator.wakeLock.request)
      navigator.wakeLock.request("screen").then(function(w){ active.wakeLock = w; }).catch(function(){});
    var lastPaint = 0;
    function progress(surah, bytes){
      active.surah = surah; active.bytes = bytes;
      active.pct = total ? Math.min(99, bytes / total * 100) : surah / trackCount * 100;
      /* Hamed, 26 Dec: Masaad showed ٦٤ ميجابايت downloaded while
         his written size is ٢٢ — bytes counts the source before
         compression. Show the compressed size so far, matching
         the written size beside his name. Capped at that written
         size, so the megabytes never pass it before completion:
         when they reach it, the download is complete. */
      var writtenBytes = compress
        ? (RECITER_BYTES_COMPRESSED[r.id] || total) : total;
      var shownBytes = compress && total
        ? bytes * writtenBytes / total
        : bytes;
      if(writtenBytes) shownBytes = Math.min(shownBytes, writtenBytes);
      /* Hamed, 27 Dec: Sudais showed ٢٨٪ with ١١١ of his written
         ٣٨٢ ميجابايت (which is ٢٩٪) at "السورة ٨ من ١١٤" — the
         percent was floored while the megabytes were rounded, and
         the surah number was whichever of the parallel downloads
         reported last, jumping around. Round both the same way,
         and count the surahs actually finished: the first surahs
         are the longest, so few finished can still be many
         megabytes. */
      active.text = (compress ? "جارٍ التحميل والضغط… " : "جارٍ التحميل… ") + arN(Math.min(99, Math.round(active.pct))) + "٪ — خلصت " +
        arN(active.doneCount) + " من " + arN(trackCount) + " سورة (" + arN(Math.round(shownBytes / 1e6)) + " ميجابايت)";
      var now = Date.now();
      if(now - lastPaint > 250){ lastPaint = now; webDlPaint(active); }
    }
    function fetchSurah(n){
      return fetch(surahAudioUrl(r, n), {signal:active.controller.signal})
        .then(function(res){
          if(!res.ok) throw new Error("http " + res.status);
          return res;
        }).catch(function(err){
          /* Masaad streams through the site proxy; if that ever
             fails, fall back to archive.org directly (it allows
             cross-origin reads) instead of failing the download */
          if(r.id !== "ar.abdulrahmanmossad" ||
             active.controller.signal.aborted) throw err;
          return fetch("https://archive.org/download/AbdulrahmanMassaad/" +
            ("00" + n).slice(-3) + ".mp3",
            {signal:active.controller.signal})
            .then(function(res){
              if(!res.ok) throw new Error("http " + res.status);
              return res;
            });
        });
    }
    /* Hamed, 26 Dec: the sheikhs took far too long to download.
       Surahs now download (and compress) several at a time instead
       of one after another. The wasm MP3 encoder is a single shared
       instance, so that path stays one at a time. A surah that
       fails is retried once instead of killing the whole download. */
    var dlList = tracks ||
      Array.from({length:114}, function(_, i){ return i + 1; });
    var dlConc = (compress && mode === "mp3wasm") ? 1 : 4;
    function produceSurah(n, wantCrc){
      /* in-site download resumes: a surah already stored inside
         the site is not downloaded again */
      if(inSite){
        return reciterCachedBlob(r, n).then(function(blob){
          if(blob){
            active.stored++;
            /* Count a resumed surah by its real stored size, not
               an average share: surahs differ hugely in length,
               and the average made the megabytes pass the written
               size long before a resumed download finished. */
            active.bytes += compress && total && RECITER_BYTES_COMPRESSED[r.id]
              ? blob.size * total / RECITER_BYTES_COMPRESSED[r.id]
              : blob.size;
            progress(n, active.bytes);
            return {n:n, blob:null, crc:0, size:0, cached:true};
          }
          return produceFresh(n, wantCrc);
        });
      }
      return produceFresh(n, wantCrc);
    }
    function produceFresh(n, wantCrc){
      var attemptBytes = 0;
      function attempt(){
        attemptBytes = 0;
        return fetchSurah(n).then(function(res){
          if(!compress){
            return res.blob().then(function(blob){
              attemptBytes = blob.size;
              active.bytes += blob.size;
              progress(n, active.bytes);
              return blob;
            });
          }
          var parts = [];
          return compressSurahStream(res, mode, function(bytes){
            parts.push(bytes);
            return Promise.resolve();
          }, function(nb){
            attemptBytes += nb;
            active.bytes += nb;
            progress(n, active.bytes);
          }, active.controller.signal).then(function(){
            return new Blob(parts, {type: mode === "opus" ? "audio/ogg"
              : mode === "aac" ? "audio/aac" : "audio/mpeg"});
          });
        }).catch(function(err){
          active.bytes -= attemptBytes;
          throw err;
        });
      }
      return attempt().catch(function(err){
        if(active.controller.signal.aborted) throw err;
        return sleepMs(800).then(attempt);
      }).then(function(blob){
        if(!wantCrc) return {n:n, blob:blob, crc:0, size:blob.size};
        return blob.arrayBuffer().then(function(ab){
          var u8 = new Uint8Array(ab), crc = 0;
          for(var off = 0; off < u8.length; off += 1048576)
            crc = crc32Update(crc, u8.subarray(off, off + 1048576));
          return {n:n, blob:blob, crc:crc, size:blob.size};
        });
      });
    }
    function runParallel(onDone){
      var next = 0, failed = null;
      function worker(){
        if(failed || next >= dlList.length) return Promise.resolve();
        var n = dlList[next++];
        return produceSurah(n, zipMode).then(function(item){
          active.doneCount++;
          return onDone(item);
        }).then(worker).catch(function(err){
          if(!failed) failed = err;
          active.surah = n;
          try{ active.controller.abort(); }catch(e){}
        });
      }
      var workers = [];
      for(var w = 0; w < Math.min(dlConc, dlList.length); w++)
        workers.push(worker());
      return Promise.all(workers).then(function(){
        if(failed) throw failed;
      });
    }
    function saveZipBlob(blob, fileName){
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function(){ URL.revokeObjectURL(a.href); }, 120000);
    }
    /* One .zip sink for every browser: picked file (desktop
       Chrome/Edge), else OPFS streamed to disk then one download,
       else Blob parts saved as one .zip. */
    function zipSink(fileName){
      if(typeof window.showSaveFilePicker === "function"){
        return window.showSaveFilePicker({
          suggestedName: fileName,
          types: [{description:"ملف مضغوط", accept:{"application/zip":[".zip"]}}]
        }).then(function(handle){ return handle.createWritable(); })
        .then(function(writer){
          return {
            write: function(chunk){ return writer.write(chunk); },
            close: function(){ return writer.close(); },
            abort: function(){ return writer.abort().catch(function(){}); }
          };
        });
      }
      if(navigator.storage && navigator.storage.getDirectory){
        return navigator.storage.getDirectory().then(function(root){
          var tmpName = "mataab-sheikh-download.zip";
          return root.removeEntry(tmpName).catch(function(){})
          .then(function(){ return root.getFileHandle(tmpName, {create:true}); })
          .then(function(handle){
            if(!handle.createWritable) throw new Error("no opfs writable");
            return handle.createWritable().then(function(writer){
              return {
                write: function(chunk){ return writer.write(chunk); },
                close: function(){
                  return writer.close()
                  .then(function(){ return handle.getFile(); })
                  .then(function(file){
                    saveZipBlob(file, fileName);
                    setTimeout(function(){
                      root.removeEntry(tmpName).catch(function(){});
                    }, 120000);
                  });
                },
                abort: function(){
                  return writer.abort().catch(function(){})
                  .then(function(){ return root.removeEntry(tmpName).catch(function(){}); });
                }
              };
            });
          });
        }).catch(function(){ return memoryZipSink(fileName); });
      }
      return Promise.resolve(memoryZipSink(fileName));
    }
    function memoryZipSink(fileName){
      var parts = [];
      return {
        write: function(chunk){ parts.push(chunk); return Promise.resolve(); },
        close: function(){
          saveZipBlob(new Blob(parts, {type:"application/zip"}), fileName);
          parts = [];
          return Promise.resolve();
        },
        abort: function(){ parts = []; return Promise.resolve(); }
      };
    }
    var run = inSite
      ? runParallel(function(item){
          if(item.cached) return Promise.resolve();
          return reciterStoreBlob(r, item.n, item.blob).then(function(){
            active.stored++;
            inSiteManifestSet(r.id, active.stored);
          }).catch(function(err){
            if(err && (err.name === "QuotaExceededError" ||
               /quota/i.test(String(err.message || err))))
              active.quota = true;
            throw err;
          });
        }).then(function(){
          if(navigator.storage && navigator.storage.persist)
            navigator.storage.persist().catch(function(){});
        })
      : zipSink((tracks ? "سور " : "القرآن كامل - ") + r.name + ".zip")
      .then(function(sink){
        var written = 0, central = [], enc = new TextEncoder();
        var now = new Date();
        var dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
        var dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
        function write(chunk){
          written += chunk.length || chunk.byteLength || 0;
          return sink.write(chunk);
        }
        /* finished surahs wait here and are written in order */
        var ready = {}, writeIdx = 0, writeChain = Promise.resolve();
        function flushReady(){
          while(ready[dlList[writeIdx]]){
            var item = ready[dlList[writeIdx]];
            delete ready[dlList[writeIdx]];
            writeIdx++;
            writeChain = writeChain.then((function(it){
              return function(){
                var nameBytes = enc.encode(surahFileName(it.n, ext));
                var offset = written;
                var hb = new ArrayBuffer(30), hd = new DataView(hb);
                hd.setUint32(0, 0x04034b50, true);
                hd.setUint16(4, 20, true); hd.setUint16(6, 0x0808, true);
                hd.setUint16(8, 0, true);
                hd.setUint16(10, dosTime, true); hd.setUint16(12, dosDate, true);
                hd.setUint16(26, nameBytes.length, true);
                return write(new Uint8Array(hb))
                .then(function(){ return write(nameBytes); })
                .then(function(){ return it.blob.arrayBuffer(); })
                .then(function(ab){ return write(new Uint8Array(ab)); })
                .then(function(){
                  var db = new ArrayBuffer(16), dd = new DataView(db);
                  dd.setUint32(0, 0x08074b50, true);
                  dd.setUint32(4, it.crc, true);
                  dd.setUint32(8, it.size, true);
                  dd.setUint32(12, it.size, true);
                  central.push({nameBytes:nameBytes, crc:it.crc,
                    size:it.size, offset:offset});
                  return write(new Uint8Array(db));
                });
              };
            })(item));
          }
          return writeChain;
        }
        return runParallel(function(item){
          ready[item.n] = item;
          return flushReady();
        }).then(function(){ return writeChain; })
        .then(function(){
          var cdStart = written, cd = Promise.resolve();
          central.forEach(function(e){
            cd = cd.then(function(){
              var cb = new ArrayBuffer(46), cv = new DataView(cb);
              cv.setUint32(0, 0x02014b50, true);
              cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
              cv.setUint16(8, 0x0808, true); cv.setUint16(10, 0, true);
              cv.setUint16(12, dosTime, true); cv.setUint16(14, dosDate, true);
              cv.setUint32(16, e.crc, true);
              cv.setUint32(20, e.size, true); cv.setUint32(24, e.size, true);
              cv.setUint16(28, e.nameBytes.length, true);
              cv.setUint32(42, e.offset, true);
              return write(new Uint8Array(cb)).then(function(){ return write(e.nameBytes); });
            });
          });
          return cd.then(function(){
            var eb = new ArrayBuffer(22), ev = new DataView(eb);
            ev.setUint32(0, 0x06054b50, true);
            ev.setUint16(8, central.length, true);
            ev.setUint16(10, central.length, true);
            ev.setUint32(12, written - cdStart, true);
            ev.setUint32(16, cdStart, true);
            return write(new Uint8Array(eb));
          });
        }).then(function(){ return sink.close(); })
        .catch(function(err){
          return sink.abort().catch(function(){}).then(function(){ throw err; });
        });
      });
    run.then(function(){
      active.pct = 100; webDlPaint(active);
      webDlFinish(active, true, false);
    }).catch(function(err){
      var stopped = err && (err.name === "AbortError" || active.controller.signal.aborted);
      /* user closed the save-file picker before choosing */
      if(err && err.name === "AbortError" && active.surah === 0 && !active.bytes){
        if(webDlActive === active) webDlActive = null;
        row.classList.remove("downloading");
        btn.innerHTML = DL_ICON;
        state.textContent = active.reciter.partial
          ? "متاح له " + arN(active.reciter.partial.length) + " سورة كاملة فقط" : "";
        bar.style.width = "0%";
        return;
      }
      webDlFinish(active, false, stopped);
    });
    });
  }
  function openListen(number){
    purgePoisonedMasaadCache();
    detectWebCompress();
    ensureQuranData(function(ok){
      if(!ok) return;
      listenSurah = window.QURAN_DATA[number - 1];
      var reciters = window.RECITERS || [];
      if(!listenReciter) listenReciter = reciters[0];
      var downloaded = dlSet();
      surahBrowser.style.display = "none";
      listenView.classList.add("show");
      listenView.innerHTML =
        '<button class="btn" type="button" id="listenBack" style="margin-bottom:12px">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 5l7 7-7 7"/></svg>' +
        'العودة إلى قائمة السور</button>' +
        '<div class="player player-approved" id="player">' +
          '<div class="pl-photo-wrap" id="plPhotoWrap"><img class="pl-photo" id="plPhoto" src="' + (listenReciter && listenReciter.photo ? reciterPhoto(listenReciter) : "") + '" alt="' + esc(listenReciter ? listenReciter.name : "") + '"><span class="pl-heart"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg></span></div>' +
          '<div class="pl-title">' + esc(cleanSurahName(listenSurah.name).replace(/[\u064B-\u0652\u0670\u0640]/g, "")) + '</div>' +
          '<div class="pl-reciter" id="plReciter"></div>' +
          '<div class="pl-divider" aria-hidden="true"><span></span><i></i><span></span></div>' +
          '<div class="pl-bar"><div class="pl-wave" id="plWave" aria-hidden="true"><svg class="pl-wave-base" viewBox="0 0 575 64" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="23" width="5" height="18" rx="2.5"/><rect x="10" y="15" width="5" height="34" rx="2.5"/><rect x="20" y="6" width="5" height="52" rx="2.5"/><rect x="30" y="18" width="5" height="28" rx="2.5"/><rect x="40" y="24" width="5" height="16" rx="2.5"/><rect x="50" y="21" width="5" height="22" rx="2.5"/><rect x="60" y="17" width="5" height="30" rx="2.5"/><rect x="70" y="22" width="5" height="20" rx="2.5"/><rect x="80" y="25" width="5" height="14" rx="2.5"/><rect x="90" y="23" width="5" height="18" rx="2.5"/><rect x="100" y="20" width="5" height="24" rx="2.5"/><rect x="110" y="23" width="5" height="18" rx="2.5"/><rect x="120" y="25" width="5" height="14" rx="2.5"/><rect x="130" y="22" width="5" height="20" rx="2.5"/><rect x="140" y="19" width="5" height="26" rx="2.5"/><rect x="150" y="22" width="5" height="20" rx="2.5"/><rect x="160" y="25" width="5" height="14" rx="2.5"/><rect x="170" y="23" width="5" height="18" rx="2.5"/><rect x="180" y="20" width="5" height="24" rx="2.5"/><rect x="190" y="17" width="5" height="30" rx="2.5"/><rect x="200" y="21" width="5" height="22" rx="2.5"/><rect x="210" y="24" width="5" height="16" rx="2.5"/><rect x="220" y="22" width="5" height="20" rx="2.5"/><rect x="230" y="18" width="5" height="28" rx="2.5"/><rect x="240" y="13" width="5" height="38" rx="2.5"/><rect x="250" y="17" width="5" height="30" rx="2.5"/><rect x="260" y="22" width="5" height="20" rx="2.5"/><rect x="270" y="25" width="5" height="14" rx="2.5"/><rect x="280" y="23" width="5" height="18" rx="2.5"/><rect x="290" y="19" width="5" height="26" rx="2.5"/><rect x="300" y="15" width="5" height="34" rx="2.5"/><rect x="310" y="19" width="5" height="26" rx="2.5"/><rect x="320" y="23" width="5" height="18" rx="2.5"/><rect x="330" y="25" width="5" height="14" rx="2.5"/><rect x="340" y="22" width="5" height="20" rx="2.5"/><rect x="350" y="18" width="5" height="28" rx="2.5"/><rect x="360" y="14" width="5" height="36" rx="2.5"/><rect x="370" y="18" width="5" height="28" rx="2.5"/><rect x="380" y="22" width="5" height="20" rx="2.5"/><rect x="390" y="25" width="5" height="14" rx="2.5"/><rect x="400" y="23" width="5" height="18" rx="2.5"/><rect x="410" y="20" width="5" height="24" rx="2.5"/><rect x="420" y="16" width="5" height="32" rx="2.5"/><rect x="430" y="11" width="5" height="42" rx="2.5"/><rect x="440" y="15" width="5" height="34" rx="2.5"/><rect x="450" y="20" width="5" height="24" rx="2.5"/><rect x="460" y="24" width="5" height="16" rx="2.5"/><rect x="470" y="21" width="5" height="22" rx="2.5"/><rect x="480" y="17" width="5" height="30" rx="2.5"/><rect x="490" y="20" width="5" height="24" rx="2.5"/><rect x="500" y="24" width="5" height="16" rx="2.5"/><rect x="510" y="22" width="5" height="20" rx="2.5"/><rect x="520" y="18" width="5" height="28" rx="2.5"/><rect x="530" y="14" width="5" height="36" rx="2.5"/><rect x="540" y="18" width="5" height="28" rx="2.5"/><rect x="550" y="23" width="5" height="18" rx="2.5"/></svg><svg class="pl-wave-played" viewBox="0 0 575 64" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="23" width="5" height="18" rx="2.5"/><rect x="10" y="15" width="5" height="34" rx="2.5"/><rect x="20" y="6" width="5" height="52" rx="2.5"/><rect x="30" y="18" width="5" height="28" rx="2.5"/><rect x="40" y="24" width="5" height="16" rx="2.5"/><rect x="50" y="21" width="5" height="22" rx="2.5"/><rect x="60" y="17" width="5" height="30" rx="2.5"/><rect x="70" y="22" width="5" height="20" rx="2.5"/><rect x="80" y="25" width="5" height="14" rx="2.5"/><rect x="90" y="23" width="5" height="18" rx="2.5"/><rect x="100" y="20" width="5" height="24" rx="2.5"/><rect x="110" y="23" width="5" height="18" rx="2.5"/><rect x="120" y="25" width="5" height="14" rx="2.5"/><rect x="130" y="22" width="5" height="20" rx="2.5"/><rect x="140" y="19" width="5" height="26" rx="2.5"/><rect x="150" y="22" width="5" height="20" rx="2.5"/><rect x="160" y="25" width="5" height="14" rx="2.5"/><rect x="170" y="23" width="5" height="18" rx="2.5"/><rect x="180" y="20" width="5" height="24" rx="2.5"/><rect x="190" y="17" width="5" height="30" rx="2.5"/><rect x="200" y="21" width="5" height="22" rx="2.5"/><rect x="210" y="24" width="5" height="16" rx="2.5"/><rect x="220" y="22" width="5" height="20" rx="2.5"/><rect x="230" y="18" width="5" height="28" rx="2.5"/><rect x="240" y="13" width="5" height="38" rx="2.5"/><rect x="250" y="17" width="5" height="30" rx="2.5"/><rect x="260" y="22" width="5" height="20" rx="2.5"/><rect x="270" y="25" width="5" height="14" rx="2.5"/><rect x="280" y="23" width="5" height="18" rx="2.5"/><rect x="290" y="19" width="5" height="26" rx="2.5"/><rect x="300" y="15" width="5" height="34" rx="2.5"/><rect x="310" y="19" width="5" height="26" rx="2.5"/><rect x="320" y="23" width="5" height="18" rx="2.5"/><rect x="330" y="25" width="5" height="14" rx="2.5"/><rect x="340" y="22" width="5" height="20" rx="2.5"/><rect x="350" y="18" width="5" height="28" rx="2.5"/><rect x="360" y="14" width="5" height="36" rx="2.5"/><rect x="370" y="18" width="5" height="28" rx="2.5"/><rect x="380" y="22" width="5" height="20" rx="2.5"/><rect x="390" y="25" width="5" height="14" rx="2.5"/><rect x="400" y="23" width="5" height="18" rx="2.5"/><rect x="410" y="20" width="5" height="24" rx="2.5"/><rect x="420" y="16" width="5" height="32" rx="2.5"/><rect x="430" y="11" width="5" height="42" rx="2.5"/><rect x="440" y="15" width="5" height="34" rx="2.5"/><rect x="450" y="20" width="5" height="24" rx="2.5"/><rect x="460" y="24" width="5" height="16" rx="2.5"/><rect x="470" y="21" width="5" height="22" rx="2.5"/><rect x="480" y="17" width="5" height="30" rx="2.5"/><rect x="490" y="20" width="5" height="24" rx="2.5"/><rect x="500" y="24" width="5" height="16" rx="2.5"/><rect x="510" y="22" width="5" height="20" rx="2.5"/><rect x="520" y="18" width="5" height="28" rx="2.5"/><rect x="530" y="14" width="5" height="36" rx="2.5"/><rect x="540" y="18" width="5" height="28" rx="2.5"/><rect x="550" y="23" width="5" height="18" rx="2.5"/></svg></div><input type="range" id="plSeek" min="0" max="1000" value="0" aria-label="تقدم التشغيل">' +
          '<div class="pl-times"><span id="plCur">0:00</span><span id="plDur">0:00</span></div></div>' +
          '<div class="pl-controls">' +
            '<button class="pl-btn" type="button" id="plRepeat" aria-pressed="false" aria-label="تكرار السورة">' + REPEAT_ICON + '</button>' +
            '<button class="pl-btn pl-skip" type="button" id="plBack10" aria-label="ترجيع ١٠ ثواني">' + BACK_ICON + '<small>10</small></button>' +
            '<button class="pl-btn main" type="button" id="plPlay" aria-label="تشغيل أو إيقاف">' + PLAY_ICON + '</button>' +
            '<button class="pl-btn pl-skip" type="button" id="plFwd10" aria-label="تقديم ١٠ ثواني">' + FWD_ICON + '<small>10</small></button>' +
          '</div></div>' +
        '<div class="sheet-ref" style="margin:4px 0 10px">اختر الشيخ</div>' +
        '<div class="reciter-search"><span class="rs-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.8" cy="10.8" r="6.4"/><path d="m15.6 15.6 4.6 4.6"/></svg></span>' +
        '<input type="search" id="reciterSearch" placeholder="ابحث عن شيخ بالاسم…" aria-label="بحث عن شيخ"></div>' +
        '<div class="reciter-list" id="reciterList">' +
        reciters.map(function(r){
          var done = downloaded.indexOf(r.id) !== -1;
          return '<div class="reciter-row" role="button" tabindex="0" data-reciter="' + r.id + '" aria-pressed="' +
            (listenReciter && r.id === listenReciter.id) + '">' +
            (r.photo ? '<img class="rr-photo" src="' + reciterPhoto(r) + '" alt="" loading="lazy">' : '') +
            '<div class="rr-main"><div class="rr-name"><span class="rr-name-txt">' + esc(r.name) + '</span>' +
            '<span class="rr-size" data-reciter="' + r.id + '">' + reciterSizeTxt(r.id) + '</span></div>' +
            '<div class="rr-state' + (done ? " done" : "") + '">' +
            (r.partial
              ? (r.partial.indexOf(listenSurah.n) !== -1
                  ? "متاح له " + arN(r.partial.length) + " سورة كاملة فقط"
                  : "هذه السورة غير متاحة بصوته — متاح له " + arN(r.partial.length) + " سورة كاملة فقط")
              : "") + '</div>' +
            '<div class="rr-dl-note">' +
            (done
              ? "محمّل على جهازك — يمكنك الاستماع دون إنترنت"
              : inSiteNote(r)) +
            '</div>' +
            '<div class="rr-prog"><i></i></div></div>' +
            '<button class="rr-dl' + (done ? " done" : "") + '" type="button" data-dl="' + r.id +
            '" aria-label="تحميل صوت ' + esc(r.name) + '">' + (done ? CHECK_ICON : DL_ICON) + '</button></div>';
        }).join("") + '<div class="reciter-empty" id="reciterEmpty">لا يوجد شيخ بهذا الاسم</div></div>';

      if(webDlActive){
        var dlRow = listenView.querySelector('[data-reciter="' + webDlActive.reciter.id + '"]');
        if(dlRow){
          dlRow.classList.add("downloading");
          var dlBtn = dlRow.querySelector(".rr-dl");
          dlBtn.innerHTML = STOP_ICON;
          dlBtn.setAttribute("aria-label", "إيقاف تحميل القرآن بصوت " + webDlActive.reciter.name);
          webDlActive.ui = {row:dlRow, state:dlRow.querySelector(".rr-state"),
            bar:dlRow.querySelector(".rr-prog i"), btn:dlBtn};
          webDlPaint(webDlActive);
        }
      }
      /* sheikhs stored inside the site: check mark / stored count
         painted at once from the manifest, then verified against
         the real cache (like the ruqyah rows) */
      if(!nativeRec() && window.caches){
        var manifest = inSiteManifest();
        reciters.forEach(function(r){
          var count = manifest[r.id] || 0;
          if(!count) return;
          if(webDlActive && webDlActive.reciter.id === r.id) return;
          var row0 = listenView.querySelector(
            '[data-reciter="' + r.id + '"]');
          paintInSiteRow(row0, r, count);
          reciterCachedCount(r).then(function(real){
            if(real === count) return;
            inSiteManifestSet(r.id, real);
            if(webDlActive && webDlActive.reciter.id === r.id) return;
            paintInSiteRow(listenView.querySelector(
              '[data-reciter="' + r.id + '"]'), r, real);
          });
        });
      }
      if(listenAudio && listenAudio._poll) clearInterval(listenAudio._poll);
      if(listenAudio && !nativeRec()){ listenAudio.pause(); }
      listenAudio = nativeRec() ? makeNativeAudio() : new Audio();
      /* auto, not metadata: the chosen surah should already be
         buffering while the player paints, so it starts at once */
      listenAudio.preload = "auto";
      /* real downloaded state from device storage (native only) */
      var nativeStatus = {};
      if(nativeRec()){
        reciters.forEach(function(r){
          nativeRec().reciterStatus({reciterId:r.id}).then(function(st){
            nativeStatus[r.id] = st;
            var row = listenView.querySelector('[data-reciter="' + r.id + '"]');
            if(!row) return;
            var state = row.querySelector(".rr-state");
            var btn = row.querySelector(".rr-dl");
            if(st.complete){
              state.className = "rr-state done";
              state.textContent = "محمّل على الجهاز — يُسمع دون إنترنت (اضغط علامة التحميل لحذفه)";
              btn.classList.add("done"); btn.innerHTML = CHECK_ICON;
            } else if(st.downloaded > 0){
              state.textContent = "حُمّل " + arN(st.downloaded) + " من ١١٤ سورة — اضغط التحميل ليكمل من مكانه";
            }
          }).catch(function(){});
        });
      }
      var seek = $("plSeek"), cur = $("plCur"), dur = $("plDur"), playBtn = $("plPlay");
      var plWave = $("plWave");
      function paintSeek(pct){
        pct = Math.max(0, Math.min(100, pct || 0));
        seek.value = Math.round(pct * 10);
        if(plWave) plWave.style.setProperty("--pl-progress", pct + "%");
      }
      paintSeek(0);
      function surahSrc(r, n){
        var st = nativeStatus[r.id];
        return (st && st.complete && st.dir)
          ? st.dir + "/" + n +
            (st.exts && st.exts[n - 1] === "a" ? ".m4a" : ".mp3")
          : surahAudioUrl(r, n);
      }
      function paintListenHead(){
        var h = listenView.querySelector(".listen-head h3");
        if(h) h.textContent = cleanSurahName(listenSurah.name);
        var t = listenView.querySelector(".pl-title");
        if(t) t.textContent = cleanSurahName(listenSurah.name).replace(/[\u064B-\u0652\u0670\u0640]/g, "");
      }
      var loadToken = 0, listenObjectUrl = null;
      function loadReciter(r, autoplay){
        listenReciter = r;
        paintSurahAvailability();
        $("plReciter").textContent = ("بصوت " + r.name).replace(/[\u064B-\u0652\u0670\u0640]/g, "");
        var plPhoto = $("plPhoto"), plPhotoWrap = $("plPhotoWrap");
        if(plPhoto && plPhotoWrap){
          if(r.photo){ plPhoto.src = reciterPhoto(r); plPhoto.alt = r.name; plPhotoWrap.classList.remove("no-photo"); }
          else { plPhoto.removeAttribute("src"); plPhoto.alt = ""; plPhotoWrap.classList.add("no-photo"); }
        }
        paintListenHead();
        listenAudio._title = cleanSurahName(listenSurah.name);
        listenAudio._artist = "بصوت " + r.name;
        listenAudio._surah = listenSurah.n;
        listenAudio._index = listenSurah.n - 1;
        listenAudio._queue = window.QURAN_DATA.filter(function(su){
          return !r.partial || r.partial.indexOf(su.n) !== -1;
        }).map(function(su){
          return {url:surahSrc(r, su.n), title:cleanSurahName(su.name),
                  artist:"بصوت " + r.name, surah:su.n};
        });
        paintSeek(0); cur.textContent = "0:00"; dur.textContent = "0:00";
        playBtn.innerHTML = PLAY_ICON;
        listenView.querySelectorAll(".reciter-row").forEach(function(row){
          row.setAttribute("aria-pressed", row.getAttribute("data-reciter") === r.id ? "true" : "false");
        });
        var token = ++loadToken;
        var surahN = listenSurah.n;
        function setSrc(src){
          if(token !== loadToken) return;
          listenAudio.src = src;
          if(autoplay) listenAudio.play().catch(function(){});
        }
        /* Hamed, 27 Dec: «السور بتتأخر على ما تشتغل في
           الموقع» (Al-Hijr by Masaad stuck at 0:00), then the
           same day: a downloaded Sudais still delayed offline
           — «المفروض إنه يشتغل على طول من غير نت». The two
           cases are opposites and are split here:
           - Downloaded into the site (manifest says stored
             surahs exist): play the stored copy FIRST, exactly
             like the ruqyah. No streaming source is ever set,
             so offline there is no dead network attempt to wait
             out before the swap, and the copy he already
             downloaded is used as it is — never re-downloaded.
             The blob was warmed on pointerdown, so this lands
             in the same moment as the tap. Only a real cache
             miss (partial download, or the browser evicted it)
             falls back to streaming.
           - Not downloaded: the streaming source is set and
             played in the same moment as the tap, with no cache
             lookup in front of it (the Masaad fix). */
        listenAudio._masaadFallback = false;
        var warm = warmReciterBlob(r, surahN);
        if(warm){
          warm.then(function(blob){
            if(token !== loadToken) return;
            if(blob){
              if(listenObjectUrl) URL.revokeObjectURL(listenObjectUrl);
              listenObjectUrl = URL.createObjectURL(blob);
              setSrc(listenObjectUrl);
            } else {
              setSrc(surahSrc(r, surahN));
            }
            warmNextStored(r, surahN, token);
          });
        } else {
          setSrc(surahSrc(r, surahN));
        }
        /* While this surah plays, warm the next stored one so
           auto-next also starts at once with no net. */
        function warmNextStored(rr, n, tok){
          setTimeout(function(){
            if(tok !== loadToken) return;
            var tracks = reciterTracks(rr);
            var idx = tracks.indexOf(n);
            if(idx !== -1 && idx + 1 < tracks.length)
              warmReciterBlob(rr, tracks[idx + 1]);
          }, 3000);
        }
      }
      /* Hamed: tapping a surah after choosing the reciter plays
         it at once; pause/play afterwards is his. A partial
         reciter's unavailable surah never autoplays. */
      loadReciter(listenReciter,
        !(listenReciter && listenReciter.partial &&
          listenReciter.partial.indexOf(listenSurah.n) === -1));
      /* beta-14: native queue advanced (auto-next or notification
         next/previous) — follow it in the player UI */
      listenAudio._onSurahChange = function(n){
        if(!window.QURAN_DATA || !window.QURAN_DATA[n - 1]) return;
        listenSurah = window.QURAN_DATA[n - 1];
        paintListenHead();
        paintSeek(0); cur.textContent = "0:00";
      };
      /* web fallback: next surah by itself when this one ends
         (repeat still repeats the same surah via loop) */
      listenAudio.addEventListener("ended", function(){
        if(listenAudio.loop || nativeRec()) return;
        var nextN = listenSurah.n + 1;
        if(listenReciter && listenReciter.partial){
          var avail = listenReciter.partial.filter(function(x){ return x > listenSurah.n; });
          if(!avail.length) return;
          nextN = avail[0];
        }
        if(nextN > 114) return;
        listenSurah = window.QURAN_DATA[nextN - 1];
        loadReciter(listenReciter, true);
      });
      playBtn.addEventListener("click", function(){
        if(listenAudio.paused){
          /* beta-8: no playback messages at all, success or
             failure — the surah just plays */
          listenAudio.play().catch(function(){});
        } else listenAudio.pause();
      });
      /* if Masaad's redirect/storage host ever fails, fall back
         to archive.org's own redirector instead of silence —
         once only, so a dead source cannot loop */
      listenAudio.addEventListener("error", function(){
        if(nativeRec() || !listenReciter ||
           listenReciter.id !== "ar.abdulrahmanmossad") return;
        if(listenAudio._masaadFallback) return;
        var src = listenAudio.currentSrc || listenAudio.src || "";
        if(src.indexOf("/api/masaad") === -1 &&
           src.indexOf("archive.org") === -1) return;
        listenAudio._masaadFallback = true;
        listenAudio.src = "https://archive.org/download/AbdulrahmanMassaad/" +
          ("00" + listenSurah.n).slice(-3) + ".mp3";
        listenAudio.play().catch(function(){});
      });
      listenAudio.addEventListener("play", function(){ playBtn.innerHTML = PAUSE_ICON; });
      listenAudio.addEventListener("pause", function(){ playBtn.innerHTML = PLAY_ICON; });
      listenAudio.addEventListener("loadedmetadata", function(){
        dur.textContent = "-" + fmtTime(Math.max(0, listenAudio.duration - listenAudio.currentTime));
      });
      listenAudio.addEventListener("timeupdate", function(){
        cur.textContent = fmtTime(listenAudio.currentTime);
        if(listenAudio.duration){
          paintSeek(listenAudio.currentTime / listenAudio.duration * 100);
          dur.textContent = "-" + fmtTime(Math.max(0, listenAudio.duration - listenAudio.currentTime));
        }
      });
      seek.addEventListener("input", function(){
        paintSeek(seek.value / 10);
        if(listenAudio.duration){
          listenAudio.currentTime = seek.value / 1000 * listenAudio.duration;
          cur.textContent = fmtTime(listenAudio.currentTime);
        }
      });
      $("plFwd10").addEventListener("click", function(){
        if(nativeRec()) nativeRec().seekBy({ms:10000});
        else listenAudio.currentTime = Math.min((listenAudio.duration || 0), listenAudio.currentTime + 10);
      });
      $("plBack10").addEventListener("click", function(){
        if(nativeRec()) nativeRec().seekBy({ms:-10000});
        else listenAudio.currentTime = Math.max(0, listenAudio.currentTime - 10);
      });
      $("plRepeat").addEventListener("click", function(){
        listenAudio.loop = !listenAudio.loop;
        this.setAttribute("aria-pressed", listenAudio.loop ? "true" : "false");
      });
      $("listenBack").addEventListener("click", function(){
        /* native playback keeps going in the background with its
           media notification; only the web fallback pauses */
        if(listenAudio && !nativeRec()) listenAudio.pause();
        listenView.classList.remove("show");
        surahBrowser.style.display = "";
        setTimeout(function(){ surahBrowser.scrollIntoView({behavior:"smooth", block:"start"}); }, 60);
      });
      listenView.querySelectorAll(".reciter-row").forEach(function(row){
        /* same warm-up as the surah cards: tapping Masaad's row
           starts his surah's first bytes before the click plays it */
        row.addEventListener("pointerdown", function(e){
          if(nativeRec() || e.target.closest(".rr-dl")) return;
          var r0 = reciters.filter(function(x){
            return x.id === row.getAttribute("data-reciter"); })[0];
          if(!r0 || (r0.partial && r0.partial.indexOf(listenSurah.n) === -1)) return;
          /* downloaded sheikh: warm his stored surah under the
             finger so the tap plays it at once, net or no net */
          if(warmReciterBlob(r0, listenSurah.n)) return;
          if(r0.id !== "ar.abdulrahmanmossad") return;
          try{
            fetch("/api/masaad?surah=" + listenSurah.n + "&v=2",
              {headers:{Range:"bytes=0-131071"}})
              .then(function(res){ if(res.body) return res.body.cancel(); })
              .catch(function(){});
          }catch(err){}
        });
        row.addEventListener("click", function(e){
          if(e.target.closest(".rr-dl")) return;
          var r = reciters.filter(function(x){ return x.id === row.getAttribute("data-reciter"); })[0];
          if(r && r.partial && r.partial.indexOf(listenSurah.n) === -1){
            showToast("هذه السورة غير متاحة بصوت " + r.name + " — متاح له " + arN(r.partial.length) + " سورة كاملة فقط");
            return;
          }
          if(r) loadReciter(r, true);
        });
      });
      $("reciterSearch").addEventListener("input", function(){
        var q = this.value.trim();
        var visible = 0;
        listenView.querySelectorAll(".reciter-row").forEach(function(row){
          var name = row.querySelector(".rr-name").textContent;
          var show = !q || name.indexOf(q) !== -1;
          row.style.display = show ? "" : "none";
          if(show) visible++;
        });
        $("reciterEmpty").style.display = visible ? "none" : "block";
      });
      listenView.querySelectorAll(".rr-dl").forEach(function(btn){
        btn.addEventListener("click", function(e){
          e.stopPropagation();
          var id = btn.getAttribute("data-dl");
          var row = btn.closest(".reciter-row");
          var state = row.querySelector(".rr-state");
          var bar = row.querySelector(".rr-prog i");
          var r = reciters.filter(function(x){ return x.id === id; })[0];
          if(!nativeRec()){
            if(webDlActive && webDlActive.reciter.id === id){
              state.textContent = "جارٍ إيقاف التحميل…";
              webDlActive.controller.abort();
              return;
            }
            if(btn.dataset.inSite === "1"){
              /* already inside the site, like the ruqyah: never
                 download it again; the check only deletes it */
              if(!window.confirm("صوت " + r.name +
                " محمّل داخل الموقع ويعمل دون إنترنت. هل تحذفه من الموقع؟")) return;
              reciterDeleteAll(r).then(function(){
                inSiteManifestSet(r.id, 0);
                paintInSiteRow(row, r, 0);
                showToast("اتحذف تحميل " + r.name + " من الموقع");
              });
              return;
            }
            startWebDownload(r, row, state, bar, btn);
            return;
          }
          var st = nativeStatus[id];
          if(st && st.complete){
            nativeRec().deleteReciter({reciterId:id}).then(function(ns){
              nativeStatus[id] = ns;
              state.className = "rr-state";
              state.textContent = "حمّل صوت الشيخ كاملًا (السور كلها)";
              btn.classList.remove("done"); btn.innerHTML = DL_ICON;
              bar.style.width = "0%";
              showToast("حُذف تحميل " + r.name);
            }).catch(function(){});
            return;
          }
          if(row.classList.contains("downloading")){
            /* beta-7: the download icon became a stop icon — tapping
               it stops the download (finished surahs stay, resuming
               later continues from where it stopped) */
            state.textContent = "جارٍ إيقاف التحميل…";
            if(nativeRec().cancelDownload) nativeRec().cancelDownload().catch(function(){});
            return;
          }
          row.classList.add("downloading");
          btn.innerHTML = STOP_ICON;
          btn.setAttribute("aria-label", "إيقاف تحميل صوت " + r.name);
          /* beta-14: the bar must be visibly there from the first
             moment (it sat at 0% until a whole surah finished,
             which on a big surah looked like no bar at all) */
          bar.style.width = "1%";
          state.textContent = "جارٍ التحميل… ٠٪";
          var urls = [];
          for(var n = 1; n <= 114; n++) urls.push(surahAudioUrl(r, n));
          var onProg = function(ev){
            if(ev.reciterId !== id) return;
            var pct = (typeof ev.percent === "number")
              ? ev.percent : (ev.downloaded || 0) / 114 * 100;
            bar.style.width = Math.max(1, Math.min(100, pct)) + "%";
            if(ev.done){
              row.classList.remove("downloading");
              btn.innerHTML = DL_ICON;
              btn.setAttribute("aria-label", "تحميل صوت " + r.name);
              nativeStatus[id] = ev;
              if(ev.complete){
                state.className = "rr-state done";
                state.textContent = "محمّل على الجهاز — يُسمع دون إنترنت (اضغط علامة التحميل لحذفه)";
                btn.classList.add("done"); btn.innerHTML = CHECK_ICON;
                showToast("انتهى تحميل " + r.name + " — يُسمع دون إنترنت");
              } else {
                state.textContent = "التحميل وقف عند " + arN(ev.downloaded || 0) +
                  " من ١١٤ سورة — اضغط التحميل ليكمل من مكانه";
                if(ev.error && !ev.cancelled) showToast("حدثت مشكلة في التحميل، حاول مرة أخرى");
              }
            } else {
              state.textContent = "جارٍ التحميل… " + arN(Math.floor(pct)) +
                "٪ — " + arN(ev.downloaded || 0) + " من ١١٤ سورة";
            }
          };
          if(nativeRec().addListener) nativeRec().addListener("download", onProg);
          nativeRec().downloadReciter({reciterId:id, urls:urls,
            /* beta-8: compress to 40kbps mono AAC on the device;
               Abdul Basit's source is already 32kbps, keep as is */
            targetKbps: id === "ar.abdulbasitmurattal" ? 0 : 40
          }).catch(function(err){
            row.classList.remove("downloading");
            btn.innerHTML = DL_ICON;
            btn.setAttribute("aria-label", "تحميل صوت " + r.name);
            state.textContent = "لم يبدأ التحميل — اضغط التحميل مرة أخرى";
            showToast("لم يبدأ التحميل، حاول مرة أخرى");
          });
        });
      });
      setTimeout(function(){ listenView.scrollIntoView({behavior:"smooth", block:"start"}); }, 60);
    });
  }
  /* Warm Masaad's surah the moment the finger lands on its card,
     before the click opens the player: the first bytes are then
     already on their way (and in the CDN cache) when play starts,
     instead of the tap looking ignored while archive.org wakes. */
  $("surahArea").addEventListener("pointerdown", function(e){
    if(quranMode !== "listen" || nativeRec()) return;
    if(!listenReciter) return;
    var card = e.target.closest(".surah-card");
    if(!card) return;
    var n = +card.getAttribute("data-surah");
    if(listenReciter.partial && listenReciter.partial.indexOf(n) === -1) return;
    /* downloaded sheikh: warm the stored surah under the finger
       so it plays at once when the player opens, net or no net */
    if(warmReciterBlob(listenReciter, n)) return;
    if(listenReciter.id !== "ar.abdulrahmanmossad") return;
    try{
      fetch("/api/masaad?surah=" + n + "&v=2",
        {headers:{Range:"bytes=0-131071"}})
        .then(function(res){ if(res.body) return res.body.cancel(); })
        .catch(function(){});
    }catch(err){}
  }, true);
  $("surahArea").addEventListener("click", function(e){
    if(quranMode !== "listen") return;
    var card = e.target.closest(".surah-card");
    if(!card) return;
    e.stopPropagation(); e.preventDefault();
    var n = +card.getAttribute("data-surah");
    if(listenReciter && listenReciter.partial &&
       listenReciter.partial.indexOf(n) === -1){
      showToast("هذه السورة غير متاحة بصوت " + listenReciter.name +
        " — اضغط «المتاحة فقط» لترى الـ" +
        arN(listenReciter.partial.length) + " سورة المتاحة بصوته");
      return;
    }
    openListen(n);
  }, true);
}
})();
