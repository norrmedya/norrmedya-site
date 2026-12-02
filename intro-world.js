/* Açılış dünyası: ekipmanlar ve arayüz parçaları kameraya doğru akar.
   Odak düzleminden geçen öğe netleşir, uzaktakiler bulanık kalır. */
(function(){
  const world = document.getElementById("world");
  if (!world || !document.documentElement.classList.contains("intro-on")) return;

  const tr = n => n.toLocaleString("tr-TR");
  const EQ = {
    drone: `<svg viewBox="0 0 200 200"><path d="M80 80 L48 48 M120 80 L152 48 M80 120 L48 152 M120 120 L152 152"/><rect x="74" y="78" width="52" height="44" rx="14"/><circle cx="100" cy="128" r="7" class="soft"/><circle cx="48" cy="48" r="30" class="soft"/><circle cx="152" cy="48" r="30" class="soft"/><circle cx="48" cy="152" r="30" class="soft"/><circle cx="152" cy="152" r="30" class="soft"/><path class="rot" d="M22 48 H74"/><path class="rot" d="M126 48 H178"/><path class="rot" d="M22 152 H74"/><path class="rot" d="M126 152 H178"/></svg>`,
    camera: `<svg viewBox="0 0 240 150"><rect x="30" y="40" width="110" height="70" rx="8"/><path d="M50 40 V24 H120 V40 M62 24 V14 H108 V24"/><rect x="140" y="52" width="34" height="46" rx="4"/><path d="M174 46 L214 30 V120 L174 104 Z"/><circle cx="64" cy="75" r="14" class="soft"/><path d="M30 118 H140 M60 110 V118 M110 110 V118"/><circle cx="128" cy="52" r="4" fill="#FF4D4D" stroke="none"/></svg>`,
    gimbal: `<svg viewBox="0 0 150 230"><rect x="62" y="130" width="26" height="90" rx="12"/><circle cx="75" cy="160" r="5" class="soft"/><path d="M75 130 V112 H112 V60 H96"/><circle cx="112" cy="86" r="9" class="soft"/><rect x="24" y="40" width="72" height="40" rx="6"/><circle cx="40" cy="60" r="6" class="soft"/></svg>`,
    mic: `<svg viewBox="0 0 260 110"><rect x="20" y="36" width="180" height="26" rx="13"/><path d="M50 36 V62 M70 36 V62 M90 36 V62 M110 36 V62" class="soft"/><path d="M200 42 H232 V56 H200"/><path d="M130 62 C130 86 170 86 170 62 M150 80 V104 M128 104 H172"/></svg>`,
    softbox: `<svg viewBox="0 0 180 250"><path d="M30 20 H150 L126 100 H54 Z"/><path d="M40 30 H140 L120 92 H60 Z" class="soft"/><path d="M90 100 V230 M90 230 L52 246 M90 230 L128 246 M90 230 V246"/><rect x="80" y="100" width="20" height="16" rx="3"/></svg>`,
    clap: `<svg viewBox="0 0 200 170"><rect x="20" y="60" width="160" height="96" rx="6"/><path d="M20 60 L176 18 L184 42 L28 84"/><path d="M50 52 L62 74 M86 42 L98 64 M122 32 L134 54 M158 22 L170 44" class="soft"/><path d="M36 100 H120 M36 124 H90" class="soft"/></svg>`,
    lens: `<svg viewBox="0 0 200 140"><rect x="20" y="30" width="120" height="80" rx="10"/><path d="M50 30 V110 M66 30 V110 M100 30 V110" class="soft"/><path d="M140 24 H176 V116 H140"/><ellipse cx="176" cy="70" rx="8" ry="40" class="soft"/></svg>`,
  };
  const UI = {
    post: `<div class="ui"><div class="row"><i class="av"></i><b>norrmedya</b></div><div class="pic"></div><div class="row"><svg class="heart" viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.8-8 11-8 11z"/></svg><b data-like>12.480</b> beğeni</div></div>`,
    reel: `<div class="ui reel"><div class="scr"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg><div class="pb"><i></i></div></div></div>`,
    chart: `<div class="ui chart"><small>Etkileşim, bu ay</small><b>+%184</b><svg viewBox="0 0 200 70" preserveAspectRatio="none"><path pathLength="1" d="M2 62 C30 60 40 50 62 52 S96 40 118 34 S160 22 198 6"/></svg></div>`,
    fol: `<div class="ui pill row"><svg viewBox="0 0 24 24"><path d="M5 15l7-7 7 7"/></svg><b data-fol>+1.284</b> takipçi</div>`,
    msg: `<div class="ui pill row"><i class="live"></i>Yeni mesaj: “Fiyat alabilir miyim?”</div>`,
    bub: `<div class="ui bub">Bu daire hâlâ satılık mı?</div>`,
    ad: `<div class="ui ad"><small>Reklam · yayında</small><div class="m"><span><small>Erişim</small><b>86,2 B</b></span><span><small>Tıklama oranı</small><b>%3,8</b></span></div><div class="bars"><i style="height:40%"></i><i style="height:55%;animation-delay:-.6s"></i><i style="height:48%;animation-delay:-1.2s"></i><i style="height:70%;animation-delay:-.3s"></i><i style="height:64%;animation-delay:-1.8s"></i><i style="height:86%;animation-delay:-.9s"></i><i style="height:100%;animation-delay:-2.2s"></i></div></div>`,
  };

  // x, y: merkeze göre konum (ekran yarı genişliği/yüksekliği cinsinden). m:false → telefonda gizli
  const items = [
    {t:"eq", h:EQ.drone,   w:190, x:-.95, y:-.55},
    {t:"",   h:UI.post,    w:230, x: .95, y: .35},
    {t:"eq", h:EQ.camera,  w:250, x:-.85, y: .55},
    {t:"",   h:UI.chart,   w:230, x: .80, y:-.55},
    {t:"",   h:UI.msg,     w:300, x:-.30, y: .80},
    {t:"eq", h:EQ.gimbal,  w:120, x: 1.15, y:-.05, m:false},
    {t:"",   h:UI.reel,    w:130, x:-1.15, y:-.05},
    {t:"eq", h:EQ.softbox, w:150, x: .45, y:-.85},
    {t:"",   h:UI.fol,     w:200, x:-.55, y:-.85},
    {t:"eq", h:EQ.mic,     w:230, x: .60, y: .80, m:false},
    {t:"",   h:UI.ad,      w:260, x:-1.05, y: .25},
    {t:"eq", h:EQ.clap,    w:170, x: 1.05, y: .65, m:false},
    {t:"",   h:UI.bub,     w:240, x: .35, y: .55},
    {t:"eq", h:EQ.lens,    w:170, x:-.60, y: .30, m:false},
    {t:"eq", h:EQ.drone,   w:150, x: .55, y:-.30, m:false},
  ];
  const mob = matchMedia("(max-width: 700px)").matches;
  const list = items.filter(it => !mob || it.m !== false);
  for (let i = 0; i < 26; i++) list.push({t:"dot" + (i % 3 ? "" : " b"), h:"", w:8 + Math.random() * 22, x:(Math.random() * 2 - 1) * 1.4, y:(Math.random() * 2 - 1) * 1.1, dot:true});

  const D = 6, FOCUS = 2.1;
  list.forEach((it, i) => {
    const el = document.createElement("div");
    el.className = "wi " + it.t;
    el.style.width = it.w + "px";
    if (it.dot) el.style.height = it.w + "px";
    el.innerHTML = it.h;
    world.appendChild(el);
    it.el = el;
    it.z = it.dot ? Math.random() * D : (i / items.length) * D;
    it.ph = Math.random() * 6.28;
    it.lb = -1;
  });

  // canlı sayaçlar
  const likes = document.querySelectorAll("[data-like]"), fols = document.querySelectorAll("[data-fol]");
  let lk = 12480, fo = 1284;
  setInterval(() => {
    lk += 1 + Math.floor(Math.random() * 4); fo += Math.random() < .5 ? 1 : 0;
    likes.forEach(e => e.textContent = tr(lk)); fols.forEach(e => e.textContent = "+" + tr(fo));
  }, 900);

  let drift = 0, scrollP = 0, last = performance.now(), visible = true;
  window.introWorld = { set p(v){ scrollP = v; }, set visible(v){ visible = v; } };

  (function frame(now){
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (visible){
      drift += dt * .16;
      const cam = drift + scrollP * 7, W = innerWidth, H = innerHeight;
      const sx = W * .5 * (mob ? 1.15 : 1), sy = H * .5, k = mob ? .6 : 1, t = now / 1000;
      for (const it of list){
        let rel = ((it.z - cam) % D + D) % D; if (rel < .05) rel += D;
        const s = 1 / rel;
        const op = Math.min(1, (D - rel) / 1.6) * Math.max(0, Math.min(1, (rel - .3) / .5));
        const el = it.el;
        if (op <= 0){ if (el.style.opacity !== "0") el.style.opacity = "0"; continue; }
        const px = W / 2 + it.x * sx * s, py = H / 2 + it.y * sy * s + Math.sin(t * .6 + it.ph) * 8;
        const sc = s * k * 1.4, rot = it.dot ? 0 : Math.sin(t * .4 + it.ph) * 3;
        el.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) translate(-50%,-50%) scale(${sc.toFixed(3)}) rotate(${rot.toFixed(2)}deg)`;
        el.style.opacity = (it.dot ? op * .8 : op).toFixed(3);
        el.style.zIndex = 1000 - Math.round(rel * 100);
        if (!it.dot){
          const b = Math.round(Math.min(10, Math.abs(rel - FOCUS) * 2.8) / sc * 2) / 2;
          if (b !== it.lb){ el.style.filter = b > .4 ? `blur(${b}px)` : "none"; it.lb = b; }
        }
      }
    }
    requestAnimationFrame(frame);
  })(last);
})();
