// Norr Medya Ekip Paneli
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { CONFIG } from "./config.js?v=1";

const sb = createClient(CONFIG.url, CONFIG.anonKey, { auth: { persistSession: true, autoRefreshToken: true } });
const app = document.getElementById("app");
const dlg = document.getElementById("dlg");
const dlgForm = document.getElementById("dlgForm");

const ROLLER = ["Medyacı", "Kameraman", "Editör", "Tasarımcı", "Reklamcı"];
const ROL_KOLON = { "Medyacı": "medyaci", "Kameraman": "kameraman", "Editör": "editor", "Tasarımcı": "tasarimci", "Reklamcı": "reklamci" };
const DURUMLAR = ["Yapılacak", "Devam Ediyor", "İncelemede", "Tamamlandı"];
const P_DURUM = ["Planlandı", "Hazırlanıyor", "Onay Bekliyor", "Hazır", "Paylaşıldı"];
const PLATFORM = ["Instagram", "TikTok", "YouTube", "Facebook", "LinkedIn"];
const TUR = ["Reels", "Post", "Carousel", "Story", "YouTube Video"];
const AKISLAR = ["Organik Aylık İçerik", "Reklam Kampanyası"];
const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const GUNLER = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];

const S = { me: null, members: [], customers: [], tasks: [], posts: [], activity: [], templates: [], cal: null, filt: { kisi: "", musteri: "" } };

// ---------- yardımcılar ----------
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? esc(u) : "");
const todayISO = () => new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });
const daysTo = (iso) => Math.round((Date.parse(iso) - Date.parse(todayISO())) / 86400000);
const trDate = (iso) => { if (!iso) return ""; const [y, m, d] = iso.slice(0, 10).split("-"); return `${+d} ${AYLAR[+m - 1]}`; };
const dueLabel = (iso) => { if (!iso) return ""; const n = daysTo(iso); if (n < 0) return `${-n} gün gecikti`; if (n === 0) return "Bugün"; if (n === 1) return "Yarın"; if (n < 7) return GUNLER[new Date(iso + "T12:00").getDay()]; return trDate(iso); };
const initials = (n) => (n || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toLocaleUpperCase("tr")).join("");
const member = (id) => S.members.find((m) => m.id === id);
const cust = (id) => S.customers.find((c) => c.id === id);
const firstName = (id) => (member(id)?.name || "").split(" ")[0];
const ago = (ts) => { const s = (Date.now() - Date.parse(ts)) / 1000; if (s < 60) return "az önce"; if (s < 3600) return `${Math.floor(s / 60)} dk önce`; if (s < 86400) return `${Math.floor(s / 3600)} sa önce`; if (s < 172800) return "Dün"; return trDate(ts.slice(0, 10)); };
const avColor = (id) => ["#D9C8F0", "#F2B75B", "#BFE0CF", "#BFD6EE", "#F4C6C0"][[...(id || "x")].reduce((a, c) => a + c.charCodeAt(0), 0) % 5];

const I = {
  home: '<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>',
  board: '<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="11" rx="1.5"/><rect x="17" y="4" width="4" height="7" rx="1.5"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  cust: '<path d="M4 21V8l8-5 8 5v13"/><path d="M9 21v-6h6v6"/>',
  team: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14.5c2.3.2 3.9 1.9 4.5 4.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  cam: '<path d="M3 8a2 2 0 0 1 2-2h2.5l1.5-2h6l1.5 2H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.5"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  back: '<path d="M15 18 9 12l6-6"/>',
  next: '<path d="m9 18 6-6-6-6"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
};
const icon = (k, w = 2) => `<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;

const tName = (t) => cust(t.customer_id)?.name || t.client_name || "—";
const isShoot = (t) => t.kind === "tek_cekim";
const CEKIM_TURLERI = ["Sosyal medya içerik çekimi", "Gayrimenkul fotoğraf", "Gayrimenkul video", "Gayrimenkul fotoğraf + video", "Drone çekimi", "Ürün çekimi", "Etkinlik çekimi", "Röportaj / tanıtım videosu", "Reklam çekimi", "Diğer"];
const RENKLER = [["sari", "Sarı", "#FBE7C2", "#C98A1B"], ["mavi", "Mavi", "#D6E6F7", "#3B74B5"], ["yesil", "Yeşil", "#D5EEDD", "#2F8A55"], ["kirmizi", "Kırmızı", "#F8D5D1", "#C0453A"], ["mor", "Mor", "#E6DCF5", "#7A55B8"], ["turuncu", "Turuncu", "#FCDCC4", "#D06A1F"], ["pembe", "Pembe", "#F8D9E8", "#C04A85"], ["gri", "Gri", "#E3E8EC", "#5E6E7A"]];
const renk = (k) => RENKLER.find((r) => r[0] === k) || RENKLER[0];
const SAATLER = (() => { const a = []; for (let h = 7; h <= 22; h++) for (const m of [0, 15, 30, 45]) { if (h === 22 && m) break; a.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`); } return a; })();
const isCekim = (t) => isShoot(t) || t.role === "Kameraman";
const willEdit = (t) => (isShoot(t) ? t.edit_needed : t.role === "Kameraman" && t.kind !== "kurgu");
const hhmm = (x) => (x ? String(x).slice(0, 5) : "");
const mapUrl = (q) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
const telUrl = (n) => "tel:" + String(n).replace(/[^0-9+]/g, "");

let toastT;
function toast(msg) { const t = document.getElementById("toast"); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 4200); }
async function run(p, okMsg) { const { data, error } = await p; if (error) { toast("Hata: " + error.message); throw error; } if (okMsg) toast(okMsg); return data; }

// ---------- veri ----------
async function loadAll() {
  const [m, c, t, p, a, f] = await Promise.all([
    sb.from("members").select("*").order("name"),
    sb.from("customers").select("*").order("name"),
    sb.from("tasks").select("*").order("due", { ascending: true, nullsFirst: false }),
    sb.from("posts").select("*").order("date"),
    sb.from("activity").select("*").order("created_at", { ascending: false }).limit(30),
    sb.from("flow_templates").select("*").order("step"),
  ]);
  for (const r of [m, c, t, p, a, f]) if (r.error) throw r.error;
  S.members = m.data; S.customers = c.data; S.tasks = t.data; S.posts = p.data; S.activity = a.data; S.templates = f.data;
  if (S.me?.is_admin) { const v = await sb.from("member_visits").select("*").order("at", { ascending: false }).limit(300); S.visits = v.error ? [] : v.data; }
}

let reloadT;
function scheduleReload() { clearTimeout(reloadT); reloadT = setTimeout(async () => { await loadAll(); if (!dlg.open) render(); }, 400); }

