/* ===== Mülk vitrini (referans: gayrimenkularayüzü) =====
   Ortada izometrik mülk modeli; tip değişince model değişir, arka plan rengi değişir,
   sağda başlangıç fiyatı ve büyüklük seçimi. Fiyatlar sayfadaki AYAR ayarlarından hesaplanır. */
(function () {
  const vit = document.getElementById("vitrin");
  if (!vit || typeof AYAR === "undefined") return;
  const $ = s => vit.querySelector(s);
  const NS = "http://www.w3.org/2000/svg";
  const az = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- izometrik çizim ---------- */
  const C30 = 0.866, S = 22;
  const P = (x, y, z) => [(x - y) * C30 * S, (x + y) * 0.5 * S - z * S];
  const pts = a => a.map(p => P(...p).map(v => v.toFixed(1)).join(",")).join(" ");
  const el = (tag, at, par) => { const n = document.createElementNS(NS, tag); for (const k in at) n.setAttribute(k, at[k]); if (par) par.appendChild(n); return n; };
  const poly = (g, a, fill, extra = {}) => el("polygon", Object.assign({points: pts(a), fill}, extra), g);
  function box(g, x0, x1, y0, y1, z0, z1, c) {
    poly(g, [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], c[2]);   // sağ yüz
    poly(g, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], c[1]);   // sol yüz
    poly(g, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], c[0]);   // üst
  }
  // pencereler: sağ yüzde (x sabit) ve sol yüzde (y sabit) ızgara
  function winsX(g, x, y0, y1, z0, z1, cols, rows, fill, lit) {
    const w = (y1 - y0) / cols, h = (z1 - z0) / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const a = y0 + i * w + w * .22, b = y0 + (i + 1) * w - w * .22, c = z0 + j * h + h * .28, d = z0 + (j + 1) * h - h * .18;
      poly(g, [[x, a, c], [x, b, c], [x, b, d], [x, a, d]], lit && (i * 7 + j * 3) % 5 === 0 ? "#F2C77A" : fill);
    }
  }
  function winsY(g, y, x0, x1, z0, z1, cols, rows, fill, lit) {
    const w = (x1 - x0) / cols, h = (z1 - z0) / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const a = x0 + i * w + w * .22, b = x0 + (i + 1) * w - w * .22, c = z0 + j * h + h * .28, d = z0 + (j + 1) * h - h * .18;
      poly(g, [[a, y, c], [b, y, c], [b, y, d], [a, y, d]], lit && (i * 5 + j * 2) % 4 === 1 ? "#F2C77A" : fill);
    }
  }
  function tree(g, x, y, r = 0.9, c = "#4E8A5B") {
    const [cx, cy] = P(x, y, 0);
    el("rect", {x: cx - 2, y: cy - r * S * 1.2, width: 4, height: r * S * 1.2, fill: "#5A3F2A"}, g);
    el("circle", {cx, cy: cy - r * S * 1.5, r: r * S * .8, fill: c}, g);
    el("circle", {cx: cx - r * S * .25, cy: cy - r * S * 1.7, r: r * S * .35, fill: "rgba(255,255,255,.12)"}, g);
  }
  const plate = (g, x0, x1, y0, y1, c = ["#3E6B4A", "#2C4C36", "#24402E"]) => box(g, x0, x1, y0, y1, -0.35, 0, c);

  const MODELS = {
    daire(g) {
      plate(g, -1, 7, -1, 5);
      box(g, 0, 6, 0, 4, 0, 8, ["#E9E4DA", "#CFC7B8", "#B3AA9A"]);
      winsX(g, 6, 0, 4, 0.4, 7.6, 3, 6, "#24384A", true);
      winsY(g, 4, 0, 6, 0.4, 7.6, 4, 6, "#2B4258", true);
      for (let k = 1; k < 6; k++) box(g, 0.4, 5.6, 4, 4.45, k * 1.27 - 0.08, k * 1.27, ["#F4F1EA", "#D9D2C4", "#BDB3A2"]);   // balkonlar
      box(g, -0.1, 6.1, -0.1, 4.1, 8, 8.35, ["#D7CFC0", "#B9B0A0", "#9D9384"]);
      tree(g, 6.5, 4.6, .8); tree(g, -0.5, 4.4, .7);
    },
    villa(g) {
      plate(g, -2, 10, -2, 8);
      poly(g, [[5.2, 4.4, 0.01], [8.8, 4.4, 0.01], [8.8, 7.4, 0.01], [5.2, 7.4, 0.01]], "#5FB7D9");   // havuz
      poly(g, [[5.5, 4.7, 0.02], [8.5, 4.7, 0.02], [8.5, 5.4, 0.02], [5.5, 5.4, 0.02]], "rgba(255,255,255,.35)");
      box(g, 0, 6, 0, 4, 0, 2.6, ["#F1ECE3", "#D6CDBE", "#BBB09F"]);
      box(g, 1, 5, 0.4, 3.4, 2.6, 4.8, ["#F6F2EA", "#DCD3C5", "#C1B6A6"]);
      box(g, -0.2, 6.2, -0.2, 4.2, 2.6, 2.8, ["#8B6A4A", "#6E523A", "#5C432F"]);
      box(g, 0.8, 5.2, 0.2, 3.6, 4.8, 5.0, ["#8B6A4A", "#6E523A", "#5C432F"]);
      winsX(g, 6, 0, 4, 0.3, 2.4, 2, 1, "#2B4258", true);
      winsY(g, 4, 0, 6, 0.3, 2.4, 3, 1, "#2B4258", true);
      winsY(g, 3.4, 1, 5, 2.9, 4.6, 2, 1, "#2B4258", true);
      winsX(g, 5, 0.4, 3.4, 2.9, 4.6, 2, 1, "#2B4258", false);
      tree(g, 9.2, 0, 1); tree(g, -1.2, 7, 1.1); tree(g, 9.4, 7.8, .8, "#5E9A63");
    },
    ofis(g) {
      plate(g, -1, 6, -1, 6, ["#6B7480", "#4E5662", "#424954"]);
      box(g, 0, 5, 0, 5, 0, 12, ["#9FB3C6", "#5E7E9C", "#46637F"]);
      for (let z = 1; z < 12; z += 1) {
        poly(g, [[5, 0, z], [5, 5, z], [5, 5, z + .06], [5, 0, z + .06]], "rgba(255,255,255,.35)");
        poly(g, [[0, 5, z], [5, 5, z], [5, 5, z + .06], [0, 5, z + .06]], "rgba(255,255,255,.3)");
      }
      for (let k = 1; k < 5; k++) {
        poly(g, [[5, k, 0], [5, k + .05, 0], [5, k + .05, 12], [5, k, 12]], "rgba(255,255,255,.18)");
        poly(g, [[k, 5, 0], [k + .05, 5, 0], [k + .05, 5, 12], [k, 5, 12]], "rgba(255,255,255,.15)");
      }
      poly(g, [[5, 0.3, 12], [5, 2.2, 12], [5, 2.2, 0], [5, 0.3, 0]], "rgba(255,255,255,.12)");   // cam parlaması
      box(g, 1.5, 3.5, 1.5, 3.5, 12, 12.9, ["#C9D3DD", "#A2B0BE", "#8797A7"]);
      box(g, 1.5, 3.5, 5, 5.6, 0, 1.4, ["#DDE3E8", "#B9C3CC", "#9EA9B4"]);   // giriş saçağı
    },
    bina(g) {
      plate(g, -1, 11, -1, 6, ["#5C6670", "#454E57", "#3A424A"]);
      box(g, 0, 10, 0, 5, 0, 0.9, ["#BFA88C", "#A08A70", "#8A765E"]);
      box(g, 0, 10, 0, 5, 0.9, 6.5, ["#E3D3BE", "#C7B39A", "#AE9980"]);
      winsX(g, 10, 0, 5, 1.2, 6.2, 3, 4, "#2B4258", true);
      winsY(g, 5, 0, 10, 1.2, 6.2, 8, 4, "#2B4258", true);
      box(g, 3.5, 6.5, 5, 6.2, 0.9, 1.15, ["#2C3E50", "#22323F", "#1B2833"]);   // giriş saçağı
      box(g, -0.15, 10.15, -0.15, 5.15, 6.5, 6.85, ["#CDBBA3", "#B09B82", "#96836C"]);
      box(g, 6.8, 9, 0.8, 3, 6.85, 7.9, ["#B9C2CB", "#97A2AD", "#7E8994"]);
      tree(g, 10.6, 5.6, .7); tree(g, -0.6, 5.6, .7);
    },
    arsa(g) {
      plate(g, -1, 11, -1, 9, ["#B79A63", "#8E744A", "#7A633F"]);
      poly(g, [[0, 0, .01], [10, 0, .01], [10, 8, .01], [0, 8, .01]], "#C9AC72");
      [[0, 0], [10, 0], [10, 8], [0, 8], [5, 0], [5, 8], [0, 4], [10, 4]].forEach(([x, y]) => box(g, x - .12, x + .12, y - .12, y + .12, 0, .9, ["#F2B75B", "#D89B3C", "#B97F2A"]));
      const edge = [[0, 0, .05], [10, 0, .05], [10, 8, .05], [0, 8, .05]];
      el("polygon", {points: pts(edge), fill: "none", stroke: "#F3F5F4", "stroke-width": 2, "stroke-dasharray": "8 7", opacity: .85}, g);
      box(g, 7.2, 7.35, 6.3, 6.45, 0, 2.2, ["#6B5A44", "#57483A", "#47392D"]);            // tabela direği
      box(g, 6.2, 8.4, 6.38, 6.42, 1.4, 2.6, ["#F3F5F4", "#F3F5F4", "#DCE3E8"]);          // tabela
      tree(g, 10.8, 1.5, .9, "#5E8F4E"); tree(g, -0.6, 7.4, 1, "#5E8F4E"); tree(g, 2.5, 9.6, .7, "#6B9A55");
    }
  };

  function drawModel(id) {
    const svg = el("svg", {class: "vit-svg", "aria-hidden": "true"});
    const g = el("g", {}, svg);
    MODELS[id](g);
    document.body.appendChild(svg);                       // ölçmek için geçici
    const b = g.getBBox(); svg.remove();
    const pad = 12;
    svg.setAttribute("viewBox", `${(b.x - pad).toFixed(0)} ${(b.y - pad).toFixed(0)} ${(b.width + pad * 2).toFixed(0)} ${(b.height + pad * 2).toFixed(0)}`);
    return svg;
  }

  /* ---------- içerik ---------- */
  const TIP = {
    daire: {renk: "#1F3E5C", metin: "Satılık ve kiralık daireler için ilanda öne çıkan fotoğraf, video ve Reels."},
    villa: {renk: "#5B3B1F", metin: "Bahçesi, havuzu ve çevresiyle villanın tamamını iç, dış ve drone çekimiyle anlatıyoruz."},
    ofis:  {renk: "#2C3A4B", metin: "Ofis ve dükkanlar için aydınlık, düzenli ve profesyonel görünen çekimler."},
    bina:  {renk: "#1F4440", metin: "Bina, yurt ve oteller için cephe, ortak alanlar ve konum; içeriden ve havadan."},
    arsa:  {renk: "#4A4A22", metin: "Arsanın sınırlarını, ulaşımını ve çevresini drone ile tek karede gösteriyoruz."}
  };
  const tipler = AYAR.tipler.filter(t => TIP[t.id]);
  const paket = AYAR.paketler[0];
  const psik = n => Math.max(0, Math.ceil(Math.round(n) / 500) * 500 - 10);
  const tl = n => "₺" + n.toLocaleString("tr-TR");
  let cur = 0, m2 = AYAR.m2[0].id, busy = false;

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
