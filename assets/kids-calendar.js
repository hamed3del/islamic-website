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
  {id:"wudu", title:"الوضوء", sub:"تعليم الوضوء خطوة خطوة",
   art:'<svg viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="kDrop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd8f2"/><stop offset="1" stop-color="#2b8fc7"/></linearGradient></defs><path d="M48 8c8 16 24 30 24 47a24 24 0 1 1-48 0C24 38 40 24 48 8Z" fill="url(#kDrop)"/><ellipse cx="38" cy="52" rx="6" ry="10" fill="#fff" opacity=".55" transform="rotate(-18 38 52)"/><path d="M48 40l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8Z" fill="#fff3cf"/></svg>'},
  {id:"salah", title:"الصلاة", sub:"تعليم حركات الصلاة خطوة خطوة",
   art:'<svg viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="kDome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2fae8f"/><stop offset="1" stop-color="#0d6e5c"/></linearGradient></defs><rect x="12" y="36" width="9" height="44" rx="3" fill="#0d6e5c"/><path d="M16.5 16 23 36H10Z" fill="#f4b942"/><rect x="75" y="36" width="9" height="44" rx="3" fill="#0d6e5c"/><path d="M79.5 16 86 36H73Z" fill="#f4b942"/><path d="M48 14c2.4 11 16 14.8 16 26.8H32C32 28.8 45.6 25 48 14Z" fill="url(#kDome)"/><path d="M53.2 6.8a6.8 6.8 0 1 0 4 11.8 8.4 8.4 0 1 1-4-11.8Z" fill="#f4b942"/><rect x="26" y="40.8" width="44" height="39.2" rx="4" fill="#fdf3dd"/><rect x="26" y="40.8" width="44" height="6.8" fill="#f4b942"/><path d="M48 54c5.2 4 7.6 7.2 7.6 12.4V80H40.4V66.4c0-5.2 2.4-8.4 7.6-12.4Z" fill="#7a4a21"/><rect x="8" y="80" width="80" height="6.8" rx="3.4" fill="#0d6e5c"/></svg>'},
  {id:"adhkar", title:"أذكار سهلة", sub:"اذكر الله وحده",
   art:'<svg viewBox="0 0 96 96" aria-hidden="true"><defs><radialGradient id="kBead" cx=".35" cy=".3" r=".95"><stop offset="0" stop-color="#ffe9b8"/><stop offset=".55" stop-color="#e8a33d"/><stop offset="1" stop-color="#a86414"/></radialGradient></defs><g fill="url(#kBead)" stroke="#8a5410" stroke-width="1.2">' +
     (function(){ var s=""; for(var i=0;i<12;i++){ var a=i/12*Math.PI*2-Math.PI/2;
       s+='<circle cx="'+(48+Math.cos(a)*31).toFixed(1)+'" cy="'+(42+Math.sin(a)*31).toFixed(1)+'" r="7.2"/>'; } return s; })() +
     '</g><path d="M48 73v6" stroke="#8a5410" stroke-width="3"/><path d="M39 90c1.6-6 4.8-9.2 9-10 4.2.8 7.4 4 9 10-3-1.8-6-2.6-9-2.6s-6 .8-9 2.6Z" fill="#c0392b"/><circle cx="48" cy="79.2" r="4.4" fill="url(#kBead)" stroke="#8a5410" stroke-width="1.2"/></svg>'},
  {id:"arkan", title:"أركان الإسلام", sub:"خمسة أركان",
   art:'<svg viewBox="0 0 96 96" aria-hidden="true"><g><rect x="10" y="30" width="11" height="46" rx="4" fill="#2fae8f"/><rect x="27" y="22" width="11" height="54" rx="4" fill="#f4b942"/><rect x="44" y="14" width="11" height="62" rx="4" fill="#c94f3d"/><rect x="61" y="22" width="11" height="54" rx="4" fill="#2b8fc7"/><rect x="78" y="30" width="11" height="46" rx="4" fill="#8e6cc8"/><rect x="6" y="76" width="84" height="8" rx="4" fill="#7a4a21"/></g></svg>'},
  {id:"duas", title:"أدعية الأطفال", sub:"ثماني بطاقات",
   art:'<svg viewBox="0 0 96 96" aria-hidden="true"><path d="M30 62a14 14 0 0 1-2-27.8A20 20 0 0 1 66 26a16 16 0 0 1 6 31.4A13 13 0 0 1 64 82H36a14 14 0 0 1-6-20Z" fill="#c9b8e8"/><path d="M48 66c-7-5-10-9.4-10-14 0-4 3-7 6.5-7 2 0 3.5 1 4.5 2.5 1-1.5 2.5-2.5 4.5-2.5C57 45 60 48 60 52c0 4.6-3 9-10 14l-2 1.4Z" fill="#c94f3d" transform="translate(-1,4)"/><path d="M76 14l2 4.2 4.6.6-3.4 3.2.9 4.6-4.1-2.2-4.1 2.2.9-4.6-3.4-3.2 4.6-.6Z" fill="#f4b942"/></svg>'},
  {id:"prophets", title:"الأنبياء والرسل", sub:"خمسة وعشرون نبيًا ورسولًا",
   art:'<svg viewBox="0 0 96 96" aria-hidden="true"><path d="M48 22c-9-7-21-8.6-30-6v48c9-2.6 21-1 30 6 9-7 21-8.6 30-6V16c-9-2.6-21-1-30 6Z" fill="#fdf6ec" stroke="#2fae8f" stroke-width="3.4"/><path d="M48 22v48" stroke="#2fae8f" stroke-width="3.4"/><path d="M62 12a13 13 0 1 0 9 20 16 16 0 0 1-9-20Z" fill="#f4b942"/><path d="M76 8l1.8 3.8 4.2.6-3 3 .7 4.2-3.7-2-3.7 2 .7-4.2-3-3 4.2-.6Z" fill="#e8a33d"/></svg>'},
  {id:"animals", title:"حيوانات", sub:"حيوانات ذكرت في القرآن",
   art:'<svg viewBox="0 0 96 96" aria-hidden="true"><ellipse cx="44" cy="56" rx="30" ry="22" fill="#8fd8f2"/><path d="M70 48c8-8 14-10 18-8-1 6-4 12-10 16Z" fill="#5cb8e0"/><circle cx="32" cy="50" r="3.4" fill="#173a4d"/><path d="M18 62c6 5 14 6 20 2" fill="none" stroke="#2b7fb8" stroke-width="3.4" stroke-linecap="round"/><path d="M14 84c8-5 16-5 24 0s16 5 24 0 14-5 20-1" fill="none" stroke="#2b8fc7" stroke-width="4.4" stroke-linecap="round"/></svg>'},
  {id:"morals", title:"أخلاق المسلم الصغير", sub:"اتناشر خلق جميل",
   art:'<svg viewBox="0 0 96 96" aria-hidden="true"><path d="M48 82C34 72 22 62 22 48c0-8 6-14 13-14 5 0 9 2.6 13 7 4-4.4 8-7 13-7 7 0 13 6 13 14 0 14-12 24-26 34Z" fill="#c94f3d"/><path d="M48 66c-5-4-8-7.6-8-11.4 0-3.2 2.4-5.6 5.2-5.6 1.6 0 2.8.8 3.6 2 .8-1.2 2-2 3.6-2 2.8 0 5.2 2.4 5.2 5.6C57.6 58.4 54.6 62 49.6 66l-1.6 1.2Z" fill="#fdf3dd" transform="translate(-.8,2)"/><path d="M78 12l2.2 4.6 5 .7-3.7 3.5.9 5-4.4-2.4-4.4 2.4.9-5-3.7-3.5 5-.7Z" fill="#f4b942"/></svg>'},
  {id:"nasheed", title:"أناشيد أطفال إسلامية", sub:"أناشيد من غير موسيقى",
   art:'<svg viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="40" fill="#fdf3dd" stroke="#e8a33d" stroke-width="3"/><path d="M38 62c-6-2-14 0-18 6 6 2 10 0 13-4-1 6 1 12 6 16 1-7 0-13-1-18Z" fill="#2fae8f"/><ellipse cx="52" cy="50" rx="20" ry="15" fill="#5cb8e0"/><circle cx="68" cy="40" r="10" fill="#8fd8f2"/><path d="M77 40l10 3-10 4Z" fill="#f4b942"/><circle cx="70" cy="38" r="2" fill="#173a4d"/><path d="M46 48c6-6 14-7 20-3-4 7-12 10-20 8Z" fill="#2b8fc7"/><path d="M30 24c3-3 7-3 10 0M24 32c3-3 7-3 10 0" fill="none" stroke="#e8a33d" stroke-width="3" stroke-linecap="round"/></svg>'},
  {id:"asma", title:"أسماء الله الحسنى", sub:"تسعة وتسعون اسمًا",
   art:'<svg viewBox="0 0 96 96" aria-hidden="true"><path d="M48 6l9 22 23-8-13 20 20 13-24 3 4 24-19-15-19 15 4-24-24-3 20-13-13-20 23 8Z" fill="#f4b942" stroke="#c47f1d" stroke-width="2.5" stroke-linejoin="round"/><circle cx="48" cy="48" r="17" fill="#0d6e5c"/><path d="M56 38a12 12 0 1 0 4 16 14 14 0 0 1-4-16Z" fill="#fdf3dd"/></svg>'},
  {id:"stories", title:"قصص الأنبياء", sub:"قصة قصيرة لكل نبي",
   art:'<svg viewBox="0 0 96 96" aria-hidden="true"><path d="M48 24c-9-7-21-8.6-30-6v50c9-2.6 21-1 30 6 9-7 21-8.6 30-6V18c-9-2.6-21-1-30 6Z" fill="#fdf6ec" stroke="#8e6cc8" stroke-width="3.4"/><path d="M48 24v50" stroke="#8e6cc8" stroke-width="3.4"/><path d="M62 30a9 9 0 1 0 3 12 11 11 0 0 1-3-12Z" fill="#f4b942"/><path d="M26 34h14M26 44h14M26 54h10" stroke="#c9b8e8" stroke-width="3.4" stroke-linecap="round"/></svg>'},
  {id:"quiz", title:"لعبة أسئلة دينية", sub:"جاوب وخد نجمة",
   art:'<svg viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="40" fill="#e2f4dc" stroke="#2fae6a" stroke-width="3"/><path d="M38 36c0-7 5-12 11-12s11 4.4 11 11c0 8-10 9-10 17" fill="none" stroke="#0d6e5c" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="66" r="5" fill="#e8a33d"/></svg>'}

];


