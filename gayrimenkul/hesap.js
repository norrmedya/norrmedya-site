/* ===== Fiyat paneli (vitrinin sağında, adım adım) =====
   Her zorunlu seçim yapıldıkça sıradaki adım açılır. Fiyatlar ve hesap kuralları
   sayfadaki AYAR ayarlarından ve hesapla() fonksiyonundan gelir; buradan fiyat değiştirmeyin. */
(function () {
  const hp = document.getElementById("hesapla");
  if (!hp || typeof AYAR === "undefined" || typeof hesapla !== "function") return;
  const az = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobil = () => matchMedia("(max-width:980px)").matches;
  const liste = hp.querySelector("#hpSteps");
  const IMG = "/assets/img/gayrimenkul/model-";
  const MODEL = {daire: "daire", villa: "villa", ofis: "ofis-dukkan", bina: "bina-otel", arsa: "arsa"};
  const TIK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>';
  const WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3z"/></svg>';

  const S = {tip: null, m2: null, paket: null, fotoTur: null, ekstra: [], ekstraOk: false,
             ilce: "", bolge: "", tarih: "", saat: "", edit: null};
  const ad = (dizi, id) => (dizi.find(x => x.id === id) || {}).ad;
  const tipC = () => S.tip ? AYAR.tipler.find(t => t.id === S.tip).carpan : 1;
  const bantlar = () => m2For(S.tip);
  const carpan = () => { const m = (bantlar().find(x => x.id === S.m2) || bantlar()[0]).carpan; return m === null ? null : tipC() * m; };
  const durum = () => ({tip: S.tip, m2: S.m2, bolge: S.bolge, ilce: S.ilce, paket: S.paket, fotoTur: S.fotoTur || "normal", ekstra: S.ekstra});
  const paket = () => AYAR.paketler.find(p => p.id === S.paket);
  const enUcuz = c => tl(Math.min(...paketlerFor(S.tip).map(p => paketFiyat(p, {tip: S.tip, fotoTur: "normal"}, c)))) + "'den";
  const videoVar = () => !!(paket() && paket().video);
  const fotoVar = () => !!(paket() && paket().foto && hdrVar(S.tip));
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const yarin = () => { const d = new Date(); d.setDate(d.getDate() + 1); return iso(d); };
  const sonGun = () => { const d = new Date(); d.setDate(d.getDate() + 90); return iso(d); };   // en fazla 3 ay sonrası
  const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  let ay = null;   // takvimde gösterilen ay: {y, m}
  const tarihOk = () => !!S.tarih && S.tarih >= yarin();
  const tarihYazi = () => new Date(S.tarih + "T12:00").toLocaleDateString("tr-TR", {weekday: "long", day: "numeric", month: "long"});
  const ekstraListe = () => AYAR.ekstralar.filter(e => !e.videoGerekir || videoVar());
  const temizle = () => {
    if (S.paket && !paketlerFor(S.tip).some(p => p.id === S.paket)) S.paket = null;
    if (S.m2 && !bantlar().some(m => m.id === S.m2)) S.m2 = null;
    S.ekstra = S.ekstra.filter(id => ekstraListe().some(e => e.id === id));
  };

  /* ---------- adımlar ---------- */
  const ADIMLAR = [
    {id: "tip", ad: "Mülk tipi", tamam: () => !!S.tip, ozet: () => ad(AYAR.tipler, S.tip), ciz: () =>
      `<div class="hp-g">${AYAR.tipler.map(t => `<button type="button" class="hp-o" data-tip="${t.id}" aria-pressed="${S.tip === t.id}">
        <img src="${IMG}${MODEL[t.id]}.webp" alt="" loading="lazy"><span class="t">${t.ad}</span></button>`).join("")}</div>`},
    {id: "m2", ad: "Büyüklük", tamam: () => !!S.m2, ozet: () => ad(bantlar(), S.m2), ciz: () =>
      `<div class="hp-g${bantlar().length < 5 ? " tek" : ""}">${bantlar().map(m => `<button type="button" class="hp-o" data-m2="${m.id}" aria-pressed="${S.m2 === m.id}">
        <span class="t">${m.ad}${S.tip === "daire" && m.oda ? ` <i>(${m.oda})</i>` : ""}<small>${m.carpan === null ? "Özel teklif" : enUcuz(tipC() * m.carpan)}</small></span></button>`).join("")}</div>`},
    {id: "paket", ad: "Ne çekelim?", tamam: () => !!paket(), ozet: () => paket().ad, ciz: cizPaket},
    {id: "foto", ad: "Fotoğraf türü", gorunur: fotoVar, tamam: () => !!S.fotoTur,
      ozet: () => S.fotoTur === "hdr" ? "HDR" : "Standart", ciz: cizFoto},
    {id: "ekstra", ad: "Ekstralar", ops: true, tamam: () => S.ekstraOk,
      ozet: () => S.ekstra.length ? S.ekstra.map(id => ad(AYAR.ekstralar, id)).join(", ") : "İstemiyorum", ciz: cizEkstra},
    {id: "ilce", ad: "Çekim yeri", tamam: () => !!S.ilce, ozet: () => S.ilce, ciz: cizIlce},
    {id: "zaman", ad: "Çekim günü ve saati", tamam: () => tarihOk() && !!S.saat, ozet: () => tarihYazi() + ", " + S.saat, ciz: cizZaman}
  ];

  const hdrFarki = c => { const p = AYAR.paketler.find(x => x.etiket) || AYAR.paketler[0]; return paketFiyat(p, {tip: S.tip, fotoTur: "hdr"}, c) - paketFiyat(p, {tip: S.tip, fotoTur: "normal"}, c); };
  function cizPaket() {
    const c = carpan(), ozel = c === null, d = {tip: S.tip, fotoTur: "normal"};
    return `<div class="hp-g tek">${paketlerFor(S.tip).map(p => {
      const ayri = p.ayri && !ozel ? ayriToplam(p, d, c) : 0, f = ozel ? 0 : paketFiyat(p, d, c);
      return `<button type="button" class="hp-o hp-pk${p.etiket ? " one" : ""}" data-paket="${p.id}" aria-pressed="${S.paket === p.id}">
        <span class="t">${p.etiket ? `<em>${p.etiket}</em>` : ""}${p.ad}<small>${p.maddeler.join(" · ")}</small>
          ${ayri > f ? `<small class="kaz">Ayrı ayrı ${tl(ayri)}, ${tl(ayri - f)} daha az ödersiniz</small>` : ""}</span>
        <span class="p">${ozel ? "Özel teklif" : `${ayri > f ? `<s>${tl(ayri)}</s>` : ""}${tl(f)}`}</span></button>`;
    }).join("")}</div>
    ${!ozel && hdrVar(S.tip) ? `<p class="hp-hint">Fotoğraflı paketlerde HDR fotoğraf isterseniz +${tl(hdrFarki(c))} eklenir. Bir sonraki adımda seçeceksiniz.</p>` : ""}`;
  }
  function cizFoto() {
    const c = carpan(), p = paket();
    return `<div class="hp-g">${["normal", "hdr"].map(t => {
      const fiyat = c === null ? "" : tl(paketFiyat(p, {tip: S.tip, fotoTur: t}, c));
      return `<button type="button" class="hp-o" data-foto="${t}" aria-pressed="${S.fotoTur === t}"><span class="t">${t === "hdr" ? "HDR" : "Standart"}<small>${fiyat}</small></span></button>`;
    }).join("")}</div>
    <p class="hp-hint">Standart: tek pozlama, doğal ışıkta temiz kareler. HDR: her kare birkaç pozlamanın birleşimi; pencereden görünen manzara da iç mekân da net çıkar.</p>
    <button type="button" class="hp-hdrbtn" data-hdrac><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 5v14"/></svg>HDR nedir? Farkı görün</button>`;
  }
  /* ---------- HDR karşılaştırma penceresi (sayfa değişmeden açılır) ---------- */
  const HDR_ORNEK = {standart: "/gayrimenkul/img/hdr/standart.webp?v=1", hdr: "/gayrimenkul/img/hdr/hdr.webp?v=1"};
  let hdrDlg = null;
  function hdrAc(opener) {
    if (!hdrDlg) {
      hdrDlg = document.createElement("dialog");
      hdrDlg.className = "hdrdlg"; hdrDlg.setAttribute("aria-labelledby", "hdrT"); hdrDlg.setAttribute("data-lenis-prevent", "");
      hdrDlg.innerHTML = `<div class="hdr-in">
        <p class="hdr-t" id="hdrT">Standart ve HDR fotoğraf farkı</p>
        <p class="hdr-s">Aynı salon, aynı açı. Pencerelere ve odanın köşelerine bakın.</p>
        <div class="hdr-ikili">
          <figure><img src="${HDR_ORNEK.standart}" alt="Salonun standart, tek pozlamalı hali: pencereler bembeyaz, oda daha karanlık" loading="lazy"><figcaption><b>Standart</b><span>Tek pozlama. Pencereler bembeyaz çıkar, dışarısı görünmez; oda daha karanlık kalır.</span><i>Bu görsel, aynı karenin tek pozlamada nasıl görüneceğini gösteren bir benzetimdir.</i></figcaption></figure>
          <figure class="hdr"><img src="${HDR_ORNEK.hdr}" alt="Salonun HDR hali: pencereden ağaçlar ve gökyüzü görünüyor, oda aydınlık" loading="lazy"><figcaption><b>HDR</b><span>Birkaç pozlama birleşir. Pencereden ağaçlar ve gökyüzü görünür, oda aydınlık ve dengeli.</span><i>Norr Medya çekimi.</i></figcaption></figure>
        </div>
        <button type="button" class="hdr-x">Kapat</button></div>`;
      document.body.appendChild(hdrDlg);
      hdrDlg.querySelector(".hdr-x").addEventListener("click", () => hdrDlg.close());
      hdrDlg.addEventListener("click", e => { if (e.target === hdrDlg) hdrDlg.close(); });
      hdrDlg.addEventListener("close", () => { if (window.lenis) lenis.start(); if (hdrDlg._op && document.body.contains(hdrDlg._op)) hdrDlg._op.focus(); });
    }
    hdrDlg._op = opener;
    if (hdrDlg.showModal) { hdrDlg.showModal(); if (window.lenis) lenis.stop(); } else hdrDlg.setAttribute("open", "");
    hdrDlg.querySelector(".hdr-x").focus();
  }
  function cizEkstra() {
    return `<div class="hp-g tek">${ekstraListe().map(e => `<button type="button" class="hp-o" data-ekstra="${e.id}" aria-pressed="${S.ekstra.includes(e.id)}">
      <span class="t">${e.ad}<small>${e.aciklama}</small></span><span class="p">+${tl(e.sabit)}</span></button>`).join("")}</div>
      <button type="button" class="hp-next" data-devam="ekstra">${S.ekstra.length ? "Devam" : "Ekstra istemiyorum, devam"}</button>`;
  }
  function cizIlce() {
    const grup = k => `<optgroup label="${AYAR.bolgeler[k].ad}">${ilceler.filter(i => i.bolge === k)
      .map(i => `<option value="${k}|${i.ad}" ${S.ilce === i.ad ? "selected" : ""}>${i.ad}</option>`).join("")}</optgroup>`;
    const b = AYAR.bolgeler[S.bolge];
    return `<label class="hp-l" for="hpIlce">Mülk hangi ilçede?</label>
      <select id="hpIlce"><option value="">İlçe seçin</option>${Object.keys(AYAR.bolgeler).map(grup).join("")}</select>
      <p class="hp-hint">${b ? (b.ucret ? `${b.ad}: ulaşım için +${tl(b.ucret)}` : `${b.ad}: ek ulaşım ücreti yok`) : "Anadolu yakasında ulaşım ücretsiz, Avrupa yakası +1.500 ₺."}</p>`;
  }
  function cizZaman() {
    const ilk = new Date(yarin() + "T12:00");
    if (!ay) { const d = S.tarih ? new Date(S.tarih + "T12:00") : ilk; ay = {y: d.getFullYear(), m: d.getMonth()}; }
    const bas = new Date(ay.y, ay.m, 1), gunSay = new Date(ay.y, ay.m + 1, 0).getDate();
    const bosluk = (bas.getDay() + 6) % 7;   // pazartesi ile başlayan hafta
    const bugun = iso(new Date()), min = yarin(), max = sonGun();
    const oncekiVar = ay.y * 12 + ay.m > ilk.getFullYear() * 12 + ilk.getMonth();
    const sonrakiVar = iso(new Date(ay.y, ay.m + 1, 1)) <= max;
    let gunler = "";
    for (let i = 0; i < bosluk; i++) gunler += `<span></span>`;
    for (let g = 1; g <= gunSay; g++) {
      const t = new Date(ay.y, ay.m, g), k = iso(t), kapali = k < min || k > max;
      const etiket = t.toLocaleDateString("tr-TR", {weekday: "long", day: "numeric", month: "long"});
      gunler += `<button type="button" class="hp-gun${k === bugun ? " bugun" : ""}${t.getDay() === 0 ? " pazar" : ""}" data-gun="${k}" aria-pressed="${S.tarih === k}" ${kapali ? "disabled" : ""} aria-label="${etiket}${k === bugun ? ", bugün" : ""}">${g}</button>`;
    }
    const hizli = [0, 1, 2].map(n => { const d = new Date(min + "T12:00"); d.setDate(d.getDate() + n); return d; });
    const saatGrup = (ad, liste) => `<p class="hp-sg">${ad}</p><div class="hp-saat">${liste.map(h => `<button type="button" class="hp-o" data-saat="${h}" aria-pressed="${S.saat === h}" ${S.tarih ? "" : "disabled"}>${h}</button>`).join("")}</div>`;
    const sabah = AYAR.saatler.filter(h => h < "12:00"), ogle = AYAR.saatler.filter(h => h >= "12:00");
    return `<div class="hp-hizli" role="group" aria-label="Hızlı seçim">${hizli.map((d, i) => `<button type="button" class="hp-o" data-gun="${iso(d)}" aria-pressed="${S.tarih === iso(d)}">
        <span class="t">${i === 0 ? "Yarın" : d.toLocaleDateString("tr-TR", {weekday: "long"})}<small>${d.getDate()} ${AYLAR[d.getMonth()]}</small></span></button>`).join("")}</div>
      <div class="hp-tk">
        <div class="hp-tk-h">
          <button type="button" class="hp-tk-ok" data-ay="-1" aria-label="Önceki ay" ${oncekiVar ? "" : "disabled"}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></button>
          <b aria-live="polite">${AYLAR[ay.m]} ${ay.y}</b>
          <button type="button" class="hp-tk-ok" data-ay="1" aria-label="Sonraki ay" ${sonrakiVar ? "" : "disabled"}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg></button>
        </div>
        <div class="hp-tk-g" aria-hidden="true">${["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"].map(g => `<span class="hp-tk-gn">${g}</span>`).join("")}</div>
        <div class="hp-tk-g">${gunler}</div>
      </div>
      <div class="hp-saatler${S.tarih ? "" : " kapali"}">
        <p class="hp-l" style="margin:14px 0 0">${S.tarih ? `${tarihYazi()} için saat seçin` : "Önce günü seçin, sonra saati"}</p>
        ${saatGrup("Sabah", sabah)}${saatGrup("Öğleden sonra", ogle)}
      </div>`;
  }
  function cizSon() {
    const r = hesapla(durum());
    let h = `<div class="hp-h"><span class="hp-n">${TIK}</span><h3>Teklifiniz hazır</h3></div>`;
    if (r.ozel) h += `<p class="hp-hint" style="margin-top:0">800 m² üstü mülklerde fiyatı mülkü gördükten sonra birlikte belirliyoruz. Seçimlerinizi WhatsApp'tan gönderin, aynı gün dönelim.</p>`;
    else {
      h += `<ul class="hp-lines">${r.satirlar.map(([a, t]) => `<li class="${t < 0 ? "eksi" : ""}"><span>${a}</span><span>${t < 0 ? "−" : ""}${tl(Math.abs(t))}</span></li>`).join("")}
        ${r.tasarruf > 0 ? `<li class="eksi"><span>Paket avantajı</span><span>${tl(r.tasarruf)} daha az</span></li>` : ""}</ul>
        <p class="hp-tot"><span>Toplam</span><b>${tl(r.toplam)}</b></p><p class="hp-kdv">+ KDV · KDV dahil ${tl(Math.round(r.toplam * (1 + AYAR.kdv)))}</p>`;
    }
    h += `<a class="hp-wa" href="${waLink(r)}" target="_blank" rel="noopener">${WA}WhatsApp'tan teklif al</a>
      ${kodAcik || kodUygulanan ? `<label class="hp-l" for="hpKod" style="margin-top:14px">İndirim kodu</label>
      <div class="hp-kod"><input type="text" id="hpKod" placeholder="Kodunuz" value="${kodUygulanan}" autocomplete="off" autocapitalize="characters" spellcheck="false"><button type="button" id="hpKodBtn">Uygula</button></div>`
      : `<button type="button" class="hp-link hp-kodac" data-kodac>İndirim kodum var</button>`}
      <p class="hp-hint" id="hpKodMsg" aria-live="polite">${kodUygulanan ? `${kodUygulanan} uygulandı: %${AYAR.indirimKodlari[kodUygulanan] * 100} indirim` : ""}</p>
      <p class="hp-fine">Fiyatlar 1 Ocak 2027'den itibaren geçerlidir ve KDV hariçtir. Kesin fiyat, mülkü gördükten sonra WhatsApp üzerinden onaylanır.</p>`;
    return h;
  }
  function waLink(r) {
    let m = `Merhaba Norr Medya, gayrimenkul çekimi için teklif almak istiyorum.\n\nMülk: ${ad(AYAR.tipler, S.tip)}, ${ad(bantlar(), S.m2)}\nİlçe: ${S.ilce}\n`;
    if (r.ozel) m += "Paket: " + paket().ad + (fotoVar() ? ` (${S.fotoTur === "hdr" ? "HDR" : "Standart"} fotoğraf)` : "") + (S.ekstra.length ? "\nEkstralar: " + S.ekstra.map(id => ad(AYAR.ekstralar, id)).join(", ") : "");
    else m += r.satirlar.map(([a, t]) => `• ${a}: ${t < 0 ? "−" : ""}${tl(Math.abs(t))}`).join("\n") + `\n\nToplam: ${tl(r.toplam)} + KDV`;
    m += `\n\nÇekim için istediğim tarih: ${new Date(S.tarih + "T12:00").toLocaleDateString("tr-TR", {weekday: "long", day: "numeric", month: "long", year: "numeric"})}\nSaat: ${S.saat}`;
    if (kodUygulanan) m += `\nİndirim kodu: ${kodUygulanan}`;
    return `https://wa.me/${AYAR.whatsapp}?text=${encodeURIComponent(m)}`;
  }

  /* ---------- üstteki fiyat ---------- */
  function ustFiyat() {
    const out = hp.querySelector("#hpFiyat"), not = hp.querySelector("#hpNot");
    let f, n;
    if (S.tip && S.m2 && S.paket) {
      const r = hesapla(durum());
      if (r.ozel) { f = "Özel teklif"; n = "800 m² üstü mülklerde fiyatı birlikte belirliyoruz"; }
      else { f = tl(r.toplam); n = "Seçimlerinize göre · KDV hariç"; }
    } else {
      const c = carpan();
      if (S.m2 && c === null) { f = "Özel teklif"; n = "800 m² üstü mülklerde fiyatı birlikte belirliyoruz"; }
      else { f = enUcuz(c); n = (S.tip ? ad(AYAR.tipler, S.tip) + (S.m2 ? ", " + ad(bantlar(), S.m2) : "") : "2+1 daire") + " için başlangıç fiyatı · KDV hariç"; }
    }
    if (out.textContent !== f && window.gsap && !az) gsap.fromTo(out, {y: 8, opacity: 0}, {y: 0, opacity: 1, duration: .35, ease: "power3.out"});
    out.textContent = f; not.textContent = n;
  }

  /* ---------- çizim ---------- */
  let sonAcik = null, kodAcik = false;
  function render(odakla) {
    temizle();
    const gor = ADIMLAR.filter(a => !a.gorunur || a.gorunur());
    const ilkEksik = gor.findIndex(a => !a.tamam());
    const bitti = ilkEksik === -1;
    const gosterilen = bitti ? gor : gor.slice(0, ilkEksik + 1);
    const acik = S.edit && gosterilen.some(a => a.id === S.edit) ? S.edit : (bitti ? "son" : gor[ilkEksik].id);
    const tamamSay = gor.filter(a => a.tamam()).length;
    hp.querySelector("#hpBar").style.width = (bitti ? 100 : Math.round(tamamSay / gor.length * 100)) + "%";

    liste.innerHTML = gosterilen.map((a, i) => a.id === acik
      ? `<li class="hp-step open" data-id="${a.id}"><div class="hp-h"><span class="hp-n">${i + 1}</span><h3>${a.ad}</h3>
          <span class="hp-req${a.ops ? " ops" : ""}">${a.ops ? "İsteğe bağlı" : "Zorunlu"}</span></div>${a.ciz()}
          ${S.edit === a.id && a.tamam() ? `<button type="button" class="hp-link" data-kapat>Vazgeç</button>` : ""}</li>`
      : `<li class="hp-step done" data-id="${a.id}"><button type="button" class="hp-done" data-edit="${a.id}" aria-label="${a.ad}: ${a.ozet()}. Değiştir">
          <span class="hp-ok">${TIK}</span><span class="hp-dl">${a.ad}</span><span class="hp-dv">${a.ozet()}</span><span class="hp-ch">Değiştir</span></button></li>`
    ).join("") + (bitti && acik === "son" ? `<li class="hp-step open hp-son" data-id="son">${cizSon()}</li>` : "");
    ustFiyat();

    const el = liste.querySelector(".hp-step.open");
    if (el && acik !== sonAcik) {
      if (window.gsap && !az && sonAcik !== null) gsap.from(el, {y: 18, opacity: 0, duration: .45, ease: "power3.out"});
      if (sonAcik !== null) {
        if (mobil()) { const t = el.getBoundingClientRect().top; if (t < 70 || t > innerHeight * .6) (window.lenis ? lenis.scrollTo(el, {offset: -110}) : el.scrollIntoView({behavior: az ? "auto" : "smooth", block: "start"})); }
        else liste.scrollTo({top: Math.max(0, el.offsetTop - 8), behavior: az ? "auto" : "smooth"});
      }
      if (odakla) { const f = el.querySelector("button:not([disabled]), select, input, a"); if (f) f.focus({preventScroll: true}); }
    }
    sonAcik = acik;
  }

  /* ---------- etkileşim ---------- */
  liste.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const d = b.dataset;
    if (d.edit) { S.edit = d.edit; return render(true); }
    if ("kapat" in d) { S.edit = null; return render(true); }
    if (d.tip) { S.tip = d.tip; if (!hdrVar(S.tip)) S.fotoTur = null; S.edit = null; if (window.vitrin) vitrin.sec(d.tip); return render(true); }
    if (d.m2) { S.m2 = d.m2; S.edit = null; return render(true); }
    if (d.paket) { S.paket = d.paket; S.edit = null; return render(true); }
    if (d.foto) { S.fotoTur = d.foto; S.edit = null; return render(true); }
    if (d.ekstra) {
      S.ekstra = S.ekstra.includes(d.ekstra) ? S.ekstra.filter(x => x !== d.ekstra) : [...S.ekstra, d.ekstra];
      render(false); const y = liste.querySelector(`[data-ekstra="${d.ekstra}"]`); if (y) y.focus({preventScroll: true}); return;
    }
    if (d.devam === "ekstra") { S.ekstraOk = true; S.edit = null; return render(true); }
    if (d.ay) { ay = {y: ay.y, m: ay.m + +d.ay}; if (ay.m < 0) ay = {y: ay.y - 1, m: 11}; if (ay.m > 11) ay = {y: ay.y + 1, m: 0};
      render(false); const y = liste.querySelector(`[data-ay="${d.ay}"]:not([disabled])`) || liste.querySelector("[data-ay]:not([disabled])"); if (y) y.focus({preventScroll: true}); return; }
    if (d.gun) {
      S.tarih = d.gun; const t = new Date(d.gun + "T12:00"); ay = {y: t.getFullYear(), m: t.getMonth()};
      if (S.saat && tarihOk()) { S.edit = null; return render(true); }
      render(false); const h = liste.querySelector("[data-saat]"); if (h) { h.focus({preventScroll: true}); const sa = liste.querySelector(".hp-saatler");
        if (mobil()) { const r = sa.getBoundingClientRect(); if (r.bottom > innerHeight - 90) (window.lenis ? lenis.scrollTo(sa, {offset: -140}) : sa.scrollIntoView({behavior: az ? "auto" : "smooth", block: "center"})); }
        else { const r = sa.getBoundingClientRect(), lr = liste.getBoundingClientRect(); if (r.bottom > lr.bottom) liste.scrollBy({top: r.bottom - lr.bottom + 12, behavior: az ? "auto" : "smooth"}); } } return;
    }
    if (d.saat) { S.saat = d.saat; if (tarihOk()) { S.edit = null; return render(true); } return render(false); }
    if (b.id === "hpKodBtn") return kod();
    if ("hdrac" in d) return hdrAc(b);
    if ("kodac" in d) { kodAcik = true; render(false); liste.querySelector("#hpKod").focus({preventScroll: true}); return; }
  });
  liste.addEventListener("change", e => {
    if (e.target.id === "hpIlce") {
      const [bolge, ilce] = (e.target.value || "|").split("|");
      S.bolge = bolge; S.ilce = ilce || ""; if (S.ilce) S.edit = null;
      return render(!!S.ilce);
    }
  });
  function kod() {
    const k = (liste.querySelector("#hpKod").value || "").trim().toLocaleUpperCase("tr-TR").replace("İ", "I");
    const gecerli = !!AYAR.indirimKodlari[k];
    kodUygulanan = gecerli ? k : "";
    render(false);
    const msg = liste.querySelector("#hpKodMsg"), inp = liste.querySelector("#hpKod");
    if (k && !gecerli) { msg.textContent = "Bu kod geçerli değil. Yazımı kontrol edin."; inp.value = k; }
    inp.focus({preventScroll: true});
  }
  liste.addEventListener("keydown", e => { if (e.target.id === "hpKod" && e.key === "Enter") { e.preventDefault(); kod(); } });
  // Vitrinde oklarla tip değişirse (tip daha önce seçildiyse) panel de güncellensin
  if (window.vitrin) vitrin.dinle(id => { if (S.tip && S.tip !== id) { S.tip = id; render(false); } });

  render(false);
})();
