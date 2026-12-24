/* Mataab — realistic Mushaf page reader (website trial).
   Page artwork: King Fahd Glorious Qur'an Printing Complex digital
   Mus'haf al-Madinah, decomposed into word/ayah elements by Quran.ws
   (quran-svg-elements, CC BY 4.0 with attribution waived in products).
   Pages are fetched on demand from the Quran.ws CDN and cached in the
   browser; only the current page and its neighbours are prepared. */
(function(){
"use strict";
if(window.MataabMushaf) return;
var CDN = "https://cdn.quran.ws/svg/elements/v2.0.0/words/";
var JUZ_START = [1,22,42,62,82,102,122,142,162,182,202,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582];
var JUZ_NAMES = ["الأول","الثاني","الثالث","الرابع","الخامس","السادس","السابع","الثامن","التاسع","العاشر","الحادي عشر","الثاني عشر","الثالث عشر","الرابع عشر","الخامس عشر","السادس عشر","السابع عشر","الثامن عشر","التاسع عشر","العشرون","الحادي والعشرون","الثاني والعشرون","الثالث والعشرون","الرابع والعشرون","الخامس والعشرون","السادس والعشرون","السابع والعشرون","الثامن والعشرون","التاسع والعشرون","الثلاثون"];
var ICONS = {
  book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  bookmark:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
  headphones:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
  share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>',
  list:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1" fill="currentColor"/><circle cx="3.5" cy="12" r="1" fill="currentColor"/><circle cx="3.5" cy="18" r="1" fill="currentColor"/></svg>',
  close:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
};
var CSS = [
".mushaf-overlay{--m-pink:#d6336c;--m-mint:#e4f0e2;--m-green:#2e7d5b;position:fixed;inset:0;z-index:9000;display:none;justify-content:center;background:var(--bg2)}",
"html[data-theme=emerald] .mushaf-overlay{--m-pink:#c2185b;--m-mint:#e0f2e4;--m-green:#146644}",
"html[data-theme=rose] .mushaf-overlay{--m-pink:#c2185b;--m-mint:#f6e8e4;--m-green:#9c4a42}",
"html[data-theme=night] .mushaf-overlay{--m-pink:#d6336c;--m-mint:#e2ecf8;--m-green:#274e7d}",
"html[data-theme=violet] .mushaf-overlay{--m-pink:#c2185b;--m-mint:#efe8f8;--m-green:#583a87}",
"html[data-theme=sand] .mushaf-overlay{--m-pink:#c2524a;--m-mint:#f0ecd8;--m-green:#756033}",
".mushaf-overlay.open{display:flex}",
".mushaf-book{position:relative;width:min(100vw,58dvh,680px);height:100dvh;display:flex;flex-direction:column;background:#fffdf4;box-shadow:0 0 44px rgba(60,40,10,.35);overflow:hidden}",
"@media (max-width:560px){.mushaf-book{width:100vw}}",
".mushaf-pattern{position:relative;background:#f3ecd2}",
".mushaf-pattern>svg.mushaf-floral{position:absolute;inset:0;width:100%;height:100%;display:block}",
".mushaf-floral .petal{fill:var(--m-green)}",
".mushaf-floral .petal2{fill:var(--sage);opacity:.9}",
".mushaf-floral .dot{fill:var(--gold2)}",
".mushaf-floral .dot2{fill:#e07b39}",
".mushaf-floral .centre{fill:var(--gold2);stroke:#fff8e6;stroke-width:.8}",
".mushaf-top{flex:none;height:54px;display:flex;align-items:center;gap:5px;padding:6px 7px;border-bottom:1.5px solid var(--m-green)}",
".mushaf-top>*{position:relative;z-index:1}",
".mushaf-topbtn{flex:none;width:40px;height:40px;border-radius:10px;border:1.5px solid var(--sage);background:var(--m-mint);color:#20301f;display:grid;place-items:center;padding:0}",
".mushaf-topbtn svg{width:22px;height:22px}",
".mushaf-cartouche{flex:1;min-width:0;padding:1.5px;background:var(--gold2);clip-path:polygon(11px 0,calc(100% - 11px) 0,100% 50%,calc(100% - 11px) 100%,11px 100%,0 50%)}",
".mushaf-cartouche>span{display:block;background:linear-gradient(180deg,#fffdf4,#f7f0d8);color:#3d2c1e;text-align:center;font-family:Amiri,serif;font-weight:700;font-size:clamp(14px,4vw,19px);line-height:1.5;padding:3px 16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;clip-path:polygon(13px 0,calc(100% - 13px) 0,100% 50%,calc(100% - 13px) 100%,13px 100%,0 50%)}",
".mushaf-flower{flex:none;width:20px;height:20px}",
".mushaf-flower .petal{fill:var(--m-green)}",
".mushaf-flower .centre{fill:var(--gold2)}",
".mushaf-middle{flex:1;min-height:0;display:flex}",
".mushaf-side{flex:none;width:clamp(17px,4.6vw,21px)}",
".mushaf-side.right{border-left:1.5px solid var(--m-green);box-shadow:inset -3px 0 0 #f3ecd2,inset -4.5px 0 0 var(--sage)}",
".mushaf-side.left{border-right:1.5px solid var(--m-green);box-shadow:inset 3px 0 0 #f3ecd2,inset 4.5px 0 0 var(--sage)}",
".mushaf-stage{flex:1;min-width:0;position:relative;overflow:hidden;background:#fffef8;touch-action:pan-y}",
"html[data-mode=dark] .mushaf-stage{background:#f8efdb}",
".mushaf-page{position:absolute;inset:0;background:#fffef8}",
"html[data-mode=dark] .mushaf-page{background:#f8efdb}",
".mushaf-page svg{width:100%;height:100%;display:block}",
".mushaf-page .ayah-mark-ornament path{fill:var(--m-pink);opacity:.82}",
".mushaf-marker-bg{fill:var(--m-mint);stroke:#4a3a28;stroke-width:.55}",
".mushaf-banner-dot{fill:var(--gold2)}",
".mushaf-banner-medal{fill:none;stroke:var(--gold2);stroke-width:.8}",
".mushaf-banner-medal-in{fill:var(--gold2);opacity:.75}",
".mushaf-page .division-mark path{fill:var(--gold)}",
".mushaf-banner-rect{fill:var(--m-mint);stroke:#2a7f8f;stroke-width:.75}",
".mushaf-banner-inner{fill:none;stroke:var(--m-pink);stroke-width:.85}",
".mushaf-highlight{fill:var(--gold-soft);opacity:.9}",
".mushaf-hit{fill:#fff;fill-opacity:0;pointer-events:all;cursor:pointer}",
".mushaf-shade{position:absolute;inset:0;pointer-events:none;opacity:0;background:linear-gradient(90deg,rgba(70,45,10,.30),rgba(70,45,10,0) 45%)}",
".mushaf-curl{position:absolute;top:0;bottom:0;width:52px;z-index:7;pointer-events:none;display:none}",
".mushaf-curl.next{background:linear-gradient(90deg,rgba(90,60,20,.38),rgba(255,253,244,.92) 38%,rgba(210,190,150,.55) 72%,rgba(90,60,20,.28));box-shadow:-14px 0 22px rgba(70,45,10,.28)}",
".mushaf-curl.prev{background:linear-gradient(270deg,rgba(90,60,20,.38),rgba(255,253,244,.92) 38%,rgba(210,190,150,.55) 72%,rgba(90,60,20,.28));box-shadow:14px 0 22px rgba(70,45,10,.28)}",
".mushaf-bottom{flex:none;height:58px;position:relative;background:var(--m-mint);border-top:1.5px solid #2a7f8f;overflow:hidden}",
".mushaf-bottom-outer{position:absolute;inset:4px 5px;background:var(--m-pink);clip-path:polygon(20px 0,calc(100% - 20px) 0,100% 50%,calc(100% - 20px) 100%,20px 100%,0 50%)}",
".mushaf-bottom-inner{position:absolute;inset:6.5px 7.5px;background:linear-gradient(180deg,#f2f8ee,var(--m-mint));clip-path:polygon(18px 0,calc(100% - 18px) 0,100% 50%,calc(100% - 18px) 100%,18px 100%,0 50%)}",
".mushaf-bottom-dots{position:absolute;left:34px;right:34px;top:4px;height:5px;background-image:radial-gradient(circle,var(--gold2) 1.6px,transparent 2.1px);background-size:11px 5px;background-repeat:repeat-x;opacity:.9}",
".mushaf-bottom-dots.b{top:auto;bottom:4px}",
".mushaf-pagenum{position:absolute;inset:0;display:grid;place-items:center;font-family:Amiri,serif;font-weight:700;font-size:29px;line-height:1;color:#3d2c1e;z-index:1}",
".mushaf-medallion{position:absolute;top:50%;width:27px;height:27px;transform:translateY(-50%);z-index:1}",
".mushaf-medallion.r{right:20px}.mushaf-medallion.l{left:20px}",
".mushaf-medallion .petal{fill:var(--gold2);opacity:.85}",
".mushaf-medallion .centre{fill:var(--gold)}",
".mushaf-nav{position:absolute;top:50%;transform:translateY(-50%);z-index:6;width:26px;height:46px;border-radius:10px;border:1px solid color-mix(in srgb,var(--gold2) 55%,transparent);background:color-mix(in srgb,var(--card) 55%,transparent);color:var(--accent);font-size:19px;line-height:1;padding:0;opacity:.34;transition:opacity .2s}",
".mushaf-nav:hover,.mushaf-nav:focus-visible,.mushaf-nav:active{opacity:.92}",
".mushaf-nav.next{left:1px}.mushaf-nav.prev{right:1px}",
".mushaf-nav[disabled]{opacity:.12}",
".mushaf-status{position:absolute;inset:0;z-index:8;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:26px;background:#fffef8;color:#3d2c1e;font-weight:700}",
".mushaf-status.show{display:flex}",
".mushaf-status .btn{min-height:44px}",
".mushaf-menu{position:absolute;z-index:20;width:238px;background:var(--card);border:2px solid var(--accent);border-radius:16px;box-shadow:0 16px 40px rgba(50,35,10,.28);overflow:hidden;display:none}",
".mushaf-menu.open{display:block}",
".mushaf-menu button{display:flex;align-items:center;gap:12px;width:100%;min-height:52px;padding:8px 16px;background:none;border:0;border-bottom:1px solid var(--line);color:var(--ink);font-weight:800;font-size:17px;text-align:right;cursor:pointer}",
".mushaf-menu button:last-child{border-bottom:0}",
".mushaf-menu button:active{background:var(--gold-soft)}",
".mushaf-menu svg{width:23px;height:23px;color:var(--accent);flex:none}",
".mushaf-sheet{position:absolute;left:0;right:0;bottom:0;z-index:30;max-height:72dvh;overflow:auto;background:var(--card);color:var(--ink);border-top:2.5px solid var(--gold2);border-radius:22px 22px 0 0;box-shadow:0 -14px 42px rgba(50,35,10,.28);padding:16px 18px calc(18px + env(safe-area-inset-bottom));display:none}",
".mushaf-sheet.open{display:block}",
".mushaf-sheet-head{display:flex;align-items:center;gap:10px;margin-bottom:10px}",
".mushaf-sheet-title{flex:1;font-family:Amiri,serif;font-size:23px;font-weight:700}",
".mushaf-sheet-close{width:38px;height:38px;border-radius:50%;border:1.5px solid var(--line);background:var(--card2);color:var(--ink);display:grid;place-items:center;padding:0}",
".mushaf-sheet-close svg{width:18px;height:18px}",
".mushaf-tafsir-text{font-size:18px;line-height:2}",
".mushaf-reciter{display:flex;align-items:center;gap:10px;width:100%;min-height:50px;padding:8px 12px;margin:0 0 8px;border-radius:13px;border:1.5px solid var(--line);background:var(--card2);color:var(--ink);font-weight:800;text-align:right;cursor:pointer}",
".mushaf-reciter[aria-pressed=true]{border-color:var(--gold2);background:var(--gold-soft)}",
".mushaf-reciter svg{width:21px;height:21px;color:var(--accent);flex:none}",
".mushaf-share-img{display:block;width:min(100%,380px);margin:0 auto 14px;border-radius:14px;box-shadow:var(--shadow)}",
".mushaf-share-actions{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}",
".mushaf-toast{position:absolute;left:50%;bottom:76px;transform:translateX(-50%);z-index:40;background:var(--emerald);color:var(--emerald-ink);border:1px solid var(--gold2);border-radius:99px;padding:9px 18px;font-weight:800;box-shadow:var(--shadow);display:none;white-space:nowrap}",
".mushaf-toast.show{display:block}"
].join("\n");

var overlay, book, stage, menu, sheet, statusBox, toastEl, curlEl;
var flipState = null;
var meta = null, metaPromise = null;
var page = 1, selected = null, flipping = false, drag = null, suppressClick = false;
var textCache = new Map(), layerCache = new Map();
var audio = new Audio(); audio.preload = "auto";
var shareBlob = null, shareName = "mataab-ayah.png";

function el(html){ var d=document.createElement("div"); d.innerHTML=html; return d.firstElementChild; }
function pad3(n){ return ("00"+n).slice(-3); }
function keyParts(k){ var p=String(k).split(":"); return {surah:+p[0], ayah:+p[1]}; }
function cmpKey(a,b){ return a.surah-b.surah || a.ayah-b.ayah; }
function juzOf(p){ var j=1; for(var i=0;i<30;i++) if(p>=JUZ_START[i]) j=i+1; return j; }
function surahName(n){
  if(window.QURAN_DATA && window.QURAN_DATA[n-1]) return window.cleanSurahName(window.QURAN_DATA[n-1].name);
  if(meta && meta.surahs[n-1]) return "سورة " + meta.surahs[n-1].name_arabic;
  return "سورة " + window.arNum(n);
}
function showToast(msg){
  toastEl.textContent = msg; toastEl.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(function(){ toastEl.classList.remove("show"); }, 2400);
}


/* Dense vegetal floral tile like the approved preview: an 8-petal
   flower in the theme greens with gold/orange dots between flowers.
   Colours come from CSS variables, so the ornament follows the theme. */
function floralSVG(){
  var petals = "", petals2 = "", i, a;
  for(i=0;i<8;i++){
    a = i*45;
    petals += '<path class="petal" d="M10 1.2 L12 6.2 L10 9.4 L8 6.2 Z" transform="rotate(' + a + ' 10 13)"/>';
    petals2 += '<path class="petal2" d="M10 4.6 L11.3 8 L10 10.4 L8.7 8 Z" transform="rotate(' + (a+22.5) + ' 10 13)"/>';
  }
  return '<svg class="mushaf-floral" aria-hidden="true"><defs>' +
    '<pattern id="mushafFloral" width="20" height="26" patternUnits="userSpaceOnUse">' +
    '<rect width="20" height="26" fill="#f3ecd2"/>' + petals + petals2 +
    '<circle class="centre" cx="10" cy="13" r="2.1"/>' +
    '<circle class="dot2" cx="10" cy="0" r="1.25"/><circle class="dot2" cx="10" cy="26" r="1.25"/>' +
    '<circle class="dot" cx="1.6" cy="6.5" r="1"/><circle class="dot" cx="18.4" cy="6.5" r="1"/>' +
    '<circle class="dot" cx="1.6" cy="19.5" r="1"/><circle class="dot" cx="18.4" cy="19.5" r="1"/>' +
    '</pattern></defs><rect width="100%" height="100%" fill="url(#mushafFloral)"/></svg>';
}
function flowerSVG(cls){
  var petals = "", i;
  for(i=0;i<8;i++)
    petals += '<ellipse class="petal" cx="14" cy="6.4" rx="3.1" ry="5.6" transform="rotate(' + (i*45) + ' 14 14)"/>';
  return '<svg class="' + cls + '" viewBox="0 0 28 28" aria-hidden="true">' + petals +
    '<circle class="centre" cx="14" cy="14" r="3.6"/></svg>';
}

function build(){
  if(overlay) return;
  var style = document.createElement("style"); style.textContent = CSS;
  document.head.appendChild(style);
  overlay = el('<div class="mushaf-overlay" role="dialog" aria-modal="true" aria-label="صفحة المصحف">' +
    '<div class="mushaf-book">' +
      '<div class="mushaf-top mushaf-pattern">' + floralSVG() +
        '<button class="mushaf-topbtn" type="button" data-act="back" aria-label="العودة إلى قائمة السور" title="قائمة السور">' + ICONS.list + '</button>' +
        flowerSVG("mushaf-flower") +
        '<div class="mushaf-cartouche"><span data-juz></span></div>' +
        flowerSVG("mushaf-flower") +
        '<div class="mushaf-cartouche"><span data-surah></span></div>' +
        flowerSVG("mushaf-flower") +
        '<button class="mushaf-topbtn" type="button" data-act="normal" aria-label="القراءة العادية" title="القراءة العادية">' + ICONS.book + '</button>' +
      '</div>' +
      '<div class="mushaf-middle">' +
        '<div class="mushaf-side right mushaf-pattern" aria-hidden="true">' + floralSVG() + '</div>' +
        '<div class="mushaf-stage" data-stage>' +
          '<button class="mushaf-nav prev" type="button" data-act="prev" aria-label="الصفحة السابقة">›</button>' +
          '<button class="mushaf-nav next" type="button" data-act="next" aria-label="الصفحة التالية">‹</button>' +
          '<div class="mushaf-curl" data-curl aria-hidden="true"></div>' +
          '<div class="mushaf-status" data-status></div>' +
        '</div>' +
        '<div class="mushaf-side left mushaf-pattern" aria-hidden="true">' + floralSVG() + '</div>' +
      '</div>' +
      '<div class="mushaf-bottom"><div class="mushaf-bottom-outer"></div><div class="mushaf-bottom-inner"></div>' +
        '<div class="mushaf-bottom-dots"></div><div class="mushaf-bottom-dots b"></div>' +
        flowerSVG("mushaf-medallion r") +
        '<span class="mushaf-pagenum" data-pagenum></span>' +
        flowerSVG("mushaf-medallion l") + '</div>' +
      '<div class="mushaf-menu" data-menu role="menu">' +
        '<button type="button" data-menu="tafsir">' + ICONS.book + 'تفسير</button>' +
        '<button type="button" data-menu="bookmark">' + ICONS.bookmark + '<span>علامة مرجعية</span></button>' +
        '<button type="button" data-menu="listen">' + ICONS.headphones + 'الاستماع للآية</button>' +
        '<button type="button" data-menu="share">' + ICONS.share + 'مشاركة</button>' +
      '</div>' +
      '<div class="mushaf-sheet" data-sheet></div>' +
      '<div class="mushaf-toast" data-toast role="status"></div>' +
    '</div></div>');
  document.body.appendChild(overlay);
  book = overlay.querySelector(".mushaf-book");
  stage = overlay.querySelector("[data-stage]");
  menu = overlay.querySelector("[data-menu]");
  sheet = overlay.querySelector("[data-sheet]");
  statusBox = overlay.querySelector("[data-status]");
  toastEl = overlay.querySelector("[data-toast]");
  curlEl = overlay.querySelector("[data-curl]");
  overlay.querySelector('[data-act="back"]').addEventListener("click", close);
  overlay.querySelector('[data-act="normal"]').addEventListener("click", openNormal);
  overlay.querySelector('[data-act="next"]').addEventListener("click", function(){ flip(1); });
  overlay.querySelector('[data-act="prev"]').addEventListener("click", function(){ flip(-1); });
  menu.querySelectorAll("[data-menu]").forEach(function(b){
    b.addEventListener("click", function(){ menuAction(b.getAttribute("data-menu")); });
  });
  stage.addEventListener("pointerdown", onPointerDown);
  stage.addEventListener("pointermove", onPointerMove);
  stage.addEventListener("pointerup", onPointerUp);
  stage.addEventListener("pointercancel", onPointerUp);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);
  window.addEventListener("blur", function(){ if(drag) onPointerUp(); });
  stage.addEventListener("click", onStageClick);
  document.addEventListener("keydown", function(e){
    if(!overlay.classList.contains("open")) return;
    if(e.key === "Escape"){
      if(sheet.classList.contains("open")) closeSheet();
      else if(menu.classList.contains("open")) hideMenu();
      else close();
    }
    if(e.key === "ArrowLeft") flip(1);
    if(e.key === "ArrowRight") flip(-1);
  });
  var resizeT = null;
  window.addEventListener("resize", function(){
    clearTimeout(resizeT);
    resizeT = setTimeout(function(){
      if(!overlay.classList.contains("open")) return;
      if(flipping || drag){ drag = null; settlePage(currentLayer(), page); }
      else { var cur = currentLayer(); if(cur) layoutLayer(cur); }
    }, 120);
  });
}

function fetchText(url){
  if(textCache.has(url)) return Promise.resolve(textCache.get(url));
  var storeInCache = function(resp){
    if(window.caches){
      caches.open("mataab-mushaf-v1").then(function(c){ c.put(url, resp); }).catch(function(){});
    }
  };
  var fromNetwork = function(){
    return fetch(url).then(function(r){
      if(!r.ok) throw new Error("HTTP " + r.status);
      storeInCache(r.clone());
      return r.text();
    });
  };
  var p;
  if(window.caches){
    p = caches.open("mataab-mushaf-v1").then(function(c){ return c.match(url); })
      .then(function(hit){ return hit ? hit.text() : fromNetwork(); })
      .catch(function(){ return fromNetwork(); });
  } else p = fromNetwork();
  return p.then(function(t){ textCache.set(url, t); return t; });
}
function loadMeta(){
  if(meta) return Promise.resolve(meta);
  if(metaPromise) return metaPromise;
  metaPromise = Promise.all([
    fetchText(CDN + "index/surahs.json"),
    fetchText(CDN + "index/pages.json")
  ]).then(function(parts){
    meta = { surahs: JSON.parse(parts[0]).surahs, pages: JSON.parse(parts[1]).pages };
    return meta;
  }).catch(function(e){ metaPromise = null; throw e; });
  return metaPromise;
}
function pageForAyah(surah, ayah){
  var target = {surah:surah, ayah:ayah};
  for(var i=0;i<meta.pages.length;i++){
    var p = meta.pages[i];
    if(cmpKey(target, keyParts(p.first_ayah)) >= 0 && cmpKey(target, keyParts(p.last_ayah)) <= 0)
      return p.page;
  }
  return meta.surahs[surah-1].pages[0];
}
function pageInfo(p){ return meta.pages[p-1]; }

function showStatus(html){
  statusBox.innerHTML = html;
  statusBox.classList.add("show");
}
function hideStatus(){ statusBox.classList.remove("show"); statusBox.innerHTML = ""; }
function showLoading(){
  showStatus('<div class="spinner"></div><div>جار تحميل صفحة المصحف…</div>');
}
function showError(retryPage){
  showStatus('<div>تعذر تحميل صفحة المصحف. تأكد من الاتصال بالإنترنت وحاول مرة أخرى، أو أكمل بالقراءة العادية.</div>' +
    '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">' +
    '<button class="btn primary" type="button" data-retry>إعادة المحاولة</button>' +
    '<button class="btn" type="button" data-normal>القراءة العادية</button></div>');
  statusBox.querySelector("[data-retry]").addEventListener("click", function(){ goToPage(retryPage); });
  statusBox.querySelector("[data-normal]").addEventListener("click", openNormal);
}

function prepareLayer(svgText, p){
  var doc = new DOMParser().parseFromString(svgText, "image/svg+xml");
  var svg = document.importNode(doc.documentElement, true);
  svg.removeAttribute("width"); svg.removeAttribute("height");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-label", "صفحة المصحف " + window.arNum(p));
  var layer = el('<div class="mushaf-page"></div>');
  layer.dataset.page = p;
  layer.appendChild(svg);
  var shade = el('<div class="mushaf-shade"></div>');
  layer.appendChild(shade);
  /* Insert (invisibly, under the status box) so line boxes can be measured. */
  layer.style.visibility = "hidden";
  stage.insertBefore(layer, statusBox);
  var outer = svg.querySelector("g");
  var m = /matrix\(([^)]+)\)/.exec(outer.getAttribute("transform") || "");
  var parts = m ? m[1].trim().split(/[\s,]+/).map(Number) : [1.3333,0,0,-1.3333,0,640];
  var A = parts[0], D = parts[3], E = parts[4], F = parts[5];
  var NS = "http://www.w3.org/2000/svg";
  function viewBoxOf(node){
    var b = node.getBBox();
    return { x:E + A*b.x, y:F + D*(b.y + b.height), w:Math.abs(A*b.width), h:Math.abs(D*b.height),
             lx:b.x, ly:b.y, lw:b.width, lh:b.height };
  }
  var lines = [];
  svg.querySelectorAll(".line").forEach(function(lineEl){
    var vb = viewBoxOf(lineEl);
    lines.push({ el:lineEl, top:vb.y, height:vb.h, markers:[] });
  });
  lines.sort(function(a,b){ return a.top - b.top; });
  /* Ayah markers live outside the line groups: attach each to its line so
     it moves with that line when spacing is equalised. */
  svg.querySelectorAll(".ayah-mark").forEach(function(mark){
    var vb = viewBoxOf(mark), cy = vb.y + vb.h/2, best = null, bestD = 1e9;
    lines.forEach(function(L){
      var d = Math.abs((L.top + L.height/2) - cy);
      if(d < bestD){ bestD = d; best = L; }
    });
    if(best) best.markers.push(mark);
  });
  /* Banner behind each surah name, in the theme colours, like the
     printed strip; the calligraphy itself is the real page's. */
  svg.querySelectorAll(".surah-name").forEach(function(nameEl){
    var lineEl = nameEl.closest(".line");
    if(!lineEl) return;
    var vb = viewBoxOf(lineEl);
    var x = (8 - E) / A, w = (345 - 16) / A;
    var padY = 3 / Math.abs(D);
    var rect = document.createElementNS(NS, "rect");
    rect.setAttribute("x", x); rect.setAttribute("width", w);
    rect.setAttribute("y", vb.ly - padY); rect.setAttribute("height", vb.lh + padY*2);
    rect.setAttribute("rx", 7 / Math.abs(D));
    rect.setAttribute("class", "mushaf-banner-rect");
    lineEl.insertBefore(rect, lineEl.firstChild);
    var inner = document.createElementNS(NS, "rect");
    var ix = (13 - E) / A, iw = (345 - 26) / A, ipad = 6.5 / Math.abs(D);
    inner.setAttribute("x", ix); inner.setAttribute("width", iw);
    inner.setAttribute("y", vb.ly - padY + ipad); inner.setAttribute("height", vb.lh + padY*2 - ipad*2);
    inner.setAttribute("rx", 6 / Math.abs(D));
    inner.setAttribute("class", "mushaf-banner-inner");
    lineEl.insertBefore(inner, rect.nextSibling);
    var cy = vb.ly + vb.lh/2;
    [26, 319].forEach(function(vx){
      var cx = (vx - E) / A;
      var ring = document.createElementNS(NS, "circle");
      ring.setAttribute("cx", cx); ring.setAttribute("cy", cy);
      ring.setAttribute("r", 8.5 / Math.abs(D)); ring.setAttribute("class", "mushaf-banner-medal");
      lineEl.insertBefore(ring, inner.nextSibling);
      var core = document.createElementNS(NS, "circle");
      core.setAttribute("cx", cx); core.setAttribute("cy", cy);
      core.setAttribute("r", 3.6 / Math.abs(D)); core.setAttribute("class", "mushaf-banner-medal-in");
      lineEl.insertBefore(core, ring.nextSibling);
    });
    for(var vx2 = 46; vx2 <= 300; vx2 += 9){
      [vb.ly - padY + ipad*0.55, vb.ly + vb.lh + padY - ipad*0.55].forEach(function(yy){
        var dot = document.createElementNS(NS, "circle");
        dot.setAttribute("cx", (vx2 - E) / A); dot.setAttribute("cy", yy);
        dot.setAttribute("r", .85 / Math.abs(D)); dot.setAttribute("class", "mushaf-banner-dot");
        lineEl.insertBefore(dot, inner.nextSibling);
      });
    }
  });
  /* Highlight band + generous tap area per ayah fragment, and around
     the ayah-number marker itself. Boxes are converted into the line's
     own coordinate space through the CTMs — the fragment's raw getBBox
     lives in the translated glyph space, which used to misplace the
     band so only part of the ayah looked highlighted. Every fragment
     of the ayah on this page gets a band, so the whole ayah (first
     word to last word and its number marker) is highlighted. */
  function boxInLine(node, lineEl){
    try{
      var m = lineEl.getCTM().inverse().multiply(node.getCTM());
      var b = node.getBBox();
      var pts = [[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]]
        .map(function(pt){
          return { x:m.a*pt[0] + m.c*pt[1] + m.e, y:m.b*pt[0] + m.d*pt[1] + m.f };
        });
      var xs = pts.map(function(q){return q.x;}), ys = pts.map(function(q){return q.y;});
      var x0 = Math.min.apply(null,xs), x1 = Math.max.apply(null,xs);
      var y0 = Math.min.apply(null,ys), y1 = Math.max.apply(null,ys);
      return { x:x0, y:y0, width:x1-x0, height:y1-y0 };
    }catch(e){ return null; }
  }
  function addBand(lineEl, box, key, padX, hitPadX, hitPadY){
    if(!box || !(box.width > 0)) return;
    var lb = lineEl.getBBox();
    var hl = document.createElementNS(NS, "rect");
    hl.setAttribute("x", box.x - padX); hl.setAttribute("width", box.width + padX*2);
    hl.setAttribute("y", lb.y); hl.setAttribute("height", lb.height);
    hl.setAttribute("rx", 4/Math.abs(D));
    hl.setAttribute("class", "mushaf-highlight");
    hl.setAttribute("data-highlight-key", key);
    hl.style.display = "none";
    lineEl.insertBefore(hl, lineEl.firstChild);
    var hit = document.createElementNS(NS, "rect");
    var hx = (hitPadX == null ? padX + 1/A : hitPadX);
    var hy = (hitPadY == null ? 2/Math.abs(D) : hitPadY);
    hit.setAttribute("x", box.x - hx); hit.setAttribute("width", box.width + hx*2);
    hit.setAttribute("y", lb.y - hy); hit.setAttribute("height", lb.height + hy*2);
    hit.setAttribute("class", "mushaf-hit");
    hit.setAttribute("data-ayah-key", key);
    lineEl.appendChild(hit);
  }
  svg.querySelectorAll(".ayah-fragment").forEach(function(frag){
    var lineEl = frag.closest(".line");
    if(!lineEl) return;
    addBand(lineEl, boxInLine(frag, lineEl), frag.getAttribute("data-ayah-key"), 3/A, 4/A, 4/Math.abs(D));
  });
  lines.forEach(function(L){
    L.markers.forEach(function(mark){
      var mb = boxInLine(mark, L.el);
      if(mb){
        var ell = document.createElementNS(NS, "ellipse");
        ell.setAttribute("cx", mb.x + mb.width/2); ell.setAttribute("cy", mb.y + mb.height/2);
        ell.setAttribute("rx", mb.width/2); ell.setAttribute("ry", mb.height/2);
        ell.setAttribute("class", "mushaf-marker-bg");
        L.el.insertBefore(ell, L.el.firstChild);
      }
      addBand(L.el, mb, mark.getAttribute("data-ayah-key"), 2.5/A, 9/A, 7/Math.abs(D));
    });
  });
  layer._mushaf = { svg:svg, lines:lines, A:A, D:D, gaps:[] };
  layoutLayer(layer);
  layer.style.visibility = "";
  return layer;
}
function layoutLayer(layer){
  var data = layer._mushaf;
  if(!data) return;
  var r = stage.getBoundingClientRect();
  if(r.width < 10 || r.height < 10) return;
  var H = Math.max(520, Math.min(800, 345 * r.height / r.width));
  data.svg.setAttribute("viewBox", "0 0 345 " + H.toFixed(1));
  var lines = data.lines;
  var sumH = lines.reduce(function(s,L){ return s + L.height; }, 0);
  var pad = 9;
  var gap = lines.length > 1 ? (H - pad*2 - sumH) / (lines.length - 1) : 0;
  var extra = 0;
  if(gap > 30){ extra = (gap - 30) * (lines.length - 1) / 2; gap = 30; }
  if(gap < 1.5) gap = 1.5;
  var y = pad + extra;
  data.gaps = [];
  lines.forEach(function(L, i){
    var dyView = y - L.top;
    var dyLocal = dyView / data.D;
    L.el.setAttribute("transform", "translate(0 " + dyLocal.toFixed(3) + ")");
    L.markers.forEach(function(mark){
      mark.setAttribute("transform", "translate(0 " + dyLocal.toFixed(3) + ")");
    });
    if(i > 0) data.gaps.push(gap);
    y += L.height + gap;
  });
  window.__mushafDebug = { page:+layer.dataset.page, viewBoxH:H, gaps:data.gaps.slice() };
}
function loadLayer(p){
  if(layerCache.has(p)) return Promise.resolve(layerCache.get(p));
  return fetchText(CDN + "pages/" + pad3(p) + ".svg").then(function(text){
    var layer = prepareLayer(text, p);
    layerCache.set(p, layer);
    if(layerCache.size > 7){
      var firstKey = layerCache.keys().next().value;
      if(firstKey !== page && firstKey !== p){
        var old = layerCache.get(firstKey);
        if(old.parentNode) old.parentNode.removeChild(old);
        layerCache.delete(firstKey);
      }
    }
    return layer;
  });
}
function prefetchNeighbours(){
  [page-1, page+1].forEach(function(p){
    if(p >= 1 && p <= 604) loadLayer(p).then(function(layer){
      if(layer.parentNode && !layer.classList.contains("current")) layer.remove();
    }).catch(function(){});
  });
}
function updateChrome(){
  var info = pageInfo(page);
  var surahNo = (info.banners && info.banners[0]) || info.surahs[0];
  overlay.querySelector("[data-juz]").textContent = "الجزء " + JUZ_NAMES[juzOf(page)-1];
  overlay.querySelector("[data-surah]").textContent = surahName(surahNo);
  overlay.querySelector("[data-pagenum]").textContent = window.arNum(page);
  overlay.querySelector('[data-act="prev"]').disabled = page <= 1;
  overlay.querySelector('[data-act="next"]').disabled = page >= 604;
}
/* ---------- page turning ----------
   The incoming page sits flat underneath from the first moment and the
   current page is revealed away behind a moving fold (clip + curl
   strip), so the shape never squeezes into a crooked strip and the
   other half of the screen is never blank. Every path — full swipe,
   cancelled swipe, rapid buttons, slow load — ends in settlePage(),
   which leaves one flat page filling the stage. */