// ---------- giriş ----------
function loginView(msg = "") {
  app.innerHTML = `
  <main class="login">
    <form id="loginForm" novalidate>
      <div class="brand" style="color:var(--gece)"><i>N</i><span>Norr Medya</span></div>
      <h1 style="font-size:30px">Ekip girişi</h1>
      <div class="field"><label for="em">E-posta</label><input id="em" type="email" autocomplete="username" required></div>
      <div class="field"><label for="pw">Şifre</label><input id="pw" type="password" autocomplete="current-password" required></div>
      <p class="err" id="lerr">${esc(msg)}</p>
      <button class="btn amber big" type="submit">Giriş yap</button>
      <button class="btn ghost" type="button" id="forgot">Şifremi unuttum</button>
    </form>
  </main>`;
  const f = document.getElementById("loginForm");
  f.onsubmit = async (e) => {
    e.preventDefault();
    const email = f.em.value.trim(), password = f.pw.value;
    loginJustNow = true;
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) loginJustNow = false;
    if (error) document.getElementById("lerr").textContent = "E-posta ya da şifre hatalı.";
  };
  document.getElementById("forgot").onclick = async () => {
    const email = f.em.value.trim();
    if (!email) { document.getElementById("lerr").textContent = "Önce e-posta adresini yaz."; return; }
    await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + "/panel/#sifre" });
    document.getElementById("lerr").textContent = "Şifre yenileme bağlantısı e-postana gönderildi.";
  };
}

function newPasswordView() {
  app.innerHTML = `
  <main class="login"><form id="npf">
    <h1 style="font-size:28px">Yeni şifre</h1>
    <div class="field"><label for="np">Yeni şifren (en az 8 karakter)</label><input id="np" type="password" autocomplete="new-password" minlength="8" required></div>
    <p class="err" id="nperr"></p>
    <button class="btn amber big" type="submit">Kaydet</button>
  </form></main>`;
  const f = document.getElementById("npf");
  f.onsubmit = async (e) => {
    e.preventDefault();
    if (f.np.value.length < 8) { document.getElementById("nperr").textContent = "En az 8 karakter olmalı."; return; }
    const { error } = await sb.auth.updateUser({ password: f.np.value });
    if (error) { document.getElementById("nperr").textContent = error.message; return; }
    location.hash = "#panom"; start();
  };
}

// ---------- kabuk ----------
function shell(active, inner) {
  const nav = [["panom", "home", "Panom"], ["pano", "board", "İş panosu"], ["takvim", "cal", "Takvim"], ["musteriler", "cust", "Müşteriler"], ["ekip", "team", "Ekip"]];
  return `
  <div class="shell">
    <nav class="side" aria-label="Ana menü">
      <a class="brand" href="#panom"><i>N</i><span>Norr Medya</span></a>
      <div class="nav">${nav.map(([h, i, t]) => `<a href="#${h}" ${active === h ? 'aria-current="page"' : ""}>${icon(i)}${t}</a>`).join("")}</div>
      <div class="who"><div class="av" style="background:#2B4A63;color:#F3F5F4">${esc(initials(S.me.name))}</div>
        <div><b>${esc(S.me.name.split(" ")[0])}</b><small>${esc((S.me.roles || []).join(", ") || "Ekip")}</small></div>
        <a class="pwlink" href="#sifre">Şifre değiştir</a><button type="button" id="logout">Çıkış</button></div>
    </nav>
    <main class="main">${inner}</main>
  </div>`;
}

// ---------- parçalar ----------
function taskCard(t, { showBtn = true } = {}) {
  const c = cust(t.customer_id);
  const late = t.due && daysTo(t.due) < 0 && t.status !== "Tamamlandı";
  const step = isShoot(t) ? "Çekim" : t.kind === "kurgu" && !t.flow ? "Kurgu" : t.flow ? `Adım ${t.step} · ${t.flow === "Reklam Kampanyası" ? "Reklam" : "Organik"}` : "Tekil iş";
  return `
  <article class="task">
    <div class="bar" style="background:${late ? "var(--kirmizi)" : isShoot(t) ? renk(t.color)[3] : t.status === "Devam Ediyor" ? "var(--ufuk)" : "var(--pencere)"}"></div>
    <div class="body">
      <div class="row"><span class="cust">${esc(tName(t))}</span><span class="chip ${isShoot(t) ? "shoot" : ""}">${esc(step)}</span>${t.status !== "Yapılacak" ? `<span class="chip">${esc(t.status)}</span>` : ""}</div>
      <button type="button" class="t" data-open-task="${t.id}">${esc(t.title)}</button>
      ${isShoot(t) ? shootInfo(t) : ""}
      ${t.note ? `<div class="muted">${esc(t.note)}</div>` : ""}
      ${t.link ? `<a href="${safeUrl(t.link)}" target="_blank" rel="noopener" class="muted">Bağlantıyı aç</a>` : ""}
    </div>
    <div class="end">
      <span class="due ${late ? "late" : ""}">${esc(dueLabel(t.due))}</span>
      ${showBtn ? `<button type="button" class="btn amber big" data-finish="${t.id}">Bitirdim</button>` : ""}
    </div>
  </article>`;
}

function shootInfo(t) {
  const bits = [];
  if (t.shoot_type && t.shoot_type !== t.title) bits.push(`<span>${esc(t.shoot_type)}</span>`);
  if (t.shoot_time) bits.push(`<span>Saat <b>${esc(hhmm(t.shoot_time))}</b></span>`);
  if (t.location) bits.push(`<a href="${mapUrl(t.location)}" target="_blank" rel="noopener">${icon("pin", 2)}${esc(t.location)}</a>`);
  if (t.client_phone) bits.push(`<a href="${telUrl(t.client_phone)}">${esc(t.client_phone)}</a>`);
  if (t.edit_needed) bits.push(`<span>Sonra kurgu: ${esc(t.editor_id ? firstName(t.editor_id) : "editör")}</span>`);
  return bits.length ? `<div class="shootinfo">${bits.join("")}</div>` : "";
}

function upcomingBlock(limit = 5) {
  const items = S.posts.filter((p) => p.status !== "Paylaşıldı" && daysTo(p.date) >= 0).slice(0, limit);
  return `
  <section class="card dark stack" aria-labelledby="upc">
    <h2 id="upc">Yaklaşan paylaşımlar</h2>
    ${items.length ? items.map((p) => { const n = daysTo(p.date); return `
      <div class="up"><div class="n"><b style="color:${n <= 3 ? "var(--pencere)" : "var(--kirec)"}">${n}</b><small>${n === 0 ? "bugün" : "gün kaldı"}</small></div>
      <div class="x"><div style="font-weight:600">${esc(cust(p.customer_id)?.name || "—")} · ${esc(p.type)}</div>
      <small>${esc(trDate(p.date))} · ${esc((p.platforms || []).join(", "))}${p.owner_id ? " · " + esc(firstName(p.owner_id)) : ""}</small></div></div>`; }).join("")
      : `<p style="margin:0;color:var(--sis)">Takvimde yaklaşan paylaşım yok.</p>`}
    <a href="#takvim" style="color:var(--pencere);font-weight:600">Takvimin tamamı</a>
  </section>`;
}

function activityBlock() {
  return `
  <section class="card stack" aria-labelledby="act">
    <h2 id="act">Ekipte neler oluyor</h2>
    ${S.activity.length ? S.activity.slice(0, 8).map((a) => { const m = member(a.actor_id); return `
      <div class="feed"><div class="av" style="background:${avColor(a.actor_id)}">${esc(initials(m?.name || "Sistem"))}</div>
      <div><div><b>${esc(m?.name.split(" ")[0] || "Sistem")}</b> ${esc(a.text)}</div><small>${esc(ago(a.created_at))}</small></div></div>`; }).join("")
      : `<p class="muted" style="margin:0">Henüz hareket yok.</p>`}
  </section>`;
}

