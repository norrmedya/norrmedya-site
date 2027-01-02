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
const firstName = (id) => member(id)?.nick || (member(id)?.name || "").split(" ")[0];
const ago = (ts) => { const s = (Date.now() - Date.parse(ts)) / 1000; if (s < 60) return "az önce"; if (s < 3600) return `${Math.floor(s / 60)} dk önce`; if (s < 86400) return `${Math.floor(s / 3600)} sa önce`; if (s < 172800) return "Dün"; return trDate(ts.slice(0, 10)); };
const FOTOLAR = { "egeturuca34@gmail.com": "ege", "iemreodemis@gmail.com": "emre", "bugraanilyt@gmail.com": "bugra", "oykuddem@gmail.com": "oyku" };
function avatar(m, size, fallbackName, bg) {
  const st = size ? `width:${size}px;height:${size}px;` : "";
  const f = m && (m.avatar_url || (FOTOLAR[(m.email || "").toLowerCase()] && `/assets/img/ekip/${FOTOLAR[m.email.toLowerCase()]}.webp?v=2`));
  if (f) return `<div class="av ph" style="${st}"><img src="${esc(f)}" alt="" width="64" height="64" loading="lazy"></div>`;
  return `<div class="av" style="${st}background:${bg || avColor(m?.id)}">${esc(initials(m?.name || fallbackName || "?"))}</div>`;
}
const avColor = (id) => ["#D9C8F0", "#F2B75B", "#BFE0CF", "#BFD6EE", "#F4C6C0"][[...(id || "x")].reduce((a, c) => a + c.charCodeAt(0), 0) % 5];

const I = {
  home: '<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>',
  board: '<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="11" rx="1.5"/><rect x="17" y="4" width="4" height="7" rx="1.5"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  cust: '<path d="M4 21V8l8-5 8 5v13"/><path d="M9 21v-6h6v6"/>',
  team: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14.5c2.3.2 3.9 1.9 4.5 4.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.5v5M18 9.5v5"/>',
  flow: '<circle cx="5" cy="6" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="12" r="2.5"/><path d="M7.5 6H12a3 3 0 0 1 3 3v0a3 3 0 0 0 1.5 2.6M7.5 18H12a3 3 0 0 0 3-3v0a3 3 0 0 1 1.5-2.6"/>',
  cam: '<path d="M3 8a2 2 0 0 1 2-2h2.5l1.5-2h6l1.5 2H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.5"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  back: '<path d="M15 18 9 12l6-6"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  meet: '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2.5 19c.7-3 2.8-4.5 5.5-4.5s4.8 1.5 5.5 4.5M10.5 19c.7-3 2.8-4.5 5.5-4.5s4.8 1.5 5.5 4.5"/>',
  next: '<path d="m9 18 6-6-6-6"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
};
const icon = (k, w = 2) => `<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;

const tName = (t) => cust(t.customer_id)?.name || t.client_name || "—";
const isShoot = (t) => t.kind === "tek_cekim";
const CEKIM_TURLERI = ["Sosyal medya içerik çekimi", "Gayrimenkul fotoğraf", "Gayrimenkul video", "Gayrimenkul fotoğraf + video", "Drone çekimi", "Ürün çekimi", "Etkinlik çekimi", "Röportaj / tanıtım videosu", "Reklam çekimi", "Diğer"];
const RENKLER = [["sari", "Sarı", "#FBE7C2", "#C98A1B"], ["mavi", "Mavi", "#D6E6F7", "#3B74B5"], ["yesil", "Yeşil", "#D5EEDD", "#2F8A55"], ["kirmizi", "Kırmızı", "#F8D5D1", "#C0453A"], ["mor", "Mor", "#E6DCF5", "#7A55B8"], ["turuncu", "Turuncu", "#FCDCC4", "#D06A1F"], ["pembe", "Pembe", "#F8D9E8", "#C04A85"], ["gri", "Gri", "#E3E8EC", "#5E6E7A"]];
const renk = (k) => RENKLER.find((r) => r[0] === k) || RENKLER[0];
// Her müşteriye sabit, birbirinden ayrışan bir renk (eklenme sırasına göre, altın açı ile)
function custColor(id) {
  const list = [...(S.customers || [])].sort((a, b) => (a.created_at || "").localeCompare(b.created_at || "") || a.id.localeCompare(b.id));
  const i = Math.max(0, list.findIndex((c) => c.id === id)), h = Math.round((i * 137.508) % 360);
  return { bg: `hsl(${h} 75% 90%)`, bd: `hsl(${h} 60% 38%)`, tx: `hsl(${h} 55% 24%)` };
}
const SAATLER = (() => { const a = []; for (let h = 7; h <= 22; h++) for (const m of [0, 15, 30, 45]) { if (h === 22 && m) break; a.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`); } return a; })();
const isCal = (t) => isShoot(t) || (t.role === "Kameraman" && !!t.shoot_time && !t.flow) || (t.flow && t.role === "Kameraman" && !!t.shoot_time);
const isCekim = (t) => isShoot(t) || t.role === "Kameraman";
const tarihIsi = (t) => /tarih|takvim|randevu|gün(ü)? belirle|gun belirle/i.test(t.title || "");
const askEdit = (t) => !t.flow && t.kind !== "kurgu" && t.kind !== "revize" && (isShoot(t) || (t.role === "Kameraman" && !tarihIsi(t)));
const willEdit = (t) => (isShoot(t) ? t.edit_needed : t.role === "Kameraman" && t.kind !== "kurgu");
const hhmm = (x) => (x ? String(x).slice(0, 5) : "");
const mapUrl = (q) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
const telUrl = (n) => "tel:" + String(n).replace(/[^0-9+]/g, "");

let toastT;
// "20.400", "20400", "20 400 ₺", "20.400,50" hepsi geçerli
function money(v) {
  let x = String(v ?? "").replace(/[₺\s]/g, "").replace(/tl$/i, "");
  if (!x) return 0;
  if (x.includes(".") && x.includes(",")) x = x.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(x)) x = x.replace(/\./g, "");
  else if (/^\d{1,3}(,\d{3})+$/.test(x)) x = x.replace(/,/g, "");
  else x = x.replace(",", ".");
  const n = Number(x);
  if (!Number.isFinite(n) || n < 0) { toast(`"${v}" tutar olarak anlaşılmadı. Örn. 20400 ya da 20.400 yaz.`); throw new Error("x"); }
  return Math.round(n * 100) / 100;
}
// Ay girişi: "2026-11", "11.2026", "01.11.2026", "11/2026", "Kasım 2026" — hepsi "2026-11" olur
const ayGoster = (k) => { const m = String(k || "").match(/^(\d{4})-(\d{2})/); return m ? `${m[2]}.${m[1]}` : k || ""; };
// Tarih girişi: "15.01.2027", "15/1/2027", "2027-01-15", "15 Ocak 2027" → { day: 15, month: "2027-01" }
const trNum = (iso) => { const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}.${m[2]}.${m[1]}` : iso || ""; };
function dateIn(v, quiet) {
  const x = String(v ?? "").trim().toLocaleLowerCase("tr");
  let d, mo, y, m;
  if ((m = x.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) [y, mo, d] = [m[1], m[2], m[3]];
  else if ((m = x.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/))) [d, mo, y] = [m[1], m[2], m[3]];
  else if ((m = x.match(/^(\d{1,2})\s+([a-zçğıöşü]+)\s+(\d{4})$/))) { const i = AY_ADLARI.findIndex((a) => m[2].startsWith(a.toLocaleLowerCase("tr").slice(0, 3))); if (i >= 0) [d, mo, y] = [m[1], String(i + 1), m[3]]; }
  d = +d; mo = +mo;
  if (d >= 1 && d <= 31 && mo >= 1 && mo <= 12 && y) return { day: d, month: `${y}-${String(mo).padStart(2, "0")}` };
  if (quiet) throw new Error("x");
  toast(`"${v}" tarih olarak anlaşılmadı. Örn. 15.01.2027 yaz.`); throw new Error("x");
}
function monthIn(v, fallback) {
  const x = String(v ?? "").trim().toLocaleLowerCase("tr");
  if (!x) return fallback ?? null;
  let m = x.match(/^(\d{4})-(\d{1,2})(?:-\d{1,2})?$/);
  if (m) return `${m[1]}-${m[2].padStart(2, "0")}`;
  m = x.match(/^(?:\d{1,2}[./-])?(\d{1,2})[./-](\d{4})$/);
  if (m && +m[1] >= 1 && +m[1] <= 12) return `${m[2]}-${m[1].padStart(2, "0")}`;
  const ai = AY_ADLARI.findIndex((a) => x.startsWith(a.toLocaleLowerCase("tr")));
  m = x.match(/(\d{4})/);
  if (ai >= 0 && m) return `${m[1]}-${String(ai + 1).padStart(2, "0")}`;
  toast(`"${v}" ay olarak anlaşılmadı. Örn. 11.2026 yaz.`); throw new Error("x");
}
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
  const [pr, pi, mt, ms, fp] = await Promise.all([sb.from("projects").select("*").order("created_at", { ascending: false }), sb.from("project_items").select("*").order("position"),
    sb.from("meetings").select("*").order("day").order("start_time"), sb.from("messages").select("*").order("id", { ascending: false }).limit(400), sb.from("flow_pkgs").select("*")]);
  S.pkgs = fp.error ? {} : Object.fromEntries(fp.data.map((x) => [x.flow_id, x]));
  S.projects = pr.error ? [] : pr.data; S.items = pi.error ? [] : pi.data;
  S.meetings = mt.error ? [] : mt.data; S.msgs = ms.error ? [] : ms.data.reverse();
  for (const r of [m, c, t, p, a, f]) if (r.error) throw r.error;
  S.members = m.data; S.customers = c.data; S.tasks = t.data; S.posts = p.data; S.activity = a.data; S.templates = f.data;
  if (S.me?.is_admin) {
    const [a1, a2, a3, a4] = await Promise.all([sb.from("pay_monthly").select("*").order("created_at"), sb.from("pay_monthly_records").select("*"), sb.from("pay_deals").select("*").order("created_at", { ascending: false }), sb.from("pay_deal_payments").select("*").order("paid_at")]);
    S.pm = a1.data || []; S.pmr = a2.data || []; S.pd = a3.data || []; S.pdp = a4.data || [];
    const [a5, a6] = await Promise.all([sb.from("pay_fixed_costs").select("*").order("amount", { ascending: false }), sb.from("pay_expenses").select("*").order("spent_at", { ascending: false })]);
    S.fc = a5.data || []; S.ex = a6.data || [];
    const a7 = await sb.from("pay_asks").select("*").order("asked_at"); S.asks = a7.error ? [] : a7.data;
    const [a9, a10] = await Promise.all([sb.from("pay_accounts").select("*").order("sort").order("created_at"), sb.from("pay_moves").select("*").order("at", { ascending: false }).order("created_at", { ascending: false })]);
    S.acc = a9.error ? [] : a9.data; S.mv = a10.error ? [] : a10.data;
    const fxr = await sb.from("fx_rates").select("*");
    if (!fxr.error && fxr.data?.length) { const o = {}; for (const r of fxr.data) o[r.cur] = +r.try_rate; S.fx = { ...o, date: fxr.data[0].updated_at.slice(0, 10) }; }
    const a8 = await sb.from("drive_batches").select("*").is("approved_at", null).order("last_at", { ascending: false }); S.drive = a8.error ? [] : a8.data;
  }
  if (S.me?.is_admin) { const v = await sb.from("member_visits").select("*").order("at", { ascending: false }).limit(300); S.visits = v.error ? [] : v.data; }
}

let reloadT;
function scheduleReload(pl) {
  if (pl && pl.table === "messages") return onMsgChange(pl);
  clearTimeout(reloadT); reloadT = setTimeout(async () => { await loadAll(); if (!dlg.open && !chatBusy()) render(); }, 400);
}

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
  const nav = [["panom", "home", "Panom"], ["pano", "board", "İş panosu"], ["takvim", "cal", "Takvim"], ["sohbet", "chat", "Sohbet"], ["surec", "flow", "Süreç takibi"], ["musteriler", "cust", "Müşteriler"], ["ekip", "team", "Ekip"]];
  if (S.me?.is_admin) nav.push(["odemeler", "money", "Ödemeler"]);
  return `
  <div class="shell">
    <nav class="side" aria-label="Ana menü">
      <a class="brand" href="#panom"><i>N</i><span>Norr Medya</span></a>
      <div class="nav">${nav.map(([h, i, t]) => `<a href="#${h}" ${active === h ? 'aria-current="page"' : ""}>${icon(i)}${t}${h === "sohbet" ? `<span class="nbadge" id="chatBadge">${unreadTotal() || ""}</span>` : ""}</a>`).join("")}</div>
      <div class="who">${avatar(S.me, 0, "", "#2B4A63;color:#F3F5F4")}
        <div><b>${esc((S.me.nick || S.me.name.split(" ")[0]))}</b><small>${esc((S.me.roles || []).join(", ") || "Ekip")}</small></div>
        <a class="pwlink" href="#sifre">Şifre değiştir</a><button type="button" id="logout">Çıkış</button></div>
    </nav>
    <main class="main">${inner}</main>
  </div>`;
}

// ---------- parçalar ----------
const dat = (n) => { const l = n.toLocaleLowerCase("tr"), v = l.replace(/[^aeıioöuü]/g, ""), back = /[aıou]$/.test(v); return `${n}'${/[aeıioöuü]$/.test(l) ? "y" : ""}${back ? "a" : "e"}`; };
function guideHtml(t) {
  if (!t.flow) return "";
  const g = S.templates.find((x) => x.flow === t.flow && x.step === t.step && x.role === t.role);
  if (!g?.what) return "";
  const c = cust(t.customer_id) || {};
  const nick = (id) => { const m = S.members.find((x) => x.id === id); return m ? m.nick || m.name.split(" ")[0] : null; };
  const def = { medyaci: ["medyacı", "medyacıya"], kameraman: ["kameraman", "kameramana"], editor: ["editör", "editöre"], tasarimci: ["tasarımcı", "tasarımcıya"], reklamci: ["reklamcı", "reklamcıya"] };
  const vv = S.members.find((m) => m.review_video && m.active);
  let a = (g.after || "").replaceAll("{kontrol:dat}", reviewer() ? dat(rvName()) : "kontrole").replaceAll("{vkontrol:dat}", vv ? dat(vv.nick || vv.name.split(" ")[0]) : "kontrole");
  for (const r of Object.keys(def)) { const k = nick(c[r]); a = a.replaceAll(`{${r}:dat}`, k ? dat(k) : def[r][1]).replaceAll(`{${r}}`, k || def[r][0]); }
  return `<div class="guide"><p><b>Ne yapacaksın:</b> ${esc(g.what)}</p>${g.done_hint ? `<p><b>Bitince:</b> ${esc(g.done_hint)}</p>` : ""}${a ? `<p><b>Sonra:</b> ${esc(a)}</p>` : ""}</div>`;
}
function contactInfo(t) {
  if (!t.contact_due || t.shoot_time || t.status === "Tamamlandı") return "";
  const d = new Date(t.contact_due), h = Math.round((d - Date.now()) / 3600000);
  const part = (o) => d.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", ...o });
  const when = `${part({ weekday: "short" })} ${part({ day: "2-digit" })}.${part({ month: "2-digit" })} ${part({ hour: "2-digit", minute: "2-digit" })}`;
  const left = h < 0 ? `${-h} saat gecikti` : h < 1 ? "1 saatten az kaldı" : `${h} saat kaldı`;
  return `<div class="cdue ${h < 0 ? "late" : h < 24 ? "soon" : ""}">⏰ Müşteriyle konuşup çekim gününü 48 saat içinde ayarla · son: ${esc(when)} <b>(${left})</b></div>`;
}
function pkgStr(x) {
  if (!x) return "";
  const n = (v) => Number(v) || 0;
  return [n(x.reels || x.pkg_reels) && `${n(x.reels || x.pkg_reels)} reels`, n(x.posts || x.pkg_posts) && `${n(x.posts || x.pkg_posts)} post`, n(x.stories || x.pkg_stories) && `${n(x.stories || x.pkg_stories)} story`,
    n(x.shoots || x.pkg_shoots) && `${n(x.shoots || x.pkg_shoots)} çekim günü`, (x.note ?? x.pkg_note) || ""].filter(Boolean).join(" · ");
}
const taskPkg = (t) => (t.flow_id && pkgStr(S.pkgs?.[t.flow_id])) || "";
const pkgLine = (t) => taskPkg(t) ? `<span><b>📦 Aylık paket:</b> ${esc(taskPkg(t))}</span>` : "";
function pkgFields(x = {}, pre = "k") {
  const f = (k, lab) => `<div class="field"><label for="${pre}_${k}">${lab}</label><input id="${pre}_${k}" name="pkg_${k}" type="number" min="0" step="1" inputmode="numeric" value="${x["pkg_" + k] ?? ""}"></div>`;
  return `<div class="grid2 pkg4">${f("reels", "Reels (adet)")}${f("posts", "Post (adet)")}${f("stories", "Story (adet)")}${f("shoots", "Çekim günü (ayda)")}</div>
    <div class="field"><label for="${pre}_note">Paket notu</label><input id="${pre}_note" name="pkg_note" type="text" placeholder="Örn. 2 reels ürün, 2 reels mekân; carousel postlar" value="${esc(x.pkg_note || "")}"></div>`;
}
const pkgRead = (fd) => { const n = (k) => { const v = fd.get("pkg_" + k); return v === null || v === "" ? null : Math.max(0, parseInt(v, 10) || 0); }; return { reels: n("reels"), posts: n("posts"), stories: n("stories"), shoots: n("shoots"), note: (fd.get("pkg_note") || "").trim() || null }; };
function inLinks(t) {
  const ls = (t.in_link || "").split(/\s+/).filter(Boolean);
  const lbl = t.kind === "revize" ? (isDesign(t) ? "Önceki tasarımı aç" : "Önceki videoyu aç") : t.kind === "kurgu" ? "Ham görüntüleri aç" : "Gelen dosyayı aç";
  return ls.map((l, i) => `<a href="${safeUrl(l)}" target="_blank" rel="noopener">${lbl}${ls.length > 1 ? ` ${i + 1}` : ""}</a>`).join("");
}
function taskCard(t, { showBtn = true } = {}) {
  const c = cust(t.customer_id);
  const late = t.due && daysTo(t.due) < 0 && t.status !== "Tamamlandı";
  const step = isShoot(t) ? "Çekim" : t.kind === "revize" ? (isDesign(t) ? "Tasarım revizesi" : "Video revizesi") : t.kind === "kurgu" && !t.flow ? "Kurgu" : t.flow ? `Adım ${t.step} · ${t.flow === "Reklam Kampanyası" ? "Reklam" : "Organik"}` : "Tekil iş";
  return `
  <article class="task">
    <div class="bar" style="background:${late ? "var(--kirmizi)" : isShoot(t) || t.shoot_time ? renk(t.color)[3] : t.status === "Devam Ediyor" ? "var(--ufuk)" : "var(--pencere)"}"></div>
    <div class="body">
      <div class="row"><span class="cust">${esc(tName(t))}</span><span class="chip ${isShoot(t) ? "shoot" : ""}">${esc(step)}</span>${t.status !== "Yapılacak" ? `<span class="chip">${esc(t.status)}</span>` : ""}</div>
      <button type="button" class="t" data-open-task="${t.id}">${esc(t.title)}</button>
      ${isShoot(t) || t.shoot_time ? shootInfo(t) : ""}${contactInfo(t)}${reviewInfo(t)}
      ${t.uploaded_at && t.status !== "Tamamlandı" ? `<div class="upl">📁 Video Drive'a yüklendi${t.upload_count > 1 ? ` (${t.upload_count} dosya)` : ""} · işi bitirdiysen "Bitirdim"e bas</div>` : ""}
      ${t.in_note || t.in_link || taskPkg(t) ? `<div class="gelen">${pkgLine(t)}${t.in_note ? `<span><b>${t.kind === "revize" ? "İstenenler" : t.kind === "kurgu" ? "Çekimden not" : "Önceki adımdan"}:</b> ${esc(t.in_note)}</span>` : ""}${inLinks(t)}</div>` : ""}
      ${t.note ? `<div class="muted">${esc(t.note)}</div>` : ""}
      ${t.link ? `<a href="${safeUrl(t.link)}" target="_blank" rel="noopener" class="muted">${t.kind === "kurgu" || t.kind === "revize" ? "Yüklenen videoyu aç" : "Bağlantıyı aç"}</a>` : ""}
    </div>
    <div class="end">
      <span class="due ${late ? "late" : ""}">${esc(dueLabel(t.due))}</span>
      ${showBtn && t.role === "Kameraman" && !isShoot(t) && t.status !== "Tamamlandı" ? `<button type="button" class="btn line sm" data-set-shoot="${t.id}">${icon("cal", 2)}${t.shoot_time ? "Çekim gününü değiştir" : "Çekim günü belirle"}</button>` : ""}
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
      <div class="feed">${avatar(m, 0, "Sistem")}
      <div><div><b>${esc(m?.name.split(" ")[0] || "Sistem")}</b> ${esc(a.text)}</div><small>${esc(ago(a.created_at))}</small></div></div>`; }).join("")
      : `<p class="muted" style="margin:0">Henüz hareket yok.</p>`}
  </section>`;
}

