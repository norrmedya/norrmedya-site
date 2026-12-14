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
  let cur = 0, busy = false, bekleyen = null;
  const dinleyiciler = [];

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
    i = (i + tipler.length) % tipler.length;
    if (busy) { bekleyen = [i, dir]; return; }
    if (i === cur) return;
    const old = models[cur]; cur = (i + tipler.length) % tipler.length;
    const nw = models[cur];
    setText(tipler[cur]);
    dinleyiciler.forEach(f => f(tipler[cur].id));
    if (!window.gsap || az) { models.forEach(m => m.classList.toggle("on", m === nw)); return; }
    busy = true;
    nw.classList.add("on");
    gsap.timeline({onComplete: () => { old.classList.remove("on"); gsap.set([old, nw], {clearProps: "all"}); busy = false; if (bekleyen) { const b = bekleyen; bekleyen = null; go(b[0], b[1]); } }})
      .to(old, {xPercent: dir > 0 ? -55 : 55, yPercent: -30, scale: .45, opacity: 0, duration: .8, ease: "power3.inOut"}, 0)
      .fromTo(nw, {xPercent: dir > 0 ? 70 : -70, yPercent: 40, scale: .35, opacity: 0}, {xPercent: 0, yPercent: 0, scale: 1, opacity: 1, duration: .9, ease: "power3.out"}, .15)
      .fromTo(["#vitType", "#vitDesc"], {y: 14, opacity: 0}, {y: 0, opacity: 1, duration: .5, stagger: .06, ease: "power3.out"}, .25);
  }

  $("#vitPrev").addEventListener("click", () => go(cur - 1, -1));
  $("#vitNx").addEventListener("click", () => go(cur + 1, 1));
  nextBtn.addEventListener("click", () => go(cur + 1, 1));
  vit.addEventListener("keydown", e => { if (e.key === "ArrowRight") go(cur + 1, 1); if (e.key === "ArrowLeft") go(cur - 1, -1); });
  let sx = null;
  stage.addEventListener("pointerdown", e => { sx = e.clientX; });
  stage.addEventListener("pointerup", e => { if (sx === null) return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 40) go(cur + (d < 0 ? 1 : -1), d < 0 ? 1 : -1); });

  // Panelle bağlantı: hesap.js tip seçince vitrin döner, vitrin dönünce panel haber alır
  window.vitrin = {
    sec: id => { const i = tipler.findIndex(t => t.id === id); if (i >= 0) go(i, i > cur ? 1 : -1); },
    simdiki: () => tipler[cur].id,
    dinle: f => dinleyiciler.push(f)
  };
  $("#vitIsler").addEventListener("click", e => {
    e.preventDefault();
    const t = document.getElementById("isler");
    if (window.lenis) lenis.scrollTo(t, {offset: -80, duration: 1.4}); else t.scrollIntoView({behavior: az ? "auto" : "smooth"});
    history.replaceState(null, "", "#isler");
  });
  $("#vitCta").addEventListener("click", e => {
    e.preventDefault();
    const hp = document.getElementById("hesapla");
    if (matchMedia("(max-width:980px)").matches) { if (window.lenis) lenis.scrollTo(hp, {offset: -90}); else hp.scrollIntoView({behavior: az ? "auto" : "smooth"}); }
    hp.classList.remove("vurgu"); void hp.offsetWidth; hp.classList.add("vurgu");
    const ilk = hp.querySelector(".hp-step.open button, .hp-step.open select, .hp-step.open input");
    if (ilk) ilk.focus({preventScroll: true});
  });

  models[0].classList.add("on");
  setText(tipler[0]);
  if (window.gsap && !az) {
    gsap.from(models[0], {yPercent: 25, scale: .8, opacity: 0, duration: 1.1, ease: "power3.out", delay: .15});
    gsap.from(".vit-left > *, .hp", {y: 18, opacity: 0, duration: .7, stagger: .06, ease: "power3.out", delay: .1});
  }
})();
