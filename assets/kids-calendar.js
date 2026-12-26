/* أطفال متاب + التقويم — added 26 Dec 2026 after Hamed approved the
   two preview videos. Website only. Uses the site's own helpers
   (store, arNum, esc, ensureQuranData) when present. */
(function(){
"use strict";
var $id = function(id){ return document.getElementById(id); };
function ar(n){ return window.arNum ? arNum(n) : String(n); }
function escH(s){ return window.esc ? esc(s) : String(s); }
function load(key, fallback){
  try{
    if(window.store){ var v = store(key); return v == null ? fallback : v; }
    var raw = localStorage.getItem("nur_" + key);
    return raw ? JSON.parse(raw) : fallback;
  }catch(e){ return fallback; }
}
function save(key, val){
  try{
    if(window.store){ store(key, val); return; }
    localStorage.setItem("nur_" + key, JSON.stringify(val));
  }catch(e){}
}
var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9Z" fill="#f4b942" stroke="#c47f1d" stroke-width="1.1" stroke-linejoin="round"/></svg>';
var STAR_DIM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9Z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" opacity=".45"/></svg>';

/* ================= أطفال متاب ================= */
var kidsView = $id("kidsView");
var kidsAudio = $id("kidsAudio");
var stars = load("kidsStars", {ayah:{}, done:{}});
if(!stars.ayah) stars.ayah = {};
if(!stars.done) stars.done = {};
function starTotal(){
  var t = 0, k;
  for(k in stars.ayah) t += stars.ayah[k].length;
  for(k in stars.done) if(stars.done[k]) t += 1;
  return t;
}
function awardAyah(surah, idx){
  var list = stars.ayah[surah] || (stars.ayah[surah] = []);
  if(list.indexOf(idx) === -1){ list.push(idx); save("kidsStars", stars); }
}
function awardDone(key){
  if(!stars.done[key]){ stars.done[key] = true; save("kidsStars", stars); }
}
function resetStars(){
  stars = {ayah:{}, done:{}};
  save("kidsStars", stars);
}
function closeResetConfirm(){
  var wrap = $id("kidsResetWrap");
  if(wrap) wrap.remove();
  document.removeEventListener("keydown", resetConfirmKeys);
}
function resetConfirmKeys(e){
  if(e.key === "Escape") closeResetConfirm();
}
function confirmResetStars(){
  closeResetConfirm();
  var wrap = document.createElement("div");
  wrap.className = "kids-reset-wrap";
  wrap.id = "kidsResetWrap";
  wrap.innerHTML = '<div class="kids-reset-bg" data-kids-reset-cancel></div>' +
    '<div class="kids-reset-card" role="dialog" aria-modal="true" aria-labelledby="kidsResetTitle">' +
    '<div class="kids-reset-star">' + STAR + '</div>' +
    '<h3 id="kidsResetTitle">تبدأ من الأول؟</h3>' +
    '<p>النجوم وتقدم الحفظ هيتمسحوا كلهم، وهنبدأ من جديد.</p>' +
    '<div class="kids-reset-actions">' +
    '<button class="kids-btn primary" type="button" id="kidsResetYes">أيوه، ابدأ من الأول</button>' +
    '<button class="kids-btn" type="button" id="kidsResetNo">لا، خلي نجومي</button>' +
    '</div></div>';
  document.body.appendChild(wrap);
  wrap.querySelector("[data-kids-reset-cancel]").addEventListener("click", closeResetConfirm);
  $id("kidsResetNo").addEventListener("click", closeResetConfirm);
  $id("kidsResetYes").addEventListener("click", function(){
    resetStars();
    closeResetConfirm();
    kidsHome();
  });
  document.addEventListener("keydown", resetConfirmKeys);
  $id("kidsResetNo").focus();
}

var KIDS_CARDS = [
  {id:"hifz", title:"حفظ القرآن", sub:"قصار السور آية آية",
   art:'<svg viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="kBook" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2fae6a"/><stop offset="1" stop-color="#0b5c3a"/></linearGradient></defs><path d="M20 14h52a6 6 0 0 1 6 6v56H26a6 6 0 0 1-6-6Z" fill="url(#kBook)"/><path d="M20 70a6 6 0 0 1 6-6h52v12H26a6 6 0 0 1-6-6Z" fill="#fdf3dd"/><path d="M20 14v56a6 6 0 0 0 6 6V20a6 6 0 0 0-6-6Z" fill="#08402a"/><rect x="31" y="23" width="37" height="37" rx="4" fill="none" stroke="#f4b942" stroke-width="3"/><path d="M49.5 30l3.4 7 7.7 1-5.6 5.4 1.4 7.6-6.9-3.7-6.9 3.7 1.4-7.6-5.6-5.4 7.7-1Z" fill="#f4b942" stroke="#c47f1d" stroke-width="1.4" stroke-linejoin="round"/></svg>'},
  {id:"wudu", title:"الوضوء", sub:"خطوة خطوة",
   art:'<svg viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="kDrop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd8f2"/><stop offset="1" stop-color="#2b8fc7"/></linearGradient></defs><path d="M48 8c8 16 24 30 24 47a24 24 0 1 1-48 0C24 38 40 24 48 8Z" fill="url(#kDrop)"/><ellipse cx="38" cy="52" rx="6" ry="10" fill="#fff" opacity=".55" transform="rotate(-18 38 52)"/><path d="M48 40l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8Z" fill="#fff3cf"/></svg>'},
  {id:"salah", title:"الصلاة", sub:"حركات الصلاة",
   art:'<svg viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="kDome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2fae8f"/><stop offset="1" stop-color="#0d6e5c"/></linearGradient></defs><rect x="12" y="36" width="9" height="44" rx="3" fill="#0d6e5c"/><path d="M16.5 16 23 36H10Z" fill="#f4b942"/><rect x="75" y="36" width="9" height="44" rx="3" fill="#0d6e5c"/><path d="M79.5 16 86 36H73Z" fill="#f4b942"/><path d="M48 14c2.4 11 16 14.8 16 26.8H32C32 28.8 45.6 25 48 14Z" fill="url(#kDome)"/><path d="M53.2 6.8a6.8 6.8 0 1 0 4 11.8 8.4 8.4 0 1 1-4-11.8Z" fill="#f4b942"/><rect x="26" y="40.8" width="44" height="39.2" rx="4" fill="#fdf3dd"/><rect x="26" y="40.8" width="44" height="6.8" fill="#f4b942"/><path d="M48 54c5.2 4 7.6 7.2 7.6 12.4V80H40.4V66.4c0-5.2 2.4-8.4 7.6-12.4Z" fill="#7a4a21"/><rect x="8" y="80" width="80" height="6.8" rx="3.4" fill="#0d6e5c"/></svg>'},
  {id:"adhkar", title:"أذكار سهلة", sub:"اذكر الله وعد",
   art:'<svg viewBox="0 0 96 96" aria-hidden="true"><defs><radialGradient id="kBead" cx=".35" cy=".3" r=".95"><stop offset="0" stop-color="#ffe9b8"/><stop offset=".55" stop-color="#e8a33d"/><stop offset="1" stop-color="#a86414"/></radialGradient></defs><g fill="url(#kBead)" stroke="#8a5410" stroke-width="1.2">' +
     (function(){ var s=""; for(var i=0;i<12;i++){ var a=i/12*Math.PI*2-Math.PI/2;
       s+='<circle cx="'+(48+Math.cos(a)*31).toFixed(1)+'" cy="'+(42+Math.sin(a)*31).toFixed(1)+'" r="7.2"/>'; } return s; })() +
     '</g><path d="M48 73v6" stroke="#8a5410" stroke-width="3"/><path d="M39 90c1.6-6 4.8-9.2 9-10 4.2.8 7.4 4 9 10-3-1.8-6-2.6-9-2.6s-6 .8-9 2.6Z" fill="#c0392b"/><circle cx="48" cy="79.2" r="4.4" fill="url(#kBead)" stroke="#8a5410" stroke-width="1.2"/></svg>'},
  {id:"arkan", title:"أركان الإسلام", sub:"خمسة أركان",
   art:'<svg viewBox="0 0 96 96" aria-hidden="true"><g><rect x="10" y="30" width="11" height="46" rx="4" fill="#2fae8f"/><rect x="27" y="22" width="11" height="54" rx="4" fill="#f4b942"/><rect x="44" y="14" width="11" height="62" rx="4" fill="#c94f3d"/><rect x="61" y="22" width="11" height="54" rx="4" fill="#2b8fc7"/><rect x="78" y="30" width="11" height="46" rx="4" fill="#8e6cc8"/><rect x="6" y="76" width="84" height="8" rx="4" fill="#7a4a21"/></g></svg>'},
  {id:"duas", title:"أدعية الأطفال", sub:"تسع بطاقات",
   art:'<svg viewBox="0 0 96 96" aria-hidden="true"><path d="M30 62a14 14 0 0 1-2-27.8A20 20 0 0 1 66 26a16 16 0 0 1 6 31.4A13 13 0 0 1 64 82H36a14 14 0 0 1-6-20Z" fill="#c9b8e8"/><path d="M48 66c-7-5-10-9.4-10-14 0-4 3-7 6.5-7 2 0 3.5 1 4.5 2.5 1-1.5 2.5-2.5 4.5-2.5C57 45 60 48 60 52c0 4.6-3 9-10 14l-2 1.4Z" fill="#c94f3d" transform="translate(-1,4)"/><path d="M76 14l2 4.2 4.6.6-3.4 3.2.9 4.6-4.1-2.2-4.1 2.2.9-4.6-3.4-3.2 4.6-.6Z" fill="#f4b942"/></svg>'},
  {id:"prophets", title:"الأنبياء والرسل", sub:"خمسة وعشرون نبيًا ورسولًا",
   art:'<svg viewBox="0 0 96 96" aria-hidden="true"><path d="M48 22c-9-7-21-8.6-30-6v48c9-2.6 21-1 30 6 9-7 21-8.6 30-6V16c-9-2.6-21-1-30 6Z" fill="#fdf6ec" stroke="#2fae8f" stroke-width="3.4"/><path d="M48 22v48" stroke="#2fae8f" stroke-width="3.4"/><path d="M62 12a13 13 0 1 0 9 20 16 16 0 0 1-9-20Z" fill="#f4b942"/><path d="M76 8l1.8 3.8 4.2.6-3 3 .7 4.2-3.7-2-3.7 2 .7-4.2-3-3 4.2-.6Z" fill="#e8a33d"/></svg>'},
  {id:"animals", title:"حيوانات في القرآن", sub:"حيوانات ذكرت في القرآن",
   art:'<svg viewBox="0 0 96 96" aria-hidden="true"><ellipse cx="44" cy="56" rx="30" ry="22" fill="#8fd8f2"/><path d="M70 48c8-8 14-10 18-8-1 6-4 12-10 16Z" fill="#5cb8e0"/><circle cx="32" cy="50" r="3.4" fill="#173a4d"/><path d="M18 62c6 5 14 6 20 2" fill="none" stroke="#2b7fb8" stroke-width="3.4" stroke-linecap="round"/><path d="M14 84c8-5 16-5 24 0s16 5 24 0 14-5 20-1" fill="none" stroke="#2b8fc7" stroke-width="4.4" stroke-linecap="round"/></svg>'}
];

function kidsHome(){
  stopKidsAudio();
  var total = starTotal(), row = "", i;
  for(i = 0; i < Math.min(total, 20); i++) row += STAR;
  if(total === 0) row = STAR_DIM + STAR_DIM + STAR_DIM;
  var html = '<div class="kids-stars"><span class="ks-star">' + STAR + '</span>' +
    '<b>نجومي: ' + ar(total) + '</b>' +
    '<span style="color:var(--muted);font-weight:800">كل ما تحفظ آية أو تخلص خطوة تاخد نجمة</span>' +
    '<span class="ks-row">' + row + '</span>' +
    '<button class="kids-reset-btn" type="button" id="kidsResetBtn"' +
    (total === 0 ? ' disabled' : '') + '>ابدأ من الأول</button></div><div class="kids-grid">';
  KIDS_CARDS.forEach(function(c){
    html += '<button class="kids-card" type="button" data-kids="' + c.id + '">' + c.art +
      '<b>' + c.title + '</b><span>' + c.sub + '</span></button>';
  });
  html += '</div>';
  kidsView.innerHTML = html;
  var resetBtn = $id("kidsResetBtn");
  if(resetBtn) resetBtn.addEventListener("click", confirmResetStars);
  kidsView.querySelectorAll("[data-kids]").forEach(function(b){
    b.addEventListener("click", function(){
      var id = b.getAttribute("data-kids");
      if(id === "hifz") kidsSurahList();
      else if(id === "wudu") kidsSteps(WUDU_STEPS, "الوضوء", "wudu");
      else if(id === "salah") kidsSteps(SALAH_STEPS, "الصلاة", "salah");
      else if(id === "arkan") kidsSteps(ARKAN_STEPS, "أركان الإسلام", "arkan");
      else if(id === "duas") kidsDuas();
      else if(id === "prophets") kidsProphets();
      else if(id === "animals") kidsAnimals();
      else kidsAdhkar();
    });
  });
}
function kidsBack(label, fn){
  return '<button class="kids-back" type="button" id="kidsBackBtn">رجوع ' + (label || "") + '</button>';
}
function bindBack(fn){
  var b = $id("kidsBackBtn");
  if(b) b.addEventListener("click", fn);
}

/* ---------- حفظ قصار السور ---------- */
/* Twelve short surahs for an easy start (Hamed, 26 Dec): the first
   eight, then Ash-Sharh, Al-Qadr, Al-Fil and Al-Ma'un. Not Juz Amma. */
var KIDS_SURAHS = [1, 112, 113, 114, 108, 103, 110, 106, 94, 97, 105, 107];
var BASMALA = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ";
function surahData(n){
  if(!window.QURAN_DATA) return null;
  for(var i = 0; i < QURAN_DATA.length; i++) if(QURAN_DATA[i].n === n) return QURAN_DATA[i];
  return null;
}
function surahShortName(d){
  return d.name.replace(/^سُورَةُ\s*/, "").replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "");
}
function ayahText(d, idx){
  var t = d.ayahs[idx];
  if(idx === 0 && d.n !== 1) t = t.replace(/^بِسْمِ[^ ]* [^ ]* [^ ]* [^ ]* /, "");
  return t;
}
function kidsSurahList(){
  stopKidsAudio();
  var render = function(){
    var html = kidsBack("لأطفال متاب") + '<h3 class="kids-h">اختار سورة تحفظها</h3><div class="kids-surahs">';
    KIDS_SURAHS.forEach(function(n){
      var d = surahData(n);
      if(!d) return;
      var done = (stars.ayah[n] || []).length, total = d.ayahs.length;
      html += '<button class="kids-surah" type="button" data-surah="' + n + '">' +
        (done === total ? '<span class="ks-done">' + STAR + '</span>' : '') +
        '<b>سورة ' + escH(surahShortName(d)) + '</b>' +
        '<span>' + ar(total) + ' آيات' + (done ? ' — حفظت ' + ar(done) : '') + '</span>' +
        '<span class="ks-prog"><i style="width:' + Math.round(done / total * 100) + '%"></i></span></button>';
    });
    html += '</div>';
    kidsView.innerHTML = html;
    bindBack(kidsHome);
    kidsView.querySelectorAll("[data-surah]").forEach(function(b){
      b.addEventListener("click", function(){
        var n = +b.getAttribute("data-surah"), d = surahData(n);
        var done = stars.ayah[n] || [], idx = 0;
        while(idx < d.ayahs.length && done.indexOf(idx) !== -1) idx++;
        if(idx >= d.ayahs.length) idx = 0;
        kidsAyah(n, idx);
      });
    });
  };
  if(window.QURAN_DATA) render();
  else if(window.ensureQuranData){
    kidsView.innerHTML = kidsBack("لأطفال متاب") + '<p style="text-align:center;font-weight:800;color:var(--muted)">جار تجهيز السور…</p>';
    bindBack(kidsHome);
    ensureQuranData(function(){ if($id("panel-kids").classList.contains("active")) render(); });
  }
}
var repeatLeft = 0;
function stopKidsAudio(){
  repeatLeft = 0;
  if(kidsAudio){ try{ kidsAudio.pause(); }catch(e){} }
}
/* Hifz voice is fixed, by Hamed's request (26 Dec 2026): a murattal
   reciter, not mujawwad, so the child can memorise well — Mahmoud
   Khalil Al-Husary (murattal), the classic teaching voice, very clear
   and unhurried. It never follows the reciter chosen elsewhere. */
var KIDS_RECITER_NAME = "الشيخ محمود خليل الحصري (مرتل)";
function playKidsAyah(d, idx, repeats){
  var url = "https://cdn.islamic.network/quran/audio/128/ar.husary/" +
    (d.start + idx) + ".mp3";
  repeatLeft = repeats || 0;
  kidsAudio.src = url;
  var p = kidsAudio.play();
  if(p && p.catch) p.catch(function(){});
}
if(kidsAudio){
  kidsAudio.addEventListener("ended", function(){
    if(repeatLeft > 0){
      repeatLeft--;
      setTimeout(function(){
        var p = kidsAudio.play();
        if(p && p.catch) p.catch(function(){});
      }, 700);
    } else {
      var rb = $id("kidsRepeatBtn");
      if(rb) rb.setAttribute("aria-pressed", "false");
    }
  });
}
function kidsAyah(n, idx){
  stopKidsAudio();
  var d = surahData(n);
  if(!d){ kidsSurahList(); return; }
  var done = stars.ayah[n] || [];
  var dots = "";
  for(var i = 0; i < d.ayahs.length; i++)
    dots += '<i class="' + (i === idx ? "on" : (done.indexOf(i) !== -1 ? "done" : "")) + '"></i>';
  kidsView.innerHTML = kidsBack("للسور") +
    '<div class="kids-ayah"><div class="ka-surah">سورة ' + escH(surahShortName(d)) +
    ' — الآية ' + ar(idx + 1) + ' من ' + ar(d.ayahs.length) + '</div>' +
    '<div class="ka-reciter">بصوت ' + KIDS_RECITER_NAME + '</div>' +
    '<div class="ka-text">' + escH(ayahText(d, idx)) + '</div>' +
    '<div class="kids-dots">' + dots + '</div>' +
    '<div class="kids-actions">' +
    '<button class="kids-btn primary" type="button" id="kidsListenBtn">' +
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5Z"/></svg>اسمع الآية</button>' +
    '<button class="kids-btn" type="button" id="kidsRepeatBtn" aria-pressed="false">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 2.5 21 6.5l-4 4"/><path d="M3 12.5v-1a5 5 0 0 1 5-5h13"/><path d="m7 21.5-4-4 4-4"/><path d="M21 11.5v1a5 5 0 0 1-5 5H3"/></svg>كرر معايا</button>' +
    '<button class="kids-btn" type="button" id="kidsDoneBtn">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9Z" fill="#f4b942" stroke="#c47f1d" stroke-linejoin="round"/></svg>أنا حفظتها</button>' +
    '</div></div>';
  bindBack(kidsSurahList);
  $id("kidsListenBtn").addEventListener("click", function(){ playKidsAyah(d, idx, 0); });
  $id("kidsRepeatBtn").addEventListener("click", function(){
    if(this.getAttribute("aria-pressed") === "true"){
      stopKidsAudio(); this.setAttribute("aria-pressed", "false");
    } else {
      this.setAttribute("aria-pressed", "true");
      playKidsAyah(d, idx, 2); /* تسمعها ثلاث مرات وتردد وراها */
    }
  });
  $id("kidsDoneBtn").addEventListener("click", function(){
    awardAyah(n, idx);
    kidsCelebrate(n, idx);
  });
}
function kidsCelebrate(n, idx){
  stopKidsAudio();
  var d = surahData(n), last = idx >= d.ayahs.length - 1;
  kidsView.innerHTML = '<div class="kids-celebrate"><div class="kc-star">' + STAR + '</div>' +
    '<h3>أحسنت يا بطل</h3>' +
    '<p>' + (last ? 'خلصت سورة ' + escH(surahShortName(d)) + ' كلها، ما شاء الله عليك' :
      'حفظت الآية ' + ar(idx + 1) + ' من سورة ' + escH(surahShortName(d))) +
    ' — نجومك بقت ' + ar(starTotal()) + '</p>' +
    '<div class="kids-actions">' +
    (last ? '<button class="kids-btn primary" type="button" id="kcNext">اختار سورة تانية</button>'
          : '<button class="kids-btn primary" type="button" id="kcNext">الآية اللي بعدها</button>') +
    '<button class="kids-btn" type="button" id="kcHome">أطفال متاب</button>' +
    '</div></div>';
  $id("kcNext").addEventListener("click", function(){
    if(last) kidsSurahList(); else kidsAyah(n, idx + 1);
  });
  $id("kcHome").addEventListener("click", kidsHome);
}

/* ---------- خطوات الوضوء والصلاة ---------- */
function dropArt(inner){
  return '<svg class="kstep-art" viewBox="0 0 200 170" aria-hidden="true">' +
    '<circle cx="100" cy="82" r="72" fill="var(--gold-soft)"/>' + inner +
    '<path d="M30 148c12-8 24-8 35 0s23 8 35 0 23-8 35 0 23 8 35 0" fill="none" stroke="#2b8fc7" stroke-width="5" stroke-linecap="round" opacity=".65"/></svg>';
}
var SKIN = "#f2c894", SKIN_D = "#d9a05f", SHIRT = "#2fae8f", PANTS = "#3a5a8c";
function faceArt(extra){
  return dropArt('<circle cx="100" cy="80" r="42" fill="' + SKIN + '"/>' +
    '<path d="M58 74a42 42 0 0 1 84 0c-6-26-22-38-42-38S64 48 58 74Z" fill="#5a3a1e"/>' +
    '<circle cx="84" cy="80" r="4.5" fill="#333"/><circle cx="116" cy="80" r="4.5" fill="#333"/>' +
    '<path d="M86 100c8 7 20 7 28 0" fill="none" stroke="#b06a3b" stroke-width="4" stroke-linecap="round"/>' + (extra || ""));
}
var WUDU_STEPS = [
  {t:"النية وغسل الكفين", p:"قول بسم الله في قلبك، واغسل كفيك ثلاث مرات.",
   art:dropArt('<path d="M62 118V62a10 10 0 0 1 20 0v-8a9 9 0 0 1 18 0v8a9 9 0 0 1 18 0v46c0 22-12 34-28 34s-28-12-28-24Z" fill="' + SKIN + '"/><g fill="#8fd8f2"><circle cx="52" cy="52" r="6"/><circle cx="140" cy="44" r="7"/><circle cx="150" cy="78" r="5"/><circle cx="44" cy="86" r="5"/></g>')},
  {t:"المضمضة", p:"خد مية في بقك وحركها، وبعدين طلعها. اعمل كده ثلاث مرات.",
   art:faceArt('<ellipse cx="100" cy="102" rx="15" ry="9" fill="#8fd8f2"/><circle cx="72" cy="118" r="5" fill="#8fd8f2"/><circle cx="128" cy="118" r="5" fill="#8fd8f2"/>')},
  {t:"الاستنشاق", p:"شم المية بأنفك بهدوء، وبعدين طلعها. اعمل كده ثلاث مرات.",
   art:faceArt('<path d="M100 84v14c0 5-6 7-10 5" fill="none" stroke="' + SKIN_D + '" stroke-width="5" stroke-linecap="round"/><circle cx="84" cy="112" r="5" fill="#8fd8f2"/><circle cx="116" cy="112" r="5" fill="#8fd8f2"/>')},
  {t:"غسل الوجه", p:"اغسل وشك كله من فوق لتحت، ثلاث مرات.",
   art:faceArt('<g fill="#8fd8f2"><circle cx="56" cy="60" r="6"/><circle cx="144" cy="60" r="6"/><circle cx="50" cy="96" r="5"/><circle cx="150" cy="96" r="5"/><circle cx="100" cy="132" r="5"/></g>')},
  {t:"غسل اليدين", p:"اغسل إيدك اليمين لحد الكوع ثلاث مرات، وبعدين اليسار زيها.",
   art:dropArt('<path d="M34 128 92 62a13 13 0 0 1 19 17l-52 60Z" fill="' + SKIN + '"/><path d="M92 62l26-26a13 13 0 0 1 19 18l-26 25Z" fill="' + SHIRT + '"/><g fill="#8fd8f2"><circle cx="52" cy="96" r="6"/><circle cx="140" cy="96" r="6"/><circle cx="96" cy="128" r="5"/></g>')},
  {t:"مسح الرأس والأذنين", p:"بل إيديك وامسح راسك من قدام لورا مرة واحدة، وبعدين امسح ودانك.",
   art:faceArt('<path d="M52 58a52 52 0 0 1 96 0" fill="none" stroke="#2b8fc7" stroke-width="7" stroke-linecap="round"/><circle cx="54" cy="84" r="9" fill="' + SKIN + '"/><circle cx="146" cy="84" r="9" fill="' + SKIN + '"/>')},
  {t:"غسل القدمين", p:"اغسل رجلك اليمين لحد الكعب ثلاث مرات، وبعدين اليسار زيها. كده خلصت الوضوء.",
   art:dropArt('<path d="M64 34h30v62c16 4 30 12 30 24H64Z" fill="' + SKIN + '"/><path d="M64 34h30v18H64Z" fill="' + PANTS + '"/><g fill="#8fd8f2"><circle cx="48" cy="92" r="6"/><circle cx="140" cy="104" r="6"/><circle cx="118" cy="132" r="5"/></g>')}
];
function figure(pose){
  /* Cartoon prayer poses (Hamed, 26 Dec): same warm spirit as the
     wudu drawings he liked, and every drawing matches its words
     exactly — takbir hands beside the ears, ruku hands ON the
     knees, forehead and palms on the rug in sujud, hands resting
     on the thighs in tashahhud. */
  var HAIR = "#5a3a1e", CHEEK = "#f6b48a";
  var rug = '<rect x="26" y="138" width="148" height="17" rx="8" fill="#b03a2e"/>' +
    '<rect x="34" y="142" width="132" height="9" rx="4" fill="#c94f3d"/>' +
    '<path d="M52 146h96" stroke="#f4b942" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 9"/>';
  var bg = '<circle cx="100" cy="82" r="72" fill="var(--gold-soft)"/>' +
    '<circle cx="46" cy="40" r="3" fill="#f4b942"/><circle cx="156" cy="34" r="2.5" fill="#f4b942"/>' +
    '<circle cx="164" cy="66" r="2" fill="#f4b942"/><circle cx="38" cy="72" r="2" fill="#f4b942"/>';
  function head(cx, cy, r, side){
    /* The gaze is always lowered in prayer (Hamed, 26 Dec): the
       child copies the drawing, so no face looks out at the viewer.
       Standing and sitting heads bow toward the place of sujud;
       in ruku the head is in profile looking down at the rug. */
    if(side){
      return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + SKIN + '"/>' +
        '<path d="M' + (cx - r * .92) + ' ' + (cy - r * .25) + 'a' + r + ' ' + r + ' 0 0 1 ' + (r * 1.55) + ' ' + (-r * .72) +
        'c' + (r * .55) + ' ' + (r * .18) + ' ' + (r * .72) + ' ' + (r * .72) + ' ' + (r * .55) + ' ' + (r * 1.3) +
        'c-' + (r * .3) + '-' + (r * .48) + '-' + (r * .78) + '-' + (r * .72) + '-' + (r * 1.28) + '-' + (r * .72) +
        'c-' + (r * .42) + ' 0-' + (r * .74) + ' ' + (r * .14) + '-' + (r * .82) + ' ' + (r * .14) + 'Z" fill="' + HAIR + '"/>' +
        '<circle cx="' + (cx + r * .34) + '" cy="' + (cy + r * .12) + '" r="' + (r * .2) + '" fill="' + SKIN + '"/>' +
        '<path d="M' + (cx - r * .68) + ' ' + (cy + r * .2) + 'c' + (r * .16) + ' ' + (r * .18) + ' ' + (r * .36) + ' ' + (r * .2) + ' ' + (r * .54) + ' ' + (r * .1) +
        '" fill="none" stroke="#333" stroke-width="' + (r * .13) + '" stroke-linecap="round"/>' +
        '<circle cx="' + (cx - r * .42) + '" cy="' + (cy + r * .34) + '" r="' + (r * .1) + '" fill="#333"/>' +
        '<path d="M' + (cx - r * .82) + ' ' + (cy + r * .34) + 'c-' + (r * .14) + ' ' + (r * .14) + '-' + (r * .14) + ' ' + (r * .3) + ' ' + (r * .02) + ' ' + (r * .42) +
        '" fill="none" stroke="' + SKIN_D + '" stroke-width="' + (r * .13) + '" stroke-linecap="round"/>' +
        '<circle cx="' + (cx - r * .34) + '" cy="' + (cy + r * .58) + '" r="' + (r * .18) + '" fill="' + CHEEK + '" opacity=".8"/>' +
        '<path d="M' + (cx - r * .62) + ' ' + (cy + r * .72) + 'c' + (r * .14) + ' ' + (r * .12) + ' ' + (r * .3) + ' ' + (r * .12) + ' ' + (r * .44) + ' ' + (r * .02) +
        '" fill="none" stroke="#b06a3b" stroke-width="' + (r * .12) + '" stroke-linecap="round"/>';
    }
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + SKIN + '"/>' +
      '<path d="M' + (cx - r) + ' ' + (cy + r * .08) + 'a' + r + ' ' + r + ' 0 0 1 ' + (2 * r) + ' 0c-' + (r * .22) + '-' + (r * .48) + '-' + (r * .58) + '-' + (r * .72) + '-' + r + '-' + (r * .72) +
      's-' + (r * .78) + ' ' + (r * .24) + '-' + r + ' ' + (r * .72) + 'Z" fill="' + HAIR + '"/>' +
      '<g fill="none" stroke="#333" stroke-linecap="round">' +
      '<path d="M' + (cx - r * .56) + ' ' + (cy + r * .2) + 'c' + (r * .12) + ' ' + (r * .16) + ' ' + (r * .28) + ' ' + (r * .16) + ' ' + (r * .4) + ' ' + (r * .04) + '" stroke-width="' + (r * .13) + '"/>' +
      '<path d="M' + (cx + r * .16) + ' ' + (cy + r * .24) + 'c' + (r * .12) + ' ' + (r * .12) + ' ' + (r * .28) + ' ' + (r * .12) + ' ' + (r * .4) + '-' + (r * .04) + '" stroke-width="' + (r * .13) + '"/></g>' +
      '<circle cx="' + (cx - r * .36) + '" cy="' + (cy + r * .34) + '" r="' + (r * .09) + '" fill="#333"/>' +
      '<circle cx="' + (cx + r * .36) + '" cy="' + (cy + r * .34) + '" r="' + (r * .09) + '" fill="#333"/>' +
      '<circle cx="' + (cx - r * .6) + '" cy="' + (cy + r * .56) + '" r="' + (r * .18) + '" fill="' + CHEEK + '" opacity=".8"/>' +
      '<circle cx="' + (cx + r * .6) + '" cy="' + (cy + r * .56) + '" r="' + (r * .18) + '" fill="' + CHEEK + '" opacity=".8"/>' +
      '<path d="M' + (cx - r * .24) + ' ' + (cy + r * .62) + 'c' + (r * .16) + ' ' + (r * .14) + ' ' + (r * .32) + ' ' + (r * .14) + ' ' + (r * .48) + ' 0" fill="none" stroke="#b06a3b" stroke-width="' + (r * .12) + '" stroke-linecap="round"/>';
  }
  function shoe(x, y, flip){
    return '<path d="M' + x + ' ' + y + 'h' + (flip ? -17 : 17) + 'a6 6 0 0 1 ' + (flip ? -6 : 6) + ' 6v2h' + (flip ? 23 : -23) + 'Z" fill="#7a4a21"/>';
  }
  var legs = '<path d="M86 96h13v42H86Z" fill="' + PANTS + '"/><path d="M101 96h13v42h-13Z" fill="#2f4a73"/>' +
    shoe(84, 134, true) + shoe(116, 134, false);
  var torso = '<path d="M78 52c0-6 10-9 22-9s22 3 22 9l4 46c0 5-4 8-9 8H83c-5 0-9-3-9-8Z" fill="' + SHIRT + '"/>' +
    '<path d="M92 44h16l-8 9Z" fill="#fff8ea"/>';
  function arm(x1, y1, x2, y2, x3, y3){
    return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + 'L' + x3 + ' ' + y3 + '" fill="none" stroke="' + SHIRT + '" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="' + x3 + '" cy="' + y3 + '" r="7.5" fill="' + SKIN + '"/>';
  }
  var open = '<svg class="kstep-art" viewBox="0 0 200 170" aria-hidden="true">' + bg + rug;
  if(pose === "stand") /* takbir: hands up beside the ears, palms forward */
    return open + legs + torso +
      arm(80, 56, 62, 52, 66, 30) + arm(120, 56, 138, 52, 134, 30) +
      '<g stroke="' + SKIN_D + '" stroke-width="2.4" stroke-linecap="round">' +
      '<path d="M61 24v-6M66 23v-7M71 24v-6M129 24v-6M134 23v-7M139 24v-6"/></g>' +
      head(100, 30, 16) + '</svg>';
  if(pose === "count") /* standing calmly, arms by the sides */
    return open + legs + torso +
      arm(80, 56, 70, 84, 72, 104) + arm(120, 56, 130, 84, 128, 104) +
      head(100, 30, 16) + '</svg>';
  if(pose === "qiyam" || pose === "surah") /* right hand over the left, on the chest */
    return open + legs + torso +
      arm(80, 56, 74, 82, 98, 88) + arm(120, 56, 126, 82, 102, 84) +
      head(100, 30, 16) + '</svg>';
  if(pose === "ruku") /* flat back, straight arms, hands ON the knees */
    return open +
      '<path d="M122 66h13v72h-13Z" fill="#2f4a73"/><path d="M137 66h13v72h-13Z" fill="' + PANTS + '"/>' +
      shoe(120, 134, true) + shoe(152, 134, false) +
      '<circle cx="128" cy="88" r="8" fill="#2f4a73"/><circle cx="144" cy="88" r="8" fill="' + PANTS + '"/>' +
      '<path d="M56 52h84a10 10 0 0 1 10 10v8a10 10 0 0 1-10 10H62a12 12 0 0 1-12-12V64a12 12 0 0 1 6-12Z" fill="' + SHIRT + '"/>' +
      '<path d="M84 76 122 86" stroke="#23876d" stroke-width="12" stroke-linecap="round"/>' +
      '<circle cx="126" cy="87" r="7.5" fill="' + SKIN + '"/>' +
      '<path d="M98 78 140 86" stroke="' + SHIRT + '" stroke-width="12" stroke-linecap="round"/>' +
      '<circle cx="144" cy="87" r="7.5" fill="' + SKIN + '"/>' +
      head(44, 62, 16, true) + '</svg>';
  if(pose === "sujud") /* proper sujud, redrawn from scratch (Hamed,
     26 Dec): forehead and nose on the rug, palms flat beside the
     face, elbows raised, knees on the ground, toes pointing back,
     back sloping naturally from the hips down to the head. */
    return open +
      /* far shin and foot, toes bent on the rug behind */
      '<path d="M126 126h38a8 8 0 0 1 8 8v4H126Z" fill="#2f4a73"/>' +
      '<path d="M164 122c8 0 13 5 14 13l-14 3Z" fill="#6b3f1c"/>' +
      /* far thigh down to a knee on the rug */
      '<path d="M112 92c14 4 22 18 24 42l-20 4c-3-18-8-32-16-40Z" fill="#2f4a73"/>' +
      '<ellipse cx="124" cy="137" rx="13" ry="6" fill="#2f4a73"/>' +
      /* back sloping from the raised hips down to the shoulders */
      '<path d="M66 116c14-20 38-32 64-34 12-1 20 6 20 16 0 11-9 18-22 19-20 2-38 6-50 13Z" fill="' + SHIRT + '"/>' +
      '<path d="M128 84c10 0 18 6 20 15l-24 6c-2-8 0-16 4-21Z" fill="#23876d"/>' +
      /* near thigh and knee on the ground */
      '<path d="M124 90c15 5 24 20 26 44l-21 4c-3-19-9-34-18-42Z" fill="' + PANTS + '"/>' +
      '<ellipse cx="139" cy="137" rx="14" ry="6.5" fill="' + PANTS + '"/>' +
      /* near shin along the rug and toes pointing back */
      '<path d="M139 126h39a8 8 0 0 1 8 8v4h-47Z" fill="' + PANTS + '"/>' +
      '<path d="M178 121c8 1 12 6 12 14l-15 3Z" fill="#7a4a21"/>' +
      /* arms: elbows raised, forearms down to palms beside the face */
      '<path d="M82 102 66 116 52 134" fill="none" stroke="#23876d" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M96 100 88 118 78 134" fill="none" stroke="' + SHIRT + '" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<ellipse cx="46" cy="139" rx="13" ry="5" fill="' + SKIN + '"/>' +
      '<ellipse cx="74" cy="140" rx="13" ry="5" fill="' + SKIN + '"/>' +
      '<g stroke="' + SKIN_D + '" stroke-width="2" stroke-linecap="round">' +
      '<path d="M38 136v5M45 135v6M52 136v5M66 137v5M73 136v6M80 137v5"/></g>' +
      /* head bowed: forehead and nose touching the rug, hair on top,
         one closed eye looking down, no face toward the viewer */
      '<circle cx="58" cy="122" r="16" fill="' + SKIN + '"/>' +
      '<path d="M43 116a16 16 0 0 1 27-10c-9 0-17 4-22 11Z" fill="' + HAIR + '"/>' +
      '<path d="M44 128c-3 3-3 7 1 9" fill="none" stroke="' + SKIN_D + '" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M50 126c3 3 7 3 10 1" fill="none" stroke="#333" stroke-width="2.4" stroke-linecap="round"/>' +
      '<circle cx="66" cy="118" r="3.4" fill="' + SKIN + '"/>' +
      '</svg>';
  /* sit: tashahhud, redrawn from the side (Hamed, 26 Dec): the
     worshipper sits in profile on the rug, gaze lowered, hand
     resting on the thigh with the index finger lifted only a
     little and naturally — not straight up — so the gesture reads
     gentle and cannot be mistaken for any other sign. */
  return open +
    /* far leg folded under, darker, toes tucked behind */
    '<path d="M122 104 86 118" stroke="#2f4a73" stroke-width="16" stroke-linecap="round"/>' +
    '<path d="M88 126h46" stroke="#2f4a73" stroke-width="13" stroke-linecap="round"/>' +
    '<path d="M132 118c7 1 11 6 12 14l-13 2Z" fill="#6b3f1c"/>' +
    /* far arm behind the torso, only its forearm and hand show,
       resting on the far thigh */
    '<path d="M114 66 104 94 98 108" fill="none" stroke="#23876d" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<ellipse cx="96" cy="111" rx="7.5" ry="5.5" fill="' + SKIN + '"/>' +
    /* torso upright in profile, leaning very slightly forward,
       reaching down to the hips so no gap shows above the legs */
    '<path d="M93 55c2-7 11-11 19-8 7 3 11 10 12 20l3 42c1 8-4 13-12 13h-16c-7 0-12-5-12-12l4-46c0-3 1-6 2-9Z" fill="' + SHIRT + '"/>' +
    '<path d="M95 49l10 8-13 3Z" fill="#fff8ea"/>' +
    /* near thigh reaching forward to a clear knee, shin folded
       back along the rug in a slightly deeper shade, foot upright
       behind with toes bent */
    '<path d="M118 102 72 118" stroke="' + PANTS + '" stroke-width="17" stroke-linecap="round"/>' +
    '<circle cx="70" cy="119" r="9" fill="' + PANTS + '"/>' +
    '<path d="M78 128h48" stroke="#2f4a73" stroke-width="13" stroke-linecap="round"/>' +
    '<path d="M124 134v-13c0-3 3-5 6-4 5 1 8 6 9 13Z" fill="#7a4a21"/>' +
    /* near arm down to the hand resting on the near thigh */
    '<path d="M101 62 87 89 79 106" fill="none" stroke="#27a07f" stroke-width="11.5" stroke-linecap="round" stroke-linejoin="round"/>' +
    /* resting hand on the thigh, fingers softly curled, with the
       index finger lifted just a little from it — short, tilted
       gently, growing out of the hand itself, never tall and
       never straight up */
    '<ellipse cx="78" cy="112" rx="9" ry="6.5" fill="' + SKIN + '" stroke="' + SKIN_D + '" stroke-width="1.5" transform="rotate(-14 78 112)"/>' +
    '<path d="M74 109 71.5 101" stroke="' + SKIN_D + '" stroke-width="5.6" stroke-linecap="round"/>' +
    '<path d="M74 109 71.7 101.6" stroke="' + SKIN + '" stroke-width="4" stroke-linecap="round"/>' +
    '<g fill="none" stroke="' + SKIN_D + '" stroke-width="1.5" stroke-linecap="round">' +
    '<path d="M73 114c1.8 1.4 4 1.6 5.8.6"/><path d="M79 116c1.8 1.2 3.8 1.2 5.4.2"/></g>' +
    '<rect x="90" y="42" width="10" height="12" rx="4" fill="' + SKIN + '"/>' +
    head(93, 34, 16, true) + '</svg>';
}
var SALAH_STEPS = [
  {t:"عدد ركعات كل صلاة", p:"كل صلاة لها عدد ركعات، والركعة الواحدة هي اللي هنتعلم حركاتها دلوقتي:",
   say:["الفجر: ركعتان","الظهر: أربع ركعات","العصر: أربع ركعات","المغرب: ثلاث ركعات","العشاء: أربع ركعات"],
   after:"الفجر ركعتان بس، فبعد الركعة التانية تقعد للتشهد الأخير على طول. أما المغرب والظهر والعصر والعشاء ففيهم تشهد أوسط بعد الركعة التانية، وبعدين تكمل.",
   art:figure("count")},
  {t:"تكبيرة الإحرام", p:"اقف وارفع إيديك جنب ودانك وقول:", say:["الله أكبر"], art:figure("stand")},
  {t:"قراءة الفاتحة", p:"حط إيدك اليمين على اليسار واقرأ سورة الفاتحة:",
   say:["بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ","ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ","ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ","مَـٰلِكِ يَوْمِ ٱلدِّينِ","إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ","ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ","صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ"],
   art:figure("qiyam")},
  {t:"قراءة سورة قصيرة", p:"بعد الفاتحة اقرأ سورة قصيرة، زي سورة الإخلاص:",
   say:["قُلْ هُوَ ٱللَّهُ أَحَدٌ","ٱللَّهُ ٱلصَّمَدُ","لَمْ يَلِدْ وَلَمْ يُولَدْ","وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌ"],
   art:figure("surah")},
  {t:"الركوع", p:"انحني وحط إيديك على ركبك وقول ثلاث مرات:", say:["سبحان ربي العظيم"], art:figure("ruku")},
  {t:"الرفع من الركوع", p:"اقف تاني وقول:", say:["سمع الله لمن حمده","ربنا ولك الحمد"], art:figure("qiyam")},
  {t:"السجود", p:"اسجد وحط جبهتك على الأرض وقول ثلاث مرات:", say:["سبحان ربي الأعلى"], art:figure("sujud")},
  {t:"التشهد الأوسط", p:"لو الصلاة ثلاث ركعات زي المغرب، أو أربع ركعات زي الظهر والعصر والعشاء، بعد الركعة التانية اقعد واقرأ نص التشهد:",
   say:["التحيات لله والصلوات والطيبات",
        "السلام عليك أيها النبي ورحمة الله وبركاته",
        "السلام علينا وعلى عباد الله الصالحين",
        "أشهد أن لا إله إلا الله",
        "وأشهد أن محمدًا عبده ورسوله"],
   after:"وبعدين قوم وكمل باقي الركعات: في المغرب ركعة كمان، وفي الظهر والعصر والعشاء ركعتين كمان. وفي الركعات اللي بعد كده اقرأ سورة الفاتحة بس، من غير سورة قصيرة بعدها.",
   art:figure("sit")},
  {t:"التشهد الأخير والسلام", p:"في آخر ركعة اقعد واقرأ التشهد كامل:",
   say:["التحيات لله والصلوات والطيبات",
        "السلام عليك أيها النبي ورحمة الله وبركاته",
        "السلام علينا وعلى عباد الله الصالحين",
        "أشهد أن لا إله إلا الله",
        "وأشهد أن محمدًا عبده ورسوله",
        "اللهم صل على محمد وعلى آل محمد",
        "كما صليت على إبراهيم وعلى آل إبراهيم",
        "إنك حميد مجيد",
        "اللهم بارك على محمد وعلى آل محمد",
        "كما باركت على إبراهيم وعلى آل إبراهيم",
        "إنك حميد مجيد"],
   after:"وبعدين سلم يمين ويسار وقول: السلام عليكم ورحمة الله.",
   art:figure("sit")}
];

/* Drawings from the posters Hamed sent (26 Dec 2026), cropped clean
   in assets/kids-art.js: boy and girl prayer steps with a saved
   ولد/بنت choice, and boy wudu steps. */
function photoArt(who, pose){
  var src = window.KIDS_ART && KIDS_ART[who] && KIDS_ART[who][pose];
  if(!src) return "";
  return '<img class="kstep-art kstep-photo" src="' + src + '" alt="" aria-hidden="true">';
}
var salahWho = load("kidsSalahWho", "boy");
if(salahWho !== "girl") salahWho = "boy";
var SALAH_POSES = ["count","takbir","fatiha","fatiha","ruku","rise","sujud","tashahhud","salam"];
SALAH_STEPS.forEach(function(step, idx){
  step.pose = SALAH_POSES[idx];
  if(idx === 3) step.poseGirl = "surah";
});
var WUDU_POSES = ["hands","mouth","nose","face","arms","head","feet"];
WUDU_STEPS.forEach(function(step, idx){
  var art = photoArt("wudu", WUDU_POSES[idx]);
  if(art) step.art = art;
});
function arkanArt(inner){
  return '<svg class="kstep-art" viewBox="0 0 200 170" aria-hidden="true">' +
    '<circle cx="100" cy="82" r="72" fill="var(--gold-soft)"/>' + inner + '</svg>';
}
var ARKAN_STEPS = [
  {t:"الشهادتان", p:"أول ركن: نقول من قلبنا إن مفيش إله إلا الله، وإن سيدنا محمد رسول الله.",
   say:["أشهد أن لا إله إلا الله","وأشهد أن محمدًا رسول الله"],
   art:arkanArt('<path d="M122 34a46 46 0 1 0 34 74 54 54 0 0 1-34-74Z" fill="#f4b942"/><path d="M138 52l4.6 9.4 10.4 1.4-7.6 7.2 1.9 10.2-9.3-5-9.3 5 1.9-10.2-7.6-7.2 10.4-1.4Z" fill="#e8a33d"/><path d="M72 128c-14-10-20-19-20-28 0-8 6-14 13-14 4 0 7 2 9 5 2-3 5-5 9-5 7 0 13 6 13 14 0 9-6 18-20 28l-2 1.6Z" fill="#c94f3d" transform="translate(18,-6)"/>')},
  {t:"إقام الصلاة", p:"تاني ركن: نصلي الصلوات الخمس كل يوم، الفجر والظهر والعصر والمغرب والعشاء.",
   say:["الفجر","الظهر","العصر","المغرب","العشاء"],
   art:arkanArt('<rect x="42" y="86" width="116" height="52" rx="8" fill="#fdf3dd"/><path d="M100 30c3 16 24 21 24 40H76c0-19 21-24 24-40Z" fill="#2fae8f"/><path d="M108 20a10 10 0 1 0 6 17 12 12 0 1 1-6-17Z" fill="#f4b942"/><rect x="30" y="62" width="12" height="76" rx="4" fill="#0d6e5c"/><path d="M36 42l7 20H29Z" fill="#f4b942"/><rect x="158" y="62" width="12" height="76" rx="4" fill="#0d6e5c"/><path d="M164 42l7 20h-14Z" fill="#f4b942"/><path d="M100 100c8 6 12 11 12 19v19H88v-19c0-8 4-13 12-19Z" fill="#7a4a21"/><rect x="42" y="86" width="116" height="10" fill="#f4b942"/>')},
  {t:"إيتاء الزكاة", p:"تالت ركن: اللي عنده فلوس كتير يدي جزء منها للفقراء والمحتاجين، عشان نساعد بعض.",
   art:arkanArt('<rect x="52" y="92" width="96" height="48" rx="10" fill="#2fae8f"/><rect x="52" y="92" width="96" height="14" rx="7" fill="#0d6e5c"/><rect x="84" y="97" width="32" height="5" rx="2.5" fill="#083f31"/><circle cx="100" cy="66" r="24" fill="#f4b942" stroke="#c47f1d" stroke-width="4"/><path d="M100 52l4.2 8.6 9.5 1.3-6.9 6.6 1.7 9.4-8.5-4.6-8.5 4.6 1.7-9.4-6.9-6.6 9.5-1.3Z" fill="#fff3cf"/><path d="M64 140c-8-6-12-11-12-17 0-5 4-9 8-9 3 0 5 1 6 3 1-2 3-3 6-3 4 0 8 4 8 9 0 6-4 11-12 17l-2 1.4Z" fill="#c94f3d" transform="translate(66,-2)"/>')},
  {t:"صوم رمضان", p:"رابع ركن: في شهر رمضان نصوم من الفجر للمغرب، ما ناكلش وما نشربش، ونتعلم الصبر.",
   art:arkanArt('<path d="M118 26a52 52 0 1 0 38 84 62 62 0 0 1-38-84Z" fill="#f4b942"/><path d="M142 44l4.6 9.4 10.4 1.4-7.6 7.2 1.9 10.2-9.3-5-9.3 5 1.9-10.2-7.6-7.2 10.4-1.4Z" fill="#e8a33d"/><g><rect x="82" y="96" width="36" height="44" rx="8" fill="#c94f3d"/><rect x="90" y="106" width="20" height="24" rx="6" fill="#ffe9b8"/><path d="M100 96V84M86 84h28" stroke="#7a4a21" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="118" r="6" fill="#f4b942"/></g>')},
  {t:"حج البيت", p:"خامس ركن: اللي يقدر يسافر يروح يحج بيت الله الحرام في مكة، مرة واحدة في العمر.",
   say:["حج البيت لمن استطاع إليه سبيلا"],
   art:arkanArt('<path d="M58 58 100 40l42 18v78H58Z" fill="#2b2b30"/><path d="M58 58 100 76l42-18-42-18Z" fill="#3a3a41"/><path d="M58 74l42 18 42-18v14l-42 18-42-18Z" fill="#f4b942"/><rect x="88" y="104" width="24" height="32" rx="3" fill="#c47f1d"/><ellipse cx="100" cy="146" rx="62" ry="9" fill="#e8dcc0"/>')}
];

/* ---------- أدعية الأطفال ----------
   Nine dua cards from the poster Hamed sent (26 Dec 2026), same
   duas and cute motifs: cloud, crescent, teddy, house, book,
   balloon and heart. Ordinary five-point stars only. */
function duaMotif(kind){
  var cloud = '<path d="M18 34a9 9 0 0 1-1-17.8A13 13 0 0 1 42 13a10 10 0 0 1 4 19.6A8.5 8.5 0 0 1 40 46H24a9 9 0 0 1-6-12Z" fill="#c9b8e8"/>';
  var heart = '<path d="M32 44c-9-6.4-13-12-13-18 0-5 3.8-9 8.4-9 2.6 0 4.5 1.3 5.8 3.2 1.3-1.9 3.2-3.2 5.8-3.2C43.6 17 47.4 21 47.4 26c0 6-4 11.6-13 18l-2.4 1.8Z" fill="#b79ce0" transform="translate(-1.2,2)"/>';
  var star = '<path d="M32 8l5.4 11 12.1 1.6-8.8 8.4 2.2 12L32 35.4 21.1 41l2.2-12-8.8-8.4 12.1-1.6Z" fill="#f4d35e" stroke="#d9a441" stroke-width="2" stroke-linejoin="round"/><circle cx="27" cy="24" r="1.8" fill="#7a5a1e"/><circle cx="37" cy="24" r="1.8" fill="#7a5a1e"/><path d="M27 30c3 2.4 7 2.4 10 0" fill="none" stroke="#7a5a1e" stroke-width="2" stroke-linecap="round"/>';
  var moon = '<path d="M42 10a22 22 0 1 0 12 36A26 26 0 0 1 42 10Z" fill="#f4d35e"/><path d="M50 12l2 4.2 4.6.6-3.4 3.2.9 4.6-4.1-2.2-4.1 2.2.9-4.6-3.4-3.2 4.6-.6Z" fill="#e8a33d"/>';
  var teddy = '<circle cx="20" cy="16" r="7" fill="#c89b6d"/><circle cx="44" cy="16" r="7" fill="#c89b6d"/><circle cx="20" cy="16" r="3.4" fill="#e8c39a"/><circle cx="44" cy="16" r="3.4" fill="#e8c39a"/><ellipse cx="32" cy="40" rx="15" ry="13" fill="#c89b6d"/><circle cx="32" cy="27" r="13" fill="#d9ab7c"/><ellipse cx="32" cy="31" rx="6" ry="4.6" fill="#f2ddc0"/><circle cx="27" cy="25" r="1.9" fill="#4a3220"/><circle cx="37" cy="25" r="1.9" fill="#4a3220"/><ellipse cx="32" cy="29.4" rx="2.4" ry="1.7" fill="#4a3220"/><path d="M32 31v2.4M32 33.4c-1.6 1.6-4 1.8-5.6.6M32 33.4c1.6 1.6 4 1.8 5.6.6" stroke="#4a3220" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M24 42l8 4 8-4-2.4 7h-11Z" fill="#b79ce0"/>';
  var house = '<path d="M12 32 32 14l20 18" fill="none" stroke="#8e6cc8" stroke-width="6" stroke-linecap="round"/><rect x="18" y="30" width="28" height="22" rx="3" fill="#fdf6ec"/><path d="M27 52V42a5 5 0 0 1 10 0v10Z" fill="#b07a4a"/><circle cx="32" cy="34" r="3.4" fill="#f4d35e"/>';
  var book = '<path d="M32 20c-6-4.4-14-5.4-20-4v30c6-1.4 14-.4 20 4 6-4.4 14-5.4 20-4V16c-6-1.4-14-.4-20 4Z" fill="#fdf6ec" stroke="#b79ce0" stroke-width="2.4"/><path d="M32 20v30" stroke="#b79ce0" stroke-width="2.4"/>' + heart.replace('translate(-1.2,2)','translate(-1.2,-8) scale(.82) translate(7,4)');
  var balloon = '<ellipse cx="32" cy="24" rx="16" ry="19" fill="#c9b8e8"/><path d="M20 12c4 8 4 18 0 27M44 12c-4 8-4 18 0 27" fill="none" stroke="#a98fd4" stroke-width="2.4"/><path d="M28 44h8l-4 6Z" fill="#8e6cc8"/><path d="M32 50c-3 3 3 5 0 8" fill="none" stroke="#8e6cc8" stroke-width="2.2" stroke-linecap="round"/>';
  var art = {cloud:cloud, heart:heart, star:star, moon:moon, teddy:teddy, house:house, book:book, balloon:balloon}[kind] || cloud;
  return '<svg viewBox="0 0 64 60" aria-hidden="true">' + art + '</svg>';
}
var KIDS_DUAS = [
  {t:"دعاء الأكل", motif:"teddy", p:"بسم الله، اللهم بارك لنا فيما رزقتنا، وقنا عذاب النار."},
  {t:"دعاء النوم", motif:"moon", p:"باسمك اللهم أموت وأحيا، اللهم اغفر لي وارحمني، وأنت خير الراحمين."},
  {t:"دعاء الصباح", motif:"cloud", p:"اللهم إني أسألك علمًا نافعًا، ورزقًا طيبًا، وعملًا متقبلًا."},
  {t:"دعاء الاستيقاظ", motif:"cloud", p:"الحمد لله الذي أحيانا بعد ما أماتنا، وإليه النشور."},
  {t:"دعاء التوفيق", motif:"book", p:"اللهم لا سهل إلا ما جعلته سهلًا، وأنت تجعل الحزن إذا شئت سهلًا."},
  {t:"دعاء الخروج من المنزل", motif:"house", p:"بسم الله، توكلت على الله، لا حول ولا قوة إلا بالله."},
  {t:"دعاء الوالدين", motif:"heart", p:"اللهم ارحم والديّ، وارزقهما الصحة والعافية، واجعلني بارًا بهما."},
  {t:"دعاء الحفظ", motif:"heart", p:"اللهم احفظني بحفظك، وارعني بعينك التي لا تنام."},
  {t:"دعاء السفر", motif:"balloon", p:"سبحان الذي سخر لنا هذا وما كنا له مقرنين، وإنا إلى ربنا لمنقلبون."}
];
function kidsDuas(){
  stopKidsAudio();
  var html = kidsBack("لأطفال متاب") + '<h3 class="kids-h">أدعية الأطفال</h3><div class="kids-duas-grid">';
  KIDS_DUAS.forEach(function(d){
    html += '<div class="kids-dua-card">' + duaMotif(d.motif) + '<b>' + d.t + '</b><p>' + d.p + '</p></div>';
  });
  html += '</div>';
  kidsView.innerHTML = html;
  bindBack(kidsHome);
}

/* ---------- الأنبياء والرسل + حيوانات في القرآن ----------
   Twenty-five cards each, same order, symbols and one simple line
   as the posters Hamed sent (26 Dec 2026). No signature. */
var KIDS_PROPHETS = [
  ["آدم","أول البشر وأبوهم، خلقه الله ونفخ فيه وعلمه الأسماء."],
  ["إدريس","كان خياطًا نبيًا، يعلم الناس الكتابة والحكمة."],
  ["نوح","دعا قومه إلى التوحيد وبنى السفينة، فأنجاه الله من الطوفان."],
  ["هود","دعا قوم عاد إلى عبادة الله وترك الظلم والطغيان."],
  ["صالح","أرسل إلى قوم ثمود، وأيده الله بناقة عظيمة معجزة."],
  ["إبراهيم","خليل الله، دعا الناس إلى التوحيد وبنى الكعبة مع إسماعيل."],
  ["لوط","دعا قوم سدوم إلى ترك الفاحشة والرجوع إلى الله."],
  ["إسماعيل","كان نبيًا صابرًا، وساعد أباه إبراهيم في بناء الكعبة."],
  ["إسحاق","نبي كريم، كان مطيعًا لله وصبورًا."],
  ["يعقوب","ابن إسحاق، عرف بحبه لأبنائه وصبره الجميل."],
  ["يوسف","نبي جميل الخلق، تميز بالعفو والحكمة والصبر."],
  ["أيوب","ابتلاه الله بالمرض والشدائد فصبر، فكانت له الرحمة."],
  ["شعيب","كان تاجرًا أمينًا، دعا قومه إلى العدل وترك الغش."],
  ["موسى","كلمه الله، وأنجاه من فرعون وأيده بالمعجزات."],
  ["هارون","أخو موسى، كان نبيًا عونًا لأخيه في دعوة بني إسرائيل."],
  ["ذو الكفل","كان نبيًا صالحًا صبورًا، عرف بالأمانة وحسن الخلق."],
  ["داود","نبي كريم، كان عادلًا وشجاعًا وأوتي الزبور."],
  ["سليمان","ابن داود، نبي حكيم، سخر الله له الجن والطيور والريح."],
  ["إلياس","نبي صابر، دعا قومه إلى عبادة الله وترك عبادة البعل."],
  ["اليسع","تلميذ إلياس، واصل دعوة قومه وأيده الله بالمعجزات."],
  ["يونس","ابتلعه الحوت ثم نجاه الله بدعائه، ودعا قومه إلى التوبة."],
  ["زكريا","كان نبيًا صالحًا، دعا الله فوهب له يحيى."],
  ["يحيى","نبي طاهر، كان زاهدًا في الدنيا وشجاعًا في الحق."],
  ["عيسى","كلمة الله وروح منه، أيده الله بالمعجزات وداوى المرضى."],
  ["محمد ﷺ","خاتم الأنبياء والرسل، أرسله الله رحمة للعالمين وهداية للناس."]
];
var KIDS_ANIMALS = [
  ["البقرة","سورة البقرة"],["الناقة","قصة صالح عليه السلام"],["الفيل","سورة الفيل"],
  ["الخيل","وردت في أكثر من موضع"],["البغال","سورة النحل (الآية ٨)"],
  ["الحمار","سورة النحل وغيرها"],["الكلب","قصة أصحاب الكهف"],
  ["النملة","قصة سليمان عليه السلام"],["الهدهد","قصة سليمان عليه السلام"],
  ["الغراب","قصة ابني آدم"],["الحوت","قصة يونس عليه السلام"],
  ["السمك","ورد في سياق الصيد والطعام"],["الثعبان","قصة موسى عليه السلام"],
  ["الجراد","من الآيات التي أرسلت إلى قوم فرعون"],["الذباب","سورة الحج (الآية ٧٣)"],
  ["البعوضة","سورة البقرة (الآية ٢٦)"],["العنكبوت","سورة العنكبوت"],
  ["النحل","سورة النحل"],["الغنم","وردت في مواضع متعددة"],
  ["الماعز","سورة الأنعام (الآية ١٤٢)"],["الخنزير","ورد في أحكام الطعام"],
  ["العجل","قصة موسى وبني إسرائيل"],["الجمل","وردت ألفاظ متعددة تتعلق بالإبل"],
  ["القردة","قصة أصحاب السبت"],["الخنزير","ذكر صراحة في القرآن"]
];
function kidsPosterCards(title, items, artKey, peace){
  stopKidsAudio();
  var art = (window.KIDS_ART && KIDS_ART[artKey]) || [];
  var html = kidsBack("لأطفال متاب") + '<h3 class="kids-h">' + title + '</h3><div class="kids-duas-grid kids-poster-grid">';
  items.forEach(function(it, idx){
    html += '<div class="kids-dua-card kids-poster-card">' +
      '<span class="kids-poster-num">' + ar(idx + 1) + '</span>' +
      (art[idx] ? '<img src="' + art[idx] + '" alt="" aria-hidden="true">' : '') +
      '<b>' + it[0] + '</b>' + (peace && idx < 24 ? '<span class="kids-peace">عليه السلام</span>' : '') +
      '<p>' + it[1] + '</p></div>';
  });
  html += '</div>';
  kidsView.innerHTML = html;
  bindBack(kidsHome);
}
function kidsProphets(){ kidsPosterCards("الأنبياء والرسل", KIDS_PROPHETS, "prophets", true); }
function kidsAnimals(){ kidsPosterCards("حيوانات في القرآن", KIDS_ANIMALS, "animals", false); }
function kidsSteps(steps, title, key){
  stopKidsAudio();
  var i = 0;
  function render(){
    var s = steps[i], dots = "", say = "";
    for(var j = 0; j < steps.length; j++) dots += '<i class="' + (j === i ? "on" : (j < i ? "done" : "")) + '"></i>';
    if(s.say) say = '<div class="kstep-say">' + s.say.map(function(line){ return '<span>' + line + '</span>'; }).join("") + '</div>';
    var art = s.art, whoToggle = "";
    if(key === "salah"){
      var pose = (salahWho === "girl" && s.poseGirl) ? s.poseGirl : s.pose;
      art = photoArt(salahWho, pose) || s.art;
      whoToggle = '<div class="kids-who" role="group" aria-label="رسوم الولد ولا البنت">' +
        '<button type="button" data-who="boy" aria-pressed="' + (salahWho === "boy") + '">ولد</button>' +
        '<button type="button" data-who="girl" aria-pressed="' + (salahWho === "girl") + '">بنت</button></div>';
    }
    kidsView.innerHTML = kidsBack("لأطفال متاب") + '<h3 class="kids-h">' + title + '</h3>' + whoToggle +
      '<div class="kids-step"><span class="kstep-num">خطوة ' + ar(i + 1) + ' من ' + ar(steps.length) + '</span>' +
      art + '<h3>' + s.t + '</h3><p>' + s.p + '</p>' + say +
      (s.after ? '<p class="kstep-after">' + s.after + '</p>' : '') +
      '<div class="kids-dots">' + dots + '</div>' +
      '<div class="kids-step-nav">' +
      '<button class="kids-btn" type="button" id="kPrev"' + (i === 0 ? " disabled" : "") + '>اللي قبلها</button>' +
      (i < steps.length - 1
        ? '<button class="kids-btn primary" type="button" id="kNext">الخطوة اللي بعدها</button>'
        : '<button class="kids-btn primary" type="button" id="kNext">خلصت</button>') +
      '</div></div>';
    bindBack(kidsHome);
    kidsView.querySelectorAll("[data-who]").forEach(function(b){
      b.addEventListener("click", function(){
        salahWho = b.getAttribute("data-who");
        save("kidsSalahWho", salahWho);
        render();
      });
    });
    var prev = $id("kPrev");
    if(prev) prev.addEventListener("click", function(){ if(i > 0){ i--; render(); } });
    $id("kNext").addEventListener("click", function(){
      if(i < steps.length - 1){ i++; render(); }
      else{
        awardDone(key);
        kidsView.innerHTML = '<div class="kids-celebrate"><div class="kc-star">' + STAR + '</div>' +
          '<h3>أحسنت يا بطل</h3><p>خلصت خطوات ' + title + ' — نجومك بقت ' + ar(starTotal()) + '</p>' +
          '<div class="kids-actions"><button class="kids-btn primary" type="button" id="kcHome">أطفال متاب</button></div></div>';
        $id("kcHome").addEventListener("click", kidsHome);
      }
    });
  }
  render();
}

/* ---------- أذكار سهلة ---------- */
var KIDS_ADHKAR = ["سبحان الله", "الحمد لله", "الله أكبر", "لا إله إلا الله", "أستغفر الله", "اللهم صل على محمد"];
/* A soft tap sound for the kids adhkar circle (Hamed, 26 Dec):
   a gentle little pop on every tap, rising very slightly as the
   count grows, and a small happy chime when the ten are done.
   Synthesised on the spot, quiet and short, so fast tapping is
   never blocked and it never gets annoying. */
var kidsTapCtx = null;
function kidsTapSound(count, target){
  try{
    var AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return;
    if(!kidsTapCtx) kidsTapCtx = new AC();
    if(kidsTapCtx.state === "suspended") kidsTapCtx.resume();
    var t = kidsTapCtx.currentTime;
    function tone(freq, at, dur, vol){
      var o = kidsTapCtx.createOscillator(), g = kidsTapCtx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(freq, at);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(vol, at + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      o.connect(g); g.connect(kidsTapCtx.destination);
      o.start(at); o.stop(at + dur + 0.05);
    }
    if(count >= target){
      tone(659.25, t, 0.35, 0.12);
      tone(783.99, t + 0.12, 0.35, 0.12);
      tone(1046.5, t + 0.24, 0.55, 0.13);
    }else{
      var f = 620 + count * 28;
      tone(f, t, 0.16, 0.1);
      tone(f * 1.5, t + 0.02, 0.12, 0.045);
    }
  }catch(e){}
}
function kidsAdhkar(){
  stopKidsAudio();
  var cur = 0, count = 0, target = 10;
  function render(){
    var chips = "";
    KIDS_ADHKAR.forEach(function(w, i){
      chips += '<button class="kids-dhikr-chip" type="button" data-dhikr="' + i + '" aria-pressed="' + (i === cur) + '">' + w + '</button>';
    });
    kidsView.innerHTML = kidsBack("لأطفال متاب") + '<h3 class="kids-h">أذكار سهلة</h3>' +
      '<div class="kids-dhikr-list">' + chips + '</div>' +
      '<div class="kids-count-wrap"><div class="kids-count-fx" id="kidsCountFx" aria-hidden="true"></div>' +
      '<button class="kids-count' + (count >= target ? " done" : "") + '" type="button" id="kidsCountBtn" aria-label="عد الذكر">' +
      '<span class="kc-word">' + KIDS_ADHKAR[cur] + '</span>' +
      '<span class="kc-num" id="kidsCountNum">' + ar(count) + '</span>' +
      '<span class="kc-of">دوس هنا وعد لحد ' + ar(target) + '</span></button>' +
      '<p class="kc-done-msg" id="kidsCountMsg">' + (count >= target ? 'أحسنت يا بطل، خلصت الذكر' : '') + '</p>' +
      '</div>';
    bindBack(kidsHome);
    kidsView.querySelectorAll("[data-dhikr]").forEach(function(b){
      b.addEventListener("click", function(){ cur = +b.getAttribute("data-dhikr"); count = 0; render(); });
    });
    $id("kidsCountBtn").addEventListener("click", function(){
      if(count >= target) return;
      count++;
      kidsTapSound(count, target);
      var btn = $id("kidsCountBtn"), num = $id("kidsCountNum"), fx = $id("kidsCountFx");
      if(num) num.textContent = ar(count);
      /* a gentle pulse plus little stars and hearts flying out, so
         every tap encourages the child; particles clean themselves
         up and never block the next tap */
      if(btn){
        btn.classList.remove("kc-pulse");
        void btn.offsetWidth;
        btn.classList.add("kc-pulse");
      }
      if(fx){
        var big = count >= target, n = big ? 16 : 6, i, el;
        for(i = 0; i < n; i++){
          el = document.createElement("span");
          el.className = "kc-particle" + (i % 2 ? " heart" : "");
          el.textContent = i % 2 ? "\u2665" : "\u2605";
          var ang = (i / n) * Math.PI * 2 + (big ? 0 : count * .7);
          var dist = big ? 168 + (i % 3) * 28 : 142 + (i % 3) * 20;
          el.style.setProperty("--x", Math.cos(ang) * dist + "px");
          el.style.setProperty("--y", Math.sin(ang) * dist - 34 + "px");
          el.style.setProperty("--r", ((i % 5) - 2) * 36 + "deg");
          fx.appendChild(el);
          (function(node){ setTimeout(function(){ node.remove(); }, 980); })(el);
        }
      }
      if(count >= target){
        awardDone("dhikr-" + cur);
        if(btn) btn.classList.add("done");
        var msg = $id("kidsCountMsg");
        if(msg) msg.textContent = "أحسنت يا بطل، خلصت الذكر";
      }
    });
  }
  render();
}
if(kidsView) kidsHome();

/* ================= التقويم ================= */
var HIJRI_MONTHS = ["محرم","صفر","ربيع الأول","ربيع الآخر","جمادى الأولى","جمادى الآخرة","رجب","شعبان","رمضان","شوال","ذو القعدة","ذو الحجة"];
var GREG_MONTHS = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
var WEEK = ["السبت","الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة"];
var hijriFmt = null;
try{
  hijriFmt = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {day:"numeric", month:"numeric", year:"numeric", timeZone:"UTC"});
  hijriFmt.format(new Date());
}catch(e){ hijriFmt = null; }
function hijriOf(date){
  if(!hijriFmt) return null;
  var parts = hijriFmt.formatToParts(date), o = {};
  parts.forEach(function(p){ o[p.type] = +p.value; });
  return {d:o.day, m:o.month, y:o.year};
}
function occasionOf(h){
  if(!h) return null;
  var key = h.m + "/" + h.d;
  var map = {
    "1/1":"رأس السنة الهجرية", "1/10":"يوم عاشوراء",
    "3/12":"المولد النبوي الشريف", "7/27":"الإسراء والمعراج",
    "8/15":"ليلة النصف من شعبان", "9/1":"أول رمضان",
    "9/27":"ليلة القدر (تحرى في العشر الأواخر)",
    "10/1":"عيد الفطر المبارك", "10/2":"ثاني أيام عيد الفطر", "10/3":"ثالث أيام عيد الفطر",
    "12/9":"يوم عرفة", "12/10":"عيد الأضحى المبارك",
    "12/11":"ثاني أيام عيد الأضحى", "12/12":"ثالث أيام عيد الأضحى", "12/13":"رابع أيام عيد الأضحى"
  };
  return map[key] || null;
}
function isWhiteDay(h){ return h && (h.d === 13 || h.d === 14 || h.d === 15); }

var calView = $id("calView");
var today = new Date(); today.setHours(12, 0, 0, 0);
var calYear = today.getFullYear(), calMonth = today.getMonth();
var selDate = new Date(today);

function dateKey(d){ return d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate(); }
function fmtGreg(d){
  return WEEK[(d.getDay() + 1) % 7] + " " + ar(d.getDate()) + " " + GREG_MONTHS[d.getMonth()] + " " + ar(d.getFullYear()) + " م";
}
function fmtHijri(h){
  return ar(h.d) + " " + HIJRI_MONTHS[h.m - 1] + " " + ar(h.y) + " هـ";
}
function renderCalendar(){
  if(!calView) return;
  var first = new Date(calYear, calMonth, 1, 12);
  var daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  var lead = (first.getDay() + 1) % 7; /* السبت أول الأسبوع */
  var hFirst = hijriOf(first), hLast = hijriOf(new Date(calYear, calMonth, daysInMonth, 12));
  var hijriTitle = "";
  if(hFirst && hLast){
    hijriTitle = HIJRI_MONTHS[hFirst.m - 1] +
      (hLast.m !== hFirst.m ? " – " + HIJRI_MONTHS[hLast.m - 1] : "") +
      " " + ar(hLast.y) + " هـ";
  }
  var html = '<div class="cal-head">' +
    '<button class="cal-nav" type="button" id="calPrev" aria-label="الشهر اللي قبله">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>' +
    '<div class="cal-title"><b>' + GREG_MONTHS[calMonth] + ' ' + ar(calYear) + '</b><span>' + hijriTitle + '</span></div>' +
    '<button class="cal-nav" type="button" id="calNext" aria-label="الشهر اللي بعده">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button></div>' +
    '<div class="cal-today-row"><button class="cal-today-btn" type="button" id="calToday">النهاردة</button></div>';
  html += '<div class="cal-week">' + WEEK.map(function(w){ return '<span>' + w + '</span>'; }).join("") + '</div>';
  html += '<div class="cal-grid">';
  var cells = lead + daysInMonth, rows = Math.ceil(cells / 7) * 7, occList = [];
  for(var i = 0; i < rows; i++){
    var d = new Date(calYear, calMonth, i - lead + 1, 12);
    var inMonth = d.getMonth() === calMonth;
    var h = hijriOf(d), occ = occasionOf(h), white = isWhiteDay(h);
    if(inMonth && occ) occList.push({d:new Date(d), h:h, occ:occ});
    var cls = "cal-day" + (inMonth ? "" : " out") +
      (h && h.m === 9 ? " ramadan" : "") +
      (white && !(h && h.m === 9) ? " white" : "") +
      (occ ? " occasion" : "") +
      (dateKey(d) === dateKey(today) ? " today" : "") +
      (dateKey(d) === dateKey(selDate) ? " sel" : "");
    html += '<button class="' + cls + '" type="button" data-date="' + d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate() + '"' +
      ' aria-label="' + fmtGreg(d) + (h ? "، " + fmtHijri(h) : "") + (occ ? "، " + occ : "") + '">' +
      /* both dates in every cell, each labelled so there is no
         confusion which is which (Hamed, 26 Dec): Gregorian day
         and month with «م», Hijri day and month with «هـ» */
      '<span class="cd-g"><b>' + ar(d.getDate()) + '</b><span>' + GREG_MONTHS[d.getMonth()] + '&nbsp;م</span></span>' +
      '<span class="cd-h">' + (h ? '<b>' + ar(h.d) + '</b><span>' + HIJRI_MONTHS[h.m - 1] + "&nbsp;هـ</span>" : "") + '</span>' +
      (occ ? '<span class="cd-occ">' + occ + '</span>' : '') +
      '</button>';
  }
  html += '</div>';
  html += '<div class="cal-legend">' +
    '<span class="lg-today"><i></i>النهارده</span>' +
    '<span class="lg-ramadan"><i></i>رمضان</span>' +
    '<span class="lg-occ"><i></i>مناسبة إسلامية</span></div>';
  var sh = hijriOf(selDate), socc = occasionOf(sh);
  html += '<div class="cal-card"><div class="cc-day">' + fmtGreg(selDate) +
    (sh ? '<br>' + fmtHijri(sh) : '') + '</div>' +
    (socc ? '<div class="cc-occ">' + socc + '</div>' : '') +
    '</div>';
  html += '<div class="cal-occ-list"><h3>مناسبات ' + GREG_MONTHS[calMonth] + '</h3>';
  if(occList.length){
    html += '<ul>' + occList.map(function(o){
      return '<li>' + o.occ + '<span>' + fmtGreg(o.d) + ' — ' + fmtHijri(o.h) + '</span></li>';
    }).join("") + '</ul>';
  } else html += '<p class="cal-none">مفيش مناسبات إسلامية في الشهر ده.</p>';
  html += '</div>';
  calView.innerHTML = html;
  $id("calPrev").addEventListener("click", function(){
    calMonth--; if(calMonth < 0){ calMonth = 11; calYear--; } renderCalendar();
  });
  $id("calNext").addEventListener("click", function(){
    calMonth++; if(calMonth > 11){ calMonth = 0; calYear++; } renderCalendar();
  });
  $id("calToday").addEventListener("click", function(){
    calYear = today.getFullYear(); calMonth = today.getMonth();
    selDate = new Date(today);
    renderCalendar();
  });
  calView.querySelectorAll("[data-date]").forEach(function(b){
    b.addEventListener("click", function(){
      var p = b.getAttribute("data-date").split("-");
      selDate = new Date(+p[0], +p[1], +p[2], 12);
      if(selDate.getMonth() !== calMonth || selDate.getFullYear() !== calYear){
        calMonth = selDate.getMonth(); calYear = selDate.getFullYear();
      }
      renderCalendar();
    });
  });
}
if(calView) renderCalendar();

/* ---------- المحول ---------- */
function hijriToGreg(hd, hm, hy){
  if(!hijriFmt) return null;
  /* تقدير أولي ثم بحث ثنائي على اليوم المطابق في تقويم أم القرى */
  var approxDays = Math.round((hy - 1) * 354.367 + (hm - 1) * 29.53 + (hd - 1));
  var epoch = Date.UTC(622, 6, 19, 12); /* ١ محرم ١ هـ تقريبا */
  var lo = epoch + (approxDays - 400) * 864e5, hi = epoch + (approxDays + 400) * 864e5;
  function cmp(t){
    var h = hijriOf(new Date(t));
    if(h.y !== hy) return h.y < hy ? -1 : 1;
    if(h.m !== hm) return h.m < hm ? -1 : 1;
    if(h.d !== hd) return h.d < hd ? -1 : 1;
    return 0;
  }
  while(lo <= hi){
    var mid = Math.floor((lo + hi) / 2 / 864e5) * 864e5 + 12 * 36e5;
    var c = cmp(mid);
    if(c === 0) return new Date(mid);
    if(c < 0) lo = mid + 864e5; else hi = mid - 864e5;
  }
  return null;
}
function convResult(id, text, err){
  var el = $id(id);
  if(el){ el.textContent = text; el.classList.toggle("err", !!err); }
}
var convHBtn = $id("convHBtn"), convGBtn = $id("convGBtn");
if(convHBtn) convHBtn.addEventListener("click", function(){
  var hd = +$id("convHDay").value, hm = +$id("convHMonth").value, hy = +$id("convHYear").value;
  if(!(hd >= 1 && hd <= 30 && hm >= 1 && hm <= 12 && hy >= 1)){
    convResult("convHResult", "اكتب يوم وشهر وسنة هجرية صح.", true); return;
  }
  var g = hijriToGreg(hd, hm, hy);
  if(!g){
    convResult("convHResult", "التاريخ ده مش موجود في الشهر ده، جرب يوم أصغر.", true); return;
  }
  var local = new Date(g.getUTCFullYear(), g.getUTCMonth(), g.getUTCDate(), 12);
  convResult("convHResult", fmtHijri({d:hd, m:hm, y:hy}) + " = " + fmtGreg(local), false);
});
if(convGBtn) convGBtn.addEventListener("click", function(){
  var gd = +$id("convGDay").value, gm = +$id("convGMonth").value, gy = +$id("convGYear").value;
  var d = new Date(gy, gm - 1, gd, 12);
  if(!(gd >= 1 && gd <= 31 && gm >= 1 && gm <= 12 && gy >= 1) ||
     d.getDate() !== gd || d.getMonth() !== gm - 1 || d.getFullYear() !== gy){
    convResult("convGResult", "اكتب يوم وشهر وسنة ميلادية صح.", true); return;
  }
  var h = hijriOf(d);
  if(!h){ convResult("convGResult", "التحويل مش متاح في المتصفح ده.", true); return; }
  convResult("convGResult", fmtGreg(d) + " = " + fmtHijri(h), false);
});
/* املأ المحول بتاريخ النهارده */
(function(){
  var h = hijriOf(today);
  if(h && $id("convHDay")){
    $id("convHDay").value = h.d; $id("convHMonth").value = h.m; $id("convHYear").value = h.y;
  }
  if($id("convGDay")){
    $id("convGDay").value = today.getDate();
    $id("convGMonth").value = today.getMonth() + 1;
    $id("convGYear").value = today.getFullYear();
  }
})();
})();
