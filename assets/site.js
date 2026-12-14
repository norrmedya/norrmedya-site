/* Norr Medya — tüm sayfalarda ortak davranış:
   üst CTA şeridi, sabit telefon/WhatsApp çubuğu, WhatsApp tıklamasından sonra teşekkür sayfası */
(function () {
  /* İki WhatsApp hattı: sosyal medya + reklam ayrı, prodüksiyon + gayrimenkul ayrı */
  var TEL = "+905383132651", TEL_TXT = "0538 313 26 51", WA = "905383132651";          // prodüksiyon, gayrimenkul
  var TEL2 = "+905059719603", TEL2_TXT = "0505 971 96 03", WA2 = "905059719603";      // sosyal medya, reklam
  var root = document.documentElement, path = location.pathname;
  var isGm = path.indexOf("/gayrimenkul") === 0, isThanks = path.indexOf("/tesekkurler") === 0;
  var isSos = /^\/(sosyal-medya-yonetimi|reklam-yonetimi)\//.test(path), isProd = isGm || path.indexOf("/produksiyon") === 0;
  if (isSos) { TEL = TEL2; TEL_TXT = TEL2_TXT; }
  var wa = function (no, t) { return "https://wa.me/" + no + "?text=" + encodeURIComponent(t); };
  var waIcon = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.7 11.7 0 0 0 4.5 4c1.7.7 2.3.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>';
  var telIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>';

  function store(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function stored(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }

  /* ---- Üst CTA şeridi ---- */
  if (!isThanks && stored("nm-tc") !== "0") {
    var tc = document.createElement("div");
    tc.className = "topcta";
    tc.setAttribute("role", "region");
    tc.setAttribute("aria-label", "Duyuru");
    tc.innerHTML = isGm
      ? '<span class="tc-long">Sosyal medya, reklam ve prodüksiyonda da yanınızdayız. <a href="/hizmetler/">Tüm hizmetlerimiz</a></span><span class="tc-short">Sosyal medya ve reklam için <a href="/hizmetler/">hizmetlerimiz</a></span>'
      : '<span class="tc-long">Gayrimenkul çekimi fiyatınızı 1 dakikada görün. <a href="/gayrimenkul/">Fiyat hesapla</a></span><span class="tc-short">Gayrimenkul çekim fiyatınızı <a href="/gayrimenkul/">hemen hesaplayın</a></span><a class="tc-long" href="tel:' + TEL + '">' + TEL_TXT + '</a>';
    var x = document.createElement("button");
    x.type = "button"; x.className = "tc-x"; x.setAttribute("aria-label", "Duyuruyu kapat"); x.textContent = "×";
    x.addEventListener("click", function () { tc.remove(); root.classList.remove("has-topcta"); store("nm-tc", "0"); });
    tc.appendChild(x);
    document.body.prepend(tc);
    root.classList.add("has-topcta");
    var hideAt = 160;
    addEventListener("scroll", function () { root.classList.toggle("tc-hide", scrollY > hideAt); }, { passive: true });
  }

  /* ---- Sabit telefon / WhatsApp ---- */
  if (!isThanks) {
    var cb = document.createElement("div");
    cb.className = "callbar";
    cb.innerHTML =
      '<a class="cb-tel" href="tel:' + TEL + '" aria-label="Telefonla ara: ' + TEL_TXT + '">' + telIcon + '<span>Ara</span></a>' +
      (isSos || isProd
        ? '<a class="cb-wa" href="' + (isSos ? wa(WA2, "Merhaba Norr Medya, sosyal medya ve reklam hizmetleriniz için bilgi almak istiyorum.")
            : wa(WA, isGm ? "Merhaba Norr Medya, gayrimenkul çekimi için bilgi almak istiyorum." : "Merhaba Norr Medya, prodüksiyon hizmeti için bilgi almak istiyorum.")) + '" target="_blank" rel="noopener">'
        : '<a class="cb-wa" href="#wa-sec">') + waIcon + '<span>WhatsApp</span></a>';
    document.body.appendChild(cb);
    var tel = cb.querySelector(".cb-tel span");
    if (matchMedia("(min-width: 761px)").matches) tel.textContent = TEL_TXT;
  }

  /* ---- Gayrimenkul sayfasındaki drone açılışı bitince şerit ve çubuk görünsün ---- */
  if (isGm) {
    var intro = document.getElementById("intro");
    var chk = function () {
      if (!root.classList.contains("intro-on") || !intro || !intro.offsetHeight) { root.classList.add("past-intro"); return; }
      root.classList.toggle("past-intro", scrollY > intro.offsetTop + intro.offsetHeight - innerHeight * 1.2);
    };
    addEventListener("scroll", chk, { passive: true }); addEventListener("load", chk); chk();
  }

  /* ---- Alt sayfalarda menü, kaydırınca koyulaşır ---- */
  var subBar = document.querySelector("body.sub .bar");
  if (subBar) { var sb = function () { subBar.classList.toggle("scrolled", scrollY > 40); }; addEventListener("scroll", sb, { passive: true }); sb(); }

  /* ---- "Teklif al": hangi hatta yazılacağını seçtiren pencere (href="#wa-sec" olan her bağlantı açar) ---- */
  var sec = null;
  function secAc(opener) {
    if (!sec) {
      sec = document.createElement("dialog");
      sec.className = "wasec"; sec.setAttribute("aria-labelledby", "wsT");
      var evIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/></svg>';
      var opt = function (no, txt, ad, alt, msg) {
        return '<a class="ws-o" href="' + wa(no, msg) + '" target="_blank" rel="noopener"><span class="ws-ic">' + waIcon + '</span>' +
          '<span class="ws-tx"><b>' + ad + '</b><small>' + alt + '</small><em>WhatsApp: ' + txt + '</em></span></a>';
      };
      sec.innerHTML = '<div class="ws-in"><p class="ws-t" id="wsT">Hangi konuda yazmak istersiniz?</p><p class="ws-s">Sizi doğrudan ilgili arkadaşımıza bağlayalım.</p>' +
        opt(WA2, TEL2_TXT, "Sosyal medya yönetimi ve reklam", "İçerik planı, paylaşımlar, Instagram ve Facebook reklamları", "Merhaba Norr Medya, sosyal medya ve reklam hizmetleriniz için teklif almak istiyorum.") +
        opt("905383132651", "0538 313 26 51", "Prodüksiyon", "Tanıtım filmi, Reels, ürün ve mekân çekimi, fotoğraf ve video", "Merhaba Norr Medya, prodüksiyon hizmeti için teklif almak istiyorum.") +
        '<a class="ws-o ws-gm" href="' + (isGm ? "#hesapla" : "/gayrimenkul/") + '"><span class="ws-ic">' + evIcon + '</span>' +
          '<span class="ws-tx"><b>Gayrimenkul çekimi</b><small>Satılık ve kiralık mülkler için fotoğraf, video ve drone</small><em>Fiyatınızı 1 dakikada hesaplayın</em></span></a>' +
        '<button type="button" class="ws-x">Kapat</button></div>';
      document.body.appendChild(sec);
      sec.querySelector(".ws-x").addEventListener("click", function () { sec.close(); });
      sec.addEventListener("click", function (e) { if (e.target === sec) sec.close(); if (e.target.closest(".ws-o")) { sec._op = null; setTimeout(function () { sec.close(); }, 50); } });
      sec.addEventListener("close", function () { window.lenis && lenis.start(); if (sec._op) sec._op.focus(); if (isGm && location.hash === "#hesapla") { var h = document.getElementById("hesapla"); if (h) { h.scrollIntoView({block: "center"}); h.classList.remove("vurgu"); void h.offsetWidth; h.classList.add("vurgu"); } } });
    }
    sec._op = opener;
    if (sec.showModal) { sec.showModal(); window.lenis && lenis.stop(); } else sec.setAttribute("open", "");
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href="#wa-sec"]');
    if (!a) return;
    e.preventDefault(); secAc(a);
  });

  /* ---- WhatsApp'a gidince bu sekmede teşekkür sayfası ---- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me/"]');
    if (!a || e.defaultPrevented || a.hasAttribute("data-no-thanks") || isThanks) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
    var from = isGm ? "gayrimenkul" : "genel";
    if (a.closest(".wasec")) from = a.href.indexOf(WA2) > -1 ? "sosyal" : "uretim";
    setTimeout(function () { location.href = "/tesekkurler/?k=" + from; }, 600);
  });
})();