function currentLayer(){ return stage.querySelector(".mushaf-page.current"); }
function clearLayerFx(layer){
  if(!layer) return;
  layer.style.clipPath = "";
  layer.style.transform = "";
  layer.style.zIndex = "";
  var shade = layer.querySelector(".mushaf-shade");
  if(shade) shade.style.opacity = 0;
}
function hideCurl(){ if(curlEl){ curlEl.style.display = "none"; curlEl.className = "mushaf-curl"; } }
function applyProgress(dir, prog, current){
  prog = Math.max(0, Math.min(1, prog));
  if(current){
    current.style.clipPath = dir > 0
      ? "inset(0 0 0 " + (prog*100).toFixed(2) + "%)"
      : "inset(0 " + (prog*100).toFixed(2) + "% 0 0)";
    var shade = current.querySelector(".mushaf-shade");
    if(shade) shade.style.opacity = (prog * .45).toFixed(3);
  }
  if(curlEl && prog > 0.003 && prog < 0.997){
    curlEl.style.display = "block";
    curlEl.className = "mushaf-curl " + (dir > 0 ? "next" : "prev");
    if(dir > 0){ curlEl.style.left = (prog*100) + "%"; curlEl.style.right = ""; curlEl.style.transform = "translateX(-100%)"; }
    else { curlEl.style.right = (prog*100) + "%"; curlEl.style.left = ""; curlEl.style.transform = "translateX(100%)"; }
  } else hideCurl();
}
function settlePage(layer, newPage){
  if(flipState){
    if(flipState.raf) cancelAnimationFrame(flipState.raf);
    if(flipState.timer) clearTimeout(flipState.timer);
    flipState = null;
  }
  flipping = false;
  hideCurl();
  stage.querySelectorAll(".mushaf-page").forEach(function(l){
    if(l !== layer) l.remove();
  });
  if(layer){
    if(!layer.parentNode) stage.insertBefore(layer, statusBox);
    layer.classList.add("current");
    clearLayerFx(layer);
    layoutLayer(layer);
  }
  if(newPage) page = newPage;
  updateChrome();
}
function animateProgress(dir, from, to, current, done){
  var finished = false;
  var finish = function(){
    if(finished) return; finished = true;
    if(flipState){ if(flipState.raf) cancelAnimationFrame(flipState.raf);
                   if(flipState.timer) clearTimeout(flipState.timer); }
    done();
  };
  if(window.REDUCED_MOTION && window.REDUCED_MOTION.matches){ applyProgress(dir, to, current); finish(); return; }
  var dur = Math.max(140, 480 * Math.abs(to - from));
  var t0 = null;
  flipState = { raf:null, timer:setTimeout(finish, dur + 450) };
  var step = function(ts){
    if(finished) return;
    if(t0 === null) t0 = ts;
    var k = Math.min(1, (ts - t0) / dur);
    var e = k < .5 ? 4*k*k*k : 1 - Math.pow(-2*k + 2, 3) / 2;
    applyProgress(dir, from + (to - from) * e, current);
    if(k < 1) flipState.raf = requestAnimationFrame(step);
    else finish();
  };
  flipState.raf = requestAnimationFrame(step);
}
function insertUnder(layer, current){
  if(!layer.parentNode) stage.insertBefore(layer, statusBox);
  layer.classList.remove("current");
  clearLayerFx(layer);
  layer.style.zIndex = 4;
  if(current) current.style.zIndex = 5;
  layoutLayer(layer);
}
function goToPage(p, selectKey){
  page = Math.max(1, Math.min(604, p));
  hideMenu(); closeSheet(); stopAudio();
  var slow = setTimeout(showLoading, 250);
  return loadLayer(page).then(function(layer){
    clearTimeout(slow); hideStatus();
    settlePage(layer, page);
    if(selectKey) selectAyah(selectKey, null, false);
    else clearSelection();
    prefetchNeighbours();
  }).catch(function(e){
    clearTimeout(slow); console.error("Mushaf page load failed", e);
    settlePage(currentLayer(), page);
    showError(page);
  });
}
function flip(dir, startProg, underReady){
  if(flipping) return;
  var target = page + dir;
  if(target < 1 || target > 604) return;
  flipping = true;
  hideMenu(); closeSheet(); stopAudio();
  var current = currentLayer();
  var from = startProg || 0;
  var slow = null;
  var begin = function(layer){
    if(slow) clearTimeout(slow);
    hideStatus();
    insertUnder(layer, current);
    animateProgress(dir, from, 1, current, function(){
      settlePage(layer, target);
      clearSelection();
      prefetchNeighbours();
    });
  };
  if(underReady){ begin(underReady); return; }
  /* Not loaded yet: keep the current page flat and stable while it
     loads — never leave it squeezed mid-turn. */
  if(current) clearLayerFx(current);
  hideCurl();
  slow = setTimeout(showLoading, 300);
  loadLayer(target).then(begin).catch(function(e){
    if(slow) clearTimeout(slow);
    console.error("Mushaf flip failed", e);
    settlePage(current, page);
    showError(target);
  });
}
function cancelDragFlip(dir, prog, current, under){
  flipping = true;
  animateProgress(dir, prog, 0, current, function(){
    settlePage(current, page);
  });
}