// ---------- sayfalar ----------
function viewPanom() {
  const mine = S.tasks.filter((t) => t.assignee_id === S.me.id && t.status !== "Tamamlandı");
  const orphan = S.tasks.filter((t) => !t.assignee_id && t.status !== "Tamamlandı");
  const d = new Date();
  const h = +d.toLocaleString("en-GB", { hour: "numeric", hour12: false, timeZone: "Europe/Istanbul" });
  const selam = h < 12 ? "Günaydın" : h < 18 ? "İyi günler" : "İyi akşamlar";
  return shell("panom", `
    <header class="head">
      <div><div class="sub">${GUNLER[d.getDay()]}, ${d.getDate()} ${AYLAR[d.getMonth()]}</div>
        <h1>${selam} ${esc(S.me.name.split(" ")[0])}</h1>
        <p>${mine.length ? `Sırada <strong style="color:var(--gece)">${mine.length} işin</strong> var.` : "Sırada işin yok. 🎉"}</p></div>
      <div class="row" style="gap:10px;flex-wrap:wrap"><button type="button" class="btn amber" data-new-shoot>${icon("cam", 2.2)}Çekim planla</button><button type="button" class="btn" data-new-task>${icon("plus", 2.4)}Yeni iş ata</button></div>
    </header>
    <div class="cols">
      <section class="col-a" aria-labelledby="mine">
        <h2 id="mine">Sıradaki işlerim</h2>
        ${mine.length ? mine.map((t) => taskCard(t)).join("") : `<div class="empty">Sana atanmış açık iş yok. Sahipsiz işlere bakabilir ya da yeni iş atayabilirsin.</div>`}
        <h2 style="margin-top:14px">Sahipsiz işler</h2>
        ${orphan.length ? orphan.map((t) => `
          <article class="task orphan"><div class="body"><div class="cust">${esc(tName(t))} · ${esc(t.role || "")} yok</div>
          <button type="button" class="t" data-open-task="${t.id}">${esc(t.title)}</button></div>
          <div class="end"><span class="due">${esc(dueLabel(t.due))}</span><button type="button" class="btn line" data-claim="${t.id}">Ben üstlenirim</button></div></article>`).join("")
          : `<div class="empty">Sahipsiz iş yok.</div>`}
      </section>
      <aside class="col-b">${upcomingBlock()}${activityBlock()}</aside>
    </div>`);
}

