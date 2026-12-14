/* ===== Mülk vitrini (referans: gayrimenkularayüzü) =====
   Ortada izometrik mülk modeli; tip değişince model değişir, arka plan rengi değişir,
   sağda başlangıç fiyatı ve büyüklük seçimi. Fiyatlar sayfadaki AYAR ayarlarından hesaplanır. */
(function () {
  const vit = document.getElementById("vitrin");
  if (!vit || typeof AYAR === "undefined") return;
  const $ = s => vit.querySelector(s);
  const NS = "http://www.w3.org/2000/svg";
  const az = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- modeller ve arka plan fotoğrafları ---------- */
  const IMG = "/assets/img/";
  function drawModel(id) {
    const im = document.createElement("img");
    im.className = "vit-obj"; im.src = IMG + "gayrimenkul/model-" + TIP[id].model + ".webp"; im.alt = "";
    im.loading = id === "daire" ? "eager" : "lazy";
    return im;
  }

  /* ---------- içerik ---------- */
  const TIP = {
    daire: {renk: "#1F3E5C", model: "daire", arka: "gayrimenkul/site-ustten.webp", metin: "Satılık ve kiralık daireler için ilanda öne çıkan fotoğraf, video ve Reels."},
    villa: {renk: "#5B3B1F", model: "villa", arka: "gayrimenkul/villa-aksam-1280.webp", gece: "gayrimenkul/villa-gece-1280.webp", metin: "Bahçesi, havuzu ve çevresiyle villanın tamamını iç, dış ve drone çekimiyle anlatıyoruz."},
    ofis:  {renk: "#2C3A4B", model: "ofis-dukkan", arka: "gayrimenkul/studyo.webp", metin: "Ofis ve dükkanlar için aydınlık, düzenli ve profesyonel görünen çekimler."},
    bina:  {renk: "#1F4440", model: "bina-otel", arka: "giris/gayrimenkul-arka-1280.webp", metin: "Bina, yurt ve oteller için cephe, ortak alanlar ve konum; içeriden ve havadan."},
    arsa:  {renk: "#4A4A22", model: "arsa", arka: "gayrimenkul/arsa.webp", metin: "Arsanın sınırlarını, ulaşımını ve çevresini drone ile tek karede gösteriyoruz."}
  };
  const tipler = AYAR.tipler.filter(t => TIP[t.id]);
  const paket = AYAR.paketler[0];
  const psik = n => Math.max(0, Math.ceil(Math.round(n) / 500) * 500 - 10);
  const tl = n => "₺" + n.toLocaleString("tr-TR");
  let cur = 0, m2 = AYAR.m2[0].id, busy = false;

  const bgWrap = vit.querySelector(".vit-bg");
  const bgs = tipler.map((t, i) => {
    const d = document.createElement("div"); d.className = "vit-bgp" + (i ? "" : " on");
    d.style.backgroundImage = `url(${IMG}${TIP[t.id].arka})`;
    if (TIP[t.id].gece) { const n = document.createElement("div"); n.className = "gece"; n.style.backgroundImage = `url(${IMG}${TIP[t.id].gece})`; d.appendChild(n); }
    bgWrap.appendChild(d); return d;
  });
  const stage = $(".vit-stage"), models = tipler.map(t => {
    const w = document.createElement("div"); w.className = "vit-model"; w.appendChild(drawModel(t.id)); stage.appendChild(w); return w;
  });
  const nextBtn = $("#vitNext"), nextArt = $(".vit-next-art");
  const thumbs = tipler.map(t => { const s = drawModel(t.id); return s; });

  // büyüklük seçimi
  const chips = $("#vitM2");
  chips.innerHTML = AYAR.m2.map(m => `<button type="button" data-m2="${m.id}" aria-pressed="${m.id === m2}">${m.ad.replace(" m²", "").replace("800 üstü", "800+")}</button>`).join("");
  chips.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    m2 = b.dataset.m2;
    chips.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
    price(true);
  });

  function price(anim) {
    const t = tipler[cur], m = AYAR.m2.find(x => x.id === m2);
    const out = $("#vitPrice"), note = $("#vitNote");
    if (m.carpan === null) { out.textContent = "Özel teklif"; note.textContent = "800 m² üstü mülklerde fiyatı birlikte belirliyoruz"; }
    else { out.textContent = tl(psik(paket.fiyat.normal * t.carpan * m.carpan)); note.textContent = `${paket.ad}: fotoğraf, video ve drone · KDV hariç`; }
    if (anim && window.gsap && !az) gsap.fromTo(out, {y: 10, opacity: 0}, {y: 0, opacity: 1, duration: .4, ease: "power3.out"});
  }

  function setText(t) {
    $("#vitType").textContent = t.ad;
    $("#vitDesc").textContent = TIP[t.id].metin;
    $("#vitCount").textContent = `${String(cur + 1).padStart(2, "0")} / ${String(tipler.length).padStart(2, "0")}`;
    vit.style.setProperty("--vit", TIP[t.id].renk);
    bgs.forEach((b, i) => b.classList.toggle("on", i === cur));
    const n = tipler[(cur + 1) % tipler.length];
    nextArt.replaceChildren(thumbs[(cur + 1) % tipler.length]);
    nextBtn.setAttribute("aria-label", `Sonraki mülk tipi: ${n.ad}`);
    $("#vitNextName").textContent = n.ad;
  }

  function go(i, dir = 1) {
    if (busy || i === cur) return;
    const old = models[cur]; cur = (i + tipler.length) % tipler.length;
    const nw = models[cur];
    setText(tipler[cur]); price(false);
    if (!window.gsap || az) { models.forEach(m => m.classList.toggle("on", m === nw)); return; }
    busy = true;
    nw.classList.add("on");
    gsap.timeline({onComplete: () => { old.classList.remove("on"); gsap.set([old, nw], {clearProps: "all"}); busy = false; }})
      .to(old, {xPercent: dir > 0 ? -55 : 55, yPercent: -30, scale: .45, opacity: 0, duration: .8, ease: "power3.inOut"}, 0)
      .fromTo(nw, {xPercent: dir > 0 ? 70 : -70, yPercent: 40, scale: .35, opacity: 0}, {xPercent: 0, yPercent: 0, scale: 1, opacity: 1, duration: .9, ease: "power3.out"}, .15)
      .fromTo(["#vitType", "#vitDesc", ".vit-price"], {y: 14, opacity: 0}, {y: 0, opacity: 1, duration: .5, stagger: .06, ease: "power3.out"}, .25);
  }

  $("#vitPrev").addEventListener("click", () => go(cur - 1, -1));
  $("#vitNx").addEventListener("click", () => go(cur + 1, 1));
  nextBtn.addEventListener("click", () => go(cur + 1, 1));
  vit.addEventListener("keydown", e => { if (e.key === "ArrowRight") go(cur + 1, 1); if (e.key === "ArrowLeft") go(cur - 1, -1); });
  let sx = null;
  stage.addEventListener("pointerdown", e => { sx = e.clientX; });
  stage.addEventListener("pointerup", e => { if (sx === null) return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 40) go(cur + (d < 0 ? 1 : -1), d < 0 ? 1 : -1); });

  // "Fiyatı hesapla": seçilen tip ve büyüklük hesaplayıcıda işaretli gelsin
  $("#vitCta").addEventListener("click", e => {
    const t = document.getElementById("tip-" + tipler[cur].id), m = document.getElementById("m2-" + m2);
    [t, m].forEach(r => { if (r && !r.checked) { r.checked = true; r.dispatchEvent(new Event("change", {bubbles: true})); } });
    e.preventDefault();
    const target = document.getElementById("hesapla");
    if (window.lenis) lenis.scrollTo(target, {offset: -90}); else target.scrollIntoView({behavior: az ? "auto" : "smooth"});
  });

  models[0].classList.add("on");
  setText(tipler[0]); price(false);
  if (window.gsap && !az) {
    gsap.from(models[0], {yPercent: 25, scale: .8, opacity: 0, duration: 1.1, ease: "power3.out", delay: .15});
    gsap.from(".vit-left > *, .vit-right > *", {y: 18, opacity: 0, duration: .7, stagger: .06, ease: "power3.out", delay: .1});
  }
})();
