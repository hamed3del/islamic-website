/* أطفال متاب + التقويم — added 26 Dec 2026 after Hamed approved the
   two preview videos. Website only. Uses the site's own helpers
   (store, arNum, esc, ensureQuranData, audioUrl) when present. */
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
     '</g><path d="M48 73v6" stroke="#8a5410" stroke-width="3"/><path d="M39 90c1.6-6 4.8-9.2 9-10 4.2.8 7.4 4 9 10-3-1.8-6-2.6-9-2.6s-6 .8-9 2.6Z" fill="#c0392b"/><circle cx="48" cy="79.2" r="4.4" fill="url(#kBead)" stroke="#8a5410" stroke-width="1.2"/></svg>'}
];

function kidsHome(){
  stopKidsAudio();
  var total = starTotal(), row = "", i;
  for(i = 0; i < Math.min(total, 20); i++) row += STAR;
  if(total === 0) row = STAR_DIM + STAR_DIM + STAR_DIM;
  var html = '<div class="kids-stars"><span class="ks-star">' + STAR + '</span>' +
    '<b>نجومي: ' + ar(total) + '</b>' +
    '<span style="color:var(--muted);font-weight:800">كل ما تحفظ آية أو تخلص خطوة تاخد نجمة</span>' +
    '<span class="ks-row">' + row + '</span></div><div class="kids-grid">';
  KIDS_CARDS.forEach(function(c){
    html += '<button class="kids-card" type="button" data-kids="' + c.id + '">' + c.art +
      '<b>' + c.title + '</b><span>' + c.sub + '</span></button>';
  });
  html += '</div>';
  kidsView.innerHTML = html;
  kidsView.querySelectorAll("[data-kids]").forEach(function(b){
    b.addEventListener("click", function(){
      var id = b.getAttribute("data-kids");
      if(id === "hifz") kidsSurahList();
      else if(id === "wudu") kidsSteps(WUDU_STEPS, "الوضوء", "wudu");
      else if(id === "salah") kidsSteps(SALAH_STEPS, "الصلاة", "salah");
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
var KIDS_SURAHS = [1, 112, 113, 114, 108, 103, 110, 106];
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
function playKidsAyah(d, idx, repeats){
  var globalNum = d.start + idx;
  var url;
  if(window.audioUrl) url = audioUrl(globalNum, d.n, idx + 1);
  else url = "https://cdn.islamic.network/quran/audio/128/ar.alafasy/" + globalNum + ".mp3";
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
  {t:"غسل اليدين", p:"اغسل إيدك اليمين لحد الكوع ثلاث مرات، وبعدين الشمال زيها.",
   art:dropArt('<path d="M34 128 92 62a13 13 0 0 1 19 17l-52 60Z" fill="' + SKIN + '"/><path d="M92 62l26-26a13 13 0 0 1 19 18l-26 25Z" fill="' + SHIRT + '"/><g fill="#8fd8f2"><circle cx="52" cy="96" r="6"/><circle cx="140" cy="96" r="6"/><circle cx="96" cy="128" r="5"/></g>')},
  {t:"مسح الرأس والأذنين", p:"بل إيديك وامسح راسك من قدام لورا مرة واحدة، وبعدين امسح ودانك.",
   art:faceArt('<path d="M52 58a52 52 0 0 1 96 0" fill="none" stroke="#2b8fc7" stroke-width="7" stroke-linecap="round"/><circle cx="54" cy="84" r="9" fill="' + SKIN + '"/><circle cx="146" cy="84" r="9" fill="' + SKIN + '"/>')},
  {t:"غسل القدمين", p:"اغسل رجلك اليمين لحد الكعب ثلاث مرات، وبعدين الشمال زيها. كده خلصت الوضوء.",
   art:dropArt('<path d="M64 34h30v62c16 4 30 12 30 24H64Z" fill="' + SKIN + '"/><path d="M64 34h30v18H64Z" fill="' + PANTS + '"/><g fill="#8fd8f2"><circle cx="48" cy="92" r="6"/><circle cx="140" cy="104" r="6"/><circle cx="118" cy="132" r="5"/></g>')}
];
function figure(pose){
  var head = '<circle cx="100" cy="34" r="15" fill="' + SKIN + '"/><path d="M85 32a15 15 0 0 1 30 0c-2-10-8-15-15-15s-13 5-15 15Z" fill="#5a3a1e"/>';
  var rug = '<rect x="34" y="140" width="132" height="14" rx="7" fill="#b03a2e"/><rect x="42" y="144" width="116" height="6" rx="3" fill="#f4b942"/>';
  if(pose === "stand")
    return '<svg class="kstep-art" viewBox="0 0 200 170" aria-hidden="true"><circle cx="100" cy="82" r="72" fill="var(--gold-soft)"/>' + rug + head +
      '<path d="M100 49v52" stroke="' + SHIRT + '" stroke-width="24" stroke-linecap="round"/>' +
      '<path d="M88 62 66 34M112 62l22-28" stroke="' + SHIRT + '" stroke-width="13" stroke-linecap="round"/>' +
      '<circle cx="64" cy="31" r="7" fill="' + SKIN + '"/><circle cx="136" cy="31" r="7" fill="' + SKIN + '"/>' +
      '<path d="M93 100v38M107 100v38" stroke="' + PANTS + '" stroke-width="15" stroke-linecap="round"/></svg>';
  if(pose === "qiyam")
    return '<svg class="kstep-art" viewBox="0 0 200 170" aria-hidden="true"><circle cx="100" cy="82" r="72" fill="var(--gold-soft)"/>' + rug + head +
      '<path d="M100 49v52" stroke="' + SHIRT + '" stroke-width="24" stroke-linecap="round"/>' +
      '<path d="M89 60 96 86M111 60l-7 26" stroke="' + SHIRT + '" stroke-width="13" stroke-linecap="round"/>' +
      '<circle cx="97" cy="89" r="7" fill="' + SKIN + '"/><circle cx="103" cy="89" r="7" fill="' + SKIN + '"/>' +
      '<path d="M93 100v38M107 100v38" stroke="' + PANTS + '" stroke-width="15" stroke-linecap="round"/></svg>';
  if(pose === "surah")
    return '<svg class="kstep-art" viewBox="0 0 200 170" aria-hidden="true"><circle cx="100" cy="82" r="72" fill="var(--gold-soft)"/>' + rug + head +
      '<path d="M100 49v52" stroke="' + SHIRT + '" stroke-width="24" stroke-linecap="round"/>' +
      '<path d="M89 60 84 88M111 60l5 28" stroke="' + SHIRT + '" stroke-width="13" stroke-linecap="round"/>' +
      '<path d="M100 84c-9-6-22-7-32-3v26c10-4 23-3 32 3 9-6 22-7 32-3V81c-10-4-23-3-32 3Z" fill="#fff8ea" stroke="#d99a2b" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M100 84v26" stroke="#d99a2b" stroke-width="3"/>' +
      '<path d="M76 90c6-2 12-2 17 0M76 98c6-2 12-2 17 0M107 90c5-2 11-2 17 0M107 98c5-2 11-2 17 0" stroke="#8a6d3b" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="84" cy="110" r="7" fill="' + SKIN + '"/><circle cx="116" cy="110" r="7" fill="' + SKIN + '"/>' +
      '<path d="M93 100v38M107 100v38" stroke="' + PANTS + '" stroke-width="15" stroke-linecap="round"/></svg>';
  if(pose === "ruku")
    return '<svg class="kstep-art" viewBox="0 0 200 170" aria-hidden="true"><circle cx="100" cy="82" r="72" fill="var(--gold-soft)"/>' + rug +
      '<circle cx="52" cy="58" r="15" fill="' + SKIN + '"/><path d="M37 56a15 15 0 0 1 30 0c-2-10-8-15-15-15s-13 5-15 15Z" fill="#5a3a1e"/>' +
      '<path d="M64 62h52" stroke="' + SHIRT + '" stroke-width="24" stroke-linecap="round"/>' +
      '<path d="M66 66l8 42" stroke="' + SHIRT + '" stroke-width="13" stroke-linecap="round"/>' +
      '<circle cx="76" cy="112" r="7" fill="' + SKIN + '"/>' +
      '<path d="M118 62v76M134 62v76" stroke="' + PANTS + '" stroke-width="15" stroke-linecap="round"/></svg>';
  if(pose === "sujud")
    return '<svg class="kstep-art" viewBox="0 0 200 170" aria-hidden="true"><circle cx="100" cy="82" r="72" fill="var(--gold-soft)"/>' + rug +
      '<path d="M58 128c14-30 44-44 74-40" fill="none" stroke="' + SHIRT + '" stroke-width="24" stroke-linecap="round"/>' +
      '<circle cx="50" cy="128" r="14" fill="' + SKIN + '"/>' +
      '<path d="M66 118l-6 20M84 106l-2 32" stroke="' + SHIRT + '" stroke-width="12" stroke-linecap="round"/>' +
      '<path d="M128 92l22 34 24 6" fill="none" stroke="' + PANTS + '" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  return '<svg class="kstep-art" viewBox="0 0 200 170" aria-hidden="true"><circle cx="100" cy="82" r="72" fill="var(--gold-soft)"/>' + rug + head +
    '<path d="M100 49v48" stroke="' + SHIRT + '" stroke-width="24" stroke-linecap="round"/>' +
    '<path d="M89 62l-14 40M111 62l14 40" stroke="' + SHIRT + '" stroke-width="13" stroke-linecap="round"/>' +
    '<circle cx="73" cy="106" r="7" fill="' + SKIN + '"/><circle cx="127" cy="106" r="7" fill="' + SKIN + '"/>' +
    '<path d="M62 138h76" stroke="' + PANTS + '" stroke-width="17" stroke-linecap="round"/></svg>';
}
var SALAH_STEPS = [
  {t:"تكبيرة الإحرام", p:"اقف وارفع إيديك جنب ودانك وقول:", say:["الله أكبر"], art:figure("stand")},
  {t:"قراءة الفاتحة", p:"حط إيدك اليمين على الشمال واقرأ سورة الفاتحة:",
   say:["بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ","ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ","ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ","مَـٰلِكِ يَوْمِ ٱلدِّينِ","إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ","ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ","صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ"],
   art:figure("qiyam")},
  {t:"قراءة سورة قصيرة", p:"بعد الفاتحة اقرأ سورة قصيرة، زي سورة الإخلاص:",
   say:["قُلْ هُوَ ٱللَّهُ أَحَدٌ","ٱللَّهُ ٱلصَّمَدُ","لَمْ يَلِدْ وَلَمْ يُولَدْ","وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌ"],
   art:figure("surah")},
  {t:"الركوع", p:"انحني وحط إيديك على ركبك وقول ثلاث مرات:", say:["سبحان ربي العظيم"], art:figure("ruku")},
  {t:"الرفع من الركوع", p:"اقف تاني وقول:", say:["سمع الله لمن حمده","ربنا ولك الحمد"], art:figure("qiyam")},
  {t:"السجود", p:"اسجد وحط جبهتك على الأرض وقول ثلاث مرات:", say:["سبحان ربي الأعلى"], art:figure("sujud")},
  {t:"الجلوس والتشهد", p:"اقعد واقرأ التشهد:",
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
   after:"وبعدين سلم يمين وشمال وقول: السلام عليكم ورحمة الله.",
   art:figure("sit")}
];
function kidsSteps(steps, title, key){
  stopKidsAudio();
  var i = 0;
  function render(){
    var s = steps[i], dots = "", say = "";
    for(var j = 0; j < steps.length; j++) dots += '<i class="' + (j === i ? "on" : (j < i ? "done" : "")) + '"></i>';
    if(s.say) say = '<div class="kstep-say">' + s.say.map(function(line){ return '<span>' + line + '</span>'; }).join("") + '</div>';
    kidsView.innerHTML = kidsBack("لأطفال متاب") + '<h3 class="kids-h">' + title + '</h3>' +
      '<div class="kids-step"><span class="kstep-num">خطوة ' + ar(i + 1) + ' من ' + ar(steps.length) + '</span>' +
      s.art + '<h3>' + s.t + '</h3><p>' + s.p + '</p>' + say +
      (s.after ? '<p class="kstep-after">' + s.after + '</p>' : '') +
      '<div class="kids-dots">' + dots + '</div>' +
      '<div class="kids-step-nav">' +
      '<button class="kids-btn" type="button" id="kPrev"' + (i === 0 ? " disabled" : "") + '>اللي قبلها</button>' +
      (i < steps.length - 1
        ? '<button class="kids-btn primary" type="button" id="kNext">الخطوة اللي بعدها</button>'
        : '<button class="kids-btn primary" type="button" id="kNext">خلصت</button>') +
      '</div></div>';
    bindBack(kidsHome);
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
      '<div class="kids-count-wrap"><button class="kids-count' + (count >= target ? " done" : "") + '" type="button" id="kidsCountBtn" aria-label="عد الذكر">' +
      '<span class="kc-word">' + KIDS_ADHKAR[cur] + '</span>' +
      '<span class="kc-num">' + ar(count) + '</span>' +
      '<span class="kc-of">من ' + ar(target) + ' — دوس هنا وعد</span></button>' +
      (count >= target ? '<p style="font-weight:900;font-size:19px;margin:16px 0 0">أحسنت يا بطل، خلصت الذكر</p>' : '') +
      '</div>';
    bindBack(kidsHome);
    kidsView.querySelectorAll("[data-dhikr]").forEach(function(b){
      b.addEventListener("click", function(){ cur = +b.getAttribute("data-dhikr"); count = 0; render(); });
    });
    $id("kidsCountBtn").addEventListener("click", function(){
      if(count < target){
        count++;
        if(count >= target) awardDone("dhikr-" + cur);
        render();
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
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button></div>';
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
      '<span class="cd-g">' + ar(d.getDate()) + '</span>' +
      '<span class="cd-h">' + (h ? ar(h.d) + " " + HIJRI_MONTHS[h.m - 1] : "") + '</span>' +
      (occ ? '<span class="cd-occ">' + occ + '</span>' : '') +
      '</button>';
  }
  html += '</div>';
  html += '<div class="cal-legend">' +
    '<span class="lg-today"><i></i>النهارده</span>' +
    '<span class="lg-ramadan"><i></i>رمضان</span>' +
    '<span class="lg-white"><i></i>الأيام البيض</span>' +
    '<span class="lg-occ"><i></i>مناسبة إسلامية</span></div>';
  var sh = hijriOf(selDate), socc = occasionOf(sh);
  html += '<div class="cal-card"><div class="cc-day">' + fmtGreg(selDate) +
    (sh ? '<br>' + fmtHijri(sh) : '') + '</div>' +
    (socc ? '<div class="cc-occ">' + socc + '</div>' : '') +
    (isWhiteDay(sh) ? '<div class="cc-white">من الأيام البيض — يستحب صيامها</div>' : '') +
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