// ---------- sayfalar ----------
function agoTr(iso) {
  const dk = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  return dk < 1 ? "az önce" : dk < 60 ? `${dk} dk önce` : dk < 1440 ? `${Math.round(dk / 60)} saat önce` : `${Math.round(dk / 1440)} gün önce`;
}
const canReview = () => S.me?.is_reviewer || S.me?.review_video || S.me?.is_admin;
const rvOf = (t) => t.review_by ? firstName(t.review_by) : rvName();
const reviewer = () => S.members.find((m) => m.is_reviewer && m.active);
const rvName = () => { const m = reviewer(); return m ? m.nick || m.name.split(" ")[0] : "Kontrol"; };
function reviewBlock(f) {
  const list = S.tasks.filter((t) => t.review_status === "bekliyor" && (!f || f(t))).sort(byNew);
  if (!list.length) return "";
  const canT = (t) => S.me?.is_admin || t.review_by === S.me?.id;
  return `<section class="card stack rvbox" aria-label="Kontrol bekleyenler"><div><h2 style="margin:0">Kontrol bekleyenler <span class="count">${list.length}</span></h2>
    <p class="muted" style="margin:2px 0 0">Plan, tasarım ve videolar müşteriye gitmeden önce burada onaylanır.</p></div>
    ${list.map((t) => `<article class="ap wait"><div class="apb"><div class="cust">${esc(tName(t))}${t.flow ? ` · <span class="chip">Aylık akış</span>` : ""}</div>
      <b>${isDesign(t) ? "🖼 " : t.kind === "kurgu" || t.kind === "revize" ? "🎬 " : "🗒 "}${esc(t.title)}</b>
      <span class="muted sm">${esc(t.assignee_id ? firstName(t.assignee_id) : "—")} bitirdi${t.done_at ? " · " + trDate(t.done_at) : ""} · kontrol: ${esc(rvOf(t))}</span>
      ${t.note ? `<div class="gelen"><span><b>Not:</b> ${esc(t.note)}</span></div>` : ""}</div>
      <div class="ta">${t.link ? `<a class="btn ghost sm" href="${safeUrl(t.link)}" target="_blank" rel="noopener">Dosyayı aç</a>` : ""}
      ${canT(t) ? `<button type="button" class="btn line sm" data-rv-no="${t.id}">Düzeltme iste</button><button type="button" class="btn amber sm" data-rv-ok="${t.id}">${icon("check", 2.6)}Onayla</button>` : ""}</div></article>`).join("")}
  </section>`;
}
function reviewDialog(t) {
  openDialog(`<h2>Düzeltme iste</h2><p style="margin:0;font-weight:600">${esc(tName(t))} · ${esc(t.title)}</p>
    <div class="field"><label for="rv_n">Neyin düzeltilmesi gerekiyor</label><textarea id="rv_n" name="note" required placeholder="Örn. 3. reels konusu değişsin, story'lerde logo büyük olsun."></textarea></div>
    <p class="muted sm" style="margin:0">İş ${esc(t.assignee_id ? dat(firstName(t.assignee_id)) : "sahibine")} geri döner, Telegram'dan haber gider. Düzeltip "Bitirdim"e basınca tekrar sana gelir.</p>
    <div class="dlg-actions"><button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="ok">Geri gönder</button></div>`,
    (fd) => run(sb.rpc("review_task", { p_id: t.id, p_ok: false, p_note: fd.get("note").trim() }), "Düzeltme istendi, haber gitti."));
}
async function reviewOk(id) {
  const { error } = await sb.rpc("review_task", { p_id: id, p_ok: true, p_note: null });
  if (error) return toast("Olmadı: " + error.message);
  toast("Onaylandı. Sıradaki adım açıldıysa ilgili kişiye haber gitti."); await loadAll(); render();
}
function reviewInfo(t) {
  if (t.review_status === "bekliyor") return `<div class="cdue soon">🔎 ${esc(rvOf(t))} kontrolünde — onaylayınca sıradaki adım açılır.</div>`;
  if (t.review_status === "duzelt" && t.status !== "Tamamlandı") return `<div class="cdue late">✏️ ${esc(rvOf(t))} düzeltme istedi: ${esc(t.review_note || "")}</div>`;
  return "";
}
const isoPlus = (n) => new Date(Date.now() + n * 86400000).toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });
const kisaGun = (iso) => { const d = new Date(iso + "T12:00:00"); return d.toLocaleDateString("tr-TR", { weekday: "short" }) + " " + iso.slice(8, 10) + "." + iso.slice(5, 7); };
function dueChooser(title = "Kurgu ne zamana teslim edilmeli?") {
  const ops = [[1, "Yarın"], [2, "2 gün içinde"], [3, "3 gün içinde"], [7, "1 hafta içinde"]];
  return `<fieldset class="duech"><legend>${title}</legend><div class="chips">
    ${ops.map(([n, l]) => `<label class="chipr"><input type="radio" name="edit_due_n" value="${n}" ${n === 3 ? "checked" : ""}><span><b>${l}</b><small>${kisaGun(isoPlus(n))}</small></span></label>`).join("")}
    <label class="chipr"><input type="radio" name="edit_due_n" value="x"><span><b>Tarih seç</b><small>gün gir</small></span></label></div>
    <input type="text" name="edit_due_x" inputmode="numeric" placeholder="Örn. 08.01.2027" class="duex" hidden></fieldset>`;
}
function dueWire() {
  const x = dlgForm.querySelector(".duex"); if (!x) return;
  dlgForm.querySelectorAll('input[name="edit_due_n"]').forEach((r) => r.addEventListener("change", () => { x.hidden = r.value !== "x" || !r.checked; if (!x.hidden) x.focus(); }));
}
function dueRead(fd) {
  const n = fd.get("edit_due_n"); if (!n) return null;
  if (n !== "x") return isoPlus(+n);
  const d = dateIn(fd.get("edit_due_x")); return `${d.month}-${String(d.day).padStart(2, "0")}`;
}
function driveOkDialog(b) {
  const c = S.customers.find((x) => x.id === b.customer_id);
  openDialog(`<h2>Editöre gönder</h2><p style="margin:0;font-weight:600">📥 ${esc(c?.name || b.folder_name || "—")} · ${b.files} dosya</p>
    ${dueChooser()}
    <p class="muted sm" style="margin:0">Telegram'dan ${esc(c?.editor ? dat(firstName(c.editor)) : "editöre")} haber gider; teslim günü mesajda ve kurgu işinde yazar.</p>
    <div class="dlg-actions"><button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="ok">${icon("check", 2.6)}Gönder</button></div>`,
    async (fd) => { const due = dueRead(fd); const data = await run(sb.rpc("drive_approve", { p_id: b.id, p_send: true, p_due: due })); toast(data === "gonderildi" ? `Editöre bildirildi · teslim ${kisaGun(due)}` : "Bu yükleme zaten işlenmiş."); });
  dueWire();
}
function driveBlock() {
  if (!S.me?.is_admin || !(S.drive || []).length) return "";
  return `<section class="card stack drivebox" aria-label="Drive yüklemeleri"><div><h2 style="margin:0">Drive'a yüklenenler · onayını bekliyor</h2>
    <p class="muted" style="margin:2px 0 0">Yükleme bitince "Tamam, ekibe bildir"e bas; Telegram mesajı ancak o zaman gider. Yükleme sürerken sayılar artmaya devam eder.</p></div>
    <ul class="tahs">${S.drive.map((b) => { const c = S.customers.find((x) => x.id === b.customer_id); const fresh = Date.now() - Date.parse(b.last_at) < 15 * 60000;
      return `<li class="tah ${fresh ? "wait" : ""}"><div class="tb"><div class="cust">${b.kind === "ham" ? "📥 Ham görüntü → editöre" : "🎞 Bitmiş video → medyacıya"}</div><b>${esc(c?.name || b.folder_name || "—")}</b>
        <span class="muted">${b.kind === "ham" ? `${b.files} dosya${b.videos ? ` (${b.videos} video)` : ""}` : `${b.videos} video${b.last_file ? ` · son: ${esc(b.last_file)}` : ""}`} · son yükleme ${agoTr(b.last_at)}${fresh ? " — hâlâ yükleniyor olabilir" : ""}</span>
        <a class="sm" href="https://drive.google.com/drive/folders/${encodeURIComponent(b.folder_id)}" target="_blank" rel="noopener">Klasörü aç</a></div>
        <div class="ta"><button type="button" class="btn ghost sm" data-drive-skip="${b.id}">Yoksay</button><button type="button" class="btn amber sm" data-drive-ok="${b.id}">${icon("check", 2.6)}Tamam, ekibe bildir</button></div></li>`; }).join("")}</ul></section>`;
}
async function driveAct(id, send) {
  if (!send && !confirm("Bu yükleme için Telegram mesajı gönderilmesin mi?")) return;
  const { data, error } = await sb.rpc("drive_approve", { p_id: id, p_send: send });
  if (error) return toast("Olmadı: " + error.message);
  toast(data === "gonderildi" ? "Ekibe Telegram'dan bildirildi." : data === "yoksayildi" ? "Yoksayıldı, mesaj gitmedi." : "Bu yükleme zaten işlenmiş.");
  await loadAll(); render();
}
function viewPanom() {
  const mine = S.tasks.filter((t) => t.assignee_id === S.me.id && t.status !== "Tamamlandı");
  const orphan = S.tasks.filter((t) => !t.assignee_id && t.status !== "Tamamlandı");
  const d = new Date();
  const h = +d.toLocaleString("en-GB", { hour: "numeric", hour12: false, timeZone: "Europe/Istanbul" });
  const selam = h < 12 ? "Günaydın" : h < 18 ? "İyi günler" : "İyi akşamlar";
  return shell("panom", `
    <header class="head">
      <div><div class="sub">${GUNLER[d.getDay()]}, ${d.getDate()} ${AYLAR[d.getMonth()]}</div>
        <h1>${selam} ${esc((S.me.nick || S.me.name.split(" ")[0]))}</h1>
        <p>${mine.length ? `Sırada <strong style="color:var(--gece)">${mine.length} işin</strong> var.` : "Sırada işin yok. 🎉"}</p></div>
      <div class="row" style="gap:10px;flex-wrap:wrap"><button type="button" class="btn amber" data-new-shoot>${icon("cam", 2.2)}Çekim planla</button><button type="button" class="btn" data-new-task>${icon("plus", 2.4)}Yeni iş ata</button></div>
    </header>
    ${driveBlock()}
    ${reviewBlock((t) => t.review_by === S.me?.id)}
    ${approvalBlock(true)}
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
      <aside class="col-b">${meetBlock()}${upcomingBlock()}${activityBlock()}</aside>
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
        <span class="row">${t.assignee_id ? `<span class="chip pchip">${avatar(S.members.find((m) => m.id === t.assignee_id), 22)}${esc(firstName(t.assignee_id))}</span>` : `<span class="chip warn">Sahipsiz</span>`}${t.role ? `<span class="chip">${esc(t.role)}</span>` : ""}${t.due && d !== "Tamamlandı" ? `<span class="due ${daysTo(t.due) < 0 ? "late" : ""}" style="font-size:13px">${esc(dueLabel(t.due))}</span>` : ""}</span>
      </button>`).join("")}</section>`; }).join("")}</div>`);
}

function viewTakvim(tab) {
  const pt = tab === "paylasim";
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
        ${pt ? `<button type="button" class="btn" data-new-post="">${icon("plus", 2.4)}Paylaşım ekle</button><button type="button" class="btn amber" data-plan-post="">Paylaşım planı</button>` : `<button type="button" class="btn line" data-new-meet="">${icon("meet", 2)}Toplantı</button><button type="button" class="btn amber" data-new-shoot>${icon("cam", 2.2)}Çekim planla</button>`}</div>
    </header>
    <div class="tabs" role="tablist"><a role="tab" href="#takvim" aria-selected="${!pt}">📷 Çekim takvimi</a><a role="tab" href="#takvim/paylasim" aria-selected="${pt}">📱 Paylaşım takvimi</a></div>
    ${pt ? (() => { const ids = [...new Set(S.posts.filter((p) => p.date.slice(0, 7) === `${y}-${String(m + 1).padStart(2, "0")}` && (!fm || p.customer_id === fm)).map((p) => p.customer_id))];
      return ids.length ? `<div class="legend">${ids.map((id) => { const cc = custColor(id); return `<span><i style="background:${cc.bg};border:2px solid ${cc.bd}"></i>${esc(cust(id)?.name || "—")}</span>`; }).join("")}<span>✓ = paylaşıldı</span></div>` : ""; })() : ""}
    <div class="cal"><div class="calg">
      ${["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"].map((g) => `<div class="dn">${g}</div>`).join("")}
      ${cells.map((d) => { const k = iso(d); const ps = pt ? S.posts.filter((p) => p.date === k && (!fm || p.customer_id === fm)).sort((a, b) => (a.post_time || "").localeCompare(b.post_time || "")) : []; return `
        <div class="day ${d.getMonth() !== m ? "out" : ""} ${k === todayISO() ? "today" : ""}">
          <div class="d"><span>${d.getDate()}</span><button type="button" data-day-add="${k}" data-day-tab="${pt ? "p" : "c"}" aria-label="${d.getDate()} ${AYLAR[d.getMonth()]} için ${pt ? "paylaşım" : "çekim ya da toplantı"} ekle">+</button></div>
          ${pt ? "" : S.meetings.filter((x) => x.day === k && (!fm || x.customer_id === fm)).map((x) => `<button type="button" class="pe meet" data-open-meet="${x.id}"><b>🗓 ${esc(hhmm(x.start_time) || "Toplantı")} · ${esc(x.title)}</b>${esc((x.attendees || []).map(firstName).join(", ") || x.place || "")}</button>`).join("")}
          ${pt ? "" : S.tasks.filter((t) => isCal(t) && t.due === k && (!fm || t.customer_id === fm)).map((t) => `<button type="button" class="pe shoot ${t.status === "Tamamlandı" ? "done" : ""}" style="background:${renk(t.color)[2]};border-left-color:${renk(t.color)[3]}" data-open-task="${t.id}"><b>📷 ${esc(hhmm(t.shoot_time) || "Çekim")} · ${esc(tName(t))}</b>${esc(t.shoot_type || t.title.replace(/^Kurgu: /, ""))}${t.assignee_id ? " · " + esc(firstName(t.assignee_id)) : ""}</button>`).join("")}
          ${ps.map((p) => { const cc = custColor(p.customer_id), ok = p.status === "Paylaşıldı"; return `<button type="button" class="pe pc ${ok ? "posted" : ""}" style="background:${cc.bg};border-left-color:${cc.bd};color:${cc.tx}" data-open-post="${p.id}" title="${esc(p.status)}"><b>${ok ? "✓ " : ""}${esc(cust(p.customer_id)?.name || "—")}</b>${p.post_time ? esc(p.post_time.slice(0, 5)) + " · " : ""}${esc(p.type)}${p.owner_id ? " · " + esc(firstName(p.owner_id)) : ""}</button>`; }).join("")}
        </div>`; }).join("")}
    </div></div>
    <p class="muted" style="margin:0">${pt ? `Paylaşım saati gelince paylaşacak kişiye Telegram'dan "Paylaştın mı?" diye sorulur; 2 saat içinde "Paylaşıldı" denmezse tekrar hatırlatılır.` : `📷 çekimler: bir gün önce 18:00'de gruba hatırlatma düşer. 🗓 toplantılar: 1 saat önce hatırlatma gider.`}</p>`);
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
        <button type="button" class="btn line" data-plan-post="${c.id}">Paylaşım planı</button>
        <button type="button" class="btn amber" data-start-flow="${c.id}">Akış başlat</button>
      </div>
    </header>
    <p class="pkgline">${pkgStr(c) ? `📦 <b>Aylık paket:</b> ${esc(pkgStr(c))}` : `📦 Aylık paket girilmemiş. <button type="button" class="lnk" data-edit-cust="${c.id}">Düzenle</button>'den ekle.`}</p>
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
      <div class="card row" style="gap:14px;align-items:flex-start;${m.active ? "" : "opacity:.55"}">${avatar(m, 56)}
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



// ---------- müşteri onayı (projesiz kurgular) ----------
const isEditTask = (t) => (t.kind === "kurgu" || t.kind === "revize" || (t.role === "Tasarımcı" && t.kind === "is")) && t.status === "Tamamlandı" && !t.project_item_id;
const isDesign = (t) => t.role === "Tasarımcı";
function isProjTask(t, n = 0) {
  if (t.project_id || t.project_item_id) return true;
  const p = t.parent_id && n < 20 ? S.tasks.find((x) => x.id === t.parent_id) : null;
  return p ? isProjTask(p, n + 1) : false;
}
function approvalLists(f) {
  const ed = S.tasks.filter(isEditTask).filter((t) => t.review_status !== "bekliyor" && t.review_status !== "duzelt").filter((t) => !f || f(t)).sort(byNew);
  return { wait: ed.filter((t) => !t.approval), ready: ed.filter((t) => t.approval === "onaylandi" && !t.delivered_at) };
}
function apCard(t, mode, can = true) {
  const ed = t.assignee_id ? firstName(t.assignee_id) : isDesign(t) ? "tasarımcı" : "editör";
  const when = t.done_at ? trDate(t.done_at) : "";
  return `<article class="ap ${mode}"><div class="apb"><div class="cust">${esc(tName(t))}${t.flow ? ` · <span class="chip">Aylık akış</span>` : ""}</div>
      <b>${isDesign(t) ? "🖼 " : "🎬 "}${esc(t.title.replace(/^Kurgu: /, ""))}</b>
      ${t.uploaded_at ? `<span class="upl">📁 Drive'a yüklendi · ${new Date(t.uploaded_at).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}${t.upload_count > 1 ? ` · ${t.upload_count} dosya` : ""}</span>` : ""}
      <span class="muted">${mode === "wait" ? `${t.kind === "revize" ? "Revizeyi" : isDesign(t) ? "Tasarımı" : "Kurguyu"} ${esc(ed)} bitirdi${when ? " · " + when : ""}. Müşteri cevabı bekleniyor.` : `Müşteri onayladı${t.approved_at ? " · " + trDate(t.approved_at) : ""}. Paylaşım ya da teslim bekliyor.`}</span></div>
    <div class="apa">${t.link ? `<a class="btn ghost sm" href="${safeUrl(t.link)}" target="_blank" rel="noopener">${isDesign(t) ? "Tasarımı aç" : "Videoyu aç"}</a>` : ""}
      ${!can ? "" : mode === "wait" && !isDesign(t) && !t.uploaded_at && !t.link ? `<span class="apwait">📁 Drive'a video yüklenince onay düğmeleri açılır</span><button type="button" class="btn ghost sm" data-ap-link="${t.id}">Linki elle ekle</button>`
        : mode === "wait" ? `<button type="button" class="btn sm" data-ap-ok="${t.id}">${icon("check", 2.6)}Müşteri onayladı</button><button type="button" class="btn line sm" data-ap-rev="${t.id}">Revize istendi</button>`
        : `<button type="button" class="btn amber sm" data-ap-done="${t.id}">${icon("check", 2.6)}Paylaşıldı / teslim edildi</button>`}</div></article>`;
}
const isMedyaci = () => (S.me?.roles || []).includes("Medyacı");
function approvalBlock(compact, f) {
  const can = isMedyaci();
  if (compact && !can) return "";
  const { wait, ready } = approvalLists(f);
  if (!wait.length && !ready.length) return compact ? "" : `<section class="card stack"><h2 style="margin:0">Müşteri onayı</h2><div class="empty" style="margin:0">Onay bekleyen video yok. Kurgu ya da revize bitince burada "Müşteri onayladı" / "Revize istendi" düğmeleriyle çıkar.</div></section>`;
  return `<section class="card stack apblock" aria-labelledby="apb">
    <h2 id="apb" style="margin:0">Müşteri onayı ${wait.length ? `<span class="count">${wait.length} bekliyor</span>` : ""}</h2>
    ${can ? "" : `<p class="muted" style="margin:0">Onay, revize ve paylaşım işaretlemesini medyacılar yapar.</p>`}
    ${wait.map((t) => apCard(t, "wait", can)).join("")}
    ${ready.length ? `<h3 style="margin:8px 0 0;font-size:16px">Onaylandı, paylaşım / teslim bekliyor</h3>${ready.map((t) => apCard(t, "ready", can)).join("")}` : ""}
  </section>`;
}
function taskRevizeDialog(t) {
  const rrole = isDesign(t) ? "Tasarımcı" : "Editör";
  const editors = S.members.filter((m) => m.active && (m.roles || []).includes(rrole));
  openDialog(`<h2>Revize istendi</h2><p style="margin:0;font-weight:600">${esc(tName(t))} · ${esc(t.title.replace(/^(Kurgu|Revize): /, ""))}</p>
    <div class="field"><label for="tr_n">Müşterinin istediği değişiklikler</label><textarea id="tr_n" name="note" required placeholder="Örn. 2. videoda müzik değişsin, logo sonda daha uzun kalsın."></textarea></div>
    <div class="grid2"><div class="field"><label for="tr_a">Kim yapacak</label><select id="tr_a" name="assignee_id">${opt(editors.map((m) => [m.id, m.name]), t.assignee_id || editors[0]?.id, "Sahipsiz")}</select></div>
      <div class="field"><label for="tr_d">Son teslim tarihi</label><input id="tr_d" name="due" type="date" value="${new Date(Date.now() + 2 * 86400000).toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" })}"></div></div>
    <div class="dlg-actions"><button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">Revizeyi gönder</button></div>`,
    async (fd) => {
      const note = fd.get("note").trim(); if (!note) { toast("Revize notunu yaz."); throw new Error("x"); }
      const base = t.title.replace(/^(Kurgu|Revize): /, "");
      await run(sb.from("tasks").insert({ kind: "revize", role: rrole, title: `Revize: ${base}`, customer_id: t.customer_id, client_name: t.client_name,
        assignee_id: fd.get("assignee_id") || null, due: fd.get("due") || null, in_note: note, in_link: t.link || null, parent_id: t.id, created_by: S.me.id }));
      await run(sb.from("tasks").update({ approval: "revize" }).eq("id", t.id), "Revize editöre gitti, Telegram'dan haber verildi.");
    });
}
async function apAction(kind, id) {
  const t = S.tasks.find((x) => x.id === id); if (!t) return;
  if (kind === "rev") return taskRevizeDialog(t);
  if (kind === "ok") await run(sb.from("tasks").update({ approval: "onaylandi", approved_at: new Date().toISOString() }).eq("id", id), "Onaylandı. Telegram'a haber gitti.");
  if (kind === "done") await run(sb.from("tasks").update({ delivered_at: new Date().toISOString() }).eq("id", id), "Teslim edildi olarak işaretlendi. 🎉");
  await loadAll(); render();
}