/* ---------- pointer: swipe to turn, tap an ayah ---------- */
function onPointerDown(e){
  if(flipping || drag) return;
  if(e.target.closest(".mushaf-nav") || e.target.closest(".mushaf-status")) return;
  drag = { x:e.clientX, y:e.clientY, dx:0, active:false, dir:0, under:null, underLoading:false, t:Date.now() };
  try{ stage.setPointerCapture(e.pointerId); }catch(err){}
}
function dragUnderlay(){
  if(!drag || drag.under || drag.underLoading) return;
  var target = page + drag.dir;
  if(target < 1 || target > 604) return;
  if(layerCache.has(target)){
    drag.under = layerCache.get(target);
    insertUnder(drag.under, currentLayer());
    return;
  }
  drag.underLoading = true;
  loadLayer(target).then(function(layer){
    if(drag && drag.active && page + drag.dir === target){
      drag.under = layer;
      insertUnder(layer, currentLayer());
      var w = stage.getBoundingClientRect().width || 1;
      applyProgress(drag.dir, Math.min(.92, Math.abs(drag.dx) / w), currentLayer());
    }
  }).catch(function(){ if(drag) drag.underLoading = false; });
}
function onPointerMove(e){
  if(!drag || flipping) return;
  var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if(!drag.active && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.4){
    drag.active = true; drag.dir = dx > 0 ? 1 : -1; hideMenu();
    dragUnderlay();
  }
  if(drag.active){
    if((dx > 0 ? 1 : -1) !== drag.dir) dx = 0;
    drag.dx = dx;
    var w = stage.getBoundingClientRect().width || 1;
    var prog = Math.min(.92, Math.abs(dx) / w);
    drag.prog = prog;
    if(drag.under) applyProgress(drag.dir, prog, currentLayer());
    e.preventDefault();
  }
}
function ayahKeyAtPoint(x, y){
  var node = document.elementFromPoint ? document.elementFromPoint(x, y) : null;
  var hit = node && node.closest ? node.closest("[data-ayah-key]") : null;
  if(hit && stage.contains(hit)) return hit.getAttribute("data-ayah-key");
  /* Finger-friendly fallback: nearest ayah hit box within 30px. */
  var best = null, bestD = 30;
  stage.querySelectorAll(".mushaf-page.current [data-ayah-key]").forEach(function(h){
    var r = h.getBoundingClientRect();
    if(!r.width) return;
    var dx = x < r.left ? r.left - x : (x > r.right ? x - r.right : 0);
    var dy = y < r.top ? r.top - y : (y > r.bottom ? y - r.bottom : 0);
    var d = Math.sqrt(dx*dx + dy*dy);
    if(d < bestD){ bestD = d; best = h.getAttribute("data-ayah-key"); }
  });
  return best;
}
function handleTap(x, y){
  var key = ayahKeyAtPoint(x, y);
  if(key) selectAyah(key, { x:x, y:y }, true);
  else hideMenu();
}
function onPointerUp(e){
  if(!drag) return;
  var d = drag; drag = null;
  if(!d.active){
    /* A steady tap selects; it must not depend on the click event,
       whose target pointer capture retargets to the stage. */
    if(e && e.clientX != null && Date.now() - d.t < 700 &&
       Math.abs(e.clientX - d.x) < 14 && Math.abs(e.clientY - d.y) < 14 &&
       !(e.target && e.target.closest && (e.target.closest(".mushaf-nav") || e.target.closest(".mushaf-status")))){
      suppressClick = true;
      setTimeout(function(){ suppressClick = false; }, 400);
      handleTap(e.clientX, e.clientY);
    }
    return;
  }
  suppressClick = true;
  setTimeout(function(){ suppressClick = false; }, 350);
  var current = currentLayer();
  var prog = d.prog || 0;
  if(Math.abs(d.dx) > 58 && d.under){
    flip(d.dir, prog, d.under);
  } else if(Math.abs(d.dx) > 58 && !d.under){
    /* Target still loading: settle flat, then flip when it arrives. */
    if(current) clearLayerFx(current);
    hideCurl();
    flip(d.dir, 0, null);
  } else if(d.under){
    cancelDragFlip(d.dir, prog, current, d.under);
  } else {
    if(current) clearLayerFx(current);
    hideCurl();
  }
}
function onStageClick(e){
  if(suppressClick || flipping) return;
  if(e.target.closest(".mushaf-nav") || e.target.closest(".mushaf-status")) return;
  handleTap(e.clientX, e.clientY);
}
function clearSelection(){
  selected = null;
  stage.querySelectorAll(".mushaf-highlight").forEach(function(h){ h.style.display = "none"; });
  hideMenu();
}
function selectAyah(key, point, showMenuNow){
  selected = keyParts(key);
  stage.querySelectorAll(".mushaf-highlight").forEach(function(h){
    h.style.display = h.getAttribute("data-highlight-key") === key ? "" : "none";
  });
  if(showMenuNow && point){
    var bm = window.store("bookmark");
    menu.querySelector('[data-menu="bookmark"] span').textContent =
      (bm && bm.surah === selected.surah && bm.ayah === selected.ayah)
        ? "علامة مرجعية ✓" : "علامة مرجعية";
    menu.classList.add("open");
    var br = book.getBoundingClientRect();
    var x = point.x - br.left, y = point.y - br.top;
    var mw = 238, mh = 212;
    menu.style.left = Math.max(8, Math.min(br.width - mw - 8, x - mw/2)) + "px";
    menu.style.top = (y + mh + 24 < br.height ? y + 16 : Math.max(60, y - mh - 16)) + "px";
  }
}
function hideMenu(){ if(menu) menu.classList.remove("open"); }
function closeSheet(){ if(sheet){ sheet.classList.remove("open"); sheet.innerHTML = ""; } }
function openSheet(title, bodyHtml){
  sheet.innerHTML = '<div class="mushaf-sheet-head"><div class="mushaf-sheet-title">' +
    window.esc(title) + '</div><button class="mushaf-sheet-close" type="button" aria-label="إغلاق">' +
    ICONS.close + '</button></div>' + bodyHtml;
  sheet.classList.add("open");
  sheet.querySelector(".mushaf-sheet-close").addEventListener("click", function(){
    closeSheet(); stopAudio();
  });
  sheet.scrollTop = 0;
}
function ayahTitle(){
  return surahName(selected.surah) + " — الآية " + window.arNum(selected.ayah);
}
function withQuranData(cb){
  window.ensureQuranData(function(ok){
    if(!ok || !window.QURAN_DATA){ showToast("تعذر تحميل بيانات القرآن"); return; }
    cb(window.QURAN_DATA[selected.surah - 1]);
  });
}
function menuAction(action){
  if(!selected) return;
  hideMenu();
  if(action === "bookmark"){
    window.store("bookmark", { surah:selected.surah, ayah:selected.ayah });
    if(window.renderBookmark) window.renderBookmark();
    showToast("تم حفظ العلامة المرجعية ✓");
    return;
  }
  if(action === "tafsir"){
    withQuranData(function(s){
      var text = String((s.tafsir || [])[selected.ayah - 1] || "").replace(/^﻿/, "");
      openSheet("التفسير الميسر — " + ayahTitle(),
        '<div class="mushaf-tafsir-text">' + window.esc(text || "لا يوجد تفسير متاح لهذه الآية.") + '</div>');
    });
    return;
  }
  if(action === "listen"){
    var html = window.RECITERS.map(function(r){
      return '<button class="mushaf-reciter" type="button" data-reciter="' + window.esc(r.id) +
        '" aria-pressed="' + (r.id === window.reciter ? "true" : "false") + '">' + ICONS.headphones +
        window.esc(r.name) + '</button>';
    }).join("");
    openSheet("الاستماع للآية — " + ayahTitle(), html);
    sheet.querySelectorAll("[data-reciter]").forEach(function(b){
      b.addEventListener("click", function(){
        sheet.querySelectorAll("[data-reciter]").forEach(function(x){
          x.setAttribute("aria-pressed", x === b ? "true" : "false");
        });
        playWithReciter(b.getAttribute("data-reciter"));
      });
    });
    return;
  }
  if(action === "share"){
    withQuranData(function(s){
      var text = window.ayahDisplayText(selected.surah,
        { text:s.ayahs[selected.ayah - 1], numberInSurah:selected.ayah });
      makeShareImage(text).then(function(blob){
        shareBlob = blob;
        shareName = "mataab-" + selected.surah + "-" + selected.ayah + ".png";
        var url = URL.createObjectURL(blob);
        var canShare = !!(navigator.canShare && navigator.share);
        openSheet("مشاركة الآية — " + ayahTitle(),
          '<img class="mushaf-share-img" alt="صورة الآية" src="' + url + '">' +
          '<div class="mushaf-share-actions">' +
          (canShare ? '<button class="btn primary" type="button" data-share>مشاركة الصورة</button>' : '') +
          '<button class="btn" type="button" data-save>حفظ الصورة</button></div>');
        var saveBtn = sheet.querySelector("[data-save]");
        saveBtn.addEventListener("click", function(){
          var a = document.createElement("a");
          a.href = url; a.download = shareName;
          document.body.appendChild(a); a.click(); a.remove();
          showToast("تم حفظ صورة الآية ✓");
        });
        var shareBtn = sheet.querySelector("[data-share]");
        if(shareBtn) shareBtn.addEventListener("click", function(){
          var file = new File([shareBlob], shareName, { type:"image/png" });
          if(navigator.canShare && navigator.canShare({ files:[file] })){
            navigator.share({ files:[file], title:"آية من القرآن الكريم — متاب" })
              .catch(function(){});
          } else {
            saveBtn.click();
          }
        });
      }).catch(function(e){ console.error("Mushaf share image failed", e); showToast("تعذر إنشاء صورة الآية"); });
    });
  }
}
function stopAudio(){ try{ audio.pause(); }catch(e){} }
function playWithReciter(id){
  withQuranData(function(s){
    window.reciter = id;
    window.store("window.reciter", window.reciter);
    var sel = document.getElementById("reciterSelect");
    if(sel) sel.value = id;
    var globalNo = s.start + selected.ayah - 1;
    audio.src = window.audioUrl(globalNo, selected.surah, selected.ayah);
    var p = audio.play();
    if(p) p.catch(function(){ showToast("تعذر تشغيل التلاوة، جرب قارئا آخر"); });
  });
}