/* Small section symbols Hamed sent (26 Dec 2026), beside each
   Kids section name in the menu and inside the section. */
var KIDS_ICONS = {
  "حفظ القرآن":'<img src="data:image/png;base64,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" alt="" aria-hidden="true">',
  "الوضوء":'<img src="data:image/png;base64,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" alt="" aria-hidden="true">',
  "الصلاة":'<img src="data:image/png;base64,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" alt="" aria-hidden="true">',
  "أذكار سهلة":'<img src="data:image/png;base64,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" alt="" aria-hidden="true">',
  "أركان الإسلام":'<img src="data:image/png;base64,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" alt="" aria-hidden="true">',
  "أدعية الأطفال":'<img src="data:image/png;base64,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" alt="" aria-hidden="true">',
  "الأنبياء والرسل":'<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACsAAAAkCAYAAAAQC8MVAAAI5ElEQVR42u2YTaht51nHf+/3Wnvtfe65N03vTZpUbOtNIn4UxcSKci/VgSDSgehELehcEZwogiNBlCjYqRCdCI4EBSWKgxs/mqYUBEe13iZN0pvEnubmnL3X5/v1OFgnJ1il92idiHlGm73f/b7/5/9/3v/zrAXvx/vx/yh+8qeekcuu/aFbT8qtH/tu+VbOU/+dxSJv3Hr2M39w5+ZHP8J33vwIx0dbDmd7hiXxylff5O/+/kWe/e3nLvaU4bO3PvPHf3Xn6e/7Xr798cdACa/fe4MvvfwKr371TX79V3/ltlIffuFbBtv/9S/e+p3P1TtPPfldPHXzCW5cf5hgDMF5lAjDPKBqQQkYY8i14IPllX/5Is8//zwff/oZfuCZT+C9Z+oHtBKUUiAa6x2uaYmpcP/+fd48OeG11+/x5Zf/lZe+8Hn+4s/+6b/EZb/xi0/99Cfk6e/5GH/z9uP88i/8MNeOr1MrLNNAmka0VJYUab1nf+jpz/YYpTm+egXnBJt6blxpuL71+DIz3j+jimKz3bLf7+n7nuPjY2RZmKYJL5UnH3uUj9/8GPbHb/O5zz7BzQ8/Ir/18z94u/n+33zhm4K94jKP7Rp2XhOUYh57Yswczk5ZloXdbkdFSGeJGCO7botzjpQLKWqUMqSUmIaeEhestYzTwtdOThARQtMwLwuHfqDWSkmZkjJag2SFzAOPXN3xS8+9eOcblf9PYL0S6jKgcybNEyKOpmnx5hqlZHxoiDkRgicuC9Y4tLbEnDBUtLE0zYYmtGit0dZxtdmg0SzLgrEa5wOlFOZ5xhpNCIFljsRlQktCSabm9OAyQCkEzWbT0ARH0TDPI4fTU1JKtJuOIhWtFTkXliXhnKNtW7ZtoNZKFaja4Jst+35gng5Yo5nnmZwLxtqV1VKoJeOCp202dJ0DwGmFlEuArbVSEHJMxGkG73A+0DQN3ns23RYA4yw5Z2oF5xxaa2qJVAUiQoyZmAvWOJpGYbTGWocxBhFBG0PKEWrBWksR0AJKQGpFSn0wWK01WkMIAWstyigUgnPrQSkllmVB61VW7z1sOowxOGswxlBKwRiDtw6jLdYHNIp5nqlSaJqGaR6JcQWr1FqasSSWZcKYdZ8Hgi2lwHlWIkKKM6lMzHOkaRpSLozjSNM0q+S1MgwHlHG0fgWqlEJKJaXEOM0M0wyiSXmBKnhvsc4wDSOlJFJKeO/pGovWemVeLmFdSilEZAXNKrFxGms9bdtSSsFZg2/C+rv1pJJRxuGMwhhHSgmtNd5YorVst1saHy6UEVlrVaMuFBuGAyklQggYo9DmkmDfZTXGSEmVimaaFvq+RylFzpnD4YALHkSBVoR2h934iwSpFWMMbduypHxx+2OMaBTDeCDnRK2VEBxN0+CcJcaI5AKiL1ezSimUUmvduQ3GerxPa6fKmRgjzjmccxQpKG3IVUNV58wJipXF/TAwxwRVUUpBI3jvOT4+ZllmmsYTnOMwDJRS8MbjXAAuAVZEEBGMMdRaSfNMqTNLzrRtS62VaZoI1lFKIdeMDxanzZpkFRSQakEpzXZ7xFYrjLIrs/OE1ppDv2d/dkoIjq5tiTmjW3d+bwTR6hI+ew54WRakVlDvlcZqVZUYI+/sz8g5U2pls+0wOtBt/JrA+TrRCipM48K8vMNw6JFSaduWJgT8Bx5mHAemJbHbdAS7erG1Fq25nM/WWi8Aeu+xLmDignMOpTRdt0EpTc4ZrTXWOWoFowXF6gI5Z6ZpIuVKkYpzjqtXryKlEhp3kfTR0RE5Z4Z+ICeN1uu+757/TcE659BKoc4/T3Fh3B+oKdO0niKKvt/jzcpiCIHtlSNQGuMNpWRqzqAyIViM5SKpcRg4PT0lBI8xhmVZyLngvaftOhp7rqLWl7Su8zLQWlMqeNfgm46UIpvGE2PEW30BNC6ZZZxItSCtWzuPquRlJseZfoxM80KKke2249Hr19e9We1RRNhsOvb7Pd4bMPY/KPsA61pTimm1lawqKWXiNBDsVeKSmacFYxRh699ThICzqxpWaawxUIWj7QbnHME6Tk5OiOOEiNCPB2LOWGtp247dbkeMZb2gFQrq8j6bUrroaDGm1Ve1IcbI0O+ptbLf7ylSOTo6otlsUWrtYKUUai5QM8MQGaaJfSlM80SOhStXrvDBh28QS2QcR9o2oJTC2rU03m1Ml3KDUspat0rwSrO9ekzrLUoKPmzwwV50M5H1CWAYR2rWjFPPkhdyzWTJiAjb3QbJhc2mWZtMhWEYUEqhtaVW2PcHSrCIFkS/p/ADwOpzViu1ZJY8rv5ZMssyERpHEww5rgx45xAFjbd0G08IDskJo6HxDlUz2miMd4yHnm67YegnfNfizv87jiNt8FgjaKnUHC/HrIhQcyFOM4pK1zZovdqNyhN5memniRwjyxIpUmk3W7xv0MWT5wkjQpp6Tu69zv239+ScOT09JdWC9wGlLV3X8dBDDyEKuq7DOMe2aYjLQo7psm5gQCtOTv6Nr3z5Lu8cJt649xbz1HM4HIgxkkpGKyHnzDInjq9dQxvDlaMdnTNstzvu3r3LP/7Di9Sq2e52FFWYpokq61Tl/Wpfxq7Aj4+P+dCjj9D3Pc2mRd4eLzEbWMVy3qFe+sJL5GI4HNaJSNu18FNep6rQBIz1iFS+dvJ1vv72CU99xxNkcaSciLnggmfMCe0sQy54qxGgKE0VyLmQ+wOnhz2vvvYVnBZ02BBLfjDYKQmHpfDqvbfWCUhZjPWg1cVThPerZalpnX1rLizLxND33H3lNbxzdE2LdhaWwv2zPaHbYpzH20xKiZKG87aqEalISSipbNpAc6Qpyj4Y7CErdhKo3TWKy6QqVG0oUvnT3/jR28vpjN0ek/uZ0BxzdnrKz/zen9959PoNPviw4vWXv8Sbb73F49/2UT5w7QYFwzIqpmp57tOfvH3jJ373hfmF37/1qWf/5I7Fns+0BuMCwVmSsyiz4blf+/TtP/rDv/2fv5G5TPzsz/2IiFTunx54/i//+X99//fj/fi/FP8OC6s4giWaoN8AAAAASUVORK5CYII=" alt="" aria-hidden="true">',
  "حيوانات":'<img src="data:image/png;base64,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" alt="" aria-hidden="true">',
  "أخلاق المسلم الصغير":'<img src="data:image/png;base64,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" alt="" aria-hidden="true">'
};
KIDS_ICONS["اختار سورة تحفظها"] = KIDS_ICONS["حفظ القرآن"];
KIDS_ICONS["أناشيد أطفال إسلامية"] = KIDS_CARDS[9].art;
KIDS_ICONS["أسماء الله الحسنى"] = KIDS_CARDS[10].art;
KIDS_ICONS["قصص الأنبياء"] = KIDS_CARDS[11].art;
KIDS_ICONS["لعبة أسئلة دينية"] = KIDS_CARDS[12].art;