// ---------- süreç takibi ----------
const ASAMALAR = [["plan", "Planlanacak"], ["cekim", "Çekim"], ["kurgu", "Kurgu"], ["musteri", "Müşteri onayı"], ["onay", "Onaylandı"], ["teslim", "Teslim"]];
const doneT = (t) => t.status === "Tamamlandı";
const byNew = (a, b) => (b.created_at || "").localeCompare(a.created_at || "");
function itemState(it) {
  const ts = S.tasks.filter((t) => t.project_item_id === it.id).sort(byNew);
  const shoots = ts.filter((t) => isCekim(t) && t.kind !== "kurgu" && t.kind !== "revize");
  const edits = ts.filter((t) => t.kind === "kurgu" || t.kind === "revize");
  const lastEdit = edits.find(doneT), link = (lastEdit || shoots.find(doneT))?.link;
  const who = (t) => (t?.assignee_id ? firstName(t.assignee_id) : "sahipsiz");
  if (it.delivered_at) return { k: "teslim", text: `Teslim edildi · ${trDate(it.delivered_at)}`, link };
  if (it.approved_at) return { k: "onay", text: `Müşteri onayladı · ${trDate(it.approved_at)}. Teslim ya da paylaşım bekliyor.`, link, act: "teslim" };
  const openEdit = edits.find((t) => !doneT(t));
  if (openEdit) return { k: "kurgu", text: `${openEdit.kind === "revize" ? `Revize ${it.revisions || ""}` : "Kurguda"} · ${who(openEdit)}${openEdit.due ? " · teslim " + dueLabel(openEdit.due) : ""}`, task: openEdit, link };
  if (lastEdit && lastEdit.review_status === "bekliyor") return { k: "kurgu", text: `${lastEdit.kind === "revize" ? "Revize" : "Kurgu"} bitti · ${rvOf(lastEdit)} kontrolünde`, link };
  if (lastEdit) return { k: "musteri", text: `${lastEdit.kind === "revize" ? "Revize bitti" : "Kurgu bitti"} · müşteriye gönderilip onay bekleniyor`, link, act: "onay", lastEdit };
  const openShoot = shoots.find((t) => !doneT(t));
  if (openShoot) return { k: "cekim", text: `Çekim planlandı · ${trDate(openShoot.due)}${openShoot.shoot_time ? " " + hhmm(openShoot.shoot_time) : ""} · ${who(openShoot)}`, task: openShoot };
  const doneShoot = shoots.find(doneT);
  if (doneShoot) return doneShoot.kind === "tek_cekim" && !doneShoot.edit_needed
    ? { k: "musteri", text: "Çekildi, kurgu yok · müşteriye gönderilip onay bekleniyor", link, act: "onay" }
    : { k: "kurgu", text: "Çekildi · kurgu işi açılıyor", link };
  return { k: "plan", text: "Henüz planlanmadı", act: "plan" };
}
function pipe(k) {
  const i = ASAMALAR.findIndex((a) => a[0] === k);
  return `<ol class="pipe" aria-label="Aşama: ${esc(ASAMALAR[i][1])}">${ASAMALAR.map(([key, ad], j) => `<li class="${j < i ? "ok" : j === i ? "now" : ""}"><span>${ad}</span></li>`).join("")}</ol>`;
}
function itemRow(it, p) {
  const st = itemState(it);
  const acts = [];
  if (st.act === "plan") acts.push(`<button type="button" class="btn amber sm" data-item-plan="${it.id}">${icon("cam", 2.2)}Çekim planla</button>`);
  if (st.act === "onay") acts.push(`<button type="button" class="btn sm" data-item-ok="${it.id}">${icon("check", 2.6)}Müşteri onayladı</button>`, `<button type="button" class="btn line sm" data-item-rev="${it.id}">Revize istendi</button>`);
  if (st.act === "teslim") acts.push(`<button type="button" class="btn amber sm" data-item-done="${it.id}">${icon("check", 2.6)}Teslim edildi / paylaşıldı</button>`);
  if (st.task) acts.push(`<button type="button" class="btn ghost sm" data-open-task="${st.task.id}">İşi aç</button>`);
  if (st.link) acts.push(`<a class="btn ghost sm" href="${safeUrl(st.link)}" target="_blank" rel="noopener">Videoyu aç</a>`);
  return `<li class="item st-${st.k}">
    <div class="ih"><button type="button" class="iname" data-item-edit="${it.id}" title="Kalemi düzenle">${esc(it.title)}</button>${it.revisions ? `<span class="chip">${it.revisions} revize</span>` : ""}</div>
    ${pipe(st.k)}
    <p class="itext">${esc(st.text)}</p>
    ${acts.length ? `<div class="iacts">${acts.join("")}</div>` : ""}
  </li>`;
}
function projectCard(p) {
  const items = S.items.filter((i) => i.project_id === p.id);
  const done = items.filter((i) => i.delivered_at).length;
  const pct = items.length ? Math.round((done / items.length) * 100) : 0;
  const name = cust(p.customer_id)?.name || p.client_name || "—";
  return `<section class="card proj" aria-label="${esc(p.title)}">
    <header class="ph"><div><div class="cust">${esc(name)}</div><h3>${esc(p.title)}</h3>${p.note ? `<p class="muted" style="margin:2px 0 0">${esc(p.note)}</p>` : ""}</div>
      <div class="pr"><b>${done}/${items.length}</b> teslim<div class="pbar"><i style="width:${pct}%"></i></div></div>
      <button type="button" class="btn ghost sm" data-proj-edit="${p.id}">Düzenle</button></header>
    <ul class="items">${items.map((it) => itemRow(it, p)).join("")}</ul>
    <button type="button" class="btn ghost sm" data-item-add="${p.id}">${icon("plus", 2.4)}Kalem ekle</button>
  </section>`;
}
const kids = (t) => S.tasks.filter((x) => x.parent_id === t.id);
const chainOk = (t) => t.approval === "onaylandi" || kids(t).some(chainOk);
const chainRev = (t) => t.approval === "revize" && !kids(t).some(chainOk);
const steps0 = (ts) => [...new Set(S.templates.filter((x) => x.flow === ts[0].flow).map((x) => x.step))];
function flowBlocks(fm) {
  const ids = [...new Set(S.tasks.filter((t) => t.flow_id && (!fm || t.customer_id === fm)).map((t) => t.flow_id))];
  const rows = ids.map((fid) => {
    const ts = S.tasks.filter((t) => t.flow_id === fid);
    const waitAp = (st) => ts.some((t) => t.step === st && doneT(t) && (t.kind === "kurgu" || t.kind === "revize" || isDesign(t)) && !chainOk(t));
    const open = ts.some((t) => !doneT(t)) || steps0(ts).some(waitAp);
    const last = ts.map((t) => t.done_at || t.created_at).sort().pop();
    if (!open && Date.now() - Date.parse(last) > 30 * 86400000) return "";
    const f = ts[0].flow, steps = steps0(ts);
    const cur = steps.find((st) => ts.some((t) => t.step === st && !doneT(t)) || waitAp(st));
    return `<section class="card proj"><header class="ph"><div><div class="cust">${esc(cust(ts[0].customer_id)?.name || "—")}</div><h3>${esc(f)}</h3>
      <p class="muted" style="margin:2px 0 0">${trDate(ts.map((t) => t.created_at).sort()[0])} başladı · ${open ? `şu an ${cur}. adımda` : "tamamlandı"}</p>${pkgStr(S.pkgs?.[fid]) ? `<p class="sm" style="margin:4px 0 0">📦 ${esc(pkgStr(S.pkgs[fid]))}</p>` : ""}</div></header>
      <ol class="fsteps">${steps.map((st) => { const tt = ts.filter((t) => t.step === st); const tpl = S.templates.filter((x) => x.flow === f && x.step === st);
        const cls = !tt.length ? "" : tt.every(doneT) && !waitAp(st) ? "ok" : "now";
        const durum = (t) => t.review_status === "bekliyor" ? `${rvOf(t)} kontrolünde` : t.review_status === "duzelt" && !doneT(t) ? "düzeltmede" : doneT(t) && (t.kind === "kurgu" || t.kind === "revize" || isDesign(t)) ? (chainOk(t) ? "müşteri onayladı" : chainRev(t) ? "revizede" : "müşteri onayı bekleniyor") : t.status.toLocaleLowerCase("tr");
        return `<li class="${cls}"><b>${st}</b><div>${(tt.length ? tt : tpl).map((t) => `<div>${esc(t.role)} · ${esc(t.title)}${t.status ? ` <span class="muted">— ${t.assignee_id ? esc(firstName(t.assignee_id)) : "sahipsiz"}, ${esc(durum(t))}</span>` : ` <span class="muted">— sırada</span>`}</div>`).join("")}${tt.length && tt.every(doneT) && waitAp(st) ? `<div class="muted sm">Sıradaki adım, müşteri onayları gelince açılır.</div>` : ""}</div></li>`; }).join("")}</ol></section>`;
  }).join("");
  return rows || `<div class="empty">Son 30 günde aylık akış yok. Müşteri sayfasından "Akış başlat" ile başlatılır.</div>`;
}
function viewSurec(tab) {
  tab = tab === "proje" ? "proje" : "sosyal";
  const fm = S.filt.musteri;
  const ps = S.projects.filter((p) => !fm || p.customer_id === fm);
  const act = ps.filter((p) => p.status === "Aktif"), bitti = ps.filter((p) => p.status !== "Aktif");
  const fP = (t) => isProjTask(t), fS = (t) => !isProjTask(t);
  const nW = (f) => approvalLists(f).wait.length;
  const badge = (n) => n ? ` <span class="nbadge on">${n}</span>` : "";
  const tabs = `<div class="tabs" role="tablist">
    <a role="tab" href="#surec/sosyal" aria-selected="${tab === "sosyal"}">Sosyal medya${badge(nW(fS))}</a>
    <a role="tab" href="#surec/proje" aria-selected="${tab === "proje"}">Tek seferlik projeler${badge(nW(fP))}</a></div>`;
  const filt = `<div class="filters"><label for="fm3">Müşteri</label><select id="fm3" data-filt="musteri"><option value="">Tümü</option>${S.customers.map((c) => `<option value="${c.id}" ${fm === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></div>`;
  const body = tab === "sosyal" ? `
    ${reviewBlock(fS)}
    ${approvalBlock(false, fS)}
    <h2 style="margin-top:10px">Aylık sosyal medya akışları</h2><p class="muted" style="margin:-4px 0 8px">Yeni aylık akış, müşterinin sayfasındaki <b>Akış başlat</b> ile açılır.</p>
    ${flowBlocks(fm)}` : `
    ${approvalBlock(false, fP)}
    <h2>Projeler</h2>
    ${act.length ? act.map(projectCard).join("") : `<div class="empty">Henüz proje yok. "Yeni proje" ile örneğin <b>EmkoTech — 3 fabrika çekimi</b> gibi bir anlaşma aç; her çekim bir kalem olur ve aşamaları burada izlenir.</div>`}
    ${bitti.length ? `<details class="card"><summary><b>Biten projeler (${bitti.length})</b></summary>${bitti.map(projectCard).join("")}</details>` : ""}`;
  return shell("surec", `
    <header class="head"><div><h1>Süreç takibi</h1><p>Her işin ne aşamada olduğu: planlama, çekim, kurgu, müşteri onayı, teslim.</p></div>
      ${tab === "proje" ? `<button type="button" class="btn" data-proj-new>${icon("plus", 2.4)}Yeni proje</button>` : ""}</header>
    ${tabs}${filt}${body}`);
}

function projectDialog(p = {}) {
  const isNew = !p.id;
  openDialog(`
    <h2>${isNew ? "Yeni proje (tek seferlik)" : "Projeyi düzenle"}</h2>
    <div class="field"><label for="p_cu">Müşteri</label><select id="p_cu" name="customer_id">${opt(S.customers.map((c) => [c.id, c.name]), p.customer_id || "", "Kayıtlı değil — adını aşağıya yaz")}</select></div>
    <div class="field" id="p_cnw"><label for="p_cn">Müşteri adı</label><input id="p_cn" name="client_name" type="text" value="${esc(p.client_name)}" placeholder="Örn. Fatih Bey"></div>
    <div class="field"><label for="p_t">Proje adı</label><input id="p_t" name="title" type="text" required value="${esc(p.title)}" placeholder="Örn. 3 fabrika tanıtım çekimi"></div>
    ${isNew ? `<div class="grid2"><div class="field"><label for="p_n">Kaç çekim / video?</label><input id="p_n" name="count" type="number" min="1" max="40" value="1" required></div>
      <div class="field"><label for="p_k">Kalemlerin adı</label><input id="p_k" name="itemname" type="text" placeholder="Örn. Fabrika" value=""></div></div>
      <p class="muted" style="margin:0">"Fabrika" yazıp 3 dersen Fabrika 1, Fabrika 2, Fabrika 3 açılır. Sonradan adlarını değiştirebilir ya da kalem ekleyebilirsin.</p>`
    : `<div class="field"><label for="p_s">Durum</label><select id="p_s" name="status">${opt([["Aktif", "Aktif"], ["Bitti", "Bitti"]], p.status)}</select></div>`}
    <div class="field"><label for="p_no">Not</label><textarea id="p_no" name="note" placeholder="Örn. Teslim tarihi, anlaşma detayı">${esc(p.note)}</textarea></div>
    <div class="dlg-actions">${isNew ? "" : `<button class="btn ghost left" value="delete" formnovalidate>Sil</button>`}<button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">${isNew ? "Projeyi aç" : "Kaydet"}</button></div>`,
    async (fd, action) => {
      if (action === "delete") { if (!confirm("Proje ve tüm kalemleri silinsin mi? Bağlı işler silinmez.")) throw new Error("x"); return run(sb.from("projects").delete().eq("id", p.id), "Proje silindi."); }
      const cid = fd.get("customer_id") || null;
      const row = { customer_id: cid, client_name: cid ? null : fd.get("client_name").trim() || null, title: fd.get("title").trim(), note: fd.get("note").trim() || null };
      if (!row.title) { toast("Proje adını yaz."); throw new Error("x"); }
      if (!cid && !row.client_name) { toast("Müşteriyi seç ya da adını yaz."); throw new Error("x"); }
      if (!isNew) { row.status = fd.get("status"); return run(sb.from("projects").update(row).eq("id", p.id), "Kaydedildi."); }
      const pr = await run(sb.from("projects").insert({ ...row, created_by: S.me.id }).select().single());
      const n = Math.max(1, Math.min(40, +fd.get("count") || 1)), base = fd.get("itemname").trim() || "Çekim";
      const items = Array.from({ length: n }, (_, i) => ({ project_id: pr.id, title: n > 1 ? `${base} ${i + 1}` : base, position: i }));
      await run(sb.from("project_items").insert(items), "Proje açıldı. Kalemlerden çekim planlayabilirsin.");
    });
  const sc = document.getElementById("p_cu"), box = document.getElementById("p_cnw");
  const sync = () => { box.style.display = sc.value ? "none" : ""; }; sc.addEventListener("change", sync); sync();
}
function itemDialog(it) {
  openDialog(`<h2>Kalemi düzenle</h2>
    <div class="field"><label for="i_t">Ad</label><input id="i_t" name="title" type="text" required value="${esc(it.title)}"></div>
    <div class="field"><label for="i_n">Not</label><textarea id="i_n" name="note">${esc(it.note)}</textarea></div>
    ${it.approved_at || it.delivered_at ? `<div class="checks"><label><input type="checkbox" name="reset">Onay ve teslim işaretini geri al</label></div>` : ""}
    <div class="dlg-actions"><button class="btn ghost left" value="delete" formnovalidate>Sil</button><button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">Kaydet</button></div>`,
    async (fd, action) => {
      if (action === "delete") { if (!confirm("Bu kalem silinsin mi? Bağlı işler silinmez.")) throw new Error("x"); return run(sb.from("project_items").delete().eq("id", it.id), "Kalem silindi."); }
      const row = { title: fd.get("title").trim() || it.title, note: fd.get("note").trim() || null };
      if (fd.get("reset") === "on") { row.approved_at = null; row.delivered_at = null; }
      return run(sb.from("project_items").update(row).eq("id", it.id), "Kaydedildi.");
    });
}
function revizeDialog(it) {
  const st = itemState(it), p = S.projects.find((x) => x.id === it.project_id);
  const editors = S.members.filter((m) => m.active && (m.roles || []).includes("Editör"));
  openDialog(`<h2>Revize istendi</h2><p style="margin:0;font-weight:600">${esc(p.title)} · ${esc(it.title)}</p>
    <div class="field"><label for="r_n">Müşterinin istediği değişiklikler</label><textarea id="r_n" name="note" required placeholder="Örn. Girişteki müzik değişsin, logo sonda daha uzun kalsın."></textarea></div>
    <div class="grid2"><div class="field"><label for="r_a">Kim yapacak</label><select id="r_a" name="assignee_id">${opt(editors.map((m) => [m.id, m.name]), st.lastEdit?.assignee_id || editors[0]?.id, "Sahipsiz")}</select></div>
      <div class="field"><label for="r_d">Son tarih</label><input id="r_d" name="due" type="date" value="${new Date(Date.now() + 2 * 86400000).toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" })}"></div></div>
    <div class="dlg-actions"><button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">Revizeyi gönder</button></div>`,
    async (fd) => {
      const note = fd.get("note").trim(); if (!note) { toast("Revize notunu yaz."); throw new Error("x"); }
      await run(sb.from("tasks").insert({ kind: "revize", role: "Editör", title: `Revize: ${p.title} · ${it.title}`, customer_id: p.customer_id, client_name: p.client_name, project_item_id: it.id,
        assignee_id: fd.get("assignee_id") || null, due: fd.get("due") || null, in_note: note, in_link: st.link || null, created_by: S.me.id }));
      await run(sb.from("project_items").update({ revisions: (it.revisions || 0) + 1, approved_at: null }).eq("id", it.id), "Revize editöre gitti, Telegram'dan haber verildi.");
    });
}
async function itemAction(kind, id) {
  const it = S.items.find((x) => x.id === id); if (!it) return;
  const p = S.projects.find((x) => x.id === it.project_id);
  if (kind === "plan") return shootDialog({ project_item_id: it.id, customer_id: p.customer_id, client_name: p.client_name, title: `${p.title} · ${it.title}` });
  if (kind === "rev") return revizeDialog(it);
  if (kind === "edit") return itemDialog(it);
  if (kind === "ok") await run(sb.from("project_items").update({ approved_at: new Date().toISOString() }).eq("id", id), "Onaylandı olarak işaretlendi.");
  if (kind === "done") await run(sb.from("project_items").update({ delivered_at: new Date().toISOString() }).eq("id", id), "Teslim edildi. 🎉");
  await loadAll(); render();
}
async function addItem(pid) {
  const n = S.items.filter((i) => i.project_id === pid).length;
  await run(sb.from("project_items").insert({ project_id: pid, title: `Kalem ${n + 1}`, position: n }), "Kalem eklendi. Adına tıklayıp değiştirebilirsin.");
  await loadAll(); render();
}



// ---------- tahsilat ----------
function dueItems() {
  const t = todayIso(), cm = monthKey(t), out = [];
  for (const x of S.pm.filter((x) => x.active)) {
    let m = monthKey(x.start_month); const from = shiftMonth(cm, -11); if (m < from) m = from;
    for (; m <= cm; m = shiftMonth(m, 1)) {
      const st = subStatus(x, m);
      if (st.k === "ok") continue;
      out.push({ type: "sub", x, m, k: st.k === "late" ? "late" : "wait", amount: st.rest, due: st.due, text: st.text });
    }
  }
  for (const d of S.pd) {
    const c = dealCalc(d); if (c.k === "ok") continue;
    const late = d.job_date && d.job_date < t;
    out.push({ type: "deal", d, c, k: late ? "late" : "wait", amount: c.rest, due: d.job_date || "9999", text: c.paid > 0 ? `Kalan ${tl(c.rest)} bekleniyor` : "Ön ödeme bekleniyor" });
  }
  return out.sort((a, b) => (a.k === "late" ? 0 : 1) - (b.k === "late" ? 0 : 1) || (a.due || "").localeCompare(b.due || ""));
}
const lateCount = () => (S.pm ? dueItems().filter((o) => o.k === "late").length : 0);
function viewTahsilat() {
  const items = dueItems(), late = items.filter((o) => o.k === "late"), wait = items.filter((o) => o.k !== "late");
  const sum = (a) => a.reduce((s, o) => s + o.amount, 0);
  const row = (o) => o.type === "sub"
    ? `<li class="tah ${o.k}"><div class="tb"><div class="cust">Aylık · ${monthLabel(o.m)}</div><b>${esc(pName(o.x))}</b><span class="pst ${o.k}">${esc(o.text)}</span></div>
        <div class="ta"><b class="num">${tl(o.amount)}</b><button type="button" class="btn amber sm" data-rec-new="${o.x.id}" data-per="${o.m}">${icon("check", 2.6)}Ödeme al</button><button type="button" class="btn ghost sm" data-sub-edit="${o.x.id}">Düzenle</button></div></li>`
    : `<li class="tah ${o.k}"><div class="tb"><div class="cust">Ekstra iş${o.d.job_date ? " · iş tarihi " + trDate(o.d.job_date) : ""}</div><b>${esc(pName(o.d))} — ${esc(o.d.title)}</b><span class="pst ${o.k}">${o.k === "late" ? "Gecikti · " : ""}${esc(o.text)}</span></div>
        <div class="ta"><b class="num">${tl(o.amount)}</b><button type="button" class="btn amber sm" data-pay-new="${o.d.id}">${icon("check", 2.6)}Ödeme al</button><button type="button" class="btn ghost sm" data-deal-edit="${o.d.id}">Düzenle</button></div></li>`;
  return `
    <div class="stats money">
      <div class="stat"><b class="${late.length ? "bad" : ""}">${tl(sum(late))}</b><span>Geciken alacak (${late.length})</span></div>
      <div class="stat"><b>${tl(sum(wait))}</b><span>Bekleyen alacak (${wait.length})</span></div>
      <div class="stat"><b>${tl(sum(items))}</b><span>Toplam alacak</span></div>
    </div>
    ${asksBlock()}
    <section class="card stack"><h2 style="margin:0">Gecikenler</h2>
      ${late.length ? `<ul class="tahs">${late.map(row).join("")}</ul>` : `<div class="empty" style="margin:0">Geciken ödeme yok. 👌</div>`}</section>
    <section class="card stack"><h2 style="margin:0">Bekleyenler</h2>
      <p class="muted" style="margin:0">Bu ayın henüz gelmemiş aylık ödemeleri ve kalanı alınmamış ekstra işler.</p>
      ${wait.length ? `<ul class="tahs">${wait.map(row).join("")}</ul>` : `<div class="empty" style="margin:0">Bekleyen ödeme yok.</div>`}</section>
    ${recentPays()}`;
}
function recentPays() {
  const list = [
    ...S.pmr.map((r) => { const x = S.pm.find((y) => y.id === r.sub_id); return { key: "rec:" + r.id, at: r.created_at || r.paid_at, paid: r.paid_at, amount: r.amount, who: x ? pName(x) : "—", what: `Aylık · ${monthLabel(monthKey(r.period))}` }; }),
    ...S.pdp.map((p) => { const d = S.pd.find((y) => y.id === p.deal_id); return { key: "pay:" + p.id, at: p.created_at || p.paid_at, paid: p.paid_at, amount: p.amount, who: d ? pName(d) : "—", what: `${p.kind}${d ? " · " + d.title : ""}` }; }),
  ].sort((a, b) => (b.at || "").localeCompare(a.at || "")).slice(0, 8);
  if (!list.length) return "";
  return `<section class="card stack"><h2 style="margin:0">Son alınan ödemeler</h2>
    <p class="muted" style="margin:0">Yanlışlıkla "Ödeme al"a bastıysan buradan geri alabilirsin.</p>
    <ul class="tahs">${list.map((o) => `<li class="tah ok"><div class="tb"><div class="cust">${esc(o.what)}</div><b>${esc(o.who)}</b><span class="pst ok">Alındı · ${trDate(o.paid)}</span></div>
      <div class="ta"><b class="num">${tl(o.amount)}</b><button type="button" class="btn ghost sm" data-pay-undo="${o.key}">Geri al</button></div></li>`).join("")}</ul></section>`;
}
async function undoPay(key) {
  const [k, id] = key.split(":");
  if (!confirm("Bu ödeme geri alınsın mı? Tekrar alacak olarak görünecek.")) return;
  await run(sb.from(k === "rec" ? "pay_monthly_records" : "pay_deal_payments").delete().eq("id", id), "Ödeme geri alındı, tekrar bekliyor görünüyor.");
  await loadAll(); render();
}

