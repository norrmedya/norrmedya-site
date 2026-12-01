/* ===== Drone açılışı: çizilmiş drone + izometrik villa, kaydırmayla oynar =====
   GSAP + ScrollTrigger gerektirir. Hareket azaltma açıksa ya da GSAP yoksa bölüm gizlenir. */
(function () {
  const root = document.documentElement;
  const intro = document.getElementById("intro");
  if (!intro) return;
  if (!window.gsap || !window.ScrollTrigger || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    root.classList.remove("intro-on");
    return;
  }

  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };

  /* --- izometrik izdüşüm --- */
  const S = 26, C30 = 0.866;
  const OX = -((6 - 7.5) * C30 * S), OY = -((6 + 7.5) * 0.5 * S - 2.5 * S);
  const P = (x, y, z) => [(x - y) * C30 * S + OX, (x + y) * 0.5 * S - z * S + OY];
  const pts = arr => arr.map(p => P(...p).map(v => v.toFixed(1)).join(",")).join(" ");
  const poly = (g, arr, fill, extra = {}) => el("polygon", Object.assign({ points: pts(arr), fill }, extra), g);

  function box(g, x0, x1, y0, y1, z0, z1, c) {
    poly(g, [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], c.right);   // sağ yüz (x = x1)
    poly(g, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], c.left);    // sol yüz (y = y1)
    poly(g, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], c.top);     // üst
  }
  const camX = (g, x, y0, y1, z0, z1) => poly(g, [[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], "#16222E", { class: "glass" });
  const camY = (g, y, x0, x1, z0, z1) => poly(g, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], "#16222E", { class: "glass" });

  /* --- sahne --- */
  const svg = el("svg", { viewBox: "-520 -330 1040 660", class: "scene", "aria-hidden": "true" });
  intro.querySelector(".stage-art").appendChild(svg);
  const defs = el("defs", {}, svg);
  const glow = el("radialGradient", { id: "poolGlow" }, defs);
  el("stop", { offset: "0", "stop-color": "#7FD3F0", "stop-opacity": ".55" }, glow);
  el("stop", { offset: "1", "stop-color": "#7FD3F0", "stop-opacity": "0" }, glow);
  const halo = el("radialGradient", { id: "droneHalo" }, defs);
  el("stop", { offset: "0", "stop-color": "#7FB7E6", "stop-opacity": ".22" }, halo);
  el("stop", { offset: "1", "stop-color": "#7FB7E6", "stop-opacity": "0" }, halo);
  const lamp = el("radialGradient", { id: "lamp" }, defs);
  el("stop", { offset: "0", "stop-color": "#F2B75B", "stop-opacity": ".55" }, lamp);
  el("stop", { offset: "1", "stop-color": "#F2B75B", "stop-opacity": "0" }, lamp);

  const world = el("g", { class: "world" }, svg);
  const ground = el("g", {}, world);
  const behind = el("g", {}, world);           // drone villanın arkasındayken
  const backTrees = el("g", {}, world);
  const house = el("g", {}, world);
  const front = el("g", {}, world);            // drone villanın önündeyken

  // arsa ve çim
  poly(ground, [[-2, -2, 0], [18, -2, 0], [18, 16, 0], [-2, 16, 0]], "#13261F");
  poly(ground, [[-2, 16, 0], [18, 16, 0], [18, 16, -0.6], [-2, 16, -0.6]], "#0C1913");
  poly(ground, [[18, -2, 0], [18, 16, 0], [18, 16, -0.6], [18, -2, -0.6]], "#0F1F18");
  poly(ground, [[0, 0, 0], [16, 0, 0], [16, 14, 0], [0, 14, 0]], "#1F3E30");
  // yürüyüş yolu ve havuz güvertesi
  poly(ground, [[5, 11, .02], [7, 11, .02], [7, 16, .02], [5, 16, .02]], "#8C8577");
  poly(ground, [[10.6, 3.4, .03], [16, 3.4, .03], [16, 10.6, .03], [10.6, 10.6, .03]], "#A69D8C");
  poly(ground, [[11.4, 4.2, .04], [15.2, 4.2, .04], [15.2, 9.8, .04], [11.4, 9.8, .04]], "#2F8FB5");
  const [px, py] = P(13.3, 7, 0);
  el("ellipse", { cx: px, cy: py, rx: 120, ry: 60, fill: "url(#poolGlow)", class: "night-glow" }, ground);

  // villa: zemin kat, üst kat (konsol), çatı
  const wall = { top: "#3A4652", right: "#E6E0D4", left: "#C9C1B2" };
  box(house, 2, 10, 4, 11, 0, 3, wall);
  camX(house, 10.01, 5.2, 7.4, .35, 2.6); camX(house, 10.01, 7.7, 10.4, .35, 2.6);
  camY(house, 11.01, 2.8, 5.6, .35, 2.6); camY(house, 11.01, 6.6, 9.4, .35, 2.6);
  poly(house, [[5.8, 11.02, 0], [6.4, 11.02, 0], [6.4, 11.02, 2.3], [5.8, 11.02, 2.3]], "#5B4632");   // kapı
  box(house, 4, 12.4, 3.6, 9, 3, 5.6, { top: "#2B3440", right: "#F1ECE2", left: "#D4CCBD" });
  camX(house, 12.41, 4.2, 8.4, 3.35, 5.2);
  camY(house, 9.01, 4.6, 11.8, 3.35, 5.2);
  box(house, 3.6, 12.9, 3.2, 9.4, 5.6, 5.95, { top: "#1D252E", right: "#B7AE9F", left: "#9D9586" });
  // ağaçlar
  [[0.8, 1.2, 1.1], [15.4, 0.8, 1.3], [1.2, 12.8, 1.2], [15.2, 12.6, 1.0], [0.9, 7, .9]].forEach(([x, y, r]) => {
    const [tx, ty] = P(x, y, 0);
    const g = (x + y) < 12 ? backTrees : house;   // arkadaki ağaçlar villanın arkasında kalsın
    el("rect", { x: tx - 3, y: ty - 26 * r, width: 6, height: 26 * r, fill: "#3B2A1C" }, g);
    el("circle", { cx: tx, cy: ty - 34 * r, r: 22 * r, fill: "#244B36" }, g);
    el("circle", { cx: tx - 6 * r, cy: ty - 40 * r, r: 12 * r, fill: "#2F5E44" }, g);
  });
  // bahçe lambaları
  [[4.5, 13], [8, 13], [16.5, 11.5]].forEach(([x, y]) => {
    const [lx, ly] = P(x, y, 0);
    el("ellipse", { cx: lx, cy: ly, rx: 40, ry: 20, fill: "url(#lamp)", class: "night-glow" }, ground);
    el("rect", { x: lx - 1.5, y: ly - 14, width: 3, height: 14, fill: "#6C6458" }, house);
  });

  /* --- drone (markasız çizim, 3/4 önden) --- */
  function drawDrone(g) {
    el("ellipse", { cx: 0, cy: 46, rx: 46, ry: 7, fill: "#000", opacity: ".28", class: "d-shadow" }, g);
    el("ellipse", { cx: 0, cy: 0, rx: 95, ry: 55, fill: "url(#droneHalo)", class: "d-halo" }, g);
    const arm = { stroke: "#46596B", "stroke-width": 6, "stroke-linecap": "round" };
    [[-38, -16], [38, -16]].forEach(([x, y]) => el("line", Object.assign({ x1: 0, y1: -2, x2: x, y2: y }, arm), g));
    // arka pervaneler
    [[-38, -16], [38, -16]].forEach(([x, y]) => rotor(g, x, y - 7, 22));
    el("rect", { x: -26, y: -12, width: 52, height: 22, rx: 10, fill: "#2C3A47" }, g);
    el("rect", { x: -22, y: -12, width: 44, height: 8, rx: 4, fill: "#5A6E80" }, g);
    el("rect", { x: -18, y: -11, width: 26, height: 2, rx: 1, fill: "#9DB0C0", opacity: ".7" }, g);
    el("circle", { cx: 18, cy: -2, r: 2.2, fill: "#F2B75B", class: "d-led" }, g);
    [[-56, 6], [56, 6]].forEach(([x, y]) => el("line", Object.assign({ x1: 0, y1: 2, x2: x, y2: y }, arm), g));
    [[-56, 6], [56, 6], [-38, -16], [38, -16]].forEach(([x, y]) => el("rect", { x: x - 4, y: y - 8, width: 8, height: 9, rx: 2, fill: "#111A22" }, g));
    // gimbal + kamera
    el("rect", { x: -9, y: 9, width: 18, height: 8, rx: 3, fill: "#111A22" }, g);
    el("rect", { x: -11, y: 15, width: 22, height: 15, rx: 5, fill: "#1B2530" }, g);
    el("circle", { cx: 0, cy: 22.5, r: 5.5, fill: "#0A1016" }, g);
    el("circle", { cx: -1.6, cy: 21, r: 1.8, fill: "#7FB7E6" }, g);
    // ön pervaneler
    [[-56, 6], [56, 6]].forEach(([x, y]) => rotor(g, x, y - 7, 28));
  }
  function rotor(g, x, y, r) {
    el("ellipse", { cx: x, cy: y, rx: r, ry: r * 0.24, fill: "rgba(210,225,238,.13)" }, g);
    el("ellipse", { cx: x, cy: y, rx: r, ry: r * 0.24, fill: "none", stroke: "rgba(240,245,250,.75)", "stroke-width": 1.6,
      "stroke-dasharray": `${r * .9} ${r * 1.6}`, class: "d-blade" }, g);
    el("circle", { cx: x, cy: y, r: 2.4, fill: "#C9D3DC" }, g);
  }
  const drone = el("g", { class: "drone" }, front);
  const droneInner = el("g", {}, drone);
  drawDrone(droneInner);

  /* --- kaydırma zaman çizelgesi --- */
  const glass = svg.querySelectorAll(".glass");
  const nightGlow = svg.querySelectorAll(".night-glow");
  const caps = intro.querySelectorAll(".icap");
  const dar = innerWidth < 700;
  const CX = 10, CY = 40, RX = dar ? 290 : 400, RY = dar ? 140 : 165;     // yörünge (svg birimi)
  const orbit = { a: 90 };                         // 90° = önde, altta
  function placeOnOrbit() {
    const t = orbit.a * Math.PI / 180;
    const x = CX + RX * Math.cos(t), y = CY + RY * Math.sin(t), depth = Math.sin(t);
    const parent = depth < 0 ? behind : front;
    if (drone.parentNode !== parent) parent.appendChild(drone);
    const sc = 0.62 + 0.26 * (depth + 1) / 2;
    const tilt = -Math.sin(t + Math.PI / 2) * 9;   // gidiş yönüne hafif eğim
    gsap.set(drone, { x, y, scale: sc, rotation: tilt, transformOrigin: "50% 50%" });
  }

  gsap.registerPlugin(ScrollTrigger);
  gsap.set(drone, { x: 0, y: dar ? -110 : -95, scale: dar ? 3.2 : 3.6, transformOrigin: "50% 50%" });
  const sahne = [ground, backTrees, house];
  gsap.set(sahne, { opacity: .1 });
  gsap.set(glass, { fill: "#16222E" });
  gsap.set(nightGlow, { opacity: 0 });
  gsap.set(caps, { opacity: 0, y: 24 });

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: intro, start: "top top", end: "bottom bottom", scrub: 0.8 }
  });
  tl
    // 1) büyük drone karşılar, sonra küçülüp yörüngeye iner; villa belirir
    .to(".intro-title", { opacity: 0, y: -40, duration: .8 }, 0.4)
    .to(".intro-hint", { opacity: 0, duration: .4 }, 0.2)
    .to(sahne, { opacity: 1, duration: 1.2 }, 0.6)
    .fromTo(world, { scale: .72, svgOrigin: "0 0" }, { scale: 1, svgOrigin: "0 0", duration: 1.6, ease: "power1.inOut" }, 0.6)
    .to(drone, { x: CX, y: CY + RY, scale: .88, duration: 1.4, ease: "power2.inOut" }, 0.7)
    .to(svg.querySelector(".d-halo"), { opacity: 0, duration: .8 }, 1.2)
    // 2) villanın etrafında bir tur
    .to(orbit, { a: 90 + 360, duration: 6, onUpdate: placeOnOrbit }, 2.1)
    .to(".sky-night", { opacity: 1, duration: 5 }, 2.1)
    .to(glass, { fill: "#F2B75B", duration: .5, stagger: .35 }, 2.6)
    .to(nightGlow, { opacity: 1, duration: 2 }, 3.5);
  // 3) hizmet yazıları sırayla
  caps.forEach((c, i) => {
    const at = 2.4 + i * 1.45;
    tl.to(c, { opacity: 1, y: 0, duration: .45, ease: "power2.out" }, at)
      .to(c, { opacity: 0, y: -24, duration: .45, ease: "power2.in" }, at + 1.1);
  });
  // 4) villaya yaklaşıp asıl sayfaya geçiş
  tl.to(world, { scale: 2.3, y: -40, svgOrigin: "0 0", duration: 1.6, ease: "power2.in" }, 8.3)
    .to(".stage-fade", { opacity: 1, duration: 1 }, 9);

  // gezintiyi geç
  const skip = document.getElementById("skipIntro");
  skip.addEventListener("click", () => {
    const hedef = document.querySelector(".top");
    if (window.lenis) lenis.scrollTo(hedef, { offset: 0, duration: 1.2 }); else hedef.scrollIntoView({ behavior: "smooth" });
  });
  ScrollTrigger.create({ trigger: intro, start: "bottom 90%", onEnter: () => skip.classList.add("gone"), onLeaveBack: () => skip.classList.remove("gone") });
})();
