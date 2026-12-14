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

  const S = {tip: null, m2: null, mod: null, hizmet: [], hizmetOk: false, fotoTur: null, ekstra: [], ekstraOk: false,
             ilce: "", bolge: "", tarih: "", saat: "", edit: null};
  const ad = (dizi, id) => (dizi.find(x => x.id === id) || {}).ad;
  const tipC = () => S.tip ? AYAR.tipler.find(t => t.id === S.tip).carpan : 1;
  const m2C = id => AYAR.m2.find(m => m.id === id).carpan;
  const carpan = () => { const m = m2C(S.m2 || AYAR.m2[0].id); return m === null ? null : tipC() * m; };
  const durum = () => ({tip: S.tip, m2: S.m2, bolge: S.bolge, ilce: S.ilce, hizmet: S.hizmet, fotoTur: S.fotoTur || "normal", ekstra: S.ekstra});
  const p0 = AYAR.paketler[0];
  const enAz = c => tl(paketFiyat(p0, {fotoTur: "normal"}, c)) + "'den";
  const videoVar = () => S.hizmet.some(id => AYAR.hizmetler.find(h => h.id === id).video);
  const sesDahilPaket = () => AYAR.paketler.some(p => p.sesDahil && p.icerik.every(id => S.hizmet.includes(id)));
  const yarin = () => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); };
  const tarihOk = () => !!S.tarih && S.tarih >= yarin();
  const tarihYazi = () => new Date(S.tarih + "T12:00").toLocaleDateString("tr-TR", {weekday: "long", day: "numeric", month: "long"});
  const ekstraListe = () => AYAR.ekstralar.filter(e => !e.videoGerekir || (videoVar() && !sesDahilPaket()));
  const temizle = () => { if (!videoVar() || sesDahilPaket()) S.ekstra = S.ekstra.filter(x => x !== "ses"); };

  /* ---------- adımlar ---------- */
  const ADIMLAR = [
    {id: "tip", ad: "Mülk tipi", tamam: () => !!S.tip, ozet: () => ad(AYAR.tipler, S.tip), ciz: () =>
      `<div class="hp-g">${AYAR.tipler.map(t => `<button type="button" class="hp-o" data-tip="${t.id}" aria-pressed="${S.tip === t.id}">
        <img src="${IMG}${MODEL[t.id]}.webp" alt="" loading="lazy"><span class="t">${t.ad}</span></button>`).join("")}</div>`},
    {id: "m2", ad: "Büyüklük", tamam: () => !!S.m2, ozet: () => ad(AYAR.m2, S.m2), ciz: () =>
      `<div class="hp-g">${AYAR.m2.map(m => `<button type="button" class="hp-o" data-m2="${m.id}" aria-pressed="${S.m2 === m.id}">
        <span class="t">${m.ad}<small>${m.carpan === null ? "Özel teklif" : enAz(tipC() * m.carpan)}</small></span></button>`).join("")}</div>`},
    {id: "hizmet", ad: "Ne çekelim?", tamam: () => S.hizmetOk && S.hizmet.length > 0, ozet: hizmetOzet, ciz: cizHizmet},
    {id: "foto", ad: "Fotoğraf türü", gorunur: () => S.hizmet.includes("foto"), tamam: () => !!S.fotoTur,
      ozet: () => ad(AYAR.fotoTurleri, S.fotoTur), ciz: cizFoto},
    {id: "ekstra", ad: "Ekstralar", ops: true, tamam: () => S.ekstraOk,
      ozet: () => S.ekstra.length ? S.ekstra.map(id => ad(AYAR.ekstralar, id)).join(", ") : "İstemiyorum", ciz: cizEkstra},
    {id: "ilce", ad: "Çekim yeri", tamam: () => !!S.ilce, ozet: () => S.ilce, ciz: cizIlce},
    {id: "zaman", ad: "Çekim günü ve saati", tamam: () => tarihOk() && !!S.saat, ozet: () => tarihYazi() + ", " + S.saat, ciz: cizZaman}
  ];

  function hizmetOzet() {
    const p = AYAR.paketler.find(x => x.icerik.length === S.hizmet.length && x.icerik.every(id => S.hizmet.includes(id)));
    return p ? p.ad : S.hizmet.map(id => ad(AYAR.hizmetler, id)).join(", ");
  }
  function cizHizmet() {
    const c = carpan(), ozel = c === null;
    let h = `<div class="hp-g tek">${AYAR.paketler.map(p => {
      const sec = S.mod === "paket" && hizmetOzet() === p.ad;
      return `<button type="button" class="hp-o hp-pk" data-paket="${p.id}" aria-pressed="${sec}">
        <span class="t"><em>${p.etiket}</em>${p.ad}<small>${p.maddeler.map(m => m.replace(/ \(Standart veya HDR\)/, "")).join(" · ")}</small></span>
        <span class="p">${ozel ? "Özel teklif" : tl(paketFiyat(p, {fotoTur: "normal"}, c)) + "'den"}</span></button>`;
    }).join("")}</div>`;
    if (S.mod !== "tek") return h + `<button type="button" class="hp-link" data-mod="tek">Paket istemiyorum, hizmetleri tek tek seçeceğim</button>`;
    h += `<p class="hp-hint" style="margin:14px 0 8px">Ya da sadece ihtiyacınız olanı seçin (birden fazla seçebilirsiniz):</p>
      <div class="hp-g tek">${AYAR.hizmetler.map(x => {
        const f = x.id === "foto" ? psik(AYAR.fotoTurleri[0].fiyat * (c || 1)) : psik(x.fiyat * (c || 1));
        return `<button type="button" class="hp-o" data-hizmet="${x.id}" aria-pressed="${S.hizmet.includes(x.id)}">
          <span class="t">${x.ad}<small>${x.aciklama}</small></span><span class="p">${ozel ? "" : tl(f) + (x.id === "foto" ? "'den" : "")}</span></button>`;
      }).join("")}</div>`;
    const pk = AYAR.paketler.find(p => p.icerik.every(id => S.hizmet.includes(id)));
    if (pk && !ozel) h += `<p class="hp-hint">Bu seçim ${pk.ad} kapsamında; daha ucuz olan paket fiyatı uygulanır.</p>`;
    return h + `<button type="button" class="hp-next" data-devam="hizmet" ${S.hizmet.length ? "" : "disabled"}>Devam</button>`;
  }
  function cizFoto() {
    const c = carpan(), pk = AYAR.paketler.find(p => p.icerik.every(id => S.hizmet.includes(id)));
    return `<div class="hp-g">${AYAR.fotoTurleri.map(f => {
      const fiyat = c === null ? "" : pk ? tl(paketFiyat(pk, {fotoTur: f.id}, c)) + " paket" : tl(psik(f.fiyat * c));
      return `<button type="button" class="hp-o" data-foto="${f.id}" aria-pressed="${S.fotoTur === f.id}"><span class="t">${f.ad}<small>${fiyat}</small></span></button>`;
    }).join("")}</div>
    <p class="hp-hint">Standart: tek pozlama, doğal ışıkta temiz kareler. HDR: her kare birkaç pozlamanın birleşimi; pencereden görünen manzara da iç mekan da net çıkar.</p>`;
  }
  function cizEkstra() {
    return `<div class="hp-g tek">${ekstraListe().map(e => `<button type="button" class="hp-o" data-ekstra="${e.id}" aria-pressed="${S.ekstra.includes(e.id)}">
      <span class="t">${e.ad}<small>${e.aciklama.replace(/ Video veya Reels seçilince açılır\./, "")}</small></span><span class="p">+${tl(e.sabit)}</span></button>`).join("")}</div>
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
    return `<label class="hp-l" for="hpTarih">Tarih</label>
      <input type="date" id="hpTarih" min="${yarin()}" value="${S.tarih}">
      <p class="hp-l" id="hpSaatL" style="margin-top:12px">Saat</p>
      <div class="hp-saat" role="group" aria-labelledby="hpSaatL">${AYAR.saatler.map(h => `<button type="button" class="hp-o" data-saat="${h}" aria-pressed="${S.saat === h}">${h}</button>`).join("")}</div>
      <p class="hp-hint" id="hpTarihMsg">${S.saat && !tarihOk() ? "Saat seçildi, şimdi tarihi seçin." : "En erken yarın için gün seçebilirsiniz."}</p>`;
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
    let m = `Merhaba Norr Medya, gayrimenkul çekimi için teklif almak istiyorum.\n\nMülk: ${ad(AYAR.tipler, S.tip)}, ${ad(AYAR.m2, S.m2)}\nİlçe: ${S.ilce}\n`;
    if (r.ozel) m += "Hizmetler: " + S.hizmet.map(id => ad(AYAR.hizmetler, id)).join(", ") + (S.fotoTur ? ` (${ad(AYAR.fotoTurleri, S.fotoTur)} fotoğraf)` : "");
    else m += r.satirlar.map(([a, t]) => `• ${a}: ${t < 0 ? "−" : ""}${tl(Math.abs(t))}`).join("\n") + `\n\nToplam: ${tl(r.toplam)} + KDV`;
    m += `\n\nÇekim için istediğim tarih: ${new Date(S.tarih + "T12:00").toLocaleDateString("tr-TR", {weekday: "long", day: "numeric", month: "long", year: "numeric"})}\nSaat: ${S.saat}`;
    if (kodUygulanan) m += `\nİndirim kodu: ${kodUygulanan}`;
    return `https://wa.me/${AYAR.whatsapp}?text=${encodeURIComponent(m)}`;
  }

  /* ---------- üstteki fiyat ---------- */
  function ustFiyat() {
    const out = hp.querySelector("#hpFiyat"), not = hp.querySelector("#hpNot");
    let f, n;
    if (S.tip && S.m2 && S.hizmet.length) {
      const r = hesapla(durum());
      if (r.ozel) { f = "Özel teklif"; n = "800 m² üstü mülklerde fiyatı birlikte belirliyoruz"; }
      else { f = tl(r.toplam); n = "Seçimlerinize göre · KDV hariç"; }
    } else {
      const c = carpan();
      if (S.m2 && c === null) { f = "Özel teklif"; n = "800 m² üstü mülklerde fiyatı birlikte belirliyoruz"; }
      else { f = enAz(c); n = (S.tip ? ad(AYAR.tipler, S.tip) : "Daire") + (S.m2 ? ", " + ad(AYAR.m2, S.m2) : "") + " için başlangıç fiyatı · KDV hariç"; }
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
    if (d.tip) { S.tip = d.tip; S.edit = null; if (window.vitrin) vitrin.sec(d.tip); return render(true); }
    if (d.m2) { S.m2 = d.m2; S.edit = null; return render(true); }
    if (d.paket) {
      const p = AYAR.paketler.find(x => x.id === d.paket);
      S.mod = "paket"; S.hizmet = [...p.icerik]; S.hizmetOk = true; S.edit = null; return render(true);
    }
    if (d.mod) { S.mod = "tek"; S.hizmetOk = false; render(false); const y = liste.querySelector("[data-hizmet]"); if (y) y.focus({preventScroll: true}); return; }
    if (d.hizmet) {
      S.hizmet = S.hizmet.includes(d.hizmet) ? S.hizmet.filter(x => x !== d.hizmet) : AYAR.hizmetler.map(h => h.id).filter(id => id === d.hizmet || S.hizmet.includes(id));
      S.hizmetOk = false; render(false);
      const y = liste.querySelector(`[data-hizmet="${d.hizmet}"]`); if (y) y.focus({preventScroll: true});
      return;
    }
    if (d.devam === "hizmet") { S.hizmetOk = true; S.edit = null; return render(true); }
    if (d.foto) { S.fotoTur = d.foto; S.edit = null; return render(true); }
    if (d.ekstra) {
      S.ekstra = S.ekstra.includes(d.ekstra) ? S.ekstra.filter(x => x !== d.ekstra) : [...S.ekstra, d.ekstra];
      render(false); const y = liste.querySelector(`[data-ekstra="${d.ekstra}"]`); if (y) y.focus({preventScroll: true}); return;
    }
    if (d.devam === "ekstra") { S.ekstraOk = true; S.edit = null; return render(true); }
    if (d.saat) { S.saat = d.saat; if (tarihOk()) { S.edit = null; return render(true); } render(false); const t = liste.querySelector("#hpTarih"); if (t) t.focus(); return; }
    if (b.id === "hpKodBtn") return kod();
    if ("kodac" in d) { kodAcik = true; render(false); liste.querySelector("#hpKod").focus({preventScroll: true}); return; }
  });
  liste.addEventListener("change", e => {
    if (e.target.id === "hpIlce") {
      const [bolge, ilce] = (e.target.value || "|").split("|");
      S.bolge = bolge; S.ilce = ilce || ""; if (S.ilce) S.edit = null;
      return render(!!S.ilce);
    }
    if (e.target.id === "hpTarih") {
      S.tarih = e.target.value;
      const msg = liste.querySelector("#hpTarihMsg");
      if (S.tarih && !tarihOk()) { if (msg) msg.textContent = "Bu tarih geçti. En erken yarını seçebilirsiniz."; return; }
      if (tarihOk() && S.saat) { S.edit = null; return render(true); }
      if (msg) msg.textContent = tarihOk() ? "Şimdi saati seçin." : "En erken yarın için gün seçebilirsiniz.";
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