function kidsIconFor(title){ return KIDS_ICONS[title] || ""; }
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
    var bigIcon = window.KIDS_ART && KIDS_ART.kidsIcons && KIDS_ART.kidsIcons[c.id];
    var bigArt = bigIcon ? '<img class="kids-card-art" src="' + bigIcon + '" alt="" aria-hidden="true">' : c.art;
    html += '<button class="kids-card" type="button" data-kids="' + c.id + '">' + bigArt +
      '<b class="kids-card-title' + (c.title.length >= 17 ? ' kids-card-title-long' : '') + '"><span class="kids-sec-icon">' + kidsIconFor(c.title) + '</span>' + c.title + '</b><span class="kids-card-sub' + (c.sub.length >= 20 ? ' kids-card-sub-long' : '') + '">' + c.sub + '</span></button>';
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
      else if(id === "morals") kidsMorals();
      else if(id === "nasheed") kidsNasheed();
      else if(id === "asma") kidsAsma();
      else if(id === "stories") kidsStories();
      else if(id === "quiz") kidsQuiz();
      else kidsAdhkar();
    });
  });
}
function kidsBack(label, fn){
  /* Back to the Kids main menu reads «الرجوع للقائمة الرئيسية»
     in every activity (Hamed, 26 Dec). */
  var text = (label === "لأطفال متاب") ? "الرجوع للقائمة الرئيسية" : ("رجوع " + (label || ""));
  return '<button class="kids-back" type="button" id="kidsBackBtn">' + text + '</button>';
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
    '<button class="kids-btn" type="button" id="kcHome">الرجوع للقائمة الرئيسية</button>' +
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
   afterGirl:"الفجر ركعتان بس، فبعد الركعة التانية تقعدي للتشهد الأخير على طول. أما المغرب والظهر والعصر والعشاء ففيهم تشهد أوسط بعد الركعة التانية، وبعدين تكملي.",
   art:figure("count")},
  {t:"تكبيرة الإحرام", p:"اقف وارفع إيديك جنب ودانك وقول:", pGirl:"اقفي وارفعي إيديك جنب ودانك وقولي:", say:["الله أكبر"], art:figure("stand")},
  {t:"قراءة الفاتحة", p:"حط إيدك اليمين على اليسار واقرأ سورة الفاتحة:", pGirl:"حطي إيدك اليمين على اليسار واقرئي سورة الفاتحة:",
   say:["بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ","ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ","ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ","مَـٰلِكِ يَوْمِ ٱلدِّينِ","إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ","ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ","صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ"],
   art:figure("qiyam")},
  {t:"قراءة سورة قصيرة", p:"بعد الفاتحة اقرأ سورة قصيرة، زي سورة الإخلاص:", pGirl:"بعد الفاتحة اقرئي سورة قصيرة، زي سورة الإخلاص:",
   say:["قُلْ هُوَ ٱللَّهُ أَحَدٌ","ٱللَّهُ ٱلصَّمَدُ","لَمْ يَلِدْ وَلَمْ يُولَدْ","وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌ"],
   art:figure("surah")},
  {t:"الركوع", p:"انحني وحط إيديك على ركبك وقول ثلاث مرات:", pGirl:"انحني وحطي إيديك على ركبك وقولي ثلاث مرات:", say:["سبحان ربي العظيم"], art:figure("ruku")},
  {t:"الرفع من الركوع", p:"اقف تاني وقول:", pGirl:"اقفي تاني وقولي:", say:["سمع الله لمن حمده","ربنا ولك الحمد"], art:figure("qiyam")},
  {t:"السجود", p:"اسجد وحط جبهتك على الأرض وقول ثلاث مرات:", pGirl:"اسجدي وحطي جبهتك على الأرض وقولي ثلاث مرات:", say:["سبحان ربي الأعلى"], art:figure("sujud")},
  {t:"التشهد الأوسط", p:"لو الصلاة ثلاث ركعات زي المغرب، أو أربع ركعات زي الظهر والعصر والعشاء، بعد الركعة التانية اقعد واقرأ نص التشهد:", pGirl:"لو الصلاة ثلاث ركعات زي المغرب، أو أربع ركعات زي الظهر والعصر والعشاء، بعد الركعة التانية اقعدي واقرئي نص التشهد:",
   say:["التحيات لله والصلوات والطيبات",
        "السلام عليك أيها النبي ورحمة الله وبركاته",
        "السلام علينا وعلى عباد الله الصالحين",
        "أشهد أن لا إله إلا الله",
        "وأشهد أن محمدًا عبده ورسوله"],
   after:"وبعدين قوم وكمل باقي الركعات: في المغرب ركعة كمان، وفي الظهر والعصر والعشاء ركعتين كمان. وفي الركعات اللي بعد كده اقرأ سورة الفاتحة بس، من غير سورة قصيرة بعدها.",
   afterGirl:"وبعدين قومي وكملي باقي الركعات: في المغرب ركعة كمان، وفي الظهر والعصر والعشاء ركعتين كمان. وفي الركعات اللي بعد كده اقرئي سورة الفاتحة بس، من غير سورة قصيرة بعدها.",
   art:figure("sit")},
  {t:"التشهد الأخير والسلام", p:"في آخر ركعة اقعد واقرأ التشهد كامل:", pGirl:"في آخر ركعة اقعدي واقرئي التشهد كامل:",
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
   afterGirl:"وبعدين سلمي يمين ويسار وقولي: السلام عليكم ورحمة الله.",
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
var SALAH_POSES = ["count","takbir","fatiha","surah","ruku","rise","sujud","tashahhud","salam"];
SALAH_STEPS.forEach(function(step, idx){
  step.pose = SALAH_POSES[idx];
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

/* Pillar symbols Hamed sent (26 Dec 2026), in assets/kids-art.js:
   shahada, salah, zakah, sawm, hajj — replace the drawn symbols. */
ARKAN_STEPS.forEach(function(step, idx){
  var src = window.KIDS_ART && KIDS_ART.arkan && KIDS_ART.arkan[idx];
  if(src) step.art = '<img class="kstep-art kstep-arkan" src="' + src + '" alt="" aria-hidden="true">';
});

/* ---------- أدعية الأطفال + أخلاق المسلم الصغير ----------
   Eight dua cards and twelve morals from the posters Hamed sent
   (26 Dec 2026), same drawings, duas, meanings and simple lines.
   Ordinary five-point stars only. */
var KIDS_DUAS = [
  {t:"قبل الأكل", p:"بِسْمِ اللهِ", m:"أبدأ باسم الله."},
  {t:"بعد الأكل", p:"الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مِنَ الْمُسْلِمِينَ", m:"أحمد الله على طعامه وشرابه وأنه جعلني مسلمًا."},
  {t:"قبل النوم", p:"بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا", m:"باسمك يا الله أموت وأحيا."},
  {t:"عند الاستيقاظ من النوم", p:"الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ", m:"أحمد الله الذي أحياني بعد ما أماتني وإليه النشور."},
  {t:"عند الدخول إلى المنزل", p:"بِسْمِ اللهِ وَلَجْنَا، وَبِسْمِ اللهِ خَرَجْنَا، وَعَلَى اللهِ رَبِّنَا تَوَكَّلْنَا", m:"أدخل باسم الله وأخرج باسم الله وأتوكل على الله ربنا."},
  {t:"عند الخروج من المنزل", p:"بِسْمِ اللهِ، تَوَكَّلْتُ عَلَى اللهِ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ", m:"أبدأ باسم الله، وأتوكل عليه، لا حول لي ولا قوة إلا بالله."},
  {t:"دعاء طلب العلم", p:"رَبِّ زِدْنِي عِلْمًا", m:"يا رب، زدني علمًا نافعًا."},
  {t:"دعاء طلب الخير", p:"رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ", m:"يا رب، أعطنا الخير في الدنيا وفي الآخرة، واحمنا من عذاب النار."}
];
function kidsDuas(){
  stopKidsAudio();
  var art = (window.KIDS_ART && KIDS_ART.duas) || [];
  var html = kidsBack("لأطفال متاب") + '<h3 class="kids-h">أدعية الأطفال</h3><div class="kids-duas-grid">';
  KIDS_DUAS.forEach(function(d, i){
    html += '<div class="kids-dua-card">' +
      (art[i] ? '<img class="kids-dua-img" src="' + art[i] + '" alt="">' : '') +
      '<b>' + d.t + '</b><p class="kids-dua-text">' + d.p + '</p>' +
      '<p class="kids-dua-meaning"><span>المعنى:</span> ' + d.m + '</p></div>';
  });
  html += '</div>';
  kidsView.innerHTML = html;
  bindBack(kidsHome);
}
var KIDS_MORALS = [
  ["أحترم والدي","أطيع أبي وأمي وأحسن معاملتهما."],
  ["أكون صادقًا","أقول الحقيقة دائمًا ولا أكذب."],
  ["أصلي في وقتي","أحافظ على صلاتي لأنها عماد ديني."],
  ["أحب الله","أطيعه في كل ما أمرني به."],
  ["أدب الكلام","أختار كلماتي الجميلة وأبتعد عن الكلام السيئ."],
  ["أحافظ على نظافتي","النظافة من الإيمان وأحافظ على جسمي وملابسي."],
  ["أساعد الآخرين","أساعد من يحتاجني وأحب الخير للناس."],
  ["أحسن الخلق","أتعامل مع الناس بلطف وابتسامة."],
  ["أصبر وأتحمل","أصبر عند البلاء ولا أستسلم."],
  ["أحافظ على البيئة","أنظف المكان ولا أؤذي النبات والحيوان."],
  ["أحب القراءة","أقرأ القرآن والكتب النافعة لأتعلم وأزداد معرفة."],
  ["أحافظ على الممتلكات","أحافظ على أشيائي وأشياء الآخرين."]
];
var MORAL_ICONS = [
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C6 16.5 3 13.2 3 9.6 3 6.8 5.1 4.5 7.8 4.5c1.7 0 3.2.9 4.2 2.3 1-1.4 2.5-2.3 4.2-2.3 2.7 0 4.8 2.3 4.8 5.1 0 3.6-3 6.9-9 11.4Z" fill="#e5484d"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#2fae6a"/><path d="m7.5 12.5 3 3 6-6.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#fff" stroke="#2b8fc7" stroke-width="2.4"/><path d="M12 6.5V12l4 2.6" fill="none" stroke="#2b8fc7" stroke-width="2.4" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C6 16.5 3 13.2 3 9.6 3 6.8 5.1 4.5 7.8 4.5c1.7 0 3.2.9 4.2 2.3 1-1.4 2.5-2.3 4.2-2.3 2.7 0 4.8 2.3 4.8 5.1 0 3.6-3 6.9-9 11.4Z" fill="#2fae6a"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4.5V5a1 1 0 0 1 1-1Z" fill="#f06ba8"/><circle cx="8.5" cy="10" r="1.5" fill="#fff"/><circle cx="12.5" cy="10" r="1.5" fill="#fff"/><circle cx="16.5" cy="10" r="1.5" fill="#fff"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 14 9l6.5 2-6.5 2-2 6.5L10 13 3.5 11 10 9Z" fill="#f4b942"/><circle cx="19" cy="18.5" r="2" fill="#8fd8f2"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C6 16.5 3 13.2 3 9.6 3 6.8 5.1 4.5 7.8 4.5c1.7 0 3.2.9 4.2 2.3 1-1.4 2.5-2.3 4.2-2.3 2.7 0 4.8 2.3 4.8 5.1 0 3.6-3 6.9-9 11.4Z" fill="#2fae6a"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.3L12 17.1l-5.7 3.1 1.2-6.3L2.8 9.5l6.4-.8Z" fill="#8e6cc8"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.3L12 17.1l-5.7 3.1 1.2-6.3L2.8 9.5l6.4-.8Z" fill="#2b8fc7"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4C11 4.5 5 9 4.6 17.6c-.1 1.5 1 2.5 2.4 2.4C15.6 19.6 19.5 13.6 20 4Z" fill="#2fae6a"/><path d="M5 20C8 14 12.5 9.5 18.5 5.5" fill="none" stroke="#0b5c3a" stroke-width="1.8" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.5C9.8 3.8 6.4 3.4 3.5 4v14.5c2.9-.6 6.3-.2 8.5 1.5 2.2-1.7 5.6-2.1 8.5-1.5V4c-2.9-.6-6.3-.2-8.5 1.5Zm0 0V20" fill="#fdf6ec" stroke="#8e6cc8" stroke-width="2" stroke-linejoin="round"/></svg>',
  '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="10" width="15" height="10.5" rx="2.5" fill="#f4b942"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10" fill="none" stroke="#c47f1d" stroke-width="2.6"/><circle cx="12" cy="15" r="2" fill="#7a4a21"/></svg>'
];
function kidsMorals(){
  stopKidsAudio();
  var art = (window.KIDS_ART && KIDS_ART.morals) || [];
  var html = kidsBack("لأطفال متاب") + '<h3 class="kids-h">أخلاق المسلم الصغير</h3><div class="kids-duas-grid">';
  KIDS_MORALS.forEach(function(d, i){
    html += '<div class="kids-dua-card kids-moral-card">' +
      '<span class="kids-poster-num">' + ar(i + 1) + '</span>' +
      (art[i] ? '<img class="kids-dua-img" src="' + art[i] + '" alt="">' : '') +
      '<b><span class="kids-moral-icon">' + MORAL_ICONS[i] + '</span>' + d[0] + '</b><p>' + d[1] + '</p></div>';
  });
  html += '</div>';
  kidsView.innerHTML = html;
  bindBack(kidsHome);
}

/* ---------- الأنبياء والرسل + حيوانات في القرآن ----------
   Twenty-five prophets and twenty-four animals (Hamed removed
   animal 25, 26 Dec), same order, symbols and one simple line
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
  ["القردة","قصة أصحاب السبت"]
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
function kidsAnimals(){ kidsPosterCards("حيوانات", KIDS_ANIMALS, "animals", false); }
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
    var girl = key === "salah" && salahWho === "girl";
    var stepP = girl && s.pGirl ? s.pGirl : s.p;
    var stepAfter = girl && s.afterGirl ? s.afterGirl : s.after;
    kidsView.innerHTML = kidsBack("لأطفال متاب") + '<h3 class="kids-h">' + title + '</h3>' + whoToggle +
      '<div class="kids-step"><span class="kstep-num">خطوة ' + ar(i + 1) + ' من ' + ar(steps.length) + '</span>' +
      art + '<h3>' + s.t + '</h3><p>' + stepP + '</p>' + say +
      (stepAfter ? '<p class="kstep-after">' + stepAfter + '</p>' : '') +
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
        i = 0;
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
          '<h3>' + (key === "salah" && salahWho === "girl" ? "أحسنتِ يا بطلة" : "أحسنت يا بطل") + '</h3><p>خلصت خطوات ' + title + ' — نجومك بقت ' + ar(starTotal()) + '</p>' +
          '<div class="kids-actions"><button class="kids-btn primary" type="button" id="kcHome">الرجوع للقائمة الرئيسية</button></div></div>';
        $id("kcHome").addEventListener("click", kidsHome);
      }
    });
  }
  render();
}


/* ---------- أناشيد أطفال إسلامية (من غير موسيقى) ----------
   Vocal-only nasheeds streamed from archive.org (the same files
   anasheed.info lists as بدون موسيقى), verified 26 Dec 2026. */
var KIDS_NASHEED = [
  {t:"طلع البدر علينا", by:"مشاري راشد العفاسي",
   url:"https://archive.org/download/alkayedalhareth_gmail_Badr_201505/badr.mp3"},
  {t:"قلبي الصغير", by:"مشاري راشد العفاسي",
   url:"https://archive.org/download/afassy_qalby_sghir/qalby_sghir.mp3"},
  {t:"يا طيبة", by:"مشاري راشد العفاسي",
   url:"https://archive.org/download/Anachid-Afasy-Up-By-mUSLEm/taiba.mp3"},
  {t:"طالب العلم", by:"أحمد أبو خاطر",
   url:"https://archive.org/download/Islamic_Tape-760_uP_bY_mUSLEm/012-.mp3"},
  {t:"لننطلق", by:"أحمد أبو خاطر",
   url:"https://archive.org/download/Islamic_Tape-760_uP_bY_mUSLEm/021-.mp3"},
  {t:"أمي", by:"أحمد أبو خاطر",
   url:"https://archive.org/download/Islamic_Tape-760_uP_bY_mUSLEm/040-.mp3"},
  {t:"إلا صلاتي", by:"مشاري راشد العفاسي والأطفال",
   url:"https://archive.org/download/Anachid-Afasy-Up-By-mUSLEm/ElaSalatyChildren-.mp3"}
];
var nasheedCurrent = -1;
/* الأناشيد بتتخزن على الجهاز أول ما الموقع يفتح (حامد، ٢٦ ديسمبر)
   عشان تتسمع على طول حتى لو النت مقفول. */
var NASHEED_CACHE = "mataab-nasheed-v1";
var nasheedCached = {};
var nasheedBlobUrl = null;
function nasheedStore(i){
  if(!("caches" in window)) return Promise.resolve(false);
  var url = KIDS_NASHEED[i].url;
  return caches.open(NASHEED_CACHE).then(function(cache){
    return cache.match(url).then(function(hit){
      if(hit){ nasheedCached[i] = true; nasheedPaint(); return true; }
      return fetch(url).then(function(res){
        if(!res.ok) return false;
        return cache.put(url, res).then(function(){
          nasheedCached[i] = true; nasheedPaint(); return true;
        });
      });
    });
  }).catch(function(){ return false; });
}
function nasheedCacheAll(){
  if(!("caches" in window)) return;
  try{ if(navigator.storage && navigator.storage.persist) navigator.storage.persist(); }catch(e){}
  var i = 0;
  (function next(){
    if(i >= KIDS_NASHEED.length) return;
    nasheedStore(i++).then(next, next);
  })();
}
function nasheedPlay(i, btn){
  var url = KIDS_NASHEED[i].url;
  function start(src){
    if(nasheedCurrent !== i) return;
    kidsAudio.src = src;
    kidsAudio.play().catch(function(){
      var st = btn.querySelector(".kn-state");
      if(st) st.textContent = "ما قدرناش نشغلها، اتأكد من النت وجرّب تاني";
    });
    nasheedPaint();
  }
  if("caches" in window){
    caches.open(NASHEED_CACHE).then(function(cache){
      return cache.match(url);
    }).then(function(hit){
      if(hit) return hit.blob();
      nasheedStore(i);
      return null;
    }).then(function(blob){
      if(blob){
        if(nasheedBlobUrl) URL.revokeObjectURL(nasheedBlobUrl);
        nasheedBlobUrl = URL.createObjectURL(blob);
        start(nasheedBlobUrl);
      }else start(url);
    }).catch(function(){ start(url); });
  }else start(url);
}
function nasheedFmt(sec){
  if(!isFinite(sec) || sec < 0) sec = 0;
  var m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return ar(m) + ":" + ar((s < 10 ? "0" : "") + s);
}
function nasheedPaint(){
  kidsView.querySelectorAll("[data-nasheed]").forEach(function(btn){
    var i = +btn.getAttribute("data-nasheed");
    var on = i === nasheedCurrent && kidsAudio && !kidsAudio.paused && !kidsAudio.ended;
    btn.classList.toggle("playing", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    var ic = btn.querySelector(".kn-play svg");
    if(ic) ic.innerHTML = on
      ? '<path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/>'
      : '<path d="M8 5.5v13l11-6.5-11-6.5Z"/>';
    var st = btn.querySelector(".kn-state");
    if(st) st.textContent = i === nasheedCurrent
      ? (kidsAudio && kidsAudio.paused ? "متوقفة مؤقتا" : "بتشتغل دلوقتي")
      : (nasheedCached[i] ? "متخزنة على جهازك" : "");
  });
}
function kidsNasheed(){
  stopKidsAudio();
  nasheedCurrent = -1;
  var html = kidsBack("لأطفال متاب") +
    '<h3 class="kids-h">أناشيد أطفال إسلامية</h3>' +
    '<p class="kids-new-sub">أناشيد جميلة من غير موسيقى، دوس على الأنشودة عشان تسمعها، ودوس تاني عشان توقفها. الأناشيد بتتخزن على جهازك أول ما الموقع يفتح عشان تتسمع من غير نت.</p>' +
    '<div class="kids-nasheed-list">';
  KIDS_NASHEED.forEach(function(t, i){
    html += '<button class="kids-nasheed" type="button" data-nasheed="' + i +
      '" aria-pressed="false" aria-label="تشغيل أو إيقاف أنشودة ' + escH(t.t) + '">' +
      '<span class="kn-play"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5Z"/></svg></span>' +
      '<span class="kn-main"><span class="kn-name">' + t.t + '</span>' +
      '<span class="kn-meta">بصوت ' + t.by + ' <span class="kn-state"></span></span>' +
      '<span class="kn-prog"><i></i></span></span>' +
      '<span class="kn-time"></span></button>';
  });
  html += '</div>';
  kidsView.innerHTML = html;
  bindBack(kidsHome);
  nasheedPaint();
  kidsView.querySelectorAll("[data-nasheed]").forEach(function(btn){
    btn.addEventListener("click", function(){
      var i = +btn.getAttribute("data-nasheed");
      if(!kidsAudio) return;
      if(i === nasheedCurrent && kidsAudio.src){
        if(kidsAudio.paused) kidsAudio.play().catch(function(){});
        else kidsAudio.pause();
        nasheedPaint();
        return;
      }
      nasheedCurrent = i;
      repeatLeft = 0;
      nasheedPlay(i, btn);
    });
  });
}
if(kidsAudio){
  kidsAudio.addEventListener("timeupdate", function(){
    if(nasheedCurrent < 0) return;
    var btn = kidsView.querySelector('[data-nasheed="' + nasheedCurrent + '"]');
    if(!btn) return;
    var bar = btn.querySelector(".kn-prog i"), tm = btn.querySelector(".kn-time");
    if(bar && isFinite(kidsAudio.duration) && kidsAudio.duration > 0)
      bar.style.width = (kidsAudio.currentTime / kidsAudio.duration * 100) + "%";
    if(tm) tm.textContent = nasheedFmt(kidsAudio.currentTime) +
      (isFinite(kidsAudio.duration) && kidsAudio.duration > 0
        ? " / " + nasheedFmt(kidsAudio.duration) : "");
  });
  ["play","pause"].forEach(function(ev){
    kidsAudio.addEventListener(ev, function(){ if(nasheedCurrent >= 0) nasheedPaint(); });
  });
  kidsAudio.addEventListener("ended", function(){
    if(nasheedCurrent < 0) return;
    awardDone("nasheed-" + nasheedCurrent);
    var btn = kidsView.querySelector('[data-nasheed="' + nasheedCurrent + '"]');
    if(btn){
      var st = btn.querySelector(".kn-state");
      if(st) st.textContent = "خلصتها، خدت نجمة";
      var bar = btn.querySelector(".kn-prog i");
      if(bar) bar.style.width = "100%";
    }
    nasheedCurrent = -1;
    nasheedPaint();
  });
}

/* ---------- أسماء الله الحسنى للأطفال ---------- */
var KIDS_ASMA = [
["الرحمن","اللي رحمته واسعة وبتوصل لكل خلقه."],
["الرحيم","اللي بيرحم عباده المؤمنين رحمة خاصة."],
["الملك","الملك الحقيقي لكل شيء في الدنيا والآخرة."],
["القدوس","الطاهر المنزه عن كل نقص."],
["السلام","اللي بيسلم عباده من كل شر وأذى."],
["المؤمن","اللي بيأمن عباده وبيصدق وعده."],
["المهيمن","الرقيب الحافظ على كل شيء."],
["العزيز","القوي الغالب اللي محدش يقدر عليه."],
["الجبار","اللي بيجبر الكسير وبيصلح أحوال عباده."],
["المتكبر","العظيم المتعالي عن صفات الخلق."],
["الخالق","اللي خلق كل شيء من العدم."],
["البارئ","اللي خلق الخلق من غير مثال سابق."],
["المصور","اللي صور الخلق في أجمل صورة."],
["الغفار","اللي بيغفر ذنوب عباده مهما كترت."],
["القهار","الغالب لكل شيء بقدرته."],
["الوهاب","اللي بيدي العطايا الكتير من غير مقابل."],
["الرزاق","اللي بيرزق كل مخلوق رزقه."],
["الفتاح","اللي بيفتح أبواب الرحمة والرزق لعباده."],
["العليم","اللي يعلم كل شيء، الظاهر والخفي."],
["القابض","اللي بيضيق الرزق على من يشاء بحكمته."],
["الباسط","اللي بيوسع الرزق على من يشاء."],
["الخافض","اللي بيخفض المتكبرين الظالمين."],
["الرافع","اللي بيرفع المؤمنين الطائعين درجات."],
["المعز","اللي بيدي العزة لمن يشاء."],
["المذل","اللي بيذل من يشاء بعدله."],
["السميع","اللي يسمع كل شيء، حتى دعاءنا الخفي."],
["البصير","اللي يشوف كل شيء، حتى في الضلمة."],
["الحكم","العدل اللي بيحكم بين عباده بالحق."],
["العدل","المنزه عن الظلم، عدله كامل."],
["اللطيف","اللي بيلطف بعباده ويرفق بيهم."],
["الخبير","اللي يعلم بواطن الأمور وخفاياها."],
["الحليم","اللي ما بيعجلش بالعقوبة ويدي فرصة للتوبة."],
["العظيم","العظيم في ذاته وصفاته وأفعاله."],
["الغفور","اللي بيستر ذنوب عباده وبيغفرها."],
["الشكور","اللي بيجازي على العمل القليل بالثواب الكتير."],
["العلي","المتعالي فوق كل خلقه."],
["الكبير","الأكبر من كل شيء."],
["الحفيظ","اللي بيحفظ السماوات والأرض وكل شيء."],
["المقيت","اللي بيوصل لكل مخلوق رزقه وقوته."],
["الحسيب","الكافي عباده، والمحاسب لهم يوم القيامة."],
["الجليل","العظيم الجليل صاحب الكمال."],
["الكريم","اللي بيدي من غير ما يطلب مقابل."],
["الرقيب","اللي شايف كل شيء وما بيغيبش عنه شيء."],
["المجيب","اللي بيستجيب دعاء اللي يدعيه."],
["الواسع","اللي وسع كل شيء رحمة وعلمًا."],
["الحكيم","اللي بيحط كل شيء في مكانه الصح."],
["الودود","اللي بيحب عباده الصالحين وبيحبوه."],
["المجيد","الشريف العظيم الكريم."],
["الباعث","اللي بيبعث الناس يوم القيامة للحساب."],
["الشهيد","الحاضر اللي ما بيغيبش عنه شيء."],
["الحق","الثابت اللي وجوده حق لا شك فيه."],
["الوكيل","اللي بنتوكل عليه في كل أمورنا."],
["القوي","كامل القوة، ما بيعجزوش شيء."],
["المتين","شديد القوة الثابت."],
["الولي","الناصر الحافظ لعباده المؤمنين."],
["الحميد","المستحق للحمد والثناء دايمًا."],
["المحصي","اللي أحصى كل شيء وعدّه."],
["المبدئ","اللي بدأ الخلق أول مرة."],
["المعيد","اللي بيعيد الخلق بعد الموت."],
["المحيي","اللي بيحيي الموتى وبيهب الحياة."],
["المميت","اللي كتب الموت على كل مخلوق."],
["الحي","الحي دايمًا، لا يموت أبدًا."],
["القيوم","القائم بنفسه، والقائم على تدبير كل شيء."],
["الواجد","الغني اللي ما يحتاجش لحد."],
["الماجد","الشريف الكريم العظيم."],
["الواحد","الواحد الأحد، لا شريك له."],
["الأحد","المنفرد بالكمال، لا مثيل له ولا شريك."],
["الصمد","اللي كل الخلق يحتاجوه وهو ما يحتاجش لحد."],
["القادر","كامل القدرة على كل شيء."],
["المقتدر","تام القدرة، لا يمتنع عليه شيء."],
["المقدم","اللي بيقدم من يشاء بحكمته."],
["المؤخر","اللي بيؤخر من يشاء بحكمته."],
["الأول","اللي كان قبل كل شيء."],
["الآخر","اللي بيبقى بعد كل شيء."],
["الظاهر","الظاهر بآياته فوق كل شيء."],
["الباطن","اللي ما فيش شيء أقرب منه لعباده."],
["الوالي","المالك المدبر لأمور الخلق كلها."],
["المتعالي","المنزه المتعالي عن كل نقص."],
["البر","اللطيف بعباده، المحسن إليهم."],
["التواب","اللي بيقبل توبة عباده مهما رجعوا."],
["المنتقم","اللي بينتقم من الظالمين بعدله."],
["العفو","اللي بيعفو عن الذنوب ويمحوها."],
["الرؤوف","شديد الرحمة والرأفة بعباده."],
["مالك الملك","اللي الملك كله بيده، يديه لمن يشاء."],
["ذو الجلال والإكرام","صاحب العظمة والكرم والفضل."],
["المقسط","العدل اللي بينصف المظلوم."],
["الجامع","اللي بيجمع الناس ليوم القيامة."],
["الغني","الغني عن كل الخلق."],
["المغني","اللي بيغني من يشاء من عباده."],
["المانع","اللي بيمنع العطاء عمن يشاء بحكمته."],
["الضار","اللي بيقدر الضر على من يشاء بعدله."],
["النافع","اللي بيقدر النفع لمن يشاء."],
["النور","نور السماوات والأرض وهادي أهلها."],
["الهادي","اللي بيهدي عباده للطريق الصح."],
["البديع","اللي خلق كل شيء على غير مثال."],
["الباقي","الباقي دايمًا بعد فناء كل شيء."],
["الوارث","اللي بيرث الأرض ومن عليها."],
["الرشيد","اللي بيرشد الخلق لمصالحهم."],
["الصبور","اللي ما بيعجلش بعقوبة العاصين."]
];
function kidsAsma(){
  stopKidsAudio();
  var html = kidsBack("لأطفال متاب") +
    '<h3 class="kids-h">أسماء الله الحسنى</h3>' +
    '<p class="kids-new-sub">أسماء الله الحسنى التسعة والتسعون ومعنى كل اسم ببساطة.</p>' +
    '<div class="kids-asma-grid">';
  KIDS_ASMA.forEach(function(a, i){
    html += '<div class="kids-asma">' +
      '<span class="ka-num">' + ar(i + 1) + '</span>' +
      '<b>' + a[0] + '</b><span class="ka-mean">' + a[1] + '</span></div>';
  });
  html += '</div>';
  kidsView.innerHTML = html;
  bindBack(kidsHome);
}

/* ---------- قصص الأنبياء للأطفال ---------- */
var KIDS_STORIES = [
"خلق الله سيدنا آدم من طين، ونفخ فيه من روحه، وعلّمه أسماء كل شيء. عاش آدم وحواء في الجنة، وحذّرهما الله من شجرة واحدة. وسوس لهما الشيطان فأكلا منها، فتابا إلى الله فغفر لهما. نزل آدم إلى الأرض وصار أبو البشر كلهم، وعلّم أولاده عبادة الله وحده.",
"سيدنا إدريس كان نبيًا صالحًا يحب العلم، وكان أول من كتب بالقلم وعلّم الناس الكتابة والحساب. كان خياطًا يعمل بيده ويأكل من كسبه، وكان كثير العبادة والذكر. رفعه الله مكانًا عليًا جزاء صلاحه وعبادته.",
"سيدنا نوح دعا قومه لعبادة الله وحده سنين طويلة، فلم يؤمن معه إلا قليل. أمره الله أن يبني سفينة كبيرة، فبناها وهو يدعو قومه. جاء الطوفان فغرق الكافرون، ونجا نوح ومن آمن معه في السفينة. تعلمنا من قصته الصبر وعدم اليأس من دعوة الناس للخير.",
"سيدنا هود أرسله الله إلى قوم عاد، وكانوا أقوياء يبنون بيوتًا عظيمة ويتكبرون على الناس. دعاهم هود إلى عبادة الله وترك الظلم، فكذبوه وسخروا منه. أرسل الله عليهم ريحًا شديدة أهلكتهم، ونجا هود ومن آمن معه. تعلمنا أن القوة الحقيقية في طاعة الله لا في التكبر.",
"سيدنا صالح أرسله الله إلى قوم ثمود، وكانوا ينحتون بيوتهم في الجبال. طلبوا منه معجزة، فأخرج الله لهم ناقة عظيمة من الصخر، وأمرهم ألا يؤذوها. لكنهم عقروا الناقة وكذبوا صالحًا، فأخذتهم الصيحة فهلكوا، ونجا صالح والمؤمنون. تعلمنا أن نطيع الله ولا نؤذي خلقه.",
"سيدنا إبراهيم خليل الله، كان وهو صغير يفكر: من خلق الشمس والقمر؟ فعرف أن الله هو الخالق وحده. كسر الأصنام التي كان قومه يعبدونها، فألقوه في النار، فجعلها الله بردًا وسلامًا عليه. بنى إبراهيم وابنه إسماعيل الكعبة، ودعا الناس للحج. تعلمنا الشجاعة في قول الحق والتوكل على الله.",
"سيدنا لوط دعا قومه إلى ترك الأعمال القبيحة والرجوع إلى الله، فلم يستجيبوا له وأصروا على معصيتهم. أرسل الله الملائكة إلى لوط فخرج هو وأهله المؤمنون من القرية ليلًا، ثم عذب الله قومه وقلب قريتهم. تعلمنا أن نبتعد عن المعاصي ونتمسك بالطاعة.",
"سيدنا إسماعيل ابن إبراهيم عليهما السلام، كان صابرًا مطيعًا. لما أمر الله أباه أن يذبحه في المنام، قال إسماعيل: افعل ما تؤمر يا أبي ستجدني صابرًا. ففداه الله بكبش عظيم. ساعد إسماعيل أباه في بناء الكعبة، وكان صادق الوعد. تعلمنا طاعة الله وبر الوالدين.",
"سيدنا إسحاق ابن إبراهيم وسارة، بشّرت الملائكة أمه به وهي عجوز. كان نبيًا كريمًا مطيعًا لله، ودعا قومه إلى عبادة الله وحده. رزقه الله بولدين، يعقوب والعيص. تعلمنا أن الله قادر على كل شيء، وأن الدعاء لا يضيع عند الله.",
"سيدنا يعقوب ابن إسحاق، كان يحب أولاده ويدعو لهم بالخير. فقد ابنه يوسف سنين طويلة فصبر صبرًا جميلًا ولم ييأس من رحمة الله. في النهاية جمع الله شمله بيوسف وبأولاده كلهم. تعلمنا الصبر الجميل وحسن الظن بالله.",
"سيدنا يوسف رأى في المنام أحد عشر كوكبًا والشمس والقمر يسجدون له. حسده إخوته وألقوه في البئر، فأخذه مسافرون وباعوه في مصر. صبر يوسف على السجن والظلم، وعلّمه الله تفسير الأحلام، فصار عزيز مصر وخزائنها بيده. عفا يوسف عن إخوته وقال: لا تثريب عليكم اليوم. تعلمنا العفو والصبر وأن الله يجازي المحسنين.",
"سيدنا أيوب ابتلاه الله بمرض طويل وفقد ماله وأولاده، فصبر ولم يشتكِ إلا إلى الله. دعا أيوب ربه: أني مسني الضر وأنت أرحم الراحمين. فشفاه الله ورد إليه صحته وأهله وماله. تعلمنا الصبر عند المرض والشدة، وأن الفرج قريب لمن يصبر ويدعو.",
"سيدنا شعيب أرسله الله إلى أهل مدين، وكانوا يغشون في الميزان وينقصون حقوق الناس. دعاهم شعيب إلى عبادة الله والعدل في البيع والشراء، فكذبوه وهددوه. أهلكهم الله بالرجفة والصيحة، ونجا شعيب والمؤمنون. تعلمنا الأمانة والصدق في التعامل مع الناس.",
"سيدنا موسى كليم الله، ألقته أمه في النهر وهو رضيع خوفًا من فرعون، فربّاه الله في قصر فرعون نفسه. كلّمه الله عند جبل الطور وأعطاه العصا التي صارت ثعبانًا، وشق له البحر فنجا هو وبنو إسرائيل وغرق فرعون. أنزل الله عليه التوراة. تعلمنا أن الله يحفظ من يتوكل عليه وينصر الحق.",
"سيدنا هارون أخو موسى، كان فصيح الكلام، فدعا موسى ربه أن يجعله وزيرًا يعينه في دعوة فرعون. ذهب هارون مع موسى إلى فرعون يدعوانه إلى الله. كان هارون حليمًا رحيمًا بقومه. تعلمنا أن نساعد إخوتنا ونقف جنبهم في الخير.",
"سيدنا ذو الكفل كان نبيًا صالحًا صبورًا، تكفّل أن يحكم بين الناس بالعدل ويصوم النهار ويقوم الليل فوفّى بما وعد. كان أمينًا حسن الخلق، فمدحه الله في القرآن مع الصابرين الأخيار. تعلمنا الوفاء بالوعد والصبر على الطاعة.",
"سيدنا داود كان نبيًا وملكًا عادلًا، آتاه الله الزبور وصوتًا جميلًا كانت الجبال والطير تسبح معه. قتل داود وهو شاب جالوت الجبار بحجر صغير لأنه توكل على الله. كان يصنع الدروع بيده ويأكل من كسبه. تعلمنا الشجاعة والتوكل وأن الله ينصر من يثق به.",
"سيدنا سليمان ابن داود، آتاه الله ملكًا عظيمًا وعلّمه كلام الطير والحيوان، وسخّر له الجن والريح. جاءه الهدهد بخبر ملكة سبأ، فدعاها إلى الإسلام فأسلمت. كان سليمان يشكر الله على نعمه دايمًا. تعلمنا شكر الله على النعم واستعمالها في الخير.",
"سيدنا إلياس دعا قومه إلى عبادة الله وترك عبادة صنم اسمه بعل. كذبه أكثر قومه، فصبر على دعوتهم ولم ييأس. مدح الله إلياس في القرآن وجعله من عباده المؤمنين. تعلمنا الثبات على الحق حتى لو خالفنا أكثر الناس.",
"سيدنا اليسع كان تلميذ إلياس وواصل دعوة قومه بعده إلى عبادة الله. كان نبيًا صالحًا صبورًا، وذكره الله في القرآن مع الأخيار. تعلمنا أن نكمل عمل الخير الذي بدأه من قبلنا.",
"سيدنا يونس دعا قومه في نينوى فلم يستجيبوا، فتركهم غاضبًا وركب سفينة. هاج البحر فألقوه في الماء فابتلعه حوت عظيم. دعا يونس في بطن الحوت: لا إله إلا أنت سبحانك إني كنت من الظالمين، فنجاه الله. رجع يونس إلى قومه فآمنوا كلهم. تعلمنا أن دعاء الله ينجينا من كل كرب.",
"سيدنا زكريا كان نبيًا صالحًا يكفل مريم عليها السلام، وكان شيخًا كبيرًا لم يرزق بولد. دعا ربه سرًا أن يهبه ذرية طيبة، فبشّرته الملائكة بيحيى. تعلمنا ألا نيأس من الدعاء، فالله قادر على كل شيء.",
"سيدنا يحيى ابن زكريا، آتاه الله الحكمة وهو صغير، وكان طاهرًا زاهدًا يحب الخير ويأمر الناس بالطاعة. كان بارًا بوالديه ولم يكن متكبرًا ولا عاصيًا. تعلمنا حب القرآن والطاعة من الصغر وبر الوالدين.",
"سيدنا عيسى ابن مريم، خلقه الله بكلمة كن من غير أب، وتكلم وهو رضيع في المهد دفاعًا عن أمه. أيده الله بمعجزات: كان يشفي المرضى بإذن الله ويحيي الموتى بإذن الله. دعا عيسى الناس إلى عبادة الله وحده، وأنزل الله عليه الإنجيل. تعلمنا أن الله قادر على كل شيء.",
"سيدنا محمد صلى الله عليه وسلم خاتم الأنبياء والرسل، أرسله الله رحمة للعالمين. كان صادقًا أمينًا منذ صغره، ودعا الناس إلى عبادة الله وحده والأخلاق الحسنة. صبر على الأذى وهاجر إلى المدينة وبنى مجتمعًا قائمًا على العدل والمحبة. أنزل الله عليه القرآن. تعلمنا من سيرته الصدق والأمانة والرحمة بالناس كلهم."
];
function kidsStories(){
  stopKidsAudio();
  var html = kidsBack("لأطفال متاب") +
    '<h3 class="kids-h">قصص الأنبياء</h3>' +
    '<p class="kids-new-sub">اختار نبي واقرأ قصته القصيرة، ولما تخلصها خد نجمة.</p>' +
    '<div class="kids-stories-grid">';
  KIDS_PROPHETS.forEach(function(p, i){
    var done = !!stars.done["story-" + i];
    html += '<button class="kids-story-btn" type="button" data-story="' + i + '">' +
      (done ? '<span class="ksb-star">' + STAR + '</span>' : '') +
      '<b>' + p[0] + '</b><span>' + (i < 24 ? "عليه السلام" : "صلى الله عليه وسلم") + '</span></button>';
  });
  html += '</div>';
  kidsView.innerHTML = html;
  bindBack(kidsHome);
  kidsView.querySelectorAll("[data-story]").forEach(function(btn){
    btn.addEventListener("click", function(){ kidsStory(+btn.getAttribute("data-story")); });
  });
}
function kidsStory(i){
  stopKidsAudio();
  var art = (window.KIDS_ART && KIDS_ART.prophets) || [];
  kidsView.innerHTML = kidsBack("لأطفال متاب") +
    '<h3 class="kids-h">قصص الأنبياء</h3>' +
    '<div class="kids-story-card">' +
    (art[i] ? '<img class="kids-story-img" src="' + art[i] + '" alt="" aria-hidden="true">' : '') +
    '<h4>قصة سيدنا ' + KIDS_PROPHETS[i][0] + '</h4>' +
    '<span class="kids-peace">' + (i < 24 ? "عليه السلام" : "صلى الله عليه وسلم") + '</span>' +
    '<p>' + KIDS_STORIES[i] + '</p>' +
    '<div class="kids-actions">' +
    '<button class="kids-btn primary" type="button" id="storyDone">خلصت القصة</button>' +
    '<button class="kids-btn" type="button" id="storyList">رجوع للقصص</button>' +
    '</div></div>';
  bindBack(kidsHome);
  $id("storyList").addEventListener("click", kidsStories);
  $id("storyDone").addEventListener("click", function(){
    awardDone("story-" + i);
    kidsView.innerHTML = '<div class="kids-celebrate"><div class="kc-star">' + STAR + '</div>' +
      '<h3>أحسنت يا بطل</h3><p>خلصت قصة سيدنا ' + KIDS_PROPHETS[i][0] +
      ' — نجومك بقت ' + ar(starTotal()) + '</p>' +
      '<div class="kids-actions">' +
      '<button class="kids-btn primary" type="button" id="storyMore">قصة تانية</button>' +
      '<button class="kids-btn" type="button" id="storyHome">الرجوع للقائمة الرئيسية</button>' +
      '</div></div>';
    $id("storyMore").addEventListener("click", kidsStories);
    $id("storyHome").addEventListener("click", kidsHome);
  });
}

/* ---------- لعبة أسئلة دينية للأطفال ---------- */
var KIDS_QUIZ = [
["كام عدد أركان الإسلام؟",["أربعة","خمسة","ستة"],1],
["أول سورة في القرآن الكريم هي سورة…",["البقرة","الفاتحة","الإخلاص"],1],
["كام عدد الصلوات المفروضة في اليوم؟",["ثلاث صلوات","أربع صلوات","خمس صلوات"],2],
["من هو أول الأنبياء؟",["سيدنا نوح","سيدنا آدم","سيدنا إبراهيم"],1],
["في أي شهر بنصوم؟",["شعبان","رمضان","محرم"],1],
["من هو النبي اللي بنى السفينة؟",["سيدنا هود","سيدنا صالح","سيدنا نوح"],2],
["إيه أول حاجة بنعملها قبل الصلاة؟",["الوضوء","النوم","الأكل"],0],
["كام عدد سور القرآن الكريم؟",["١٠٠ سورة","١١٤ سورة","١٢٠ سورة"],1],
["من هو خاتم الأنبياء والرسل؟",["سيدنا عيسى","سيدنا موسى","سيدنا محمد صلى الله عليه وسلم"],2],
["أطول سورة في القرآن هي سورة…",["آل عمران","البقرة","النساء"],1],
["من هو النبي اللي ابتلعه الحوت؟",["سيدنا يونس","سيدنا يوسف","سيدنا أيوب"],0],
["إيه اسم الملك اللي بينزل بالوحي على الأنبياء؟",["ميكائيل","جبريل","إسرافيل"],1],
["في أي مدينة اتولد سيدنا محمد صلى الله عليه وسلم؟",["المدينة المنورة","مكة المكرمة","الطائف"],1],
["كام عدد أسماء الله الحسنى؟",["٩٠ اسم","٩٩ اسم","١٠٠ اسم"],1],
["من هو النبي اللي كلمه الله؟",["سيدنا موسى","سيدنا داود","سيدنا سليمان"],0]
];
/* صوت الإجابة في اللعبة: نغمة فرحة طالعة للصح، ونغمة هادية
   نازلة للغلط، متولدة في مكانها وقصيرة وهادية. */
var kidsQuizCtx = null;
function kidsQuizSound(right){
  try{
    var AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return;
    if(!kidsQuizCtx) kidsQuizCtx = new AC();
    if(kidsQuizCtx.state === "suspended") kidsQuizCtx.resume();
    var t = kidsQuizCtx.currentTime;
    function tone(freq, at, dur, vol){
      var o = kidsQuizCtx.createOscillator(), g = kidsQuizCtx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(freq, at);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(vol, at + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      o.connect(g); g.connect(kidsQuizCtx.destination);
      o.start(at); o.stop(at + dur + 0.05);
    }
    if(right){
      tone(659.25, t, 0.3, 0.12);
      tone(783.99, t + 0.11, 0.3, 0.12);
      tone(1046.5, t + 0.22, 0.5, 0.13);
    }else{
      tone(329.63, t, 0.32, 0.1);
      tone(261.63, t + 0.16, 0.45, 0.1);
    }
  }catch(e){}
}
function kidsQuiz(){
  stopKidsAudio();
  var i = 0, score = 0, answered = false;
  function render(){
    answered = false;
    var q = KIDS_QUIZ[i];
    var html = kidsBack("لأطفال متاب") +
      '<h3 class="kids-h">لعبة أسئلة دينية</h3>' +
      '<div class="kids-quiz-card">' +
      '<span class="kstep-num">سؤال ' + ar(i + 1) + ' من ' + ar(KIDS_QUIZ.length) +
      ' — نجومك في اللعبة: ' + ar(score) + '</span>' +
      '<h4>' + q[0] + '</h4><div class="kids-quiz-opts">';
    q[1].forEach(function(opt, j){
      html += '<button class="kids-quiz-opt" type="button" data-opt="' + j + '">' + opt + '</button>';
    });
    html += '</div><p class="kids-quiz-msg" id="quizMsg"></p>' +
      '<div class="kids-actions" id="quizNextWrap" hidden>' +
      '<button class="kids-btn primary" type="button" id="quizNext">' +
      (i < KIDS_QUIZ.length - 1 ? "السؤال اللي بعده" : "شوف النتيجة") +
      '</button></div></div>';
    kidsView.innerHTML = html;
    bindBack(kidsHome);
    kidsView.querySelectorAll("[data-opt]").forEach(function(btn){
      btn.addEventListener("click", function(){
        if(answered) return;
        answered = true;
        var pick = +btn.getAttribute("data-opt"), right = q[2];
        kidsView.querySelectorAll("[data-opt]").forEach(function(b){
          var j = +b.getAttribute("data-opt");
          b.disabled = true;
          if(j === right) b.classList.add("right");
          else if(j === pick) b.classList.add("wrong");
        });
        var msg = $id("quizMsg");
        kidsQuizSound(pick === right);
        if(pick === right){
          score++;
          awardDone("quiz-" + i);
          msg.textContent = "إجابة صح، أحسنت يا بطل، خدت نجمة";
          msg.className = "kids-quiz-msg ok";
        } else {
          msg.textContent = "مش صح، الإجابة الصح هي: " + q[1][right];
          msg.className = "kids-quiz-msg bad";
        }
        $id("quizNextWrap").hidden = false;
        $id("quizNext").addEventListener("click", function(){
          if(i < KIDS_QUIZ.length - 1){ i++; render(); }
          else finish();
        });
      });
    });
  }
  function finish(){
    var praise = score === KIDS_QUIZ.length ? "ممتاز، جاوبت كل الأسئلة صح"
      : score >= 10 ? "رائع، معلوماتك الدينية جميلة"
      : score >= 5 ? "كويس، كمّل تعلم وهتبقى أحسن"
      : "محاولة حلوة، العب تاني وهتتعلم أكتر";
    kidsView.innerHTML = '<div class="kids-celebrate"><div class="kc-star">' + STAR + '</div>' +
      '<h3>نتيجتك: ' + ar(score) + ' من ' + ar(KIDS_QUIZ.length) + '</h3>' +
      '<p>' + praise + ' — نجومك كلها بقت ' + ar(starTotal()) + '</p>' +
      '<div class="kids-actions">' +
      '<button class="kids-btn primary" type="button" id="quizAgain">العب تاني</button>' +
      '<button class="kids-btn" type="button" id="quizHome">الرجوع للقائمة الرئيسية</button>' +
      '</div></div>';
    $id("quizAgain").addEventListener("click", kidsQuiz);
    $id("quizHome").addEventListener("click", kidsHome);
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

/* Put the realistic symbol beside the section name inside each
   Kids activity too, whenever a heading is rendered. */
if(kidsView && window.MutationObserver){
  var decorateKidsHeading = function(){
    var h = kidsView.querySelector(".kids-h");
    if(!h || h.querySelector(".kids-sec-icon")) return;
    var icon = kidsIconFor(h.textContent.trim());
    if(!icon) return;
    var span = document.createElement("span");
    span.className = "kids-sec-icon kids-sec-icon-h";
    span.innerHTML = icon;
    h.insertBefore(span, h.firstChild);
    h.classList.add("kids-h-icon");
  };
  new MutationObserver(decorateKidsHeading).observe(kidsView, {childList:true});
}
/* Realistic main-section icons from the poster Hamed sent
   (26 Dec 2026), beside each section name in the tabs strip. */
(function(){
  var icons = window.KIDS_ART && KIDS_ART.mainIcons;
  if(!icons) return;
  var map = {"tab-prayer":"prayer","tab-calendar":"calendar","tab-dhikr":"dhikr",
    "tab-quran":"quran","tab-kids":"kids","tab-hadith":"hadith",
    "tab-ruqyah":"ruqyah","tab-qibla":"qibla","tab-khatma":"khatma",
    "tab-sadaqah":"sadaqah"};
  Object.keys(map).forEach(function(id){
    var tab = $id(id), src = icons[map[id]];
    if(!tab || !src) return;
    var svg = tab.querySelector("svg.sec-icon");
    if(!svg) return;
    var img = document.createElement("img");
    img.className = "sec-icon"; img.src = src; img.alt = "";
    img.setAttribute("aria-hidden","true");
    svg.replaceWith(img);
  });
})();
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
/* خزّن الأناشيد على الجهاز من أول ما الموقع يفتح */
setTimeout(nasheedCacheAll, 1200);
})();