// ---------- toplantılar ----------
function meetBlock() {
  const t = todayIso();
  const mine = S.meetings.filter((x) => x.day >= t && ((x.attendees || []).includes(S.me.id) || x.created_by === S.me.id)).slice(0, 4);
  if (!mine.length) return "";
  return `<section class="card stack meetbox" aria-labelledby="mtb"><h2 id="mtb" style="margin:0">Toplantılarım</h2>
    ${mine.map((x) => `<button type="button" class="mrow" data-open-meet="${x.id}"><span class="mday"><b>${+x.day.slice(8)}</b><small>${AYLAR[+x.day.slice(5, 7) - 1].slice(0, 3)}</small></span>
      <span><b>${esc(x.title)}</b><small>${x.day === t ? "Bugün" : dueLabel(x.day)}${x.start_time ? " · " + hhmm(x.start_time) : ""}${x.place ? " · " + esc(x.place) : ""}</small></span></button>`).join("")}</section>`;
}
function meetDialog(x = {}) {
  const isNew = !x.id;
  const att = new Set(x.attendees || (isNew ? [S.me.id] : []));
  openDialog(`<h2>${isNew ? "Toplantı ekle" : "Toplantı"}</h2>
    <div class="field"><label for="mt_t">Konu</label><input id="mt_t" name="title" type="text" required value="${esc(x.title)}" placeholder="Örn. Ocak içerik planı toplantısı"></div>
    <div class="grid2"><div class="field"><label for="mt_d">Tarih</label><input id="mt_d" name="day" type="date" required value="${esc(x.day || todayIso())}"></div>
      <div class="field"><label for="mt_h">Saat</label><select id="mt_h" name="start_time">${opt(SAATLER.map((v) => [v, v]), hhmm(x.start_time), "Saat seç")}</select></div></div>
    <div class="field"><label for="mt_p">Yer ya da link</label><input id="mt_p" name="place" type="text" value="${esc(x.place)}" placeholder="Örn. Ofis, müşteri yeri, Google Meet linki"></div>
    <div class="field"><label for="mt_c">Müşteri (varsa)</label><select id="mt_c" name="customer_id">${opt(S.customers.map((c) => [c.id, c.name]), x.customer_id || "", "İç toplantı")}</select></div>
    <fieldset class="field" style="border:0;padding:0;margin:0"><legend style="font-size:14px;font-weight:600;margin-bottom:6px">Katılanlar</legend>
      <div class="checks">${S.members.filter((m) => m.active).map((m) => `<label><input type="checkbox" name="att" value="${m.id}" ${att.has(m.id) ? "checked" : ""}>${esc(m.name)}</label>`).join("")}</div></fieldset>
    <div class="field"><label for="mt_n">Not / gündem</label><textarea id="mt_n" name="note">${esc(x.note)}</textarea></div>
    <p class="muted sm" style="margin:0">Kaydedince Telegram grubuna haber gider ve katılanlar etiketlenir; toplantıdan 1 saat önce hatırlatma düşer.</p>
    <div class="dlg-actions">${isNew ? "" : `<button class="btn ghost left" value="delete" formnovalidate>Sil</button>`}<button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">${isNew ? "Toplantıyı ekle" : "Kaydet"}</button></div>`,
    async (fd, action) => {
      if (action === "delete") { if (!confirm("Toplantı silinsin mi?")) throw new Error("x"); return run(sb.from("meetings").delete().eq("id", x.id), "Toplantı silindi."); }
      const row = { title: fd.get("title").trim(), day: fd.get("day"), start_time: fd.get("start_time") || null, place: fd.get("place").trim() || null, customer_id: fd.get("customer_id") || null, attendees: fd.getAll("att"), note: fd.get("note").trim() || null };
      if (!row.title || !row.day) { toast("Konu ve tarih gerekli."); throw new Error("x"); }
      return isNew ? run(sb.from("meetings").insert({ ...row, created_by: S.me.id }), "Toplantı eklendi, Telegram'a haber gitti.") : run(sb.from("meetings").update(row).eq("id", x.id), "Kaydedildi.");
    });
}

// ---------- çekim günü belirle ----------
function setShootDialog(t) {
  openDialog(`<h2>Çekim günü belirle</h2><p style="margin:0;font-weight:600">${esc(tName(t))} · ${esc(t.title)}</p>
    <div class="grid2"><div class="field"><label for="ss_d">Tarih</label><input id="ss_d" name="due" type="date" required value="${esc(t.due || todayIso())}"></div>
      <div class="field"><label for="ss_h">Saat</label><select id="ss_h" name="shoot_time" required>${opt(SAATLER.map((v) => [v, v]), hhmm(t.shoot_time), "Saat seç")}</select></div></div>
    <div class="field"><label for="ss_l">Adres ya da konum</label><input id="ss_l" name="location" type="text" value="${esc(t.location)}" placeholder="Örn. Kurtköy, Pendik"></div>
    <p class="muted sm" style="margin:0">Kaydedince takvime eklenir, Telegram'dan "Çekim günü belirlendi" haberi gider ve bir gün önce hatırlatma düşer. İş açık kalır; çekimi yapıp görüntüleri yükleyince "Bitirdim" dersin.</p>
    <div class="dlg-actions"><button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">${icon("check", 2.6)}Kaydet</button></div>`,
    async (fd) => {
      const row = { due: fd.get("due"), shoot_time: fd.get("shoot_time") || null, location: fd.get("location").trim() || null };
      if (!row.due || !row.shoot_time) { toast("Tarih ve saat gerekli."); throw new Error("x"); }
      return run(sb.from("tasks").update(row).eq("id", t.id), "Çekim günü kaydedildi, Telegram'a haber gitti.");
    });
}

// ---------- sohbet ----------
const KANALLAR = [["medya", "Medya", "Sosyal medya, içerik planı ve reklam"], ["produksiyon", "Prodüksiyon", "Çekim, kurgu ve tasarım"], ["salon", "Salon", "Herkesin olduğu genel kanal"]];
const lastSeenKey = (ch) => `norr_chat_seen_${ch}`;
function chatSeen(ch) { try { return +localStorage.getItem(lastSeenKey(ch)) || 0; } catch (_) { return 0; } }
function markSeen(ch) { const ids = S.msgs.filter((m) => m.channel === ch).map((m) => m.id); if (!ids.length) return; try { localStorage.setItem(lastSeenKey(ch), String(Math.max(...ids))); } catch (_) {} }
function unread(ch) { if (!S.msgs || !S.me) return 0; const ls = chatSeen(ch); return S.msgs.filter((m) => m.channel === ch && m.id > ls && m.member_id !== S.me.id).length; }
function unreadTotal() { return KANALLAR.reduce((a, [k]) => a + (currentChat() === k ? 0 : unread(k)), 0); }
function currentChat() { const [pg, id] = location.hash.slice(1).split("/"); return pg === "sohbet" ? id || S.chatCh || "salon" : null; }
const chatBusy = () => { const ta = document.getElementById("chatIn"); return !!(ta && ta.value.trim() && document.activeElement === ta); };
const linkify = (txt) => esc(txt).replace(/(https?:\/\/[^\s<]+)/g, (u) => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`).replace(/\n/g, "<br>");
function msgHtml(m, prev) {
  const mem = S.members.find((x) => x.id === m.member_id);
  const same = prev && prev.member_id === m.member_id && Date.parse(m.created_at) - Date.parse(prev.created_at) < 5 * 60000;
  const time = new Date(m.created_at).toLocaleTimeString("tr-TR", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit" });
  const day = new Date(m.created_at).toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });
  const pday = prev ? new Date(prev.created_at).toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" }) : null;
  const sep = day !== pday ? `<li class="dsep"><span>${day === todayIso() ? "Bugün" : trDate(day)}</span></li>` : "";
  const mine = m.member_id === S.me.id;
  const cont = same && !sep;
  return `${sep}<li class="msg ${mine ? "mine" : "theirs"} ${cont ? "cont" : ""}" data-mid="${m.id}">
    ${cont ? `<span class="avsp"></span>` : avatar(mem, 36)}
    <div class="bub">${mine || cont ? "" : `<b class="bname">${esc(mem?.name || "?")}</b>`}<div class="mt">${linkify(m.body)}</div><time>${time}</time></div>
    ${mine || S.me.is_admin ? `<button type="button" class="mdel" data-msg-del="${m.id}" aria-label="Mesajı sil" title="Sil">×</button>` : ""}</li>`;
}
function chatListHtml(ch) {
  const list = S.msgs.filter((m) => m.channel === ch);
  if (!list.length) return `<li class="cempty">Bu kanalda henüz mesaj yok. İlk mesajı sen yaz.</li>`;
  return list.map((m, i) => msgHtml(m, list[i - 1])).join("");
}
function viewSohbet(ch) {
  if (!KANALLAR.some(([k]) => k === ch)) ch = "salon";
  S.chatCh = ch; markSeen(ch);
  const meta = KANALLAR.find(([k]) => k === ch);
  return shell("sohbet", `
    <div class="chat">
      <nav class="chans" aria-label="Kanallar">${KANALLAR.map(([k, ad, ac]) => `<a href="#sohbet/${k}" ${k === ch ? 'aria-current="page"' : ""}><b># ${ad}</b><small>${ac}</small>${k !== ch && unread(k) ? `<span class="nbadge on">${unread(k)}</span>` : ""}</a>`).join("")}</nav>
      <section class="croom" aria-label="${meta[1]} kanalı">
        <header class="chead"><h1># ${meta[1]}</h1><p>${meta[2]}</p></header>
        <ul class="msgs" id="msgs" aria-live="polite">${chatListHtml(ch)}</ul>
        <form class="cform" id="chatForm"><label for="chatIn" class="sr">Mesaj</label>
          <textarea id="chatIn" rows="1" placeholder="# ${meta[1]} kanalına yaz…" title="Enter gönderir, Shift+Enter alt satır">${esc((S.chatDraft || {})[ch] || "")}</textarea>
          <button class="btn amber" type="submit">Gönder</button></form>
      </section>
    </div>`);
}
function afterChatRender() {
  const box = document.getElementById("msgs"); if (!box) return;
  box.scrollTop = box.scrollHeight;
  const f = document.getElementById("chatForm"), ta = document.getElementById("chatIn");
  const grow = () => { ta.style.height = "auto"; ta.style.height = Math.min(160, ta.scrollHeight) + "px"; };
  ta.addEventListener("input", () => { (S.chatDraft ||= {})[S.chatCh] = ta.value; grow(); }); grow();
  ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); f.requestSubmit(); } });
  f.addEventListener("submit", async (e) => {
    e.preventDefault(); const body = ta.value.trim(); if (!body) return;
    ta.value = ""; (S.chatDraft ||= {})[S.chatCh] = ""; grow();
    const { error } = await sb.from("messages").insert({ channel: S.chatCh, member_id: S.me.id, body });
    if (error) { ta.value = body; toast("Mesaj gönderilemedi: " + error.message); }
  });
  if (window.matchMedia("(min-width: 821px)").matches) ta.focus();
}
function refreshChatUi() {
  const b = document.getElementById("chatBadge"); if (b) b.textContent = unreadTotal() || "";
  const ch = currentChat(); const box = document.getElementById("msgs");
  if (ch && box) { const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 80; box.innerHTML = chatListHtml(ch); markSeen(ch); if (atBottom) box.scrollTop = box.scrollHeight;
    document.querySelectorAll(".chans a").forEach((a) => { const k = a.getAttribute("href").split("/")[1]; const n = k !== ch ? unread(k) : 0; let s = a.querySelector(".nbadge"); if (n) { if (!s) { s = document.createElement("span"); s.className = "nbadge on"; a.appendChild(s); } s.textContent = n; } else if (s) s.remove(); }); }
}
function onMsgChange(pl) {
  if (pl.eventType === "INSERT" && !S.msgs.some((m) => m.id === pl.new.id)) {
    S.msgs.push(pl.new);
    if (pl.new.member_id !== S.me.id && currentChat() !== pl.new.channel && document.visibilityState === "visible") {
      const mem = S.members.find((x) => x.id === pl.new.member_id); const ch = KANALLAR.find(([k]) => k === pl.new.channel);
      toast(`# ${ch ? ch[1] : ""} · ${mem ? mem.name.split(" ")[0] : ""}: ${pl.new.body.slice(0, 60)}`);
    }
  }
  if (pl.eventType === "DELETE") S.msgs = S.msgs.filter((m) => m.id !== pl.old.id);
  refreshChatUi();
}