function viewPano() {
  const { kisi, musteri } = S.filt;
  const list = S.tasks.filter((t) => (!kisi || (kisi === "_none" ? !t.assignee_id : t.assignee_id === kisi)) && (!musteri || t.customer_id === musteri));
  return shell("pano", `
    <header class="head"><div><h1>İş panosu</h1><p>Kartı sürükleyerek durumunu değiştir, tıklayarak düzenle.</p></div>
      <div class="row" style="gap:10px;flex-wrap:wrap"><button type="button" class="btn amber" data-new-shoot>${icon("cam", 2.2)}Çekim planla</button><button type="button" class="btn" data-new-task>${icon("plus", 2.4)}Yeni iş ata</button></div></header>
    <div class="filters">
      <label for="fk">Kişi</label><select id="fk" data-filt="kisi"><option value="">Herkes</option><option value="_none" ${kisi === "_none" ? "selected" : ""}>Sahipsiz</option>${S.members.filter((m) => m.active).map((m) => `<option value="${m.id}" ${kisi === m.id ? "selected" : ""}>${esc(m.name)}</option>`).join("")}</select>
      <label for="fm">Müşteri</label><select id="fm" data-filt="musteri"><option value="">Tümü</option>${S.customers.map((c) => `<option value="${c.id}" ${musteri === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>
    </div>
    <div class="board">${DURUMLAR.map((d) => { const items = list.filter((t) => t.status === d); const shown = d === "Tamamlandı" ? items.sort((a, b) => (b.done_at || "").localeCompare(a.done_at || "")).slice(0, 15) : items; return `
      <section class="lane" data-lane="${d}" aria-label="${d}"><h3><span>${d}</span><span class="muted">${items.length}</span></h3>
      ${shown.map((t) => `<button type="button" class="k" draggable="true" data-drag="${t.id}" data-open-task="${t.id}">
        <span class="cust" style="font-size:13px">${esc(tName(t))}${isShoot(t) ? " · 📷" : ""}</span><b>${esc(t.title)}</b>
        <span class="row">${t.assignee_id ? `<span class="chip">${esc(firstName(t.assignee_id))}</span>` : `<span class="chip warn">Sahipsiz</span>`}${t.role ? `<span class="chip">${esc(t.role)}</span>` : ""}${t.due && d !== "Tamamlandı" ? `<span class="due ${daysTo(t.due) < 0 ? "late" : ""}" style="font-size:13px">${esc(dueLabel(t.due))}</span>` : ""}</span>
      </button>`).join("")}</section>`; }).join("")}</div>`);
}

function viewTakvim() {
  if (!S.cal) { const [y, m] = todayISO().split("-"); S.cal = { y: +y, m: +m - 1 }; }
  const { y, m } = S.cal;
  const first = new Date(y, m, 1), startDow = (first.getDay() + 6) % 7;
  const start = new Date(y, m, 1 - startDow);
  const cells = [];
  for (let i = 0; i < 42; i++) { const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i); cells.push(d); if (i >= 34 && d.getMonth() !== m) break; }
  while (cells.length % 7) cells.pop();
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const fm = S.filt.musteri;
  return shell("takvim", `
    <header class="head">
      <div class="row" style="gap:14px"><button type="button" class="btn ghost" data-cal="-1" aria-label="Önceki ay">${icon("back", 2.2)}</button>
        <h1>${AYLAR[m]} ${y}</h1><button type="button" class="btn ghost" data-cal="1" aria-label="Sonraki ay">${icon("next", 2.2)}</button></div>
      <div class="filters"><label for="fm2">Müşteri</label><select id="fm2" data-filt="musteri"><option value="">Tümü</option>${S.customers.map((c) => `<option value="${c.id}" ${fm === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>
        <button type="button" class="btn amber" data-new-shoot>${icon("cam", 2.2)}Çekim planla</button><button type="button" class="btn" data-new-post="">${icon("plus", 2.4)}Paylaşım ekle</button></div>
    </header>
    <div class="legend">${P_DURUM.map((s) => `<span><i class="s-${s.split(" ")[0]}"></i>${s}</span>`).join("")}</div>
    <div class="cal"><div class="calg">
      ${["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"].map((g) => `<div class="dn">${g}</div>`).join("")}
      ${cells.map((d) => { const k = iso(d); const ps = S.posts.filter((p) => p.date === k && (!fm || p.customer_id === fm)); return `
        <div class="day ${d.getMonth() !== m ? "out" : ""} ${k === todayISO() ? "today" : ""}">
          <div class="d"><span>${d.getDate()}</span><button type="button" data-day-add="${k}" aria-label="${d.getDate()} ${AYLAR[d.getMonth()]} için çekim ya da paylaşım ekle">+</button></div>
          ${S.tasks.filter((t) => isShoot(t) && t.due === k && !fm).map((t) => `<button type="button" class="pe shoot ${t.status === "Tamamlandı" ? "done" : ""}" style="background:${renk(t.color)[2]};border-left-color:${renk(t.color)[3]}" data-open-task="${t.id}"><b>📷 ${esc(hhmm(t.shoot_time) || "Çekim")} · ${esc(tName(t))}</b>${esc(t.shoot_type || t.title)}${t.assignee_id ? " · " + esc(firstName(t.assignee_id)) : ""}</button>`).join("")}
          ${ps.map((p) => `<button type="button" class="pe s-${p.status.split(" ")[0]}" data-open-post="${p.id}"><b>${esc(cust(p.customer_id)?.name || "—")}</b>${esc(p.type)}${p.owner_id ? " · " + esc(firstName(p.owner_id)) : ""}</button>`).join("")}
        </div>`; }).join("")}
    </div></div>
    <p class="muted" style="margin:0">Her paylaşımın sorumlusuna 9, 6 ve 3 gün kala Telegram'dan hatırlatma gider. 📷 işaretliler planlanan çekimler; bir gün önce saat 18:00'de gruba hatırlatma düşer.</p>`);
}

function viewMusteriler() {
  return shell("musteriler", `
    <header class="head"><div><h1>Müşteriler</h1><p>${S.customers.filter((c) => c.status === "Aktif").length} aktif müşteri</p></div>
      ${S.me.is_admin ? `<button type="button" class="btn" data-edit-cust="">${icon("plus", 2.4)}Müşteri ekle</button>` : ""}</header>
    <div class="custs">${S.customers.map((c) => { const open = S.tasks.filter((t) => t.customer_id === c.id && t.status !== "Tamamlandı").length; return `
      <a class="cc" href="#musteri/${c.id}"><div class="logo">${esc(initials(c.name))}</div>
      <div style="min-width:0"><b style="font-size:17px">${esc(c.name)}</b><div class="muted">${esc(c.status)} · ${open} açık iş</div></div></a>`; }).join("")}</div>`);
}

function viewMusteri(id) {
  const c = cust(id);
  if (!c) return shell("musteriler", `<p>Müşteri bulunamadı.</p><a href="#musteriler">Müşterilere dön</a>`);
  const tasks = S.tasks.filter((t) => t.customer_id === id);
  const lastFlow = tasks.filter((t) => t.flow_id).sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
  const flowTasks = lastFlow ? tasks.filter((t) => t.flow_id === lastFlow.flow_id) : [];
  const steps = lastFlow ? [...new Set(S.templates.filter((f) => f.flow === lastFlow.flow).map((f) => f.step))] : [];
  const nextPost = S.posts.filter((p) => p.customer_id === id && p.status !== "Paylaşıldı" && daysTo(p.date) >= 0)[0];
  const doneSteps = steps.filter((s) => { const ts = flowTasks.filter((t) => t.step === s); return ts.length && ts.every((t) => t.status === "Tamamlandı"); }).length;
  const open = tasks.filter((t) => t.status !== "Tamamlandı");
  return shell("musteriler", `
    <a href="#musteriler" class="row" style="font-weight:600;text-decoration:none;gap:6px">${icon("back", 2.2)}Müşteriler</a>
    <header class="hero">
      <div class="row" style="gap:18px"><div class="logo">${esc(initials(c.name))}</div>
        <div><div style="font-size:14px;color:var(--sis)">${esc(c.status)}</div><h1>${esc(c.name)}</h1></div></div>
      <div class="row">
        ${c.drive_url ? `<a class="btn line" href="${safeUrl(c.drive_url)}" target="_blank" rel="noopener">${icon("folder")}Drive klasörü</a>` : ""}
        <button type="button" class="btn line" data-edit-cust="${c.id}">Düzenle</button>
        <button type="button" class="btn amber" data-start-flow="${c.id}">Akış başlat</button>
      </div>
    </header>
    <div class="stats">
      <div class="stat"><b>${c.pending_videos ?? "—"}</b><span>Paylaşılmayı bekleyen video</span></div>
      <div class="stat"><b>${c.shared_videos ?? "—"}</b><span>Paylaşılan video</span></div>
      <div class="stat"><b>${lastFlow ? `${doneSteps}/${steps.length}` : "—"}</b><span>Son akışta biten adım</span></div>
      <div class="stat"><b>${nextPost ? daysTo(nextPost.date) : "—"}</b><span>Sıradaki paylaşıma gün</span></div>
    </div>
    <div class="cols">
      <div class="col-a">
        <section class="card stack" aria-labelledby="flw">
          <h2 id="flw">${lastFlow ? esc(lastFlow.flow) : "Akış"}</h2>
          ${lastFlow ? `<div class="steps">${steps.map((s, i) => { const ts = flowTasks.filter((t) => t.step === s); const tpl = S.templates.filter((f) => f.flow === lastFlow.flow && f.step === s);
            const done = ts.length && ts.every((t) => t.status === "Tamamlandı"); const now = ts.length && !done;
            return `<div class="st"><div class="dot"><i class="${done ? "ok" : now ? "now" : ""}">${done ? icon("check", 3) : s}</i>${i < steps.length - 1 ? "<u></u>" : ""}</div>
              <div class="tx">${(ts.length ? ts : tpl).map((t) => `<div style="font-weight:600">${esc(t.title)}</div><div class="muted">${esc(t.role)} · ${t.assignee_id ? esc(member(t.assignee_id)?.name) : ts.length ? '<span style="color:var(--kirmizi)">sahipsiz</span>' : esc(member(c[ROL_KOLON[t.role]])?.name || "atanmadı")}${t.status ? " · " + esc(t.status === "Tamamlandı" ? "bitti" : t.status.toLowerCase()) : ""}</div>`).join("")}</div></div>`; }).join("")}</div>`
            : `<p class="muted" style="margin:0">Bu müşteri için henüz akış başlatılmadı. Sağ üstteki <b>Akış başlat</b> ile başlat.</p>`}
        </section>
        <h2>Açık işler</h2>
        ${open.length ? open.map((t) => taskCard(t, { showBtn: t.assignee_id === S.me.id })).join("") : `<div class="empty">Açık iş yok.</div>`}
      </div>
      <aside class="col-b">
        <section class="card stack" aria-labelledby="tm"><h2 id="tm">Müşteri ekibi</h2>
          <div class="team">${ROLLER.map((r) => { const m = member(c[ROL_KOLON[r]]); return `<div class="${m ? "" : "none"}" ${r === "Tasarımcı" && !m ? 'style="grid-column:span 2"' : ""}><small>${r}</small><b>${esc(m?.name.split(" ")[0] || "Atanmadı")}</b></div>`; }).join("")}</div></section>
        <section class="card stack" aria-labelledby="br"><h2 id="br">Brief ve notlar</h2>
          <p class="muted" style="margin:0;white-space:pre-line">${esc(c.brief || "Henüz brief yazılmadı. Düzenle'den ekleyebilirsin.")}</p></section>
        ${upcomingBlock(4).replace("Yaklaşan paylaşımlar", "Tüm yaklaşan paylaşımlar")}
      </aside>
    </div>`);
}

function viewEkip() {
  return shell("ekip", `
    <header class="head"><div><h1>Ekip</h1><p>Rol ve Telegram adları bildirimlerde kullanılır.</p></div>
      ${S.me.is_admin ? `<button type="button" class="btn" data-edit-member="">${icon("plus", 2.4)}Kişi ekle</button>` : ""}</header>
    <div class="members">${S.members.map((m) => { const open = S.tasks.filter((t) => t.assignee_id === m.id && t.status !== "Tamamlandı").length; return `
      <div class="card row" style="gap:14px;align-items:flex-start;${m.active ? "" : "opacity:.55"}"><div class="av" style="width:46px;height:46px;background:${avColor(m.id)}">${esc(initials(m.name))}</div>
      <div style="flex:1;min-width:0"><b style="font-size:17px">${esc(m.name)}</b><div class="muted">${esc((m.roles || []).join(", ") || "Rol yok")}</div>
      <div class="muted">${esc(m.telegram || "Telegram yok")} · ${open} açık iş${m.is_admin ? " · Yönetici" : ""}${m.active ? "" : " · Pasif"}</div>
      ${S.me.is_admin ? lastSeen(m.id) : ""}</div>
      ${S.me.is_admin ? `<button type="button" class="btn ghost sm" data-edit-member="${m.id}">Düzenle</button>` : ""}</div>`; }).join("")}</div>
    ${S.me.is_admin ? visitLog() : ""}`);
}

const fmtTime = (ts) => new Date(ts).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long", weekday: "short", hour: "2-digit", minute: "2-digit" });
function lastSeen(id) {
  const v = (S.visits || []).find((x) => x.member_id === id);
  return `<div class="seen">${v ? `Son görülme: <b>${esc(ago(v.at))}</b> · ${esc(v.device || "")}` : "Henüz paneli açmadı"}</div>`;
}
function visitLog() {
  const rows = (S.visits || []).slice(0, 60);
  const name = (id) => S.members.find((m) => m.id === id)?.name || "?";
  return `<section class="card stack visits" aria-labelledby="vl" style="margin-top:22px">
    <div><h2 id="vl" style="margin:0">Giriş kayıtları</h2><p class="muted" style="margin:4px 0 0">Kim paneli ne zaman açtı. Bu bölümü yalnızca yöneticiler görür. Aynı kişi 20 dakika içinde tekrar açarsa yeni kayıt düşmez.</p></div>
    ${rows.length ? `<table><thead><tr><th>Kişi</th><th>Ne yaptı</th><th>Zaman</th><th>Cihaz</th></tr></thead><tbody>
    ${rows.map((v) => `<tr><td>${esc(name(v.member_id))}</td><td>${v.kind === "giris" ? "Giriş yaptı" : "Paneli açtı"}</td><td>${esc(fmtTime(v.at))}</td><td>${esc(v.device || "")}</td></tr>`).join("")}
    </tbody></table>` : `<p class="muted" style="margin:0">Henüz kayıt yok. Ekip paneli açtıkça burada görünecek.</p>`}
  </section>`;
}

// ---------- diyaloglar ----------
function openDialog(html, onSubmit) {
  dlgForm.innerHTML = html;
  dlgForm.onsubmit = async (e) => {
    const sub = e.submitter;
    if (sub && sub.value === "cancel") return;
    e.preventDefault();
    try { await onSubmit(new FormData(dlgForm), sub?.value); dlg.close(); await loadAll(); render(); } catch (_) { /* toast gösterildi */ }
  };
  dlg.showModal();
  dlgForm.querySelector("input,select,textarea")?.focus();
}
const opt = (list, val, empty) => (empty !== undefined ? `<option value="">${empty}</option>` : "") + list.map(([v, t]) => `<option value="${esc(v)}" ${v === val ? "selected" : ""}>${esc(t)}</option>`).join("");
const memberOpts = (val, empty = "Sahipsiz") => opt(S.members.filter((m) => m.active).map((m) => [m.id, m.name]), val, empty);
const custOpts = (val) => opt(S.customers.map((c) => [c.id, c.name]), val, "Müşteri seç");

function taskDialog(t = {}) {
  const isNew = !t.id;
  openDialog(`
    <h2>${isNew ? "Yeni iş ata" : "İşi düzenle"}</h2>
    <div class="field"><label for="f_title">İş</label><input id="f_title" name="title" type="text" required value="${esc(t.title)}"></div>
    <div class="grid2">
      <div class="field"><label for="f_c">Müşteri</label><select id="f_c" name="customer_id">${custOpts(t.customer_id)}</select></div>
      <div class="field"><label for="f_a">Kime</label><select id="f_a" name="assignee_id">${memberOpts(t.assignee_id)}</select></div>
      <div class="field"><label for="f_r">Rol</label><select id="f_r" name="role">${opt(ROLLER.map((r) => [r, r]), t.role, "—")}</select></div>
      <div class="field"><label for="f_d">Son tarih</label><input id="f_d" name="due" type="date" value="${esc(t.due || "")}"></div>
      ${isNew ? "" : `<div class="field"><label for="f_s">Durum</label><select id="f_s" name="status">${opt(DURUMLAR.map((d) => [d, d]), t.status)}</select></div>`}
    </div>
    <div class="field"><label for="f_n">Not</label><textarea id="f_n" name="note">${esc(t.note)}</textarea></div>
    <div class="field"><label for="f_l">Link (Drive, WeTransfer…)</label><input id="f_l" name="link" type="url" value="${esc(t.link)}"></div>
    ${t.flow ? `<p class="muted" style="margin:0">${esc(t.flow)} · Adım ${t.step}</p>` : ""}
    <div class="dlg-actions">${isNew ? "" : `<button class="btn ghost left" value="delete" formnovalidate>Sil</button>`}<button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">${isNew ? "Ata" : "Kaydet"}</button></div>`,
    async (fd, action) => {
      if (action === "delete") { if (!confirm("Bu iş silinsin mi?")) throw new Error("x"); return run(sb.from("tasks").delete().eq("id", t.id), "İş silindi."); }
      const row = { title: fd.get("title").trim(), customer_id: fd.get("customer_id") || null, assignee_id: fd.get("assignee_id") || null, role: fd.get("role") || null, due: fd.get("due") || null, note: fd.get("note").trim() || null, link: fd.get("link").trim() || null };
      if (!row.title) { toast("İş adını yaz."); throw new Error("x"); }
      if (isNew) return run(sb.from("tasks").insert({ ...row, created_by: S.me.id }), row.assignee_id ? "İş atandı, Telegram'dan haber gitti." : "Sahipsiz iş açıldı.");
      row.status = fd.get("status");
      return run(sb.from("tasks").update(row).eq("id", t.id), "Kaydedildi.");
    });
}

function shootDialog(t = {}) {
  const isNew = !t.id;
  const kameraman = S.members.find((m) => m.active && (m.roles || []).includes("Kameraman"));
  const editors = S.members.filter((m) => m.active && (m.roles || []).includes("Editör"));
  openDialog(`
    <h2>${isNew ? "Çekim planla" : "Çekimi düzenle"}</h2>
    <p class="muted" style="margin:0">Aylık müşteri de olur, tek seferlik iş de. Müşteri listede yoksa adını elle yaz.</p>
    <div class="grid2">
      <div class="field"><label for="s_a">Kim çekecek</label><select id="s_a" name="assignee_id">${memberOpts(isNew ? kameraman?.id : t.assignee_id)}</select></div>
      <div class="field"><label for="s_ty">Çekim türü</label><select id="s_ty" name="shoot_type" required>${opt(CEKIM_TURLERI.map((x) => [x, x]), t.shoot_type || "", "Tür seç")}</select></div>
      <div class="field"><label for="s_d">Tarih</label><input id="s_d" name="due" type="date" required value="${esc(t.due || "")}"></div>
      <div class="field"><label for="s_h">Saat</label><select id="s_h" name="shoot_time">${opt(SAATLER.map((x) => [x, x]), hhmm(t.shoot_time), "Saat seç")}</select></div>
    </div>
    <div class="field"><label for="s_c">Müşteri</label><select id="s_c" name="customer_id">${opt(S.customers.map((c) => [c.id, c.name]), t.customer_id || "", "Kayıtlı değil — adını aşağıya yaz")}</select></div>
    <div class="grid2" id="s_new">
      <div class="field"><label for="s_cn">Müşteri adı</label><input id="s_cn" name="client_name" type="text" placeholder="Örn. Fatih Bey" value="${esc(t.client_name || "")}"></div>
      <div class="field"><label for="s_ph">Telefon</label><input id="s_ph" name="client_phone" type="tel" placeholder="05xx xxx xx xx" value="${esc(t.client_phone)}"></div>
    </div>
    <div class="field"><label for="s_t">Çekim başlığı (isteğe bağlı)</label><input id="s_t" name="title" type="text" placeholder="Boş bırakırsan çekim türü yazılır. Örn. 3+1 daire, Kurtköy" value="${esc(t.title)}"></div>
    <div class="field"><label for="s_l">Adres ya da konum</label><input id="s_l" name="location" type="text" placeholder="Örn. Kurtköy, Pendik — site adı, kapı no" value="${esc(t.location)}"></div>
    <fieldset class="field" style="border:0;padding:0;margin:0"><legend style="font-size:14px;font-weight:600;margin-bottom:6px">Takvimdeki rengi</legend>
      <div class="swatches">${RENKLER.map(([k, ad, bg, bd]) => `<label class="sw" title="${ad}"><input type="radio" name="color" value="${k}" ${(t.color || "sari") === k ? "checked" : ""}><span style="background:${bg};border-color:${bd}"></span><em>${ad}</em></label>`).join("")}</div>
    </fieldset>
    ${isNew ? "" : `<div class="field"><label for="s_s">Durum</label><select id="s_s" name="status">${opt(DURUMLAR.map((d) => [d, d]), t.status)}</select></div>`}
    <fieldset class="field" style="border:0;padding:0;margin:0"><legend style="font-size:14px;font-weight:600;margin-bottom:6px">Kurgu</legend>
      <div class="checks"><label><input type="checkbox" name="edit_needed" ${isNew || t.edit_needed ? "checked" : ""}>Çekimden sonra kurgu da yapılacak</label></div>
      <div class="field" style="margin-top:8px"><label for="s_e">Kurguyu kim yapacak</label><select id="s_e" name="editor_id">${opt(editors.map((m) => [m.id, m.name]), t.editor_id || editors[0]?.id, "İlk uygun editör")}</select></div>
      <p class="muted" style="margin:4px 0 0">Sadece fotoğraf çekimiyse işareti kaldır. İşaretliyse çekimi "Bitirdim" dediğinde kurgu işi editöre kendiliğinden açılır, teslim notu ve linki de ona gider.</p>
    </fieldset>
    <div class="field"><label for="s_n">Not</label><textarea id="s_n" name="note" placeholder="Örn. Anahtar kapıcıda, drone çekimi de istendi.">${esc(t.note)}</textarea></div>
    <div class="dlg-actions">${isNew ? "" : `<button class="btn ghost left" value="delete" formnovalidate>Sil</button>`}<button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">${isNew ? "Çekimi ata" : "Kaydet"}</button></div>`,
    async (fd, action) => {
      if (action === "delete") { if (!confirm("Bu çekim silinsin mi?")) throw new Error("x"); return run(sb.from("tasks").delete().eq("id", t.id), "Çekim silindi."); }
      const cid = fd.get("customer_id") || null, tur = fd.get("shoot_type") || null;
      const row = { kind: "tek_cekim", role: "Kameraman", customer_id: cid, shoot_type: tur, color: fd.get("color") || "sari", title: fd.get("title").trim() || tur || "", client_name: cid ? null : fd.get("client_name").trim(), client_phone: fd.get("client_phone").trim() || null,
        location: fd.get("location").trim() || null, due: fd.get("due") || null, shoot_time: fd.get("shoot_time") || null, assignee_id: fd.get("assignee_id") || null,
        edit_needed: fd.get("edit_needed") === "on", editor_id: fd.get("editor_id") || null, note: fd.get("note").trim() || null };
      if (!tur || !row.due) { toast("Çekim türü ve tarih gerekli."); throw new Error("x"); }
      if (!cid && !row.client_name) { toast("Müşteriyi listeden seç ya da adını yaz."); throw new Error("x"); }
      if (isNew) return run(sb.from("tasks").insert({ ...row, created_by: S.me.id }), row.assignee_id ? "Çekim atandı, Telegram'dan haber gitti." : "Sahipsiz çekim açıldı.");
      row.status = fd.get("status");
      return run(sb.from("tasks").update(row).eq("id", t.id), "Kaydedildi.");
    });
  const sc = document.getElementById("s_c"), box = document.getElementById("s_new");
  const sync = () => { box.style.display = sc.value ? "none" : ""; };
  sc.addEventListener("change", sync); sync();
}

function dayAddDialog(day) {
  dlgForm.innerHTML = `<h2>${esc(trDate(day))}</h2><p class="muted" style="margin:0">Bu güne ne eklemek istiyorsun?</p>
    <div class="choice"><button type="button" class="btn amber big" id="ch_shoot">${icon("cam", 2.2)}Çekim planla</button>
    <button type="button" class="btn big" id="ch_post">${icon("plus", 2.4)}Paylaşım ekle</button></div>
    <div class="dlg-actions"><button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button></div>`;
  dlgForm.onsubmit = () => {};
  dlg.showModal();
  document.getElementById("ch_shoot").onclick = () => { dlg.close(); shootDialog({ due: day }); };
  document.getElementById("ch_post").onclick = () => { dlg.close(); postDialog({ date: day }); };
}

function finishDialog(t) {
  openDialog(`
    <h2>${isCekim(t) ? "Çekimi teslim et" : "İşi teslim et"}</h2>
    <p style="margin:0;font-weight:600">${esc(t.title)}</p>
    ${isCekim(t) && willEdit(t) ? `<p class="hint">Teslim edince kurgu işi editöre açılır ve "görüntüler yüklendi, editlenmesi gerekiyor" bildirimi gider. Görüntüleri Drive'a yükledikten sonra linkini aşağıya yapıştır.</p>` : ""}
    <div class="field"><label for="f_n">Teslim notu (sıradaki kişiye gider)</label><textarea id="f_n" name="note" placeholder="Örn. 4 ara sahne çekildi, fotoğraflar Drive'da.">${esc(t.note && t.status === "Tamamlandı" ? t.note : "")}</textarea></div>
    <div class="field"><label for="f_l">${isCekim(t) ? "Görüntülerin Drive linki" : "Link"}</label><input id="f_l" name="link" type="url" value="${esc(t.link)}" placeholder="https://drive.google.com/…"></div>
    <div class="dlg-actions"><button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber big" value="ok">${icon("check", 2.6)}Teslim et</button></div>`,
    async (fd) => {
      const upd = { status: "Tamamlandı", link: fd.get("link").trim() || t.link || null };
      const n = fd.get("note").trim(); if (n) upd.note = n;
      const next = isCekim(t) && willEdit(t) ? "Kurgu işi editöre açıldı, Telegram'dan haber gitti." : t.flow ? "Sıradaki adım açıldıysa ilgili kişiye haber gitti." : "";
      return run(sb.from("tasks").update(upd).eq("id", t.id), "Teslim edildi. " + next);
    });
}

function postDialog(p = {}) {
  const isNew = !p.id;
  openDialog(`
    <h2>${isNew ? "Paylaşım ekle" : "Paylaşımı düzenle"}</h2>
    <div class="field"><label for="p_t">Başlık</label><input id="p_t" name="title" type="text" required value="${esc(p.title)}" placeholder="Örn. Showroom tanıtım reels"></div>
    <div class="grid2">
      <div class="field"><label for="p_c">Müşteri</label><select id="p_c" name="customer_id" required>${custOpts(p.customer_id || S.filt.musteri)}</select></div>
      <div class="field"><label for="p_d">Tarih</label><input id="p_d" name="date" type="date" required value="${esc(p.date || "")}"></div>
      <div class="field"><label for="p_ty">Tür</label><select id="p_ty" name="type">${opt(TUR.map((x) => [x, x]), p.type || "Reels")}</select></div>
      <div class="field"><label for="p_s">Durum</label><select id="p_s" name="status">${opt(P_DURUM.map((x) => [x, x]), p.status || "Planlandı")}</select></div>
      <div class="field" style="grid-column:1/-1"><label for="p_o">Sorumlu</label><select id="p_o" name="owner_id">${memberOpts(p.owner_id, "Müşterinin medyacısı")}</select></div>
    </div>
    <fieldset class="field" style="border:0;padding:0;margin:0"><legend style="font-size:14px;font-weight:600;margin-bottom:6px">Platform</legend>
      <div class="checks">${PLATFORM.map((x) => `<label><input type="checkbox" name="platforms" value="${x}" ${(p.platforms || ["Instagram"]).includes(x) ? "checked" : ""}>${x}</label>`).join("")}</div></fieldset>
    <div class="field"><label for="p_b">Metin</label><textarea id="p_b" name="body">${esc(p.body)}</textarea></div>
    <div class="field"><label for="p_i">Görsel / video linki</label><input id="p_i" name="image_url" type="url" value="${esc(p.image_url)}"></div>
    <div class="dlg-actions">${isNew ? "" : `<button class="btn ghost left" value="delete" formnovalidate>Sil</button>`}<button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">Kaydet</button></div>`,
    async (fd, action) => {
      if (action === "delete") { if (!confirm("Bu paylaşım silinsin mi?")) throw new Error("x"); return run(sb.from("posts").delete().eq("id", p.id), "Silindi."); }
      const row = { title: fd.get("title").trim(), customer_id: fd.get("customer_id"), date: fd.get("date"), type: fd.get("type"), status: fd.get("status"), owner_id: fd.get("owner_id") || null, platforms: fd.getAll("platforms"), body: fd.get("body").trim() || null, image_url: fd.get("image_url").trim() || null };
      if (!row.title || !row.customer_id || !row.date) { toast("Başlık, müşteri ve tarih gerekli."); throw new Error("x"); }
      if (!isNew && row.date !== p.date) row.reminders_sent = [];
      return isNew ? run(sb.from("posts").insert(row), "Takvime eklendi.") : run(sb.from("posts").update(row).eq("id", p.id), "Kaydedildi.");
    });
}

function custDialog(c = {}) {
  const isNew = !c.id;
  openDialog(`
    <h2>${isNew ? "Müşteri ekle" : esc(c.name)}</h2>
    <div class="grid2">
      <div class="field"><label for="c_n">Ad</label><input id="c_n" name="name" type="text" required value="${esc(c.name)}"></div>
      <div class="field"><label for="c_s">Durum</label><select id="c_s" name="status">${opt(["Aktif", "Beklemede", "Bitti"].map((x) => [x, x]), c.status || "Aktif")}</select></div>
      ${ROLLER.map((r) => `<div class="field"><label for="c_${ROL_KOLON[r]}">${r}</label><select id="c_${ROL_KOLON[r]}" name="${ROL_KOLON[r]}">${memberOpts(c[ROL_KOLON[r]], "Atanmadı")}</select></div>`).join("")}
    </div>
    <div class="field"><label for="c_d">Drive klasörü</label><input id="c_d" name="drive_url" type="url" value="${esc(c.drive_url)}"></div>
    <div class="field"><label for="c_i">Instagram</label><input id="c_i" name="instagram" type="url" value="${esc(c.instagram)}"></div>
    <div class="field"><label for="c_b">Brief ve notlar</label><textarea id="c_b" name="brief">${esc(c.brief)}</textarea></div>
    <div class="dlg-actions"><button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">Kaydet</button></div>`,
    async (fd) => {
      const row = { name: fd.get("name").trim(), status: fd.get("status"), drive_url: fd.get("drive_url").trim() || null, instagram: fd.get("instagram").trim() || null, brief: fd.get("brief").trim() || null };
      for (const r of ROLLER) row[ROL_KOLON[r]] = fd.get(ROL_KOLON[r]) || null;
      return isNew ? run(sb.from("customers").insert(row), "Müşteri eklendi.") : run(sb.from("customers").update(row).eq("id", c.id), "Kaydedildi.");
    });
}

function flowDialog(c) {
  openDialog(`
    <h2>Akış başlat · ${esc(c.name)}</h2>
    <fieldset style="border:0;padding:0;margin:0" class="stack">
      ${AKISLAR.map((f, i) => { const st = S.templates.filter((t) => t.flow === f); return `<label class="card" style="background:var(--kirec);display:flex;gap:12px;align-items:flex-start;cursor:pointer"><input type="radio" name="flow" value="${f}" ${i ? "" : "checked"} style="margin-top:4px">
        <span><b>${f}</b><span class="muted" style="display:block">${st.map((t) => `${t.step}. ${t.role}`).filter((v, j, a) => a.indexOf(v) === j).join(" → ")}</span></span></label>`; }).join("")}
    </fieldset>
    <p class="muted" style="margin:0">İlk adımın işi, müşteri ekibindeki sorumluya açılır ve Telegram'dan haber gider.</p>
    <div class="dlg-actions"><button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="ok">Başlat</button></div>`,
    async (fd) => run(sb.rpc("start_flow", { p_customer: c.id, p_flow: fd.get("flow") }), "Akış başladı."));
}

function memberDialog(m = {}) {
  const isNew = !m.id;
  openDialog(`
    <h2>${isNew ? "Kişi ekle" : esc(m.name)}</h2>
    <div class="field"><label for="m_n">Ad soyad</label><input id="m_n" name="name" type="text" required value="${esc(m.name)}"></div>
    <div class="grid2">
      <div class="field"><label for="m_e">E-posta (giriş için)</label><input id="m_e" name="email" type="email" required value="${esc(m.email)}"></div>
      <div class="field"><label for="m_t">Telegram kullanıcı adı</label><input id="m_t" name="telegram" type="text" value="${esc(m.telegram)}" placeholder="@kullanici"></div>
    </div>
    <fieldset style="border:0;padding:0;margin:0"><legend style="font-size:14px;font-weight:600;margin-bottom:6px">Roller</legend>
      <div class="checks">${ROLLER.map((r) => `<label><input type="checkbox" name="roles" value="${r}" ${(m.roles || []).includes(r) ? "checked" : ""}>${r}</label>`).join("")}</div></fieldset>
    <div class="checks"><label><input type="checkbox" name="active" ${m.active !== false ? "checked" : ""}>Aktif</label><label><input type="checkbox" name="is_admin" ${m.is_admin ? "checked" : ""}>Yönetici</label></div>
    ${isNew ? `<p class="muted" style="margin:0">Kişi eklendikten sonra giriş hesabı Supabase'de aynı e-postayla açılır (kurulum notuna bak).</p>` : ""}
    <div class="dlg-actions"><button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">Kaydet</button></div>`,
    async (fd) => {
      let tg = fd.get("telegram").trim(); if (tg && !tg.startsWith("@")) tg = "@" + tg.replace(/^https?:\/\/t\.me\//, "");
      const row = { name: fd.get("name").trim(), email: fd.get("email").trim().toLowerCase(), telegram: tg || null, roles: fd.getAll("roles"), active: fd.get("active") === "on", is_admin: fd.get("is_admin") === "on" };
      return isNew ? run(sb.from("members").insert(row), "Kişi eklendi.") : run(sb.from("members").update(row).eq("id", m.id), "Kaydedildi.");
    });
}

// ---------- yönlendirme ----------
function render() {
  const h = (location.hash || "#panom").slice(1);
  const [page, id] = h.split("/");
  let html;
  if (page === "pano") html = viewPano();
  else if (page === "takvim") html = viewTakvim();
  else if (page === "musteriler") html = viewMusteriler();
  else if (page === "musteri") html = viewMusteri(id);
  else if (page === "ekip") html = viewEkip();
  else html = viewPanom();
  app.innerHTML = html;
  document.title = (document.querySelector("h1")?.textContent || "Panel") + " · Norr Medya";
  if (page === "is" && id) { const t = S.tasks.find((x) => x.id === id); history.replaceState(null, "", "#panom"); if (t) taskDialog(t); }
}

app.addEventListener("click", async (e) => {
  const el = e.target.closest("[data-finish],[data-claim],[data-open-task],[data-new-task],[data-new-shoot],[data-day-add],[data-new-post],[data-open-post],[data-cal],[data-edit-cust],[data-start-flow],[data-edit-member],#logout");
  if (!el) return;
  const d = el.dataset;
  if (el.id === "logout") { await sb.auth.signOut(); return; }
  if (d.finish) return finishDialog(S.tasks.find((t) => t.id === d.finish));
  if (d.claim) { await run(sb.from("tasks").update({ assignee_id: S.me.id }).eq("id", d.claim), "İş sende. Grup bilgilendirildi."); await loadAll(); return render(); }
  if (d.openTask) { const t = S.tasks.find((x) => x.id === d.openTask); return isShoot(t) ? shootDialog(t) : taskDialog(t); }
  if ("newTask" in d) return taskDialog({ assignee_id: S.me.id });
  if ("newShoot" in d) return shootDialog({});
  if (d.dayAdd) return dayAddDialog(d.dayAdd);
  if ("newPost" in d) return postDialog({ date: d.newPost || todayISO() });
  if (d.openPost) return postDialog(S.posts.find((p) => p.id === d.openPost));
  if (d.cal) { let { y, m } = S.cal; m += +d.cal; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } S.cal = { y, m }; return render(); }
  if ("editCust" in d) return custDialog(d.editCust ? cust(d.editCust) : {});
  if (d.startFlow) return flowDialog(cust(d.startFlow));
  if ("editMember" in d) return memberDialog(d.editMember ? member(d.editMember) : {});
});
app.addEventListener("change", (e) => { const f = e.target.dataset?.filt; if (f) { S.filt[f] = e.target.value; render(); } });

// sürükle-bırak (iş panosu)
app.addEventListener("dragstart", (e) => { const id = e.target.closest("[data-drag]")?.dataset.drag; if (id) e.dataTransfer.setData("text/plain", id); });
app.addEventListener("dragover", (e) => { const l = e.target.closest("[data-lane]"); if (l) { e.preventDefault(); l.classList.add("over"); } });
app.addEventListener("dragleave", (e) => { e.target.closest?.("[data-lane]")?.classList.remove("over"); });
app.addEventListener("drop", async (e) => {
  const l = e.target.closest("[data-lane]"); if (!l) return; e.preventDefault(); l.classList.remove("over");
  const id = e.dataTransfer.getData("text/plain"); const t = S.tasks.find((x) => x.id === id); const st = l.dataset.lane;
  if (!t || t.status === st) return;
  if (st === "Tamamlandı") return finishDialog(t);
  t.status = st; render();
  await run(sb.from("tasks").update({ status: st }).eq("id", id));
});

window.addEventListener("hashchange", () => { if (S.me) { if (location.hash === "#sifre") { newPasswordView(); return; } render(); window.scrollTo(0, 0); } });

// ---------- başlat ----------
let channel;
// ---------- giriş kayıtları (yalnızca yöneticiler görür) ----------
let loginJustNow = false;
const device = () => (/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? "Telefon" : "Bilgisayar");
function logVisit(kind) {
  const KEY = "norr_last_visit", now = Date.now();
  let last = 0; try { last = +sessionStorage.getItem(KEY) || 0; } catch (_) {}
  if (kind === "acilis" && now - last < 20 * 60 * 1000) return;
  try { sessionStorage.setItem(KEY, String(now)); } catch (_) {}
  sb.rpc("log_visit", { p_kind: kind, p_device: device() }).then(() => {}, () => {});
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && S.me) logVisit("acilis"); });

async function start() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return loginView();
  const { data: me, error } = await sb.rpc("me");
  if (error || !me || !me.id) { await sb.auth.signOut(); return loginView("Bu e-posta ekip listesinde yok ya da pasif. Bir yöneticiye yaz."); }
  S.me = me;
  logVisit(loginJustNow ? "giris" : "acilis"); loginJustNow = false;
  try { await loadAll(); } catch (err) { app.innerHTML = `<div class="boot">Veri yüklenemedi: ${esc(err.message)}</div>`; return; }
  render();
  if (!channel) channel = sb.channel("panel").on("postgres_changes", { event: "*", schema: "public" }, scheduleReload).subscribe();
}

sb.auth.onAuthStateChange((ev) => {
  if (ev === "PASSWORD_RECOVERY") return newPasswordView();
  if (ev === "SIGNED_IN" && !S.me) start();
  if (ev === "SIGNED_OUT") { S.me = null; loginView(); }
});
if (location.hash === "#sifre" || /type=recovery/.test(location.hash)) { /* onAuthStateChange açar */ } else start();
