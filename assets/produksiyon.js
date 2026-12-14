/* Prodüksiyon sayfası: vitrin (türler), galeri filtresi, "Hangi video size uygun?" testi */
(function () {
  var az = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]; }); }
  var WA = "905383132651";
  var wa = function (t) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(t); };

  /* ---------- Vitrin ---------- */
  var TUR = [];
  try { TUR = JSON.parse($("#pvData").textContent); } catch (e) {}
  var cur = 0, busy = false;
  var cards = $$(".pv-card"), bgs = $$(".pv-bgp");
  function setPanel(t) {
    $("#pvType").textContent = t.ad; $("#pvDesc").textContent = t.metin;
    $("#pvPrice").textContent = t.fiyat;
    $("#pvBirim").textContent = (t.birim ? t.birim.charAt(0).toUpperCase() + t.birim.slice(1) + " · " : "") + "KDV hariç";
    $("#pvDahil").innerHTML = t.dahil.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
    var go = $("#pvGo"); go.setAttribute("data-not", "İlgilendiğim tür: " + t.ad); go.setAttribute("data-tur", t.id);
    $("#pvCount").textContent = String(cur + 1).padStart(2, "0") + " / " + String(TUR.length).padStart(2, "0");
  }
  function git(i, yon) {
    if (!TUR.length) return;
    i = (i + TUR.length) % TUR.length;
    if (busy || i === cur) return;
    var eski = cards[cur], yeni = cards[i];
    bgs[cur].classList.remove("on"); bgs[i].classList.add("on");
    cur = i; setPanel(TUR[i]);
    if (!window.gsap || az) { cards.forEach(function (c) { c.classList.toggle("on", c === yeni); }); return; }
    busy = true;
    gsap.timeline({onComplete: function () { eski.classList.remove("on"); gsap.set([eski, yeni], {clearProps: "all"}); busy = false; }})
      .add(function () { yeni.classList.add("on"); })
      .fromTo(yeni, {xPercent: 40 * yon, rotate: 6 * yon, opacity: 0}, {xPercent: 0, rotate: 0, opacity: 1, duration: .7, ease: "power3.out"}, 0)
      .to(eski, {xPercent: -40 * yon, rotate: -6 * yon, opacity: 0, duration: .55, ease: "power3.in"}, 0)
      .fromTo(["#pvType", "#pvDesc", "#pvPrice", "#pvDahil"], {y: 10, opacity: 0}, {y: 0, opacity: 1, duration: .45, stagger: .05, ease: "power2.out"}, .15);
  }
  if ($("#pvPrev")) {
    $("#pvPrev").addEventListener("click", function () { git(cur - 1, -1); });
    $("#pvNext").addEventListener("click", function () { git(cur + 1, 1); });
    var sx = null, st = $(".pv-stage");
    st.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, {passive: true});
    st.addEventListener("touchend", function (e) { if (sx == null) return; var d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 40) git(cur + (d < 0 ? 1 : -1), d < 0 ? 1 : -1); sx = null; });
    document.addEventListener("keydown", function (e) {
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || document.querySelector("dialog[open]")) return;
      var r = $("#vitrin").getBoundingClientRect(); if (r.bottom < 100 || r.top > innerHeight * .5) return;
      if (e.key === "ArrowRight") git(cur + 1, 1); else if (e.key === "ArrowLeft") git(cur - 1, -1);
    });
    // "Teklif al" (sol): sağdaki panelin düğmesini tetikler, telefonda panele kaydırır
    $("#pvCta").addEventListener("click", function (e) {
      e.preventDefault(); $("#pvGo").click();
    });
    if (window.gsap && !az) gsap.from(".pv-left > *, .pv-center, .pv-panel", {y: 20, opacity: 0, duration: .7, stagger: .06, ease: "power3.out", delay: .1});
  }

  /* ---------- Galeri ---------- */
  var gal = $("#pvGaleri");
  if (gal) {
    $$(".pv-f").forEach(function (b) {
      b.addEventListener("click", function () {
        $$(".pv-f").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
        var f = b.getAttribute("data-f");
        $$(".pv-gi", gal).forEach(function (g) { g.hidden = !(f === "hepsi" || g.getAttribute("data-tur") === f); });
        var bos = !$$(".pv-gi", gal).some(function (g) { return !g.hidden; });
        var not = $("#pvBos"); if (bos && !not) gal.insertAdjacentHTML("afterend", '<p class="note" id="pvBos">Bu türde örnek yakında eklenecek.</p>'); else if (!bos && not) not.remove();
      });
    });
    gal.addEventListener("click", function (e) {
      var g = e.target.closest(".pv-gi[data-video]"); if (!g || g.querySelector("video")) return;
      var v = document.createElement("video"); v.src = g.getAttribute("data-video"); v.controls = true; v.autoplay = true; v.playsInline = true;
      g.querySelector("img").replaceWith(v); var p = g.querySelector(".pv-play"); if (p) p.remove();
    });
  }

  /* ---------- Test: Hangi video size uygun? ---------- */
  var kok = $("#videoTest");
  if (!kok) return;
  // T = tanıtım filmi, R = Reels, P = röportaj / podcast, E = etkinlik. 1. soru ×2.
  var AD = {T: "Tanıtım ve reklam filmi", R: "Reels ve sosyal medya videosu", P: "Röportaj ve podcast", E: "Etkinlik çekimi"};
  var TURID = {T: "tanitim", R: "reels", P: "roportaj", E: "roportaj"};
  var ACIK = {
    T: "Markanızı ya da mekânınızı uzun süre kullanabileceğiniz, sinematik bir filmle anlatır; web sitesi, sunum ve reklamlarda güven verir.",
    R: "Akışta dikkat çeken kısa dikey videolarla düzenli içerik üretir; etkileşim ve takipçi kazandırır.",
    P: "Uzmanlığınızı kamera karşısında, sohbet havasında anlatır; güven ve otorite oluşturur.",
    E: "Organizasyonunuzun atmosferini özet bir videoyla saklar; sonraki etkinlikler için de tanıtım malzemesi olur."
  };
  var SIRA = "TRPE";
  var Q = [
    ["Videoyu en çok nerede kullanacaksınız?", [["Web sitesi, YouTube veya sunumlarda", "T"], ["Instagram ve TikTok'ta", "R"], ["YouTube kanalında veya podcast platformlarında", "P"], ["Etkinlik sonrası paylaşımda ve arşivde", "E"]]],
    ["Videoda ne anlatılacak?", [["Markanın, mekânın ya da ürünün hikâyesi", "T"], ["Kısa, akılda kalan tek bir mesaj", "R"], ["Bir kişinin bilgisi ve deneyimi", "P"], ["Bir günün ya da organizasyonun atmosferi", "E"]]],
    ["İdeal video uzunluğu nedir?", [["1–3 dakika", "T"], ["15–60 saniye", "R"], ["10 dakika ve üzeri", "P"], ["2–5 dakikalık özet", "E"]]],
    ["Kamera karşısına kim geçecek?", [["Kimse, mekân ve ürün konuşsun", "T"], ["Biz ya da bir içerik üreticisi, samimi bir dille", "R"], ["Bir uzman veya konuk, sohbet ederek", "P"], ["Katılımcılar ve konuşmacılar", "E"]]],
    ["Ne sıklıkla içerik istiyorsunuz?", [["Bir kerelik, uzun süre kullanılacak", "T"], ["Her hafta ya da her ay düzenli", "R"], ["Bölüm bölüm bir seri olarak", "P"], ["Belirli bir tarihte, tek seferlik", "E"]]],
    ["Videonun ana amacı nedir?", [["Güven ve prestij", "T"], ["Etkileşim ve takipçi", "R"], ["Uzmanlığımızı göstermek", "P"], ["Organizasyonu duyurmak ve hatırlatmak", "E"]]],
    ["Çekim nerede olacak?", [["İşletmemizde, birkaç farklı alanda", "T"], ["Günlük akışın içinde, mağazada ya da sokakta", "R"], ["Stüdyoda ya da sessiz bir odada", "P"], ["Salonda, açık havada, organizasyon alanında", "E"]]],
    ["Ses nasıl olsun?", [["Müzik ve seslendirme", "T"], ["Trend bir ses ve altyazı", "R"], ["Net bir konuşma sesi", "P"], ["Ortam sesi ve müzik", "E"]]]
  ];
  var N = Q.length;
  function puanla(c) {
    var p = {T: 0, R: 0, P: 0, E: 0};
    c.forEach(function (k, i) { if (k == null) return; Q[i][1][k][1].split("").forEach(function (x) { p[x] += i === 0 ? 2 : 1; }); });
    var on = c[0] != null ? Q[0][1][c[0]][1] : "";
    var s = SIRA.split("").sort(function (a, b) { if (p[b] !== p[a]) return p[b] - p[a]; var ai = on.indexOf(a), bi = on.indexOf(b); if ((ai > -1) !== (bi > -1)) return ai > -1 ? -1 : 1; return SIRA.indexOf(a) - SIRA.indexOf(b); });
    return {puan: p, ana: s[0], destek: s[1]};
  }
  window.videoPuanla = puanla;
  var cev = [], i = 0;
  function bas() {
    kok.innerHTML = '<div class="kt-kart kt-giris"><p class="kt-ust">8 soru · yaklaşık 1 dakika</p><p class="kt-acik">Sorular tek tek gelir; her soruda size en yakın şıkkı seçin. Sonunda size en uygun prodüksiyon türünü ve başlangıç fiyatını görürsünüz.</p><button type="button" class="kt-basla">Teste başla</button></div>';
  }
  function soru(odak) {
    var q = Q[i];
    kok.innerHTML = '<div class="kt-kart"><div class="kt-ilerleme"><div class="kt-ust"><span>Video testi</span><b>' + (i + 1) + ' / ' + N + '</b></div>' +
      '<div class="kt-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + N + '" aria-valuenow="' + i + '" aria-label="İlerleme"><i style="width:' + (i / N * 100) + '%"></i></div></div>' +
      '<fieldset class="kt-soru"><legend tabindex="-1">' + esc(q[0]) + '</legend><div class="kt-siklar">' +
      q[1].map(function (s, k) { return '<button type="button" class="kt-sik" data-k="' + k + '" aria-pressed="' + (cev[i] === k) + '">' + esc(s[0]) + '</button>'; }).join("") +
      '</div></fieldset><div class="kt-alt"><button type="button" class="kt-geri"' + (i === 0 ? " disabled" : "") + '>← Geri</button></div></div>';
    if (window.gsap && !az) gsap.from($(".kt-soru", kok), {x: 24, opacity: 0, duration: .35, ease: "power2.out"});
    if (odak) { var y = kok.getBoundingClientRect().top; if (y < 60 || y > innerHeight * .5) (window.lenis ? lenis.scrollTo(kok, {offset: -90}) : kok.scrollIntoView({block: "start"})); $("legend", kok).focus({preventScroll: true}); }
  }
  function sonuc() {
    var r = puanla(cev), a = r.ana, d = r.destek;
    var t = TUR.filter(function (x) { return x.id === TURID[a]; })[0] || {};
    var msg = "Merhaba Norr Medya, video testinde bana " + AD[a] + " önerildi. Detaylı bilgi almak istiyorum.";
    kok.innerHTML = '<div class="kt-kart kt-sonuc" aria-live="polite"><div class="kt-bar"><i style="width:100%"></i></div>' +
      '<h3 class="kt-bas" tabindex="-1">Size en uygun prodüksiyon: ' + esc(AD[a]) + '</h3>' +
      '<div class="kt-oneri ana"><span>Önerimiz</span><b>' + esc(AD[a]) + '</b><p>' + ACIK[a] + '</p>' +
        (t.fiyat ? '<p class="kt-meta"><span>Başlangıç fiyatı:</span> ' + esc(t.fiyat) + (t.birim ? " (" + esc(t.birim) + ")" : "") + ', KDV hariç</p>' : '') + '</div>' +
      '<div class="kt-oneri"><span>Ayrıca düşünebilirsiniz</span><b>' + esc(AD[d]) + '</b><p>' + ACIK[d] + '</p></div>' +
      '<div class="kt-btn"><a class="btn go" href="' + wa("Merhaba Norr Medya, prodüksiyon hizmeti için teklif almak istiyorum.") + '" target="_blank" rel="noopener" data-not="Video testi sonucu: ' + esc(AD[a]) + '" data-tur="' + TURID[a] + '" data-proje="' + esc(AD[a]) + '">Teklif al</a>' +
      '<a class="btn kt-wa" href="' + wa(msg) + '" target="_blank" rel="noopener" data-formsuz>WhatsApp\'tan yaz</a>' +
      '<button type="button" class="btn kt-tekrar">Testi tekrar çöz</button></div></div>';
    $(".kt-bas", kok).focus({preventScroll: true});
    var y = kok.getBoundingClientRect().top; if (y < 60) (window.lenis ? lenis.scrollTo(kok, {offset: -90}) : kok.scrollIntoView({block: "start"}));
  }
  kok.addEventListener("click", function (e) {
    if (e.target.closest(".kt-basla") || e.target.closest(".kt-tekrar")) { cev = []; i = 0; soru(true); return; }
    var s = e.target.closest(".kt-sik");
    if (s) {
      cev[i] = +s.dataset.k; $$(".kt-sik", kok).forEach(function (b) { b.setAttribute("aria-pressed", b === s); });
      setTimeout(function () { if (i < N - 1) { i++; soru(true); } else sonuc(); }, az ? 0 : 220); return;
    }
    if (e.target.closest(".kt-geri") && i > 0) { i--; soru(true); }
  });
  bas();
})();