// ---------- ödemeler (yalnızca yöneticiler) ----------
const TL = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });
const tl = (n) => TL.format(+n || 0);
const AY_ADLARI = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const todayIso = () => new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });
const monthKey = (d) => d.slice(0, 7);
const pName = (r) => cust(r.customer_id)?.name || r.client_name || "—";
function curMonth() { return S.payMonth || (S.payMonth = monthKey(todayIso())); }
function shiftMonth(m, n) { const [y, mo] = m.split("-").map(Number); const d = new Date(Date.UTC(y, mo - 1 + n, 1)); return d.toISOString().slice(0, 7); }
function monthLabel(m) { const [y, mo] = m.split("-").map(Number); return `${AY_ADLARI[mo - 1]} ${y}`; }
function subStatus(sub, m) {
  const recs = S.pmr.filter((r) => r.sub_id === sub.id && monthKey(r.period) === m).sort((a, b) => (a.paid_at || "").localeCompare(b.paid_at || ""));
  const paid = recs.reduce((a, r) => a + +r.amount, 0), fee = +sub.fee || 0, rest = Math.max(0, Math.round((fee - paid) * 100) / 100);
  const rec = recs[recs.length - 1] || null, dates = recs.map((r) => trDate(r.paid_at)).join(", ");
  const ask = (S.asks || []).find((a) => a.sub_id === sub.id && a.period && monthKey(a.period) === m && !a.done_at);
  const base = { recs, rec, paid, rest, fee, dates, ask };
  if (recs.length && rest <= 0) return { ...base, k: "ok", text: "Ödendi" };
  const [y, mo] = m.split("-").map(Number);
  const lastDay = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  const due = `${m}-${String(Math.min(sub.pay_day, lastDay)).padStart(2, "0")}`;
  const t = todayIso();
  // Müşteri panele ödeme günü geçtikten sonra eklendiyse o ilk ay "gecikti" sayılmaz
  const addedAfter = monthKey(sub.start_month) === m && sub.created_at && sub.created_at.slice(0, 10) > due;
  const late = t > due && !addedAfter ? Math.round((Date.parse(t) - Date.parse(due)) / 86400000) : 0;
  if (paid > 0) return { ...base, k: late ? "late" : "part", due, text: `Kısmi · kalan ${tl(rest)}` };
  if (late) return { ...base, k: "late", text: `Gecikti · ${late} gün`, due };
  return { ...base, k: "wait", text: due === t ? "Bugün ödenecek" : addedAfter && t > due ? "Bekliyor (ilk ay)" : "Bekliyor", due };
}
const daysAgo = (d) => Math.round((Date.parse(todayIso()) - Date.parse(d)) / 86400000);
function askLine(a) {
  const sub = a.sub_id && S.pm.find((x) => x.id === a.sub_id), deal = a.deal_id && S.pd.find((x) => x.id === a.deal_id);
  return { sub, deal, who: sub ? pName(sub) : deal ? pName(deal) : "—" };
}
function waText(a) {
  const { sub, deal } = askLine(a);
  const ne = sub ? `${a.period ? monthLabel(monthKey(a.period)) + " ayı " : ""}sosyal medya hizmet bedeli` : deal ? `"${deal.title}" işinin ödemesi` : "ödemeniz";
  return `Merhaba, ${ne} olan ${tl(a.amount)} henüz bize ulaşmadı. Uygun olduğunuzda ödemenizi rica ederiz. İyi çalışmalar, Norr Medya`;
}
function asksBlock() {
  const open = (S.asks || []).filter((a) => !a.done_at).sort((a, b) => (a.asked_at || "").localeCompare(b.asked_at || ""));
  return `<section class="card stack asks"><div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap"><div><h2 style="margin:0">Para istediklerim</h2>
      <p class="muted" style="margin:2px 0 0">İstendi işaretlenen ödemeler, en uzun bekleyen en üstte.</p></div><button type="button" class="btn ghost sm" data-ask-new>${icon("plus", 2.4)}Para iste</button></div>
    ${open.length ? `<ul class="tahs">${open.map((a) => { const { who } = askLine(a), g = daysAgo(a.last_asked_at || a.asked_at);
      return `<li class="tah ${g >= 7 ? "late" : "wait"}"><div class="tb"><b>${esc(who)} · ${tl(a.amount)}</b>${a.note ? `<div class="muted">${esc(a.note)}</div>` : ""}
        <span class="pst ${g >= 7 ? "late" : "wait"}">İstendi · ${trDate(a.asked_at)}${a.ask_count > 1 ? ` · ${a.ask_count}. kez (son ${trDate(a.last_asked_at)})` : ""}${g > 0 ? ` · ${g} gün önce` : " · bugün"}</span></div>
        <div class="ta"><button type="button" class="btn ghost sm" data-ask-again="${a.id}">Tekrar iste</button><button type="button" class="btn ghost sm" data-ask-msg="${a.id}">Mesaj</button><button type="button" class="btn amber sm" data-ask-got="${a.id}">${icon("check", 2.6)}Alındı</button></div></li>`; }).join("")}</ul>`
      : `<div class="empty" style="margin:0">Bekleyen para isteği yok. Tablodaki "İstendi" düğmesiyle ya da "Para iste" ile ekleyebilirsin.</div>`}</section>`;
}
function askDialog(sub, per, amount) {
  const subs = S.pm.filter((x) => x.active);
  openDialog(`<h2>Para iste</h2>
    <div class="field"><label for="ak_s">Müşteri</label><select id="ak_s" name="sub_id" required>${opt(subs.map((x) => [x.id, pName(x)]), sub?.id)}</select></div>
    <div class="grid2"><div class="field"><label for="ak_m">Hangi ayın ödemesi</label><input id="ak_m" name="period" type="text" inputmode="numeric" autocomplete="off" placeholder="Örn. 11.2026" value="${esc(ayGoster(per || curMonth()))}"></div>
      <div class="field"><label for="ak_a">Tutar (₺)</label><input id="ak_a" name="amount" type="text" inputmode="decimal" autocomplete="off" required value="${amount ?? sub?.fee ?? ""}"></div></div>
    <div class="field"><label for="ak_n">Not</label><input id="ak_n" name="note" type="text" placeholder="Örn. geçen aydan kalan"></div>
    <div class="dlg-actions"><button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">Kaydet</button></div>`,
    async (fd) => {
      const row = { sub_id: fd.get("sub_id"), period: monthIn(fd.get("period"), curMonth()) + "-01", amount: money(fd.get("amount")), note: fd.get("note").trim() || null, created_by: S.me.id };
      if (row.amount <= 0) { toast("Tutarı yaz."); throw new Error("x"); }
      return run(sb.from("pay_asks").insert(row), "Para istendi olarak kaydedildi.");
    });
}
async function askAct(kind, id) {
  const a = S.asks.find((x) => x.id === id); if (!a) return;
  if (kind === "again") { await run(sb.from("pay_asks").update({ last_asked_at: todayIso(), ask_count: (a.ask_count || 1) + 1 }).eq("id", id), "Tekrar istendi olarak işaretlendi."); }
  else if (kind === "msg") {
    const { sub } = askLine(a), txt = waText(a), ph = (sub?.phone || "").replace(/\D/g, "");
    if (ph) { window.open(`https://wa.me/${ph.length === 10 ? "90" + ph : ph.replace(/^0/, "90")}?text=${encodeURIComponent(txt)}`, "_blank", "noopener"); return; }
    try { await navigator.clipboard.writeText(txt); toast("Mesaj kopyalandı. Müşterinin telefonunu \"Düzenle\"den eklersen WhatsApp'ta direkt açılır."); } catch { prompt("Mesajı kopyala:", txt); }
    return;
  } else if (kind === "got") {
    if (!confirm(`${tl(a.amount)} alındı olarak kaydedilsin mi?`)) return;
    if (a.sub_id) await run(sb.from("pay_monthly_records").insert({ sub_id: a.sub_id, period: a.period || curMonth() + "-01", amount: a.amount, paid_at: todayIso(), note: a.note, created_by: S.me.id, account_id: defAcc() || null }));
    else if (a.deal_id) await run(sb.from("pay_deal_payments").insert({ deal_id: a.deal_id, kind: "Kalan ödeme", amount: a.amount, paid_at: todayIso(), note: a.note, created_by: S.me.id, account_id: defAcc() || null }));
    await run(sb.from("pay_asks").update({ done_at: todayIso() }).eq("id", id), "Ödeme alındı olarak kaydedildi.");
  }
  await loadAll(); render();
}
async function subPay(sub, m, full) {
  const st = subStatus(sub, m);
  if (!full) return recDialog(sub, null, m, st.rest);
  await run(sb.from("pay_monthly_records").insert({ sub_id: sub.id, period: m + "-01", amount: st.rest || sub.fee, paid_at: todayIso(), created_by: S.me.id, account_id: defAcc() || null }), `${pName(sub)} · ${monthLabel(m)} ödendi.`);
  if (st.ask) await sb.from("pay_asks").update({ done_at: todayIso() }).eq("id", st.ask.id);
  await loadAll(); render();
}
async function subUndo(sub, m) {
  const st = subStatus(sub, m); if (!st.rec) return;
  if (!confirm(`${pName(sub)} · ${monthLabel(m)}: son ödeme kaydı (${tl(st.rec.amount)}, ${trDate(st.rec.paid_at)}) geri alınsın mı?`)) return;
  await run(sb.from("pay_monthly_records").delete().eq("id", st.rec.id), "Ödeme geri alındı.");
  await loadAll(); render();
}
async function subAsk(sub, m) {
  const st = subStatus(sub, m);
  await run(sb.from("pay_asks").insert({ sub_id: sub.id, period: m + "-01", amount: st.rest || sub.fee, note: `${monthLabel(m).toLocaleLowerCase("tr")} ödemesi`, created_by: S.me.id }), "İstendi olarak işaretlendi; \"Para istediklerim\"e eklendi.");
  await loadAll(); render();
}
const KDV = 0.20;
const kdvPay = (d, amount) => (d && d.invoice ? Math.round((+amount * KDV / (1 + KDV)) * 100) / 100 : 0);
function dealCalc(d) {
  const ps = S.pdp.filter((p) => p.deal_id === d.id);
  const paid = ps.reduce((a, p) => a + +p.amount, 0);
  const pre = ps.filter((p) => p.kind === "Ön ödeme");
  const base = +d.total || 0, kdv = d.invoice ? Math.round(base * KDV * 100) / 100 : 0, gross = base + kdv;
  const rest = Math.max(0, Math.round((gross - paid) * 100) / 100);
  const k = d.closed || (rest <= 0 && gross > 0) ? "ok" : paid > 0 ? "part" : "none";
  return { ps, paid, pre, rest, base, kdv, gross, paidKdv: kdvPay(d, paid), k, text: k === "ok" ? "Tamamen ödendi" : paid > 0 ? "Kalan bekleniyor" : "Ön ödeme bekleniyor" };
}
function viewOdemeler(tab) {
  const tabs = `<div class="tabs" role="tablist">
    <a role="tab" href="#odemeler/kasa" aria-selected="${tab === "kasa"}">Kasa</a>
    <a role="tab" href="#odemeler/tahsilat" aria-selected="${tab === "tahsilat"}">Tahsilat ve gecikenler${lateCount() ? ` <span class="nbadge on">${lateCount()}</span>` : ""}</a>
    <a role="tab" href="#odemeler/sabit" aria-selected="${tab === "sabit"}">Sabit sosyal medya</a>
    <a role="tab" href="#odemeler/ekstra" aria-selected="${tab === "ekstra"}">Ekstra anlaşmalar ve çekimler</a>
    <a role="tab" href="#odemeler/kar" aria-selected="${tab === "kar"}">Kâr / zarar</a></div>`;
  return shell("odemeler", `
    <header class="head"><div><h1>Ödemeler</h1><p>Bu sayfayı yalnızca yöneticiler görür.</p></div>
      ${tab === "kasa" ? `<div class="row" style="gap:10px;flex-wrap:wrap"><button type="button" class="btn line" data-acc-tr>Hesaplar arası aktar</button><button type="button" class="btn" data-acc-new>${icon("plus", 2.4)}Hesap ekle</button></div>`
        : tab === "tahsilat" ? `<div class="row" style="gap:10px;flex-wrap:wrap"><a class="btn line" href="#odemeler/sabit">Aylık müşteriler</a><button type="button" class="btn" data-deal-new>${icon("plus", 2.4)}Yeni anlaşma</button></div>` : tab === "sabit" ? `<button type="button" class="btn" data-sub-new>${icon("plus", 2.4)}Aylık müşteri ekle</button>` : tab === "ekstra" ? `<button type="button" class="btn" data-deal-new>${icon("plus", 2.4)}Yeni anlaşma</button>`
        : `<div class="row" style="gap:10px;flex-wrap:wrap"><button type="button" class="btn line" data-fc-new>${icon("plus", 2.4)}Sabit gider / taksit</button><button type="button" class="btn" data-ex-new>${icon("plus", 2.4)}Gider ekle</button></div>`}</header>
    ${tabs}
    ${tab === "kasa" ? viewKasa() : tab === "tahsilat" ? viewTahsilat() : tab === "sabit" ? viewSabit() : tab === "ekstra" ? viewEkstra() : viewKar()}`);
}
// ---------- Kasa ----------
const HESAP_TUR = [["banka", "Banka"], ["nakit", "Nakit / çelik kasa"], ["yatirim", "Yatırım"], ["diger", "Diğer"]];
const PARA = { TRY: "₺", USD: "$", EUR: "€" };
const accBal = (a) => (S.mv || []).filter((m) => m.account_id === a.id).reduce((x, m) => x + +m.amount, 0);
const fmtCur = (v, cur) => cur === "TRY" ? tl(v) : `${PARA[cur]}${(+v).toLocaleString("tr-TR", { maximumFractionDigits: 2 })}`;
const defAcc = () => (S.acc || []).find((a) => a.is_default && a.active && a.currency === "TRY")?.id || "";
const accOpts = (val, empty = "Hesaptan düşme / ekleme") => opt((S.acc || []).filter((a) => a.active && a.currency === "TRY").map((a) => [a.id, a.name]), val ?? "", empty);
function fxRates() {
  let man = {}; try { man = JSON.parse(localStorage.getItem("norr_fx") || "{}"); } catch {}
  return { USD: man.USD || S.fx?.USD || null, EUR: man.EUR || S.fx?.EUR || null, manual: !!(man.USD || man.EUR), date: S.fx?.date };
}
async function loadFx() {
  if (S.fx?.USD || S.fxLoading || S.fxFail) return; S.fxLoading = true;
  S.fx = {};
  try {
    const j = await fetch("https://open.er-api.com/v6/latest/TRY").then((r) => r.json());
    if (j?.rates?.USD) S.fx = { USD: 1 / j.rates.USD, EUR: 1 / j.rates.EUR, date: new Date(j.time_last_update_unix * 1000).toISOString().slice(0, 10) };
  } catch {}
  if (!S.fx.USD) try {
    const [u, e] = await Promise.all(["USD", "EUR"].map((c) => fetch(`https://api.frankfurter.app/latest?from=${c}&to=TRY`).then((r) => r.json())));
    S.fx = { USD: u?.rates?.TRY, EUR: e?.rates?.TRY, date: u?.date };
  } catch {}
  if (!S.fx.USD) S.fxFail = true;
  S.fxLoading = false; if (location.hash.startsWith("#odemeler/kasa")) render();
}
function viewKasa() {
  loadFx();
  const fx = fxRates(), accs = (S.acc || []).filter((a) => a.active);
  const toTL = (a, v) => a.currency === "TRY" ? v : fx[a.currency] ? v * fx[a.currency] : null;
  const rows = accs.map((a) => ({ a, b: accBal(a), t: toTL(a, accBal(a)) }));
  const total = rows.reduce((x, r) => x + (r.t ?? 0), 0), missing = rows.some((r) => r.t === null);
  const byKind = HESAP_TUR.map(([k, l]) => ({ k, l, rs: rows.filter((r) => r.a.kind === k) })).filter((g) => g.rs.length);
  const recent = (S.mv || []).slice(0, 15);
  return `
    <section class="card netcard pos" aria-label="Toplam varlık"><div><span>Toplam varlık (TL karşılığı)</span><b>${tl(total)}</b>
      <small>${fx.USD ? `1 $ = ₺${(+fx.USD).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : S.fxFail ? "Güncel kur alınamadı, elle gir" : "Dolar kuru yükleniyor"}${fx.EUR ? ` · 1 € = ₺${(+fx.EUR).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : ""}${fx.manual ? " (elle girilen kur)" : fx.date ? ` · ${trDate(fx.date)} kuru` : ""} · <button type="button" class="linkbtn" data-fx-edit>Kuru değiştir</button>${missing ? " · bazı döviz hesapları kur gelince eklenecek" : ""}</small></div>
      <dl>${byKind.map((g) => `<div><dt>${esc(g.l)}</dt><dd>${tl(g.rs.reduce((x, r) => x + (r.t ?? 0), 0))}</dd></div>`).join("")}</dl></section>
    ${accs.length ? byKind.map((g) => `<section class="card stack"><h2 style="margin:0">${esc(g.l)}</h2><ul class="tahs">${g.rs.map(({ a, b, t }) => `
      <li class="tah"><div class="tb"><b>${esc(a.name)}${a.is_default ? ` <span class="chip">Varsayılan</span>` : ""}</b>
        <span class="muted">${a.currency !== "TRY" && t !== null ? `≈ ${tl(t)}` : ""}${a.note ? ` ${esc(a.note)}` : ""}</span></div>
        <div class="ta"><b class="num" style="font-size:22px">${fmtCur(b, a.currency)}</b><button type="button" class="btn ghost sm" data-acc-bal="${a.id}">Bakiye güncelle</button><button type="button" class="btn ghost sm" data-acc-mv="${a.id}">Para ekle / çıkar</button><button type="button" class="btn ghost sm" data-acc-edit="${a.id}">Düzenle</button></div></li>`).join("")}</ul></section>`).join("")
      : `<div class="empty">Henüz hesap yok. "Hesap ekle" ile banka hesabını, çelik kasayı ve yatırımlarını ekle; her birine şu anki tutarı yaz. Sonra giderleri ve tahsilatları hangi hesaptan yaptığını seçtiğinde bakiye kendiliğinden değişir.</div>`}
    ${recent.length ? `<section class="card stack"><h2 style="margin:0">Son hareketler</h2><ul class="ledger">${recent.map((m) => { const a = (S.acc || []).find((x) => x.id === m.account_id);
      const auto = m.expense_id || m.record_id || m.payment_id || m.fixed_id;
      return `<li class="sub"><span>${trDate(m.at)} · ${esc(a?.name || "?")} · ${esc(m.note || KASA_TUR[m.kind] || m.kind)} <span class="muted">(${esc(KASA_TUR[m.kind] || m.kind)})</span>${auto ? "" : ` <button type="button" class="linkbtn sm" data-mv-del="${m.id}">sil</button>`}</span><b class="${+m.amount < 0 ? "bad" : "ok"}">${+m.amount < 0 ? "−" : "+"}${fmtCur(Math.abs(m.amount), a?.currency || "TRY")}</b></li>`; }).join("")}</ul>
      <p class="muted sm" style="margin:0">Giderler, tahsilatlar ve sabit giderler (maaş, taksit) seçtiğin hesaptan kendiliğinden düşer/eklenir. Bunları silmek için gideri ya da ödemeyi geri al.</p></section>` : ""}`;
}
const KASA_TUR = { bakiye: "bakiye güncellendi", giris: "para girişi", cikis: "para çıkışı", transfer: "aktarım", tahsilat: "tahsilat", gider: "gider", sabit: "sabit gider" };
function accDialog(a = {}) {
  const isNew = !a.id;
  openDialog(`<h2>${isNew ? "Hesap ekle" : "Hesabı düzenle"}</h2>
    <div class="field"><label for="ac_n">Hesap adı</label><input id="ac_n" name="name" type="text" required value="${esc(a.name)}" placeholder="Örn. Ziraat şirket hesabı, Çelik kasa, Midas"></div>
    <div class="grid2"><div class="field"><label for="ac_k">Tür</label><select id="ac_k" name="kind">${opt(HESAP_TUR, a.kind || "banka")}</select></div>
      <div class="field"><label for="ac_c">Para birimi</label><select id="ac_c" name="currency" ${isNew ? "" : "disabled"}>${opt([["TRY", "TL"], ["USD", "Dolar"], ["EUR", "Euro"]], a.currency || "TRY")}</select></div>
      ${isNew ? `<div class="field"><label for="ac_b">Şu anki tutar</label><input id="ac_b" name="bal" type="text" inputmode="decimal" autocomplete="off" required placeholder="Örn. 125.000"></div>` : ""}
      <div class="field"><label for="ac_no">Not</label><input id="ac_no" name="note" type="text" value="${esc(a.note)}"></div></div>
    <div class="checks"><label><input type="checkbox" name="is_default" ${a.is_default ? "checked" : ""}>Varsayılan hesap (gider ve tahsilatlarda önce bu seçili gelsin)</label></div>
    <div class="dlg-actions">${isNew ? "" : `<button class="btn ghost left" value="delete" formnovalidate>Kaldır</button>`}<button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">Kaydet</button></div>`,
    async (fd, action) => {
      if (action === "delete") { if (!confirm("Hesap listeden kaldırılsın mı? Hareket geçmişi saklanır.")) throw new Error("x"); return run(sb.from("pay_accounts").update({ active: false, is_default: false }).eq("id", a.id), "Hesap kaldırıldı."); }
      const row = { name: fd.get("name").trim(), kind: fd.get("kind"), note: fd.get("note").trim() || null, is_default: fd.get("is_default") === "on" };
      if (!row.name) { toast("Hesap adını yaz."); throw new Error("x"); }
      if (row.is_default) await sb.from("pay_accounts").update({ is_default: false }).neq("id", a.id || "00000000-0000-0000-0000-000000000000");
      if (!isNew) return run(sb.from("pay_accounts").update(row).eq("id", a.id), "Kaydedildi.");
      const bal = money(fd.get("bal"));
      const created = await run(sb.from("pay_accounts").insert({ ...row, currency: fd.get("currency") }).select().single());
      await run(sb.from("pay_moves").insert({ account_id: created.id, amount: bal, kind: "bakiye", note: "Açılış bakiyesi", created_by: S.me.id }), "Hesap eklendi.");
      await sb.rpc("fixed_cost_moves");
    });
}
function balDialog(a) {
  const cur = accBal(a);
  openDialog(`<h2>${esc(a.name)} · bakiye güncelle</h2><p class="muted" style="margin:0">Paneldeki: <b>${fmtCur(cur, a.currency)}</b>. Bankada/kasada gördüğün güncel tutarı yaz; fark "bakiye güncellendi" olarak kaydedilir. Yatırımlarda güncel değeri buradan girersin.</p>
    <div class="field"><label for="bl_v">Güncel tutar (${PARA[a.currency]})</label><input id="bl_v" name="v" type="text" inputmode="decimal" autocomplete="off" required value="${Math.round(cur * 100) / 100}"></div>
    <div class="dlg-actions"><button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">Kaydet</button></div>`,
    async (fd) => {
      const diff = Math.round((money(fd.get("v")) - cur) * 100) / 100;
      if (!diff) return;
      await run(sb.from("pay_moves").insert({ account_id: a.id, amount: diff, kind: "bakiye", note: "Bakiye güncellendi", created_by: S.me.id }), "Bakiye güncellendi.");
    });
}
function mvDialog(a) {
  openDialog(`<h2>${esc(a.name)} · para ekle / çıkar</h2>
    <div class="grid2"><div class="field"><label for="mv_y">Ne oldu</label><select id="mv_y" name="dir">${opt([["giris", "Para girdi"], ["cikis", "Para çıktı"]], "giris")}</select></div>
      <div class="field"><label for="mv_a">Tutar (${PARA[a.currency]})</label><input id="mv_a" name="amount" type="text" inputmode="decimal" autocomplete="off" required></div>
      <div class="field"><label for="mv_d">Tarih</label><input id="mv_d" name="at" type="text" inputmode="numeric" required value="${trNum(todayIso())}"></div>
      <div class="field"><label for="mv_n">Açıklama</label><input id="mv_n" name="note" type="text" placeholder="Örn. Midas'a dolar alımı, ortak katkısı"></div></div>
    <p class="muted sm" style="margin:0">Gider ya da müşteri ödemesiyse bunu değil, "Gider ekle" / "Ödeme al"ı kullan; hem kâr/zararda hem burada görünür.</p>
    <div class="dlg-actions"><button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">Kaydet</button></div>`,
    async (fd) => {
      const v = money(fd.get("amount")), d = dateIn(fd.get("at")), dir = fd.get("dir");
      if (v <= 0) { toast("Tutarı yaz."); throw new Error("x"); }
      await run(sb.from("pay_moves").insert({ account_id: a.id, amount: dir === "cikis" ? -v : v, kind: dir, note: fd.get("note").trim() || null, at: `${d.month}-${String(d.day).padStart(2, "0")}`, created_by: S.me.id }), "Kaydedildi.");
    });
}
function trDialog() {
  const accs = (S.acc || []).filter((a) => a.active);
  if (accs.length < 2) return toast("Aktarım için en az iki hesap ekle.");
  const o = opt(accs.map((a) => [a.id, `${a.name} (${PARA[a.currency]})`]));
  openDialog(`<h2>Hesaplar arası aktar</h2><p class="muted" style="margin:0">Örn. bankadan çelik kasaya para çekmek ya da TL ile dolar/yatırım almak.</p>
    <div class="grid2"><div class="field"><label for="tr_f">Nereden</label><select id="tr_f" name="from">${o}</select></div>
      <div class="field"><label for="tr_t">Nereye</label><select id="tr_t" name="to">${o}</select></div>
      <div class="field"><label for="tr_a">Çıkan tutar</label><input id="tr_a" name="amount" type="text" inputmode="decimal" autocomplete="off" required></div>
      <div class="field"><label for="tr_b">Giren tutar (para birimi farklıysa)</label><input id="tr_b" name="amount2" type="text" inputmode="decimal" autocomplete="off" placeholder="Aynıysa boş bırak"></div>
      <div class="field"><label for="tr_n">Açıklama</label><input id="tr_n" name="note" type="text" placeholder="Örn. Midas'a 1.000 $ alım"></div></div>
    <div class="dlg-actions"><button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">Aktar</button></div>`,
    async (fd) => {
      const f = accs.find((a) => a.id === fd.get("from")), t = accs.find((a) => a.id === fd.get("to"));
      if (f.id === t.id) { toast("İki farklı hesap seç."); throw new Error("x"); }
      const out = money(fd.get("amount")), inn = fd.get("amount2") ? money(fd.get("amount2")) : out;
      if (f.currency !== t.currency && !fd.get("amount2")) { toast(`Para birimleri farklı: ${t.name} hesabına giren tutarı da yaz.`); throw new Error("x"); }
      const tid = crypto.randomUUID(), note = fd.get("note").trim() || `${f.name} → ${t.name}`;
      await run(sb.from("pay_moves").insert([{ account_id: f.id, amount: -out, kind: "transfer", note, transfer_id: tid, created_by: S.me.id }, { account_id: t.id, amount: inn, kind: "transfer", note, transfer_id: tid, created_by: S.me.id }]), "Aktarıldı.");
    });
}
function fxDialog() {
  const fx = fxRates();
  openDialog(`<h2>Döviz kuru</h2><p class="muted" style="margin:0">Boş bırakırsan güncel kur otomatik gelir${S.fx?.USD ? ` (şu an 1 $ = ${tl(S.fx.USD)})` : ""}.</p>
    <div class="grid2"><div class="field"><label for="fx_u">1 $ kaç TL</label><input id="fx_u" name="USD" type="text" inputmode="decimal" value="${fx.manual ? fx.USD || "" : ""}"></div>
      <div class="field"><label for="fx_e">1 € kaç TL</label><input id="fx_e" name="EUR" type="text" inputmode="decimal" value="${fx.manual ? fx.EUR || "" : ""}"></div></div>
    <div class="dlg-actions"><button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">Kaydet</button></div>`,
    async (fd) => { const o = {}; for (const k of ["USD", "EUR"]) if (fd.get(k)) o[k] = money(fd.get(k)); try { localStorage.setItem("norr_fx", JSON.stringify(o)); } catch {} });
}
async function mvDel(id) { if (!confirm("Bu hareket silinsin mi?")) return; await run(sb.from("pay_moves").delete().eq("id", id), "Silindi."); await loadAll(); render(); }
function viewSabit() {
  const m = curMonth(), pm = shiftMonth(m, -1);
  const subs = S.pm.filter((x) => x.active && monthKey(x.start_month) <= m).sort((a, b) => a.pay_day - b.pay_day);
  const sts = subs.map((x) => ({ x, st: subStatus(x, m) }));
  const exp = subs.reduce((a, x) => a + +x.fee, 0);
  const got = sts.reduce((a, o) => a + o.st.paid, 0);
  const late = sts.filter((o) => o.st.k === "late");
  const passive = S.pm.filter((x) => !x.active);
  const eksik = S.pm.filter((x) => x.active && monthKey(x.start_month) <= pm && !subStatus(x, pm).recs.length);
  return `
    ${eksik.length ? `<div class="card banner"><span>${monthLabel(pm)} için ödeme kaydı olmayanlar: <b>${eksik.map((x) => esc(pName(x))).join(", ")}</b>. Ödendiyse o ayda işaretle.</span><button type="button" class="btn ghost sm" data-pay-month="-1">${monthLabel(pm)}'a git</button></div>` : ""}
    ${asksBlock()}
    <div class="monthnav"><button type="button" class="btn ghost sm" data-pay-month="-1" aria-label="Önceki ay">‹</button><b>${monthLabel(m)}</b><button type="button" class="btn ghost sm" data-pay-month="1" aria-label="Sonraki ay">›</button>
      ${m !== monthKey(todayIso()) ? `<button type="button" class="btn ghost sm" data-pay-month="0">Bu ay</button>` : ""}</div>
    <div class="stats money">
      <div class="stat"><b>${tl(exp)}</b><span>Bu ay beklenen</span></div>
      <div class="stat"><b class="ok">${tl(got)}</b><span>Tahsil edilen</span></div>
      <div class="stat"><b>${tl(Math.max(0, exp - got))}</b><span>Kalan</span></div>
      <div class="stat"><b class="${late.length ? "bad" : ""}">${late.length}</b><span>Geciken müşteri</span></div>
    </div>
    ${subs.length ? `<div class="card ptable"><table><thead><tr><th>Müşteri</th><th>Ödeme günü</th><th>Ödenen / ücret</th><th>Durum</th><th>Takip</th><th><span class="sr">İşlem</span></th></tr></thead><tbody>
      ${sts.map(({ x, st }) => `<tr class="r-${st.k}"><td><button type="button" class="linkbtn" data-sub-edit="${x.id}">${esc(pName(x))}</button>${x.invoice ? ` <span class="chip">Faturalı</span>` : ""}${x.note ? `<div class="muted sm">${esc(x.note)}</div>` : ""}</td>
        <td>Ayın ${x.pay_day}. günü</td>
        <td class="num">${tl(st.paid)} / ${tl(x.fee)}${st.dates ? `<div class="muted sm">${esc(st.dates)}</div>` : ""}</td>
        <td><span class="pst ${st.k}">${esc(st.text)}</span>${(() => { if (monthKey(x.start_month) > pm) return ""; const g = subStatus(x, pm); return `<div class="muted sm">${monthLabel(pm).split(" ")[0]}: ${g.k === "ok" ? "✓ ödendi" : g.paid > 0 ? `kısmi, kalan ${tl(g.rest)}` : "ödenmedi"}</div>`; })()}</td>
        <td>${st.k === "ok" ? "" : st.ask ? `<span class="pst ${daysAgo(st.ask.last_asked_at) >= 7 ? "late" : "wait"}">İstendi · ${trDate(st.ask.last_asked_at)}</span>` : `<button type="button" class="btn ghost sm" data-sub-ask="${x.id}">İstendi</button>`}</td>
        <td class="act">${st.k !== "ok" ? `<button type="button" class="btn amber sm" data-sub-paid="${x.id}">${icon("check", 2.6)}Ödendi</button><button type="button" class="btn ghost sm" data-sub-part="${x.id}">Kısmi</button>` : ""}${st.recs.length ? `<button type="button" class="btn ghost sm" data-sub-undo="${x.id}">Geri al</button>` : ""}</td></tr>`).join("")}
    </tbody></table></div>
    <p class="muted sm" style="margin:0">"Ödendi" kalan tutarı bugünün tarihiyle kaydeder. Parça parça ödenirse "Kısmi" ile alınan tutarı gir. Yanlış girdiysen "Geri al" son kaydı siler. Kaydı düzeltmek için müşterinin adına tıkla.</p>`
    : `<div class="empty">Henüz aylık müşteri eklenmedi. "Aylık müşteri ekle" ile ücretini ve ödeme gününü gir; her ay burada ödendi/bekliyor olarak görünür.</div>`}
    ${passive.length ? `<details class="card"><summary><b>Pasif müşteriler (${passive.length})</b></summary><ul class="plain">${passive.map((x) => `<li><button type="button" class="linkbtn" data-sub-edit="${x.id}">${esc(pName(x))}</button> · ${tl(x.fee)}</li>`).join("")}</ul></details>` : ""}`;
}
function viewEkstra() {
  const f = S.dealFilt || "acik";
  const all = S.pd.map((d) => ({ d, c: dealCalc(d) }));
  const open = all.filter((o) => o.c.k !== "ok");
  const list = f === "acik" ? open : f === "biten" ? all.filter((o) => o.c.k === "ok") : all;
  const sum = (arr, fn) => arr.reduce((a, o) => a + fn(o), 0);
  return `
    <div class="stats money">
      <div class="stat"><b>${tl(sum(open, (o) => o.c.gross))}</b><span>Açık anlaşmaların toplamı (KDV dahil)</span></div>
      <div class="stat"><b class="ok">${tl(sum(open, (o) => o.c.paid))}</b><span>Bunlardan alınan</span></div>
      <div class="stat"><b class="${open.length ? "warn" : ""}">${tl(sum(open, (o) => o.c.rest))}</b><span>Kalan alacak</span></div>
      <div class="stat"><b>${open.filter((o) => o.c.k === "none").length}</b><span>Ön ödeme bekleyen</span></div>
    </div>
    <div class="seg" role="group" aria-label="Filtre">${[["acik", `Açık (${open.length})`], ["biten", "Ödemesi tamamlanan"], ["tumu", "Tümü"]].map(([k, t]) => `<button type="button" data-deal-filt="${k}" aria-pressed="${f === k}">${t}</button>`).join("")}</div>
    ${list.length ? `<div class="deals">${list.map(({ d, c }) => `<article class="card deal d-${c.k}">
      <header><div><div class="cust">${esc(pName(d))}${d.invoice ? ` · <span class="chip">Faturalı</span>` : ""}</div><h3>${esc(d.title)}</h3>
        <p class="muted" style="margin:2px 0 0">${d.job_date ? `İş tarihi: ${trDate(d.job_date)}` : "İş tarihi girilmedi"}</p></div>
        <span class="pst ${c.k === "ok" ? "ok" : c.k === "part" ? "wait" : "late"}">${c.text}</span></header>
      <dl class="dnums"><div><dt>${d.invoice ? "Toplam (KDV dahil)" : "Anlaşılan"}</dt><dd>${tl(c.gross)}${d.invoice ? `<small>${tl(c.base)} + %${KDV * 100} KDV ${tl(c.kdv)}</small>` : ""}</dd></div>
        <div><dt>Ön ödeme</dt><dd>${c.pre.length ? `${tl(c.pre.reduce((a, p) => a + +p.amount, 0))}<small>${c.pre.map((p) => trDate(p.paid_at)).join(", ")}</small>` : `<span class="muted">alınmadı</span>`}</dd></div>
        <div><dt>Toplam alınan</dt><dd class="ok">${tl(c.paid)}${d.invoice && c.paid > 0 ? `<small>içinde KDV ${tl(c.paidKdv)}</small>` : ""}</dd></div>
        <div><dt>Kalan</dt><dd class="${c.rest > 0 ? "warn" : "ok"}">${tl(c.rest)}</dd></div></dl>
      ${c.ps.length ? `<details open><summary>Ödeme geçmişi (${c.ps.length})</summary><ul class="plain">${c.ps.map((p) => `<li><button type="button" class="linkbtn" data-pay-edit="${p.id}">${trDate(p.paid_at)} · ${esc(p.kind)} · <b>${tl(p.amount)}</b></button>${p.note ? ` <span class="muted">— ${esc(p.note)}</span>` : ""}</li>`).join("")}</ul></details>` : ""}
      ${d.note ? `<p class="muted" style="margin:0">${esc(d.note)}</p>` : ""}
      <div class="iacts">${c.k !== "ok" ? `<button type="button" class="btn amber sm" data-pay-new="${d.id}">${icon("plus", 2.4)}Ödeme ekle</button>` : ""}<button type="button" class="btn ghost sm" data-deal-edit="${d.id}">Düzenle</button></div>
    </article>`).join("")}</div>` : `<div class="empty">${f === "acik" ? "Açık anlaşma yok. \"Yeni anlaşma\" ile kişiyi, işi, anlaşılan tutarı ve ön ödemeyi gir." : "Kayıt yok."}</div>`}`;
}

const GIDER_TURLERI = ["Maaş", "Kira", "Taksit", "Fatura (elektrik, internet)", "Yazılım / abonelik", "Ekipman", "Yakıt / ulaşım", "Reklam", "Vergi / muhasebe", "Yemek", "Diğer"];
function monthCalc(m) {
  const inM = (d) => d && monthKey(d) === m;
  const sabit = S.pmr.filter((r) => inM(r.paid_at)).reduce((a, r) => a + +r.amount, 0);
  const ekstraList = S.pdp.filter((p) => inM(p.paid_at));
  const kdvTah = ekstraList.reduce((a, p) => a + kdvPay(S.pd.find((d) => d.id === p.deal_id), p.amount), 0);
  const ekstra = ekstraList.reduce((a, p) => a + +p.amount, 0) - kdvTah;
  const fixed = S.fc.filter((f) => monthKey(f.start_month) <= m && (!f.end_month || monthKey(f.end_month) >= m));
  const fixedSum = fixed.reduce((a, f) => a + +f.amount, 0);
  const ex = S.ex.filter((e) => inM(e.spent_at));
  const exSum = ex.reduce((a, e) => a + +e.amount, 0);
  const gelir = sabit + ekstra, gider = fixedSum + exSum;
  return { sabit, ekstra, kdvTah, ekstraList, fixed, fixedSum, ex, exSum, gelir, gider, net: gelir - gider };
}
function viewKar() {
  const m = curMonth(), c = monthCalc(m);
  const months = Array.from({ length: 6 }, (_, i) => shiftMonth(m, i - 5));
  const hist = months.map((k) => ({ k, ...monthCalc(k) }));
  const max = Math.max(1, ...hist.flatMap((h) => [h.gelir, h.gider]));
  const byCat = {};
  [...c.fixed.map((f) => [f.category, +f.amount]), ...c.ex.map((e) => [e.category, +e.amount])].forEach(([k, v]) => (byCat[k] = (byCat[k] || 0) + v));
  const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  const marj = c.gelir > 0 ? Math.round((c.net / c.gelir) * 100) : null;
  return `
    <div class="monthnav"><button type="button" class="btn ghost sm" data-pay-month="-1" aria-label="Önceki ay">‹</button><b>${monthLabel(m)}</b><button type="button" class="btn ghost sm" data-pay-month="1" aria-label="Sonraki ay">›</button>
      ${m !== monthKey(todayIso()) ? `<button type="button" class="btn ghost sm" data-pay-month="0">Bu ay</button>` : ""}</div>
    <section class="card netcard ${c.net < 0 ? "neg" : "pos"}" aria-label="Ay sonu sonucu">
      <div><span>${monthLabel(m)} ${c.net < 0 ? "zararı" : "kârı"}</span><b>${c.net < 0 ? "−" : ""}${tl(Math.abs(c.net))}</b>${marj !== null ? `<small>Kâr oranı: %${marj}</small>` : `<small>Bu ay henüz gelir girilmedi</small>`}</div>
      <dl><div><dt>Gelir</dt><dd class="ok">${tl(c.gelir)}</dd></div><div><dt>Gider</dt><dd class="bad">${tl(c.gider)}</dd></div></dl>
    </section>
    <div class="kargrid">
      <section class="card stack"><h2 style="margin:0">Gelir</h2>
        <ul class="ledger"><li><span>Sabit sosyal medya ödemeleri</span><b>${tl(c.sabit)}</b></li>
          <li><span>Ekstra işler (ön ödeme + kalan${c.kdvTah > 0 ? ", KDV hariç" : ""})</span><b>${tl(c.ekstra)}</b></li>
          ${c.ekstraList.map((p) => { const d = S.pd.find((x) => x.id === p.deal_id); return `<li class="sub"><span>${trDate(p.paid_at)} · ${esc(d ? pName(d) + " — " + d.title : "?")} (${esc(p.kind.toLocaleLowerCase("tr"))})</span><b>${tl(p.amount)}</b></li>`; }).join("")}
          <li class="tot"><span>Toplam gelir</span><b>${tl(c.gelir)}</b></li></ul>
        ${c.kdvTah > 0 ? `<p class="muted sm" style="margin:0">Faturalı işlerden tahsil edilen <b>${tl(c.kdvTah)}</b> KDV gelire sayılmadı (devlete ödenecek).</p>` : ""}
        <p class="muted sm" style="margin:0">Ödemenin alındığı tarihe göre sayılır.</p></section>
      <section class="card stack"><h2 style="margin:0">Gider</h2>
        <ul class="ledger"><li class="hd"><span>Sabit giderler (her ay kendiliğinden eklenir)</span></li>
          ${c.fixed.length ? c.fixed.map((f) => `<li class="sub"><button type="button" class="linkbtn" data-fc-edit="${f.id}">${esc(f.title)}</button> <span class="muted">· ${esc(f.category)}${f.pay_day ? ` · her ayın ${f.pay_day}. günü` : ""}${f.installments ? ` · ${taksitNo(f, m)}/${f.installments}. taksit${taksitNo(f, m) === f.installments ? " (son)" : ""}` : ""}</span><b>${tl(f.amount)}</b></li>`).join("") : `<li class="sub"><span class="muted">Sabit gider girilmedi</span></li>`}
          <li class="hd"><span>Bu ayki diğer giderler (kahve, yakıt gibi tek seferlik)</span><button type="button" class="btn ghost sm" data-ex-new>${icon("plus", 2.4)}Harcama ekle</button></li>
          ${c.ex.length ? c.ex.map((e) => `<li class="sub"><button type="button" class="linkbtn" data-ex-edit="${e.id}">${trDate(e.spent_at)} · ${esc(e.title)}</button> <span class="muted">· ${esc(e.category)}</span><b>${tl(e.amount)}</b></li>`).join("") : `<li class="sub"><span class="muted">Bu ay gider girilmedi</span></li>`}
          <li class="tot"><span>Toplam gider</span><b>${tl(c.gider)}</b></li></ul>
        ${cats.length ? `<div class="cats">${cats.map(([k, v]) => `<div><span>${esc(k)}</span><i style="width:${Math.round((v / c.gider) * 100)}%"></i><b>${tl(v)}</b></div>`).join("")}</div>` : ""}</section>
    </div>
    <section class="card stack"><h2 style="margin:0">Son 6 ay</h2>
      <div class="bars" role="img" aria-label="Son 6 ayın gelir ve gideri">${hist.map((h) => `<div class="bm ${h.k === m ? "cur" : ""}"><div class="bb"><i class="g" style="height:${(h.gelir / max) * 100}%" title="Gelir ${tl(h.gelir)}"></i><i class="x" style="height:${(h.gider / max) * 100}%" title="Gider ${tl(h.gider)}"></i></div>
        <b class="${h.net < 0 ? "bad" : "ok"}">${h.net < 0 ? "−" : ""}${tl(Math.abs(h.net))}</b><span>${AY_ADLARI[+h.k.slice(5) - 1].slice(0, 3)}</span></div>`).join("")}</div>
      <p class="legend"><span><i class="g"></i>Gelir</span><span><i class="x"></i>Gider</span><span>Rakamlar: net kâr / zarar</span></p>
    </section>`;
}
const taksitNo = (f, m) => { const [y1, m1] = monthKey(f.start_month).split("-").map(Number), [y2, m2] = m.split("-").map(Number); return (y2 - y1) * 12 + (m2 - m1) + 1; };
function fcDialog(f = {}) {
  const isNew = !f.id;
  openDialog(`<h2>${isNew ? "Sabit gider ekle" : "Sabit gideri düzenle"}</h2>
    <p class="muted" style="margin:0">Her ay tekrarlayan giderler: maaş, kira, abonelik ya da taksit. Bir kez girersin, her ayın hesabına otomatik eklenir. Taksitliyse taksit sayısını yaz; son taksitten sonra kendiliğinden durur.</p>
    <div class="field"><label for="fc_t">Gider</label><input id="fc_t" name="title" type="text" required value="${esc(f.title)}" placeholder="Örn. Buğra maaş, ofis kirası, MacBook taksidi"></div>
    <div class="grid2"><div class="field"><label for="fc_a">Aylık tutar (₺)</label><input id="fc_a" name="amount" type="text" inputmode="decimal" autocomplete="off" required value="${f.amount ?? ""}"></div>
      <div class="field"><label for="fc_c">Tür</label><select id="fc_c" name="category">${opt(GIDER_TURLERI.map((x) => [x, x]), f.category || "Maaş")}</select></div>
      <div class="field"><label for="fc_i">Taksit sayısı (taksitliyse)</label><input id="fc_i" name="installments" type="number" min="1" max="120" value="${f.installments ?? ""}" placeholder="Örn. 12"></div>
      <div class="field"><label for="fc_d">Her ayın kaçında ödeniyor</label><input id="fc_d" name="pay_day" type="number" min="1" max="31" value="${f.pay_day ?? ""}" placeholder="Örn. 15"></div>
      <div class="field"><label for="fc_s">Başladığı ay (ilk taksit)</label><input id="fc_s" name="start_month" type="text" inputmode="numeric" autocomplete="off" placeholder="Örn. 11.2026" value="${esc(ayGoster(f.start_month ? monthKey(f.start_month) : curMonth()))}"></div>
      <div class="field"><label for="fc_e">Bittiği ay (devam ediyorsa boş; taksitte kendisi hesaplanır)</label><input id="fc_e" name="end_month" type="text" inputmode="numeric" autocomplete="off" placeholder="Örn. 11.2026" value="${esc(ayGoster(f.end_month ? monthKey(f.end_month) : ""))}"></div></div>
    <div class="grid2"><div class="field"><label for="fc_ac">Hangi hesaptan ödenir</label><select id="fc_ac" name="account_id">${accOpts(f.id ? f.account_id : defAcc())}</select></div>
      <div class="field"><label for="fc_to">Nereye aktarılıyor (yatırımsa)</label><select id="fc_to" name="to_account_id">${opt((S.acc || []).filter((a) => a.active && a.currency === "TRY").map((a) => [a.id, a.name]), f.to_account_id || "", "—")}</select></div></div>
    <div class="field"><label for="fc_n">Not</label><input id="fc_n" name="note" type="text" value="${esc(f.note)}"></div>
    <div class="dlg-actions">${isNew ? "" : `<button class="btn ghost left" value="delete" formnovalidate>Sil</button>`}<button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">Kaydet</button></div>`,
    async (fd, action) => {
      if (action === "delete") { if (!confirm("Silinirse geçmiş ayların hesabından da çıkar. Sadece bittiyse \"Bittiği ay\"ı doldurmak daha doğru. Yine de silinsin mi?")) throw new Error("x"); return run(sb.from("pay_fixed_costs").delete().eq("id", f.id), "Silindi."); }
      const row = { title: fd.get("title").trim(), amount: money(fd.get("amount")), category: fd.get("category"), start_month: monthIn(fd.get("start_month"), curMonth()) + "-01", end_month: fd.get("end_month") ? monthIn(fd.get("end_month")) + "-01" : null, note: fd.get("note").trim() || null, pay_day: +fd.get("pay_day") || null, installments: +fd.get("installments") || null, account_id: fd.get("account_id") || null, to_account_id: fd.get("to_account_id") || null };
      if (row.installments) row.end_month = shiftMonth(monthKey(row.start_month), row.installments - 1) + "-01";
      if (!row.title) { toast("Gider adını yaz."); throw new Error("x"); }
      await (isNew ? run(sb.from("pay_fixed_costs").insert(row), "Sabit gider eklendi.") : run(sb.from("pay_fixed_costs").update(row).eq("id", f.id), "Kaydedildi."));
      if (row.account_id) await sb.rpc("fixed_cost_moves");
    });
}
function exDialog(e = {}) {
  const isNew = !e.id;
  const m = curMonth(), def = m === monthKey(todayIso()) ? todayIso() : m + "-01";
  openDialog(`<h2>${isNew ? "Gider ekle" : "Gideri düzenle"}</h2>
    <div class="field"><label for="ex_t">Ne için</label><input id="ex_t" name="title" type="text" required value="${esc(e.title)}" placeholder="Örn. Drone pervanesi, çekim yakıtı"></div>
    <div class="grid2"><div class="field"><label for="ex_a">Tutar (₺)</label><input id="ex_a" name="amount" type="text" inputmode="decimal" autocomplete="off" required value="${e.amount ?? ""}"></div>
      <div class="field"><label for="ex_d">Tarih</label><input id="ex_d" name="spent_at" type="text" inputmode="numeric" autocomplete="off" required placeholder="Örn. 02.01.2027" value="${esc(trNum(e.spent_at || def))}"></div>
      <div class="field"><label for="ex_ac">Hangi hesaptan ödendi</label><select id="ex_ac" name="account_id">${accOpts(e.id ? e.account_id : defAcc())}</select></div>
      <div class="field"><label for="ex_c">Tür</label><select id="ex_c" name="category">${opt(GIDER_TURLERI.map((x) => [x, x]), e.category || "Diğer")}</select></div>
      <div class="field"><label for="ex_n">Not</label><input id="ex_n" name="note" type="text" value="${esc(e.note)}"></div></div>
    <div class="checks"><label><input type="checkbox" name="repeat">Her ay tekrarlasın (maaş, kira, abonelik gibi) — bir kez gir, her ay kendiliğinden eklensin</label></div>
    <div class="dlg-actions">${isNew ? "" : `<button class="btn ghost left" value="delete" formnovalidate>Sil</button>`}<button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">Kaydet</button></div>`,
    async (fd, action) => {
      if (action === "delete") return run(sb.from("pay_expenses").delete().eq("id", e.id), "Gider silindi.");
      const dt = dateIn(fd.get("spent_at"));
      const row = { title: fd.get("title").trim(), amount: money(fd.get("amount")), spent_at: `${dt.month}-${String(dt.day).padStart(2, "0")}`, category: fd.get("category"), note: fd.get("note").trim() || null, account_id: fd.get("account_id") || null };
      if (!row.title || row.amount <= 0) { toast("Gider adı ve tutarı gerekli."); throw new Error("x"); }
      if (fd.get("repeat") === "on") {
        const fc = { title: row.title, amount: row.amount, category: row.category, note: row.note, account_id: row.account_id, start_month: monthKey(row.spent_at) + "-01", pay_day: +row.spent_at.slice(8, 10) };
        await run(sb.from("pay_fixed_costs").insert(fc));
        if (isNew) { toast("Sabit gider olarak eklendi; her ay kendiliğinden eklenecek."); return; }
        return run(sb.from("pay_expenses").delete().eq("id", e.id), "Sabit gidere çevrildi; her ay kendiliğinden eklenecek.");
      }
      if (isNew) { await run(sb.from("pay_expenses").insert({ ...row, created_by: S.me.id })); S.payMonth = dt.month; location.hash = "#odemeler/kar";
        toast(`${row.title} · ${tl(row.amount)} eklendi — Kâr / zarar'da "Bu ayki diğer giderler" altında.`); return; }
      return run(sb.from("pay_expenses").update(row).eq("id", e.id), "Kaydedildi.");
    });
}
const custSelect = (id, name, val) => `<select id="${id}" name="${name}">${opt(S.customers.map((c) => [c.id, c.name]), val || "", "Kayıtlı değil — adını aşağıya yaz")}</select>`;
function bindCustToggle(selId, boxId) { const sc = document.getElementById(selId), box = document.getElementById(boxId); const sync = () => { box.style.display = sc.value ? "none" : ""; }; sc.addEventListener("change", sync); sync(); }
function subDialog(x = {}) {
  const isNew = !x.id;
  openDialog(`<h2>${isNew ? "Aylık müşteri ekle" : "Aylık müşteriyi düzenle"}</h2>
    <div class="field"><label for="sb_c">Müşteri</label>${custSelect("sb_c", "customer_id", x.customer_id)}</div>
    <div class="field" id="sb_nw"><label for="sb_n">Müşteri adı</label><input id="sb_n" name="client_name" type="text" value="${esc(x.client_name)}"></div>
    <div class="grid2"><div class="field"><label for="sb_f">Aylık ücret (₺)</label><input id="sb_f" name="fee" type="text" inputmode="decimal" autocomplete="off" required value="${x.fee ?? ""}" placeholder="Örn. 15000"></div>
      <div class="field"><label for="sb_s">İlk ödeme tarihi</label><input id="sb_s" name="first_pay" type="text" inputmode="numeric" autocomplete="off" required placeholder="Örn. 15.01.2027" value="${x.id ? `${String(x.pay_day).padStart(2, "0")}.${ayGoster(monthKey(x.start_month))}` : ""}"><p class="muted sm" id="sb_dh" style="margin:4px 0 0">Günü ödeme günü olur; o aydan itibaren her ay aynı gün beklenir.</p></div>

      <div class="field"><label for="sb_p">Telefon (WhatsApp)</label><input id="sb_p" name="phone" type="tel" value="${esc(x.phone)}" placeholder="05xx xxx xx xx"></div>
      <div class="field"><label for="sb_a">Durum</label><select id="sb_a" name="active">${opt([["1", "Aktif"], ["0", "Pasif (çalışmıyoruz)"]], x.active === false ? "0" : "1")}</select></div></div>
    <div class="checks"><label><input type="checkbox" name="invoice" ${x.invoice ? "checked" : ""}>Faturalı</label></div>
    <div class="field"><label for="sb_no">Not</label><textarea id="sb_no" name="note" placeholder="Örn. Havale ile ödüyor, KDV hariç">${esc(x.note)}</textarea></div>
    <div class="dlg-actions">${isNew ? "" : `<button class="btn ghost left" value="delete" formnovalidate>Sil</button>`}<button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">Kaydet</button></div>`,
    async (fd, action) => {
      if (action === "delete") { if (!confirm("Bu müşteri ve tüm aylık ödeme kayıtları silinsin mi? Sadece çalışmayı bıraktıysanız \"Pasif\" yapmanız daha iyi.")) throw new Error("x"); return run(sb.from("pay_monthly").delete().eq("id", x.id), "Silindi."); }
      const cid = fd.get("customer_id") || null;
      const fp = dateIn(fd.get("first_pay"));
      const row = { customer_id: cid, client_name: cid ? null : fd.get("client_name").trim() || null, fee: money(fd.get("fee")), pay_day: fp.day,
        start_month: fp.month + "-01", active: fd.get("active") === "1", invoice: fd.get("invoice") === "on", note: fd.get("note").trim() || null, phone: fd.get("phone").trim() || null };
      if (!cid && !row.client_name) { toast("Müşteriyi seç ya da adını yaz."); throw new Error("x"); }
      return isNew ? run(sb.from("pay_monthly").insert(row), "Eklendi.") : run(sb.from("pay_monthly").update(row).eq("id", x.id), "Kaydedildi.");
    });
  bindCustToggle("sb_c", "sb_nw");
  const ss = document.getElementById("sb_s"), hh = document.getElementById("sb_dh");
  const hint = () => { let r = null; try { r = dateIn(ss.value, true); } catch { r = null; }
    hh.textContent = r ? `İlk ödeme ${r.day} ${AY_ADLARI[+r.month.slice(5) - 1]} ${r.month.slice(0, 4)}; sonra her ayın ${r.day}. günü beklenir.` : "Günü ödeme günü olur; o aydan itibaren her ay aynı gün beklenir."; };
  ss.addEventListener("input", hint); hint();
}
function recDialog(sub, rec, per, pre) {
  const m = per || curMonth();
  openDialog(`<h2>${esc(pName(sub))} · ${monthLabel(rec ? monthKey(rec.period) : m)}</h2>
    <div class="grid2"><div class="field"><label for="rc_a">Alınan tutar (₺)</label><input id="rc_a" name="amount" type="text" inputmode="decimal" autocomplete="off" required value="${rec ? rec.amount : pre ?? subStatus(sub, per || curMonth()).rest ?? sub.fee}"></div>
      <div class="field"><label for="rc_d">Ödeme tarihi</label><input id="rc_d" name="paid_at" type="date" required value="${rec ? rec.paid_at : todayIso()}"></div></div>
    <div class="field"><label for="rc_ac">Hangi hesaba geldi</label><select id="rc_ac" name="account_id">${accOpts(rec ? rec.account_id : defAcc())}</select></div>
    <div class="field"><label for="rc_n">Not</label><input id="rc_n" name="note" type="text" value="${esc(rec?.note)}" placeholder="Örn. Elden, eksik ödedi"></div>
    <div class="dlg-actions">${rec ? `<button class="btn ghost left" value="delete" formnovalidate>Ödemeyi geri al</button>` : ""}<button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">${icon("check", 2.6)}Kaydet</button></div>`,
    async (fd, action) => {
      if (action === "delete") { if (!confirm("Bu ödeme kaydı geri alınsın mı?")) throw new Error("x"); return run(sb.from("pay_monthly_records").delete().eq("id", rec.id), "Ödeme geri alındı, tekrar bekliyor görünüyor."); }
      const row = { amount: money(fd.get("amount")), paid_at: fd.get("paid_at"), note: fd.get("note").trim() || null, account_id: fd.get("account_id") || null };
      return rec ? run(sb.from("pay_monthly_records").update(row).eq("id", rec.id), "Kaydedildi.")
        : run(sb.from("pay_monthly_records").insert({ ...row, sub_id: sub.id, period: m + "-01", created_by: S.me.id }), "Ödendi olarak işaretlendi.");
    });
}
function dealDialog(d = {}) {
  const isNew = !d.id;
  openDialog(`<h2>${isNew ? "Yeni anlaşma" : "Anlaşmayı düzenle"}</h2>
    <div class="field"><label for="dl_c">Kişi / müşteri</label>${custSelect("dl_c", "customer_id", d.customer_id)}</div>
    <div class="field" id="dl_nw"><label for="dl_n">Kişi adı</label><input id="dl_n" name="client_name" type="text" value="${esc(d.client_name)}" placeholder="Örn. Fatih Bey"></div>
    <div class="field"><label for="dl_t">İş</label><input id="dl_t" name="title" type="text" required value="${esc(d.title)}" placeholder="Örn. 3+1 daire fotoğraf + video"></div>
    <div class="grid2"><div class="field"><label for="dl_tot">Anlaşılan tutar (₺, KDV hariç)</label><input id="dl_tot" name="total" type="text" inputmode="decimal" autocomplete="off" required value="${d.total ?? ""}"></div>
      <div class="field"><label for="dl_j">İş tarihi</label><input id="dl_j" name="job_date" type="date" value="${esc(d.job_date || "")}"></div></div>
    ${isNew ? `<fieldset class="field pre"><legend>Ön ödeme</legend><div class="grid2">
      <div class="field"><label for="dl_pa">Alınan ön ödeme (₺)</label><input id="dl_pa" name="pre_amount" type="text" inputmode="decimal" autocomplete="off" placeholder="Alınmadıysa boş bırak"></div>
      <div class="field"><label for="dl_pd">Alındığı tarih</label><input id="dl_pd" name="pre_date" type="date" value="${todayIso()}"></div></div></fieldset>` : ""}
    <div class="checks"><label><input type="checkbox" name="invoice" id="dl_inv" ${d.invoice ? "checked" : ""}>Faturalı (+%${KDV * 100} KDV)</label><span class="muted sm" id="dl_kdv" aria-live="polite"></span>${isNew ? "" : `<label><input type="checkbox" name="closed" ${d.closed ? "checked" : ""}>Kapat (kalanı alınmayacak / iptal)</label>`}</div>
    <div class="field"><label for="dl_no">Not</label><textarea id="dl_no" name="note" placeholder="Örn. Kalan teslimde, IBAN'a">${esc(d.note)}</textarea></div>
    <div class="dlg-actions">${isNew ? "" : `<button class="btn ghost left" value="delete" formnovalidate>Sil</button>`}<button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">Kaydet</button></div>`,
    async (fd, action) => {
      if (action === "delete") { if (!confirm("Anlaşma ve tüm ödeme kayıtları silinsin mi?")) throw new Error("x"); return run(sb.from("pay_deals").delete().eq("id", d.id), "Silindi."); }
      const cid = fd.get("customer_id") || null;
      const row = { customer_id: cid, client_name: cid ? null : fd.get("client_name").trim() || null, title: fd.get("title").trim(), total: money(fd.get("total")),
        job_date: fd.get("job_date") || null, invoice: fd.get("invoice") === "on", note: fd.get("note").trim() || null };
      if (!cid && !row.client_name) { toast("Kişiyi seç ya da adını yaz."); throw new Error("x"); }
      if (!isNew) { row.closed = fd.get("closed") === "on"; return run(sb.from("pay_deals").update(row).eq("id", d.id), "Kaydedildi."); }
      const nd = await run(sb.from("pay_deals").insert({ ...row, created_by: S.me.id }).select().single());
      const pa = money(fd.get("pre_amount"));
      if (pa > 0) await run(sb.from("pay_deal_payments").insert({ deal_id: nd.id, kind: "Ön ödeme", amount: pa, paid_at: fd.get("pre_date") || todayIso(), created_by: S.me.id, account_id: defAcc() || null }));
      toast("Anlaşma eklendi.");
    });
  bindCustToggle("dl_c", "dl_nw");
  const tot = document.getElementById("dl_tot"), inv = document.getElementById("dl_inv"), out = document.getElementById("dl_kdv");
  const upd = () => { let b = 0; try { b = money(tot.value || 0); } catch { out.textContent = ""; return; }
    out.textContent = inv.checked && b > 0 ? `KDV ${tl(b * KDV)} · KDV dahil toplam ${tl(b * (1 + KDV))}` : ""; };
  tot.addEventListener("input", upd); inv.addEventListener("change", upd); upd();
}
function payDialog(d, p) {
  const c = dealCalc(d);
  openDialog(`<h2>${p ? "Ödemeyi düzenle" : "Ödeme ekle"}</h2><p style="margin:0;font-weight:600">${esc(pName(d))} · ${esc(d.title)}</p>
    ${p ? "" : `<p class="muted" style="margin:0">${d.invoice ? "KDV dahil toplam" : "Anlaşılan"} ${tl(c.gross)} · alınan ${tl(c.paid)} · kalan <b>${tl(c.rest)}</b></p>`}
    <div class="grid2"><div class="field"><label for="py_k">Tür</label><select id="py_k" name="kind">${opt(["Ön ödeme", "Ara ödeme", "Kalan ödeme"].map((x) => [x, x]), p ? p.kind : c.paid > 0 ? "Kalan ödeme" : "Ön ödeme")}</select></div>
      <div class="field"><label for="py_a">Tutar (₺)</label><input id="py_a" name="amount" type="text" inputmode="decimal" autocomplete="off" required value="${p ? p.amount : c.rest || ""}"></div>
      <div class="field"><label for="py_d">Tarih</label><input id="py_d" name="paid_at" type="date" required value="${p ? p.paid_at : todayIso()}"></div>
      <div class="field"><label for="py_ac">Hangi hesaba geldi</label><select id="py_ac" name="account_id">${accOpts(p ? p.account_id : defAcc())}</select></div>
      <div class="field"><label for="py_n">Not</label><input id="py_n" name="note" type="text" value="${esc(p?.note)}" placeholder="Örn. Elden, havale"></div></div>
    <div class="dlg-actions">${p ? `<button class="btn ghost left" value="delete" formnovalidate>Ödemeyi geri al</button>` : ""}<button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">${icon("check", 2.6)}Kaydet</button></div>`,
    async (fd, action) => {
      if (action === "delete") { if (!confirm("Bu ödeme kaydı silinsin mi?")) throw new Error("x"); return run(sb.from("pay_deal_payments").delete().eq("id", p.id), "Ödeme geri alındı."); }
      const row = { kind: fd.get("kind"), amount: money(fd.get("amount")), paid_at: fd.get("paid_at"), note: fd.get("note").trim() || null, account_id: fd.get("account_id") || null };
      if (row.amount <= 0) { toast("Tutarı yaz."); throw new Error("x"); }
      return p ? run(sb.from("pay_deal_payments").update(row).eq("id", p.id), "Kaydedildi.") : run(sb.from("pay_deal_payments").insert({ ...row, deal_id: d.id, created_by: S.me.id }), "Ödeme eklendi.");
    });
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
      <div class="field"><label for="f_c">Müşteri</label><select id="f_c" name="customer_id">${opt(S.customers.map((c) => [c.id, c.name]), t.customer_id || "", "Kayıtlı değil / müşterisiz")}</select></div>
      <div class="field" id="f_cnw"><label for="f_cn">Müşteri adı (kayıtlı değilse)</label><input id="f_cn" name="client_name" type="text" value="${esc(t.client_name)}" placeholder="Örn. Fatih Bey — boş bırakılabilir"></div>
      <div class="field"><label for="f_a">Kime</label><select id="f_a" name="assignee_id">${memberOpts(t.assignee_id)}</select></div>
      <div class="field"><label for="f_r">Rol</label><select id="f_r" name="role">${opt(ROLLER.map((r) => [r, r]), t.role, "—")}</select></div>
      <div class="field"><label for="f_d">Son tarih</label><input id="f_d" name="due" type="date" value="${esc(t.due || "")}"></div>
      ${isNew ? "" : `<div class="field"><label for="f_s">Durum</label><select id="f_s" name="status">${opt(DURUMLAR.map((d) => [d, d]), t.status)}</select></div>`}
    </div>
    ${contactInfo(t)}${reviewInfo(t)}${guideHtml(t)}
    ${t.flow && t.role === "Medyacı" && /paylaşım/i.test(t.title) && t.status !== "Tamamlandı" ? `<button type="button" class="btn amber" data-plan-post="${t.customer_id}" data-plan-flow="${t.flow_id}" formnovalidate>📅 Paylaşım planını oluştur</button>` : ""}
    ${t.in_note || t.in_link || taskPkg(t) ? `<div class="gelen">${pkgLine(t)}${t.in_note ? `<span><b>${t.kind === "revize" ? "İstenenler" : t.kind === "kurgu" ? "Çekimden not" : "Önceki adımdan"}:</b> ${esc(t.in_note)}</span>` : ""}${inLinks(t)}</div>` : ""}
    <div class="field"><label for="f_n">Not</label><textarea id="f_n" name="note">${esc(t.note)}</textarea></div>
    <div class="field"><label for="f_l">Link (Drive, WeTransfer…)</label><input id="f_l" name="link" type="url" value="${esc(t.link)}"></div>
    ${t.flow ? "" : `<div class="field"><label for="f_nx">Bitince kime iletilsin (isteğe bağlı)</label><select id="f_nx" name="next_assignee_id">${opt(S.members.filter((m) => m.active).map((m) => [m.id, `${m.name} · ${(m.roles || []).join(", ")}`]), t.next_assignee_id || "", "Kimseye — iş biter")}</select>
      <p class="muted sm" style="margin:4px 0 0">Örn. medyacının hazırladığı işi editöre iletmek için. İş "Bitirdim" ile kapanınca seçtiğin kişiye not ve linkle birlikte yeni iş açılır, Telegram'dan haber gider.</p></div>`}
    ${t.flow ? `<p class="muted" style="margin:0">${esc(t.flow)} · Adım ${t.step}</p>` : ""}
    <div class="dlg-actions">${isNew ? "" : `<button class="btn ghost left" value="delete" formnovalidate>Sil</button>`}<button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">${isNew ? "Ata" : "Kaydet"}</button></div>`,
    async (fd, action) => {
      if (action === "delete") { if (!confirm("Bu iş silinsin mi?")) throw new Error("x"); return run(sb.from("tasks").delete().eq("id", t.id), "İş silindi."); }
      const cid = fd.get("customer_id") || null;
      const row = { title: fd.get("title").trim(), customer_id: cid, client_name: cid ? null : (fd.get("client_name") || "").trim() || null, assignee_id: fd.get("assignee_id") || null, role: fd.get("role") || null, due: fd.get("due") || null, note: fd.get("note").trim() || null, link: fd.get("link").trim() || null };
      if (!t.flow) row.next_assignee_id = fd.get("next_assignee_id") || null;
      if (!row.title) { toast("İş adını yaz."); throw new Error("x"); }
      if (isNew) return run(sb.from("tasks").insert({ ...row, created_by: S.me.id }), row.assignee_id ? "İş atandı, Telegram'dan haber gitti." : "Sahipsiz iş açıldı.");
      row.status = fd.get("status");
      return run(sb.from("tasks").update(row).eq("id", t.id), "Kaydedildi.");
    });
  bindCustToggle("f_c", "f_cnw");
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
      const row = { project_item_id: t.project_item_id || null, kind: "tek_cekim", role: "Kameraman", customer_id: cid, shoot_type: tur, color: fd.get("color") || "sari", title: fd.get("title").trim() || tur || "", client_name: cid ? null : fd.get("client_name").trim(), client_phone: fd.get("client_phone").trim() || null,
        location: fd.get("location").trim() || null, due: fd.get("due") || null, shoot_time: fd.get("shoot_time") || null, assignee_id: fd.get("assignee_id") || null,
        edit_needed: fd.get("edit_needed") === "on", editor_id: fd.get("editor_id") || null, note: fd.get("note").trim() || null };
      if (!tur || !row.due) { toast("Çekim türü ve tarih gerekli."); throw new Error("x"); }
      if (!cid && !row.client_name) { toast("Müşteriyi listeden seç ya da adını yaz."); throw new Error("x"); }
      if (isNew) {
        const akis = cid && !row.project_item_id && S.tasks.find((x) => x.customer_id === cid && x.flow_id && x.role === "Kameraman" && x.status !== "Tamamlandı" && !x.shoot_time);
        return run(sb.from("tasks").insert({ ...row, created_by: S.me.id }), akis ? "Bu müşterinin aylık akışındaki çekime tarih verildi; ayrı iş açılmadı." : row.assignee_id ? "Çekim atandı, Telegram'dan haber gitti." : "Sahipsiz çekim açıldı.");
      }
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
    <button type="button" class="btn line big" id="ch_meet">${icon("meet", 2)}Toplantı ekle</button></div>
    <div class="dlg-actions"><button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button></div>`;
  dlgForm.onsubmit = () => {};
  dlg.showModal();
  document.getElementById("ch_shoot").onclick = () => { dlg.close(); shootDialog({ due: day }); };
  document.getElementById("ch_meet").onclick = () => { dlg.close(); meetDialog({ day }); };
}

function finishDialog(t) {
  openDialog(`
    <h2>${isShoot(t) ? "Çekimi teslim et" : "İşi teslim et"}</h2>
    <p style="margin:0;font-weight:600">${esc(t.title)}</p>
    ${askEdit(t) ? `<div class="checks hint"><label><input type="checkbox" name="edit_needed" id="f_e" ${isShoot(t) && t.edit_needed ? "checked" : ""}><span><b>Çekim yapıldı, görüntüler yüklendi — kurgu editöre açılsın</b><br><small>İşaretlersen editöre kurgu işi açılır ve "görüntüler yüklendi, editlenmesi gerekiyor" bildirimi gider. Çekim günü belirlemek gibi işlerde işaretleme.</small></span></label></div>` : ""}
    ${t.flow && t.role === "Kameraman" ? `<p class="hint">Teslim edince akışın sıradaki adımı açılır: tasarım ve video kurgusu.</p>` : ""}
    ${(t.flow && t.role === "Kameraman") || askEdit(t) ? `<div class="editdue">${dueChooser()}</div>` : ""}
    <div class="field"><label for="f_n">Teslim notu (sıradaki kişiye gider)</label><textarea id="f_n" name="note" placeholder="Örn. 4 ara sahne çekildi, fotoğraflar Drive'da.">${esc(t.note && t.status === "Tamamlandı" ? t.note : "")}</textarea></div>
    <div class="field"><label for="f_l">${isShoot(t) ? "Görüntülerin Drive linki" : t.kind === "kurgu" || t.kind === "revize" ? "Bitmiş videonun linki" : isDesign(t) ? "Tasarımların linki" : "Link (varsa)"}</label>${(t.kind === "kurgu" || t.kind === "revize") && !t.link ? `<p class="muted sm" style="margin:0">Videoyu müşterinin Drive export klasörüne yüklersen link kendiliğinden gelir; boş bırakabilirsin.</p>` : ""}<input id="f_l" name="link" type="url" value="${esc(t.link)}" placeholder="https://drive.google.com/…"></div>
    <div class="dlg-actions"><button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber big" value="ok">${icon("check", 2.6)}Teslim et</button></div>`,
    async (fd) => {
      const upd = { status: "Tamamlandı", link: fd.get("link").trim() || t.link || null };
      const ed = askEdit(t) && fd.get("edit_needed") === "on"; if (askEdit(t)) upd.edit_needed = ed;
      const n = fd.get("note").trim(); if (n) upd.note = n;
      const due = dueRead(fd); if (due && ((t.flow && t.role === "Kameraman") || ed)) upd.edit_due = due;
      if (((t.flow && t.role === "Kameraman") || ed) && !upd.link && !cust(t.customer_id)?.drive_url) { toast("Görüntülerin Drive linkini ekle; editör ve tasarımcı görüntüleri oradan alacak."); throw new Error("link"); }
      const next = ed ? "Kurgu işi editöre açıldı, Telegram'dan haber gitti." : t.flow ? "Sıradaki adım açıldıysa ilgili kişiye haber gitti." : "";
      return run(sb.from("tasks").update(upd).eq("id", t.id), "Teslim edildi. " + next);
    });
  dueWire();
  const ec = dlgForm.querySelector("#f_e"), box = dlgForm.querySelector(".editdue");
  if (ec && box) { const sy = () => (box.hidden = !ec.checked); ec.addEventListener("change", sy); sy(); }
}

