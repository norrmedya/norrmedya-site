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
      sec.className = "wasec"; sec.setAttribute("aria-labelledby", "wsT"); sec.setAttribute("data-lenis-prevent", "");
      var evIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/></svg>';
      var opt = function (no, txt, ad, alt, msg) {
        return '<a class="ws-o" href="' + wa(no, msg) + '" target="_blank" rel="noopener"' + (no === WA2 ? "" : " data-prodform") + '><span class="ws-ic">' + waIcon + '</span>' +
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

  /* ---- Sosyal medya formu: sosyal medya hattına (WA2) giden her bağlantı önce bu formu açar ---- */
  var SEKTORLER = ["Sağlık / klinik", "Güzellik ve bakım", "Restoran / kafe", "Eğitim / kurs", "Spor salonu", "Gayrimenkul / inşaat", "Mağaza / e-ticaret", "Kişisel marka / PR", "Diğer"];
  var HIZMETLER = [["yonetim", "Sosyal medya yönetimi"], ["reklam", "Instagram ve Facebook reklamları"], ["cekim", "İçerik çekimi (fotoğraf, video)"]];
  var sf = null;
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]; }); }
  function sfAc(opener) {
    if (!sf) {
      sf = document.createElement("dialog");
      sf.className = "wasec nmform"; sf.setAttribute("aria-labelledby", "sfT"); sf.setAttribute("data-lenis-prevent", "");
      sf.innerHTML = '<form class="ws-in" novalidate>' +
        '<p class="ws-t" id="sfT">Sizi tanıyalım</p><p class="ws-s">Formu doldurun, bilgileriniz WhatsApp mesajı olarak hazırlansın. Size aynı gün dönelim.</p>' +
        '<label class="nf-l" for="sfAd">Ad soyad <i>*</i></label><input id="sfAd" name="ad" autocomplete="name" required>' +
        '<label class="nf-l" for="sfTel">Telefon <i>*</i></label><input id="sfTel" name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="05xx xxx xx xx" required>' +
        '<label class="nf-l" for="sfMarka">Marka veya işletme adı</label><input id="sfMarka" name="marka" autocomplete="organization">' +
        '<label class="nf-l" for="sfSektor">Sektör <i>*</i></label><select id="sfSektor" name="sektor" required><option value="">Seçin</option>' +
          SEKTORLER.map(function (x) { return "<option>" + x + "</option>"; }).join("") + '</select>' +
        '<input id="sfDiger" name="diger" placeholder="Sektörünüzü yazın" hidden>' +
        '<fieldset class="nf-f"><legend class="nf-l">İlgilendiğiniz hizmet <i>*</i></legend>' +
          HIZMETLER.map(function (h) { return '<label class="nf-c"><input type="checkbox" name="hizmet" value="' + h[0] + '"><span>' + h[1] + '</span></label>'; }).join("") + '</fieldset>' +
        '<fieldset class="nf-f"><legend class="nf-l">Daha önce sosyal medya / medya hizmeti aldınız mı? <i>*</i></legend><div class="nf-r">' +
          '<label class="nf-c"><input type="radio" name="once" value="Evet"><span>Evet</span></label><label class="nf-c"><input type="radio" name="once" value="Hayır"><span>Hayır</span></label></div></fieldset>' +
        '<label class="nf-l" for="sfIg">Instagram hesabınız</label><input id="sfIg" name="ig" placeholder="@kullaniciadi" autocapitalize="off" spellcheck="false">' +
        '<label class="nf-l" for="sfAnlat" id="sfAnlatL">Markanızı anlatın <i>*</i></label>' +
        '<textarea id="sfAnlat" name="anlat" rows="4" required placeholder="Ne satıyorsunuz, müşterileriniz kimler, sosyal medyadan ne bekliyorsunuz?"></textarea>' +
        '<div class="nf-alt"><button type="button" class="nf-asagi" aria-hidden="true" tabindex="-1">Devamı aşağıda ↓</button>' +
        '<p class="nf-err" role="alert"></p>' +
        '<button type="submit" class="nf-go">' + waIcon + 'WhatsApp\'tan gönder</button></div>' +
        '<p class="nf-not">Bilgileriniz sitemizde saklanmaz, yalnızca WhatsApp mesajına eklenir. <a href="/gizlilik-politikasi/">Gizlilik politikası</a></p>' +
        '<button type="button" class="ws-x">Vazgeç</button></form>';
      document.body.appendChild(sf);
      var f = sf.querySelector("form"), sek = f.sektor, dig = f.diger;
      sek.addEventListener("change", function () {
        dig.hidden = sek.value !== "Diğer";
        var pr = sek.value === "Kişisel marka / PR";
        sf.querySelector("#sfAnlatL").innerHTML = (pr ? "Ne iş yaptığınızı anlatın" : "Markanızı anlatın") + " <i>*</i>";
        f.anlat.placeholder = pr ? "Mesleğiniz, kimlere hizmet veriyorsunuz, sosyal medyada nasıl görünmek istiyorsunuz?" : "Ne satıyorsunuz, müşterileriniz kimler, sosyal medyadan ne bekliyorsunuz?";
      });
      f.addEventListener("input", function (e) { e.target.classList && e.target.classList.remove("hata"); });
      f.addEventListener("change", function (e) { var fs = e.target.closest && e.target.closest(".nf-f"); if (fs) fs.classList.remove("hata"); });
      sf.querySelector(".ws-x").addEventListener("click", function () { sf.close(); });
      // Kaydırma ipucu: formun sonu görünmüyorsa "Devamı aşağıda" çıkar, tıklayınca aşağı kayar
      var ipucu = sf.querySelector(".nf-asagi");
      sf._ipucu = function () { ipucu.classList.toggle("on", sf.scrollHeight - sf.clientHeight - sf.scrollTop > 60); };
      sf.addEventListener("scroll", sf._ipucu, {passive: true}); addEventListener("resize", function () { sf.open && sf._ipucu(); });
      ipucu.addEventListener("click", function () { sf.scrollBy({top: sf.clientHeight * .7, behavior: "smooth"}); });
      sf.addEventListener("click", function (e) { if (e.target === sf) sf.close(); });
      sf.addEventListener("close", function () { window.lenis && lenis.start(); if (sf._op) sf._op.focus(); });
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        var v = function (n) { return (f[n].value || "").trim(); };
        var tel = v("tel").replace(/[^\d+]/g, ""), hz = [].slice.call(f.querySelectorAll('[name="hizmet"]:checked')).map(function (x) { return x.value; });
        var once = (f.querySelector('[name="once"]:checked') || {}).value;
        var eksik = [];
        if (v("ad").length < 3) eksik.push([f.ad, "ad soyad"]);
        if (tel.replace(/\D/g, "").length < 10) eksik.push([f.tel, "geçerli bir telefon"]);
        if (!v("sektor") || (v("sektor") === "Diğer" && !v("diger"))) eksik.push([v("sektor") ? f.diger : f.sektor, "sektör"]);
        if (!hz.length) eksik.push([f.querySelectorAll(".nf-f")[0], "hizmet"]);
        if (!once) eksik.push([f.querySelectorAll(".nf-f")[1], "daha önce hizmet alıp almadığınız"]);
        if (v("anlat").length < 10) eksik.push([f.anlat, "kısa bir açıklama"]);
        var err = f.querySelector(".nf-err");
        if (eksik.length) {
          eksik.forEach(function (x) { x[0].classList.add("hata"); });
          err.textContent = "Lütfen doldurun: " + eksik.map(function (x) { return x[1]; }).join(", ") + ".";
          var ilk = eksik[0][0]; (ilk.focus ? ilk : ilk.querySelector("input")).focus(); return;
        }
        err.textContent = "";
        var ig = v("ig").replace(/^@?/, "@");
        var m = "Merhaba Norr Medya, sosyal medya hizmetleriniz için bilgi almak istiyorum.\n\n" + (sf._not ? sf._not + "\n" : "") +
          "Ad soyad: " + v("ad") + "\nTelefon: " + v("tel") + (v("marka") ? "\nMarka: " + v("marka") : "") +
          "\nSektör: " + (v("sektor") === "Diğer" ? v("diger") : v("sektor")) +
          "\nİlgilendiğim hizmet: " + hz.map(function (k) { return HIZMETLER.filter(function (h) { return h[0] === k; })[0][1]; }).join(", ") +
          "\nDaha önce medya hizmeti aldım mı: " + once + (ig.length > 1 ? "\nInstagram: " + ig : "") +
          "\n\n" + (v("sektor") === "Kişisel marka / PR" ? "Yaptığım iş: " : "Markam: ") + v("anlat");
        window.open(wa(WA2, m), "_blank", "noopener");
        sf._op = null; sf.close();
        if (!isThanks) setTimeout(function () { location.href = "/tesekkurler/?k=sosyal"; }, 600);
      });
    }
    var fm = sf.querySelector("form");
    if (/^\/reklam-yonetimi\//.test(path)) fm.querySelector('[value="reklam"]').checked = true;
    else if (/^\/sosyal-medya-yonetimi\//.test(path)) fm.querySelector('[value="yonetim"]').checked = true;
    sf._op = opener; sf._not = opener && opener.getAttribute("data-not") || "";
    if (sf.showModal) { sf.showModal(); window.lenis && lenis.stop(); } else sf.setAttribute("open", "");
    sf.scrollTop = 0; fm.ad.focus({preventScroll: true}); sf._ipucu();
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me/' + WA2 + '"]');
    if (!a || e.defaultPrevented || a.hasAttribute("data-formsuz")) return;
    e.preventDefault();
    if (sec && sec.open) { sec._op = null; sec.close(); }
    sfAc(a);
  }, true);

  /* ---- Prodüksiyon proje formu: prodüksiyon sayfasında 0538 hattına giden bağlantılar ve "Teklif al"daki Prodüksiyon seçeneği ---- */
  var WAP = "905383132651";
  var PTUR = [["tanitim", "Tanıtım ve reklam filmi"], ["reels", "Reels ve sosyal medya videosu"], ["roportaj", "Röportaj veya podcast"], ["etkinlik", "Etkinlik çekimi"], ["diger", "Diğer"]];
  var pf = null;
  function pfAc(opener) {
    if (!pf) {
      pf = document.createElement("dialog");
      pf.className = "wasec nmform"; pf.setAttribute("aria-labelledby", "pfT"); pf.setAttribute("data-lenis-prevent", "");
      var sec1 = function (ad, id, ops) { return '<select id="' + id + '" name="' + id + '">' + ops.map(function (o) { return "<option" + (o ? "" : ' value=""') + ">" + (o || "Seçin") + "</option>"; }).join("") + "</select>"; };
      pf.innerHTML = '<form class="ws-in" novalidate>' +
        '<p class="ws-t" id="pfT">Projenizi anlatın</p><p class="ws-s">Formu doldurun, bilgileriniz WhatsApp mesajı olarak hazırlansın. Size aynı gün dönelim.</p>' +
        '<label class="nf-l" for="pfAd">Ad soyad <i>*</i></label><input id="pfAd" name="ad" autocomplete="name">' +
        '<label class="nf-l" for="pfTel">Telefon <i>*</i></label><input id="pfTel" name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="05xx xxx xx xx">' +
        '<label class="nf-l" for="pfFirma">Firma veya marka adı</label><input id="pfFirma" name="firma" autocomplete="organization">' +
        '<fieldset class="nf-f"><legend class="nf-l">Ne çekelim? <i>*</i></legend>' +
          PTUR.map(function (t) { return '<label class="nf-c"><input type="radio" name="tur" value="' + t[0] + '"><span>' + t[1] + '</span></label>'; }).join("") + '</fieldset>' +
        '<label class="nf-l" for="pfYer">Çekim nerede olacak? <i>*</i></label><input id="pfYer" name="yer" placeholder="İlçe veya şehir">' +
        '<label class="nf-l" for="pfZaman">Ne zaman?</label>' + sec1("", "pfZaman", ["", "Bu hafta", "2–4 hafta içinde", "1 aydan sonra", "Tarih henüz belli değil"]) +
        '<label class="nf-l" for="pfButce">Bütçe aralığı</label>' + sec1("", "pfButce", ["", "10.000 ₺ altı", "10.000–25.000 ₺", "25.000–50.000 ₺", "50.000 ₺ üzeri", "Henüz bilmiyorum"]) +
        '<label class="nf-l" for="pfAnlat">Projeyi kısaca anlatın <i>*</i></label>' +
        '<textarea id="pfAnlat" name="anlat" rows="4" placeholder="Ne anlatmak istiyorsunuz, video nerede kullanılacak, kaç video gerekiyor?"></textarea>' +
        '<div class="nf-alt"><button type="button" class="nf-asagi" aria-hidden="true" tabindex="-1">Devamı aşağıda ↓</button>' +
        '<p class="nf-err" role="alert"></p><button type="submit" class="nf-go">' + waIcon + 'WhatsApp\'tan gönder</button></div>' +
        '<p class="nf-not">Bilgileriniz sitemizde saklanmaz, yalnızca WhatsApp mesajına eklenir. <a href="/gizlilik-politikasi/">Gizlilik politikası</a></p>' +
        '<button type="button" class="ws-x">Vazgeç</button></form>';
      document.body.appendChild(pf);
      var f = pf.querySelector("form");
      f.addEventListener("input", function (e) { e.target.classList && e.target.classList.remove("hata"); });
      f.addEventListener("change", function (e) { var fs = e.target.closest && e.target.closest(".nf-f"); if (fs) fs.classList.remove("hata"); });
      pf.querySelector(".ws-x").addEventListener("click", function () { pf.close(); });
      pf.addEventListener("click", function (e) { if (e.target === pf) pf.close(); });
      pf.addEventListener("close", function () { window.lenis && lenis.start(); if (pf._op) pf._op.focus(); });
      var ip = pf.querySelector(".nf-asagi");
      pf._ipucu = function () { ip.classList.toggle("on", pf.scrollHeight - pf.clientHeight - pf.scrollTop > 60); };
      pf.addEventListener("scroll", pf._ipucu, {passive: true});
      ip.addEventListener("click", function () { pf.scrollBy({top: pf.clientHeight * .7, behavior: "smooth"}); });
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        var v = function (n) { return (f[n].value || "").trim(); };
        var tel = v("tel").replace(/\D/g, ""), tur = (f.querySelector('[name="tur"]:checked') || {}).value;
        var eksik = [];
        if (v("ad").length < 3) eksik.push([f.ad, "ad soyad"]);
        if (tel.length < 10) eksik.push([f.tel, "geçerli bir telefon"]);
        if (!tur) eksik.push([f.querySelector(".nf-f"), "çekim türü"]);
        if (v("yer").length < 2) eksik.push([f.yer, "çekim yeri"]);
        if (v("anlat").length < 10) eksik.push([f.anlat, "kısa bir açıklama"]);
        var err = f.querySelector(".nf-err");
        if (eksik.length) {
          eksik.forEach(function (x) { x[0].classList.add("hata"); });
          err.textContent = "Lütfen doldurun: " + eksik.map(function (x) { return x[1]; }).join(", ") + ".";
          var ilk = eksik[0][0]; (ilk.focus ? ilk : ilk.querySelector("input")).focus(); return;
        }
        err.textContent = "";
        var turAd = PTUR.filter(function (t) { return t[0] === tur; })[0][1];
        var m = "Merhaba Norr Medya, prodüksiyon hizmeti için teklif almak istiyorum.\n\n" + (pf._not ? pf._not + "\n" : "") +
          "Ad soyad: " + v("ad") + "\nTelefon: " + v("tel") + (v("firma") ? "\nFirma: " + v("firma") : "") +
          "\nÇekim türü: " + turAd + "\nÇekim yeri: " + v("yer") +
          (v("pfZaman") ? "\nZaman: " + v("pfZaman") : "") + (v("pfButce") ? "\nBütçe: " + v("pfButce") : "") +
          "\n\nProje: " + v("anlat");
        window.open(wa(WAP, m), "_blank", "noopener");
        pf._op = null; pf.close();
        if (!isThanks) setTimeout(function () { location.href = "/tesekkurler/?k=uretim"; }, 600);
      });
    }
    var fm = pf.querySelector("form"), tur = opener && opener.getAttribute("data-tur");
    if (tur) { var r = fm.querySelector('[name="tur"][value="' + tur + '"]'); if (r) r.checked = true; }
    pf._op = opener; pf._not = opener && opener.getAttribute("data-not") || "";
    if (pf.showModal) { pf.showModal(); window.lenis && lenis.stop(); } else pf.setAttribute("open", "");
    pf.scrollTop = 0; fm.ad.focus({preventScroll: true}); pf._ipucu();
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me/' + WAP + '"]');
    if (!a || e.defaultPrevented || a.hasAttribute("data-formsuz")) return;
    if (!(path.indexOf("/produksiyon") === 0 || a.hasAttribute("data-prodform"))) return;
    e.preventDefault();
    if (sec && sec.open) { sec._op = null; sec.close(); }
    pfAc(a);
  }, true);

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