/* ---------- ayah share image (1080x1350, logo + name embedded) ---------- */
function roundRect(ctx, x, y, w, h, r){
  ctx.beginPath();
  ctx.moveTo(x+r, y);
  ctx.arcTo(x+w, y, x+w, y+h, r); ctx.arcTo(x+w, y+h, x, y+h, r);
  ctx.arcTo(x, y+h, x, y, r); ctx.arcTo(x, y, x+w, y, r);
  ctx.closePath();
}
function heart(ctx, cx, cy, s, color){
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s/30, s/30);
  ctx.beginPath();
  ctx.moveTo(0, 11);
  ctx.bezierCurveTo(-17, -2, -11, -15, 0, -6);
  ctx.bezierCurveTo(11, -15, 17, -2, 0, 11);
  ctx.fillStyle = color; ctx.fill(); ctx.restore();
}
function makeShareImage(ayahText){
  var W = 1080, H = 1350;
  var canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  var ctx = canvas.getContext("2d");
  var fontsReady = Promise.resolve();
  if(document.fonts && document.fonts.load){
    fontsReady = Promise.all([
      document.fonts.load('700 90px "Amiri Quran"'),
      document.fonts.load('700 60px "Tajawal"'),
      document.fonts.load('700 80px "Amiri"')
    ]).catch(function(){});
  }
  var logoReady = new Promise(function(resolve){
    var img = new Image();
    img.onload = function(){ resolve(img); };
    img.onerror = function(){ resolve(null); };
    img.src = "assets/icon.svg";
  });
  return Promise.all([fontsReady, logoReady]).then(function(parts){
    var logo = parts[1];
    var bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#fbf3df"); bg.addColorStop(.55, "#f6ead0"); bg.addColorStop(1, "#eef0dd");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    /* scattered dots and small hearts */
    var seed = 7;
    var rnd = function(){ seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for(var i=0;i<70;i++){
      ctx.beginPath();
      ctx.arc(rnd()*W, rnd()*H, 2 + rnd()*4, 0, Math.PI*2);
      ctx.fillStyle = i % 3 ? "rgba(185,119,42,.35)" : "rgba(92,122,84,.35)";
      ctx.fill();
    }
    heart(ctx, 150, 190, 30, "rgba(185,119,42,.55)");
    heart(ctx, 935, 250, 24, "rgba(92,122,84,.5)");
    heart(ctx, 880, 1080, 26, "rgba(185,119,42,.45)");
    /* double frame */
    ctx.strokeStyle = "#b9772a"; ctx.lineWidth = 5;
    roundRect(ctx, 42, 42, W-84, H-84, 46); ctx.stroke();
    ctx.strokeStyle = "#5c7a54"; ctx.lineWidth = 2.5;
    roundRect(ctx, 62, 62, W-124, H-124, 38); ctx.stroke();
    [[42,42],[W-42,42],[42,H-42],[W-42,H-42]].forEach(function(c){
      ctx.beginPath(); ctx.arc(c[0], c[1], 11, 0, Math.PI*2);
      ctx.fillStyle = "#b9772a"; ctx.fill();
    });
    /* top pill */
    ctx.fillStyle = "#5c7a54";
    roundRect(ctx, W/2-235, 105, 470, 82, 41); ctx.fill();
    ctx.fillStyle = "#fffdf4"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = '700 44px "Tajawal", sans-serif';
    ctx.fillText("آية من القرآن الكريم", W/2, 150);
    /* ayah card */
    ctx.save();
    ctx.shadowColor = "rgba(122,82,40,.25)"; ctx.shadowBlur = 34; ctx.shadowOffsetY = 14;
    ctx.fillStyle = "#fffdf6";
    roundRect(ctx, 110, 245, W-220, 560, 44); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "#d29a45"; ctx.lineWidth = 3;
    roundRect(ctx, 110, 245, W-220, 560, 44); ctx.stroke();
    ctx.strokeStyle = "rgba(185,119,42,.7)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(300, 330); ctx.lineTo(465, 330);
    ctx.moveTo(615, 330); ctx.lineTo(780, 330); ctx.stroke();
    heart(ctx, W/2, 330, 40, "#b9772a");
    /* ayah text, auto-fitted */
    var words = String(ayahText).trim().split(/\s+/);
    var maxW = W - 340, size = 92, lines = [];
    while(size > 30){
      ctx.font = '700 ' + size + 'px "Amiri Quran", "Amiri", serif';
      lines = []; var line = "";
      words.forEach(function(w){
        var trial = line ? line + " " + w : w;
        if(ctx.measureText(trial).width > maxW && line){ lines.push(line); line = w; }
        else line = trial;
      });
      if(line) lines.push(line);
      if(lines.length * size * 1.75 <= 330) break;
      size -= 6;
    }
    ctx.fillStyle = "#3d2c1e";
    ctx.font = '700 ' + size + 'px "Amiri Quran", "Amiri", serif';
    var lineH = size * 1.75;
    var startY = 545 - (lines.length - 1) * lineH / 2;
    lines.forEach(function(l, idx){ ctx.fillText(l, W/2, startY + idx * lineH); });
    /* three dots + reference */
    [-52, 0, 52].forEach(function(dx, idx){
      ctx.beginPath(); ctx.arc(W/2 + dx, 712, 8, 0, Math.PI*2);
      ctx.fillStyle = idx === 1 ? "#5c7a54" : "#d29a45"; ctx.fill();
    });
    ctx.fillStyle = "#5c7a54";
    ctx.font = '700 46px "Tajawal", sans-serif';
    ctx.fillText(surahName(selected.surah) + "، الآية " + window.arNum(selected.ayah), W/2, 765);
    /* logo in a circle */
    var cy = 945, r = 92;
    ctx.save();
    ctx.beginPath(); ctx.arc(W/2, cy, r, 0, Math.PI*2); ctx.clip();
    ctx.fillStyle = "#fbf2e3"; ctx.fillRect(W/2-r, cy-r, r*2, r*2);
    if(logo) ctx.drawImage(logo, W/2-r, cy-r, r*2, r*2);
    ctx.restore();
    ctx.beginPath(); ctx.arc(W/2, cy, r, 0, Math.PI*2);
    ctx.strokeStyle = "#b9772a"; ctx.lineWidth = 4; ctx.stroke();
    if(!logo) heart(ctx, W/2, cy, 74, "#b9772a");
    ctx.fillStyle = "#b9772a";
    ctx.font = '700 92px "Amiri", serif';
    ctx.fillText("متاب", W/2, 1128);
    ctx.fillStyle = "#6b4e2e";
    ctx.font = '700 42px "Tajawal", sans-serif';
    ctx.fillText("صلاة وقرآن وأذكار", W/2, 1198);
    ctx.fillStyle = "#5c7a54";
    ctx.font = '700 34px "Tajawal", sans-serif';
    ctx.fillText("mataab-official.vercel.app", W/2, 1258);
    return new Promise(function(resolve, reject){
      canvas.toBlob(function(b){ b ? resolve(b) : reject(new Error("canvas")); }, "image/png");
    });
  });
}

/* ---------- open / close ---------- */
function openOverlay(){
  build();
  overlay.classList.add("open");
  document.body.style.overflow = "hidden";
  if(window.stopQuranAudio) window.stopQuranAudio();
}
function close(){
  stopAudio(); hideMenu(); closeSheet();
  drag = null;
  settlePage(currentLayer(), page);
  overlay.classList.remove("open");
  document.body.style.overflow = "";
  if(window.renderBookmark) window.renderBookmark();
}
function openNormal(){
  var info = meta ? pageInfo(page) : null;
  var surahNo = selected ? selected.surah : (info ? info.surahs[0] : 1);
  var ayahNo = selected ? selected.ayah : null;
  close();
  window.openSurah(surahNo, ayahNo || undefined);
}
function openSurahMushaf(number, ayah){
  openOverlay();
  showLoading();
  loadMeta().then(function(){
    var p = ayah ? pageForAyah(number, ayah) : meta.surahs[number-1].pages[0];
    return goToPage(p, ayah ? number + ":" + ayah : null);
  }).catch(function(){ showError(page); });
}
window.MataabMushaf = {
  openSurah: openSurahMushaf,
  openAyah: function(surah, ayah){ openSurahMushaf(surah, ayah); },
  close: close
};
})();