function timeIn(v) {
  const x = String(v || "").trim(), m = x.match(/^(\d{1,2})[:.](\d{2})$/) || x.match(/^(\d{1,2})$/);
  if (!m) return null; const h = +m[1], mi = +(m[2] || 0); if (h > 23 || mi > 59) return null;
  return `${String(h).padStart(2, "0")}:${String(mi).padStart(2, "0")}`;
}
const trD = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
const dIso = (v) => { const d = dateIn(v); return `${d.month}-${String(d.day).padStart(2, "0")}`; };
let _tess;
function loadTesseract() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  return (_tess ||= new Promise((ok, no) => { const sc = document.createElement("script"); sc.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"; sc.onload = () => ok(window.Tesseract); sc.onerror = () => no(new Error("Okuma aracı yüklenemedi")); document.head.appendChild(sc); }));
}
// Meta Planlayıcı "Hafta" görünümü: üst satırdaki gün numaralarına göre sütunları bulur, saatleri sütunlara dağıtır.
async function ocrMetaWeek(T, file) {
  const { data } = await T.recognize(file, "tur+eng");
  const words = (data.words || []).map((w) => ({ t: w.text.trim(), x: (w.bbox.x0 + w.bbox.x1) / 2, x0: w.bbox.x0, y: (w.bbox.y0 + w.bbox.y1) / 2, h: w.bbox.y1 - w.bbox.y0 }));
  const DAY = /^(paz|pzt|sal|[çc]r[şs]|[çc]ar|pr[şs]|per|cum|cts|cmt|sun|mon|tue|wed|thu|fri|sat)\.?$/i;
  const dayWords = words.filter((w) => DAY.test(w.t));
  if (dayWords.length < 3) return [];
  // en çok gün adının aynı satırda olduğu y'yi bul
  const rowY = dayWords.map((w) => w.y).sort((a, b) => dayWords.filter((d) => Math.abs(d.y - b) < 12).length - dayWords.filter((d) => Math.abs(d.y - a) < 12).length)[0];
  const head = words.filter((w) => Math.abs(w.y - rowY) < 14);
  const cols = [];
  for (const w of head.filter((w) => DAY.test(w.t))) {
    const num = head.filter((n) => /^\d{1,2}$/.test(n.t) && n.x0 > w.x0 && n.x0 - w.x0 < 200).sort((a, b) => a.x0 - b.x0)[0];
    if (num) cols.push({ day: +num.t, x: (w.x0 + num.x) / 2 });
  }
  cols.sort((a, b) => a.x - b.x);
  if (cols.length < 3) return [];
  // ay ve yıl: "Ocak 2027" gibi başlık
  let mon = +todayISO().slice(5, 7), yr = +todayISO().slice(0, 4);
  for (let k = 0; k < words.length - 1; k++) { const mi = AYLAR.findIndex((a) => a.toLocaleLowerCase("tr") === words[k].t.toLocaleLowerCase("tr")); if (mi >= 0 && /^\d{4}$/.test(words[k + 1].t)) { mon = mi + 1; yr = +words[k + 1].t; break; } }
  const reset = cols.findIndex((c, k) => k > 0 && c.day < cols[k - 1].day);
  cols.forEach((c, k) => { let m = mon, y = yr; if (reset > 0 && k < reset) { m--; if (m < 1) { m = 12; y--; } } c.date = `${y}-${String(m).padStart(2, "0")}-${String(c.day).padStart(2, "0")}`; });
  const bounds = cols.map((c, k) => (k === 0 ? -1e9 : (cols[k - 1].x + c.x) / 2));
  const out = [];
  for (const w of words) {
    const m = w.t.match(/(\d{1,2})[:.](\d{2})/); if (!m || w.y <= rowY + 10) continue;
    const h = +m[1], mi = +m[2]; if (h > 23 || mi > 59) continue;
    let k = 0; for (let b = 0; b < bounds.length; b++) if (w.x0 + 10 >= bounds[b]) k = b;
    out.push({ date: cols[k].date, time: `${String(h).padStart(2, "0")}:${String(mi).padStart(2, "0")}` });
  }
  return out;
}
function shrinkImage(file) {
  return new Promise((ok, no) => {
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, 1800 / Math.max(img.width, img.height)); const cv = document.createElement("canvas");
      cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(u); ok(cv.toDataURL("image/jpeg", 0.86).split(",")[1]); };
    img.onerror = () => no(new Error("Görüntü açılamadı")); img.src = u;
  });
}
function planDialog(c, flowId) {
  const pk = (flowId && S.pkgs?.[flowId]) || { reels: c.pkg_reels, posts: c.pkg_posts, stories: c.pkg_stories };
  const DEF = { Reels: "19:00", Post: "12:00", Story: "10:00" };
  const rows = [];
  for (const [ty, n] of [["Reels", +pk.reels || 0], ["Post", +pk.posts || 0], ["Story", +pk.stories || 0]]) for (let i = 1; i <= n; i++) rows.push({ type: ty, title: `${ty} ${i}`, time: DEF[ty] });
  if (!rows.length) rows.push({ type: "Reels", title: "Reels 1", time: DEF.Reels });
  const t0 = isoPlus(1), y = +t0.slice(0, 4), mo = +t0.slice(5, 7);
  const end = `${t0.slice(0, 7)}-${String(new Date(y, mo, 0).getDate()).padStart(2, "0")}`;
  const rowHtml = (r, i) => `<tr data-row="${i}"><td><select name="ty_${i}" aria-label="Tür">${opt(TUR.map((x) => [x, x]), r.type)}</select></td>
    <td><input name="ti_${i}" type="text" value="${esc(r.title)}" aria-label="Başlık"></td>
    <td><input name="da_${i}" type="text" inputmode="numeric" placeholder="gg.aa.yyyy" aria-label="Tarih" class="w-date"></td>
    <td><input name="tm_${i}" type="text" inputmode="numeric" placeholder="19:00" value="${esc(r.time)}" aria-label="Saat" class="w-time"></td>
    <td><button type="button" class="btn ghost sm" data-row-del="${i}" aria-label="Satırı sil">×</button></td></tr>`;
  openDialog(`<h2>Paylaşım planı · ${esc(c.name)}</h2>
    <p class="muted sm" style="margin:0">${pkgStr(pk) ? `Paket: ${esc(pkgStr(pk))}. ` : ""}Her içeriğin gününü ve saatini gir. Saati gelince paylaşacak kişiye Telegram'dan "Paylaştın mı?" diye sorulur; 2 saat içinde "Paylaşıldı" denmezse tekrar hatırlatılır.</p>
    <div class="grid2"><div class="field"><label for="pl_s">Başlangıç</label><input id="pl_s" type="text" value="${trD(t0)}"></div>
      <div class="field"><label for="pl_e">Bitiş</label><input id="pl_e" type="text" value="${trD(end)}"></div></div>
    <div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn amber" id="pl_img">📸 Ekran görüntüsünden doldur</button><button type="button" class="btn line" id="pl_auto">Günleri otomatik dağıt</button></div>
    <input type="file" id="pl_file" accept="image/*" multiple hidden>
    <p class="muted sm" id="pl_imgmsg" style="margin:0">Meta Planlayıcı'yı "Hafta" görünümünde aç, günlerin yazdığı üst satır görünecek şekilde ekran görüntüsü al ve seç; gün ve saatler tabloya gelir. Türleri ve günleri kaydetmeden önce kontrol et.</p>
    <div class="tblwrap"><table class="pltbl"><thead><tr><th>Tür</th><th>Başlık</th><th>Tarih</th><th>Saat</th><th></th></tr></thead><tbody id="pl_rows">${rows.map(rowHtml).join("")}</tbody></table></div>
    <button type="button" class="btn ghost sm" id="pl_add">+ Satır ekle</button>
    <div class="field"><label for="pl_o">Paylaşacak kişi</label><select id="pl_o" name="owner_id">${memberOpts(c.medyaci, "Müşterinin medyacısı")}</select></div>
    <div class="dlg-actions"><button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">Takvime ekle</button></div>`,
    async (fd) => {
      const list = [];
      for (const tr of dlgForm.querySelectorAll("#pl_rows tr")) {
        const i = tr.dataset.row, ti = fd.get("ti_" + i).trim(), da = fd.get("da_" + i).trim(), tm = timeIn(fd.get("tm_" + i));
        if (!ti && !da) continue;
        if (!da) { toast(`"${ti}" için tarih gir ya da "Günleri otomatik dağıt"a bas.`); throw new Error("x"); }
        if (!tm) { toast(`"${ti}" için saati 19:00 gibi yaz.`); throw new Error("x"); }
        list.push({ title: ti, type: fd.get("ty_" + i), date: dIso(da), post_time: tm, customer_id: c.id, owner_id: fd.get("owner_id") || c.medyaci || null, status: "Hazır", platforms: ["Instagram"], flow_id: flowId || null });
      }
      if (!list.length) { toast("En az bir paylaşım gir."); throw new Error("x"); }
      return run(sb.from("posts").insert(list), `${list.length} paylaşım takvime eklendi.`);
    });
  const body = dlgForm.querySelector("#pl_rows");
  dlgForm.querySelector("#pl_add").onclick = () => body.insertAdjacentHTML("beforeend", rowHtml({ type: "Reels", title: "", time: "19:00" }, Date.now()));
  body.addEventListener("click", (e) => { const b = e.target.closest("[data-row-del]"); if (b) b.closest("tr").remove(); });
  const fileIn = dlgForm.querySelector("#pl_file"), imgMsg = dlgForm.querySelector("#pl_imgmsg"), imgBtn = dlgForm.querySelector("#pl_img");
  imgBtn.onclick = () => fileIn.click();
  fileIn.onchange = async () => {
    const files = [...fileIn.files].slice(0, 6); if (!files.length) return;
    imgBtn.disabled = true; imgMsg.textContent = "Okuma aracı yükleniyor…";
    try {
      const T = await loadTesseract();
      let all = [];
      for (let f = 0; f < files.length; f++) {
        imgMsg.textContent = `${f + 1}/${files.length}. görüntü okunuyor… (ilk seferde 20-30 sn sürebilir)`;
        all = all.concat(await ocrMetaWeek(T, files[f]));
      }
      const seen = new Set(); all = all.filter((x) => { const k = x.date + x.time; if (seen.has(k)) return false; seen.add(k); return true; });
      const items = all.filter((it) => it.date >= todayISO()), skip = all.length - items.length;
      if (!all.length) { imgMsg.textContent = "Görüntüden gün ve saat okunamadı. Meta Planlayıcı'da \"Hafta\" görünümünü aç, günlerin yazdığı üst satır da görünecek şekilde ekran görüntüsü al."; return; }
      if (!items.length) { imgMsg.textContent = `${all.length} paylaşım okundu ama hepsi geçmiş tarihli. Planlayıcıda sonraki haftaya geçip zamanlanmış paylaşımların görüntüsünü al.`; return; }
      items.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
      body.innerHTML = items.map((it, k) => rowHtml({ type: "Reels", title: `Paylaşım ${k + 1}`, time: it.time }, k)).join("");
      items.forEach((it, k) => { body.querySelector(`[name="da_${k}"]`).value = trD(it.date); });
      imgMsg.textContent = `${items.length} paylaşım okundu${skip ? ` (${skip} geçmiş tarihli atlandı)` : ""}. Türler "Reels" geldi; post ve story olanları değiştir, günleri kontrol et, sonra "Takvime ekle"ye bas.`;
    } catch (e) { imgMsg.textContent = "Okunamadı: " + (e.message || e); }
    finally { imgBtn.disabled = false; fileIn.value = ""; }
  };
  dlgForm.querySelector("#pl_auto").onclick = () => {
    let a, b; try { a = dIso(dlgForm.querySelector("#pl_s").value); b = dIso(dlgForm.querySelector("#pl_e").value); } catch (_) { return; }
    const A = new Date(a + "T12:00:00"), span = Math.max(0, Math.round((new Date(b + "T12:00:00") - A) / 86400000));
    const by = {};
    for (const tr of body.querySelectorAll("tr")) (by[tr.querySelector("select").value] ||= []).push(tr);
    for (const list of Object.values(by)) list.forEach((tr, k) => {
      const off = list.length === 1 ? 0 : Math.round((k * span) / (list.length - 1));
      tr.querySelector('[name^="da_"]').value = trD(new Date(A.getTime() + off * 86400000).toLocaleDateString("en-CA"));
    });
    toast("Günler dağıtıldı; istediğin satırı değiştirebilirsin.");
  };
}
function postDialog(p = {}) {
  const isNew = !p.id;
  openDialog(`
    <h2>${isNew ? "Paylaşım ekle" : "Paylaşımı düzenle"}</h2>
    <div class="field"><label for="p_t">Başlık</label><input id="p_t" name="title" type="text" required value="${esc(p.title)}" placeholder="Örn. Showroom tanıtım reels"></div>
    <div class="grid2">
      <div class="field"><label for="p_c">Müşteri</label><select id="p_c" name="customer_id" required>${custOpts(p.customer_id || S.filt.musteri)}</select></div>
      <div class="field"><label for="p_d">Tarih</label><input id="p_d" name="date" type="date" required value="${esc(p.date || "")}"></div>
      <div class="field"><label for="p_tm">Saat</label><input id="p_tm" name="post_time" type="text" inputmode="numeric" placeholder="19:00" value="${esc((p.post_time || "").slice(0, 5))}"></div>
      <div class="field"><label for="p_ty">Tür</label><select id="p_ty" name="type">${opt(TUR.map((x) => [x, x]), p.type || "Reels")}</select></div>
      <div class="field"><label for="p_s">Durum</label><select id="p_s" name="status">${opt(P_DURUM.map((x) => [x, x]), p.status || "Planlandı")}</select></div>
      <div class="field" style="grid-column:1/-1"><label for="p_o">Sorumlu</label><select id="p_o" name="owner_id">${memberOpts(p.owner_id, "Müşterinin medyacısı")}</select></div>
    </div>
    <fieldset class="field" style="border:0;padding:0;margin:0"><legend style="font-size:14px;font-weight:600;margin-bottom:6px">Platform</legend>
      <div class="checks">${PLATFORM.map((x) => `<label><input type="checkbox" name="platforms" value="${x}" ${(p.platforms || ["Instagram"]).includes(x) ? "checked" : ""}>${x}</label>`).join("")}</div></fieldset>
    <div class="field"><label for="p_b">Metin</label><textarea id="p_b" name="body">${esc(p.body)}</textarea></div>
    <div class="field"><label for="p_i">Görsel / video linki</label><input id="p_i" name="image_url" type="url" value="${esc(p.image_url)}"></div>
    <div class="dlg-actions">${isNew ? "" : `<button class="btn ghost left" value="delete" formnovalidate>Sil</button>`}<button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button>${!isNew && p.status !== "Paylaşıldı" ? `<button class="btn" value="posted" formnovalidate>${icon("check", 2.6)}Paylaşıldı</button>` : ""}<button class="btn amber" value="save">Kaydet</button></div>`,
    async (fd, action) => {
      if (action === "posted") return run(sb.from("posts").update({ status: "Paylaşıldı" }).eq("id", p.id), "Paylaşıldı olarak işaretlendi. 🎉");
      if (action === "delete") { if (!confirm("Bu paylaşım silinsin mi?")) throw new Error("x"); return run(sb.from("posts").delete().eq("id", p.id), "Silindi."); }
      const row = { title: fd.get("title").trim(), customer_id: fd.get("customer_id"), date: fd.get("date"), type: fd.get("type"), status: fd.get("status"), owner_id: fd.get("owner_id") || null, platforms: fd.getAll("platforms"), body: fd.get("body").trim() || null, image_url: fd.get("image_url").trim() || null };
      if (!row.title || !row.customer_id || !row.date) { toast("Başlık, müşteri ve tarih gerekli."); throw new Error("x"); }
      if (/çekim/i.test(row.title)) { toast("Çekimler paylaşım takvimine girilmez. Takvim → Çekim takvimi'nden \"Çekim planla\"yı kullan."); throw new Error("x"); }
      const tmv = fd.get("post_time").trim(); row.post_time = tmv ? timeIn(tmv) : null;
      if (tmv && !row.post_time) { toast("Saati 19:00 gibi yaz."); throw new Error("x"); }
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
    <fieldset class="pkgbox"><legend>Aylık sosyal medya paketi</legend>
      <p class="muted sm" style="margin:0 0 6px">Her ay akış başlatılırken bu sayılar gelir; o ay farklıysa akışı başlatırken değiştirebilirsin.</p>
      ${pkgFields(c, "c")}</fieldset>
    <div class="field"><label for="c_d">Drive klasörü</label><input id="c_d" name="drive_url" type="url" value="${esc(c.drive_url)}"></div>
    <div class="field"><label for="c_i">Instagram</label><input id="c_i" name="instagram" type="url" value="${esc(c.instagram)}"></div>
    <div class="field"><label for="c_b">Brief ve notlar</label><textarea id="c_b" name="brief">${esc(c.brief)}</textarea></div>
    <div class="dlg-actions"><button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="save">Kaydet</button></div>`,
    async (fd) => {
      const row = { name: fd.get("name").trim(), status: fd.get("status"), drive_url: fd.get("drive_url").trim() || null, instagram: fd.get("instagram").trim() || null, brief: fd.get("brief").trim() || null };
      for (const r of ROLLER) row[ROL_KOLON[r]] = fd.get(ROL_KOLON[r]) || null;
      const pk = pkgRead(fd); Object.assign(row, { pkg_reels: pk.reels, pkg_posts: pk.posts, pkg_stories: pk.stories, pkg_shoots: pk.shoots, pkg_note: pk.note });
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
    <fieldset class="pkgbox" id="fl_pkg"><legend>Bu ayın paketi</legend>
      <p class="muted sm" style="margin:0 0 6px">${pkgStr(c) ? "Müşterinin paketinden geldi; bu ay farklıysa değiştir." : "Bu müşterinin paketi girilmemiş. Bu ay ne yapılacağını yaz; müşteri kartına da kaydedilir."}</p>
      ${pkgFields(c, "fl")}</fieldset>
    <p class="muted" style="margin:0">İlk adımın işi, müşteri ekibindeki sorumluya açılır; paket her adımda ilgili kişiye gider.</p>
    <div class="dlg-actions"><button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="ok">Başlat</button></div>`,
    async (fd) => {
      const f = fd.get("flow"), pk = pkgRead(fd), org = f === "Organik Aylık İçerik";
      if (org && !(pk.reels || pk.posts || pk.stories || pk.note)) { toast("Önce bu ayın paketini gir: kaç reels, post, story."); throw new Error("paket"); }
      if (org && !pkgStr(c)) await run(sb.from("customers").update({ pkg_reels: pk.reels, pkg_posts: pk.posts, pkg_stories: pk.stories, pkg_shoots: pk.shoots, pkg_note: pk.note }).eq("id", c.id));
      return run(sb.rpc("start_flow", { p_customer: c.id, p_flow: f, p_reels: pk.reels, p_posts: pk.posts, p_stories: pk.stories, p_shoots: pk.shoots, p_note: pk.note }), "Akış başladı.");
    });
  const sync = () => { const org = dlgForm.querySelector('input[name="flow"]:checked')?.value === "Organik Aylık İçerik"; dlgForm.querySelector("#fl_pkg").hidden = !org; };
  dlgForm.querySelectorAll('input[name="flow"]').forEach((r) => r.addEventListener("change", sync)); sync();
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
  else if (page === "takvim") html = viewTakvim(id);
  else if (page === "musteriler") html = viewMusteriler();
  else if (page === "musteri") html = viewMusteri(id);
  else if (page === "ekip") html = viewEkip();
  else if (page === "surec") html = viewSurec(id);
  else if (page === "sohbet") html = viewSohbet(id || S.chatCh || "salon");
  else if (page === "odemeler" && S.me.is_admin) html = viewOdemeler(id || "tahsilat");
  else html = viewPanom();
  app.innerHTML = html;
  document.title = (document.querySelector("h1")?.textContent || "Panel") + " · Norr Medya";
  if (page === "sohbet") afterChatRender();
  if (page === "paylasim" && id) { const p = S.posts.find((x) => x.id === id); history.replaceState(null, "", "#takvim/paylasim"); if (p) postDialog(p); }
  if (page === "is" && id) { const t = S.tasks.find((x) => x.id === id); history.replaceState(null, "", "#panom"); if (t) (isShoot(t) ? shootDialog(t) : taskDialog(t)); }
}

app.addEventListener("click", async (e) => {
  const el = e.target.closest("[data-finish],[data-claim],[data-open-task],[data-new-task],[data-new-shoot],[data-day-add],[data-ap-ok],[data-ap-rev],[data-ap-done],[data-ap-link],[data-open-meet],[data-new-meet],[data-set-shoot],[data-msg-del],[data-fc-new],[data-fc-edit],[data-ex-new],[data-ex-edit],[data-sub-new],[data-sub-edit],[data-rec-new],[data-rec-edit],[data-pay-month],[data-deal-new],[data-deal-edit],[data-deal-filt],[data-pay-new],[data-pay-edit],[data-pay-undo],[data-acc-new],[data-acc-edit],[data-acc-bal],[data-acc-mv],[data-acc-tr],[data-fx-edit],[data-mv-del],[data-drive-ok],[data-drive-skip],[data-rv-ok],[data-rv-no],[data-ask-new],[data-ask-again],[data-ask-msg],[data-ask-got],[data-sub-ask],[data-sub-paid],[data-sub-part],[data-sub-undo],[data-proj-new],[data-proj-edit],[data-item-add],[data-item-plan],[data-item-ok],[data-item-rev],[data-item-done],[data-item-edit],[data-new-post],[data-plan-post],[data-open-post],[data-cal],[data-edit-cust],[data-start-flow],[data-edit-member],#logout");
  if (!el) return;
  const d = el.dataset;
  if (el.id === "logout") { await sb.auth.signOut(); return; }
  if (d.finish) return finishDialog(S.tasks.find((t) => t.id === d.finish));
  if (d.claim) { await run(sb.from("tasks").update({ assignee_id: S.me.id }).eq("id", d.claim), "İş sende. Grup bilgilendirildi."); await loadAll(); return render(); }
  if (d.openTask) { const t = S.tasks.find((x) => x.id === d.openTask); return isShoot(t) ? shootDialog(t) : taskDialog(t); }
  if ("newTask" in d) return taskDialog({ assignee_id: S.me.id });
  if ("newShoot" in d) return shootDialog({});
  if (d.dayAdd) return d.dayTab === "p" ? postDialog({ date: d.dayAdd }) : dayAddDialog(d.dayAdd);
  if (d.openMeet) return meetDialog(S.meetings.find((x) => x.id === d.openMeet));
  if (d.newMeet !== undefined) return meetDialog({ day: d.newMeet || undefined });
  if (d.setShoot) return setShootDialog(S.tasks.find((x) => x.id === d.setShoot));
  if (d.msgDel) { if (!confirm("Mesaj silinsin mi?")) return; const { error } = await sb.from("messages").delete().eq("id", +d.msgDel); if (error) toast("Silinemedi: " + error.message); else { S.msgs = S.msgs.filter((m) => m.id !== +d.msgDel); refreshChatUi(); } return; }
  if (d.apLink) { const u = prompt("Videonun Drive linkini yapıştır:"); if (!u || !/^https?:\/\//.test(u.trim())) { if (u) toast("Geçerli bir link değil."); return; } await run(sb.from("tasks").update({ link: u.trim() }).eq("id", d.apLink), "Link eklendi, onay düğmeleri açıldı."); await loadAll(); return render(); }
  if (d.apOk) return apAction("ok", d.apOk);
  if (d.apRev) return apAction("rev", d.apRev);
  if (d.apDone) return apAction("done", d.apDone);
  if ("fcNew" in d) return fcDialog({});
  if (d.fcEdit) return fcDialog(S.fc.find((x) => x.id === d.fcEdit));
  if ("exNew" in d) return exDialog({});
  if (d.exEdit) return exDialog(S.ex.find((x) => x.id === d.exEdit));
  if ("subNew" in d) return subDialog({});
  if (d.subEdit) return subDialog(S.pm.find((x) => x.id === d.subEdit));
  if (d.recNew) return recDialog(S.pm.find((x) => x.id === d.recNew), null, d.per);
  if (d.payUndo) return undoPay(d.payUndo);
  const accOf = (id) => S.acc.find((a) => a.id === id);
  if (el.hasAttribute("data-acc-new")) return accDialog();
  if (d.accEdit) return accDialog(accOf(d.accEdit));
  if (d.accBal) return balDialog(accOf(d.accBal));
  if (d.accMv) return mvDialog(accOf(d.accMv));
  if (el.hasAttribute("data-acc-tr")) return trDialog();
  if (el.hasAttribute("data-fx-edit")) return fxDialog();
  if (d.mvDel) return mvDel(d.mvDel);
  if (d.driveOk) { const b = (S.drive || []).find((x) => x.id === d.driveOk); return b?.kind === "ham" ? driveOkDialog(b) : driveAct(d.driveOk, true); }
  if (d.rvOk) return reviewOk(d.rvOk);
  if (d.rvNo) return reviewDialog(S.tasks.find((t) => t.id === d.rvNo));
  if (d.driveSkip) return driveAct(d.driveSkip, false);
  if (el.hasAttribute("data-ask-new")) return askDialog();
  if (d.askAgain) return askAct("again", d.askAgain);
  if (d.askMsg) return askAct("msg", d.askMsg);
  if (d.askGot) return askAct("got", d.askGot);
  const subOf = (id) => S.pm.find((x) => x.id === id);
  if (d.subAsk) return subAsk(subOf(d.subAsk), curMonth());
  if (d.subPaid) return subPay(subOf(d.subPaid), curMonth(), true);
  if (d.subPart) return subPay(subOf(d.subPart), curMonth(), false);
  if (d.subUndo) return subUndo(subOf(d.subUndo), curMonth());
  if (d.recEdit) { const r = S.pmr.find((x) => x.id === d.recEdit); return recDialog(S.pm.find((x) => x.id === r.sub_id), r); }
  if (d.payMonth !== undefined) { S.payMonth = d.payMonth === "0" ? monthKey(todayIso()) : shiftMonth(curMonth(), +d.payMonth); return render(); }
  if ("dealNew" in d) return dealDialog({});
  if (d.dealEdit) return dealDialog(S.pd.find((x) => x.id === d.dealEdit));
  if (d.dealFilt) { S.dealFilt = d.dealFilt; return render(); }
  if (d.payNew) return payDialog(S.pd.find((x) => x.id === d.payNew));
  if (d.payEdit) { const p = S.pdp.find((x) => x.id === d.payEdit); return payDialog(S.pd.find((x) => x.id === p.deal_id), p); }
  if ("projNew" in d) return projectDialog({});
  if (d.projEdit) return projectDialog(S.projects.find((x) => x.id === d.projEdit));
  if (d.itemAdd) return addItem(d.itemAdd);
  if (d.itemPlan) return itemAction("plan", d.itemPlan);
  if (d.itemOk) return itemAction("ok", d.itemOk);
  if (d.itemRev) return itemAction("rev", d.itemRev);
  if (d.itemDone) return itemAction("done", d.itemDone);
  if (d.itemEdit) return itemAction("edit", d.itemEdit);
  if ("planPost" in d) {
    if (d.planPost) { if (dlg.open) dlg.close(); return planDialog(cust(d.planPost), d.planFlow || null); }
    return openDialog(`<h2>Paylaşım planı</h2><div class="field"><label for="pp_c">Müşteri</label><select id="pp_c" name="c" required>${custOpts(S.filt.musteri)}</select></div>
      <div class="dlg-actions"><button class="btn ghost" value="cancel" formnovalidate>Vazgeç</button><button class="btn amber" value="ok">Devam</button></div>`, async (fd) => { const c = cust(fd.get("c")); setTimeout(() => planDialog(c), 80); });
  }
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
