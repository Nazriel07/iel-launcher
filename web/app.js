/* ============================================================
   app.js — Logika interaktif Iel Launcher
   ============================================================ */

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

/* ---------- State ---------- */
const DEFAULT_STATE = {
  theme: "dark",
  wallpaper: 0,
  accent: 0,
  iconSize: 44,
  showNotif: true,
  showFav: true,
  showWidgets: true,
  showIndex: true,
  favorites: [...FAVORITES],
  dock: [...DOCK],
  folders: JSON.parse(JSON.stringify(FOLDERS)),
  hiddenApps: [],
  showCalendar: true,
  showMusic: true,
  usageBreaker: false,
  notifSummary: false,
  suggestApps: false,
  sortByUsage: false,
  quickLock: false,
  showBattery: false,
  rotation: false,
  haptic: true,
  dismissedNotifs: [],
};

const state = { ...DEFAULT_STATE, ...loadState() };

function loadState() {
  try { return JSON.parse(localStorage.getItem("iel-state") || "{}"); }
  catch { return {}; }
}
function saveState() {
  localStorage.setItem("iel-state", JSON.stringify(state));
}

/* ---------- Elemen ---------- */
const el = {
  screen: $("#screen"),
  wallpaper: $("#wallpaper"),
  scrollArea: $("#scrollArea"),
  appList: $("#appList"),
  favoritesWrap: $("#favoritesWrap"),
  favorites: $("#favorites"),
  dock: $("#dock"),
  alphaIndex: $("#alphaIndex"),
  widgets: $("#widgets"),
  listLabel: $("#listLabel"),
  sbTime: $("#sbTime"),
  bigClock: $("#bigClock"),
  dateLine: $("#dateLine"),
  toast: $("#toast"),
  searchOverlay: $("#searchOverlay"),
  searchInput: $("#searchInput"),
  searchResults: $("#searchResults"),
  settingsOverlay: $("#settingsOverlay"),
  appOverlay: $("#appOverlay"),
  guideOverlay: $("#guideOverlay"),
  appMenuOverlay: $("#appMenuOverlay"),
};

/* ---------- Util ---------- */
function firstLetter(name) {
  const c = name.replace(/^the\s+/i, "").trim()[0] || "#";
  return c.toUpperCase();
}
function iconHTML(app, extraClass = "") {
  return `<div class="app-icon ${extraClass}" style="background:${app.color}">${app.icon}</div>`;
}
function initials(name) { return name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase(); }

function haptic(ms = 10) {
  if (state.haptic !== false && navigator.vibrate) navigator.vibrate(ms);
}

let toastTimer;
function toast(msg, actionLabel, actionFn) {
  el.toast.innerHTML = "";
  const text = document.createElement("span");
  text.textContent = msg;
  el.toast.appendChild(text);

  if (actionLabel && actionFn) {
    const btn = document.createElement("button");
    btn.className = "toast-action";
    btn.textContent = actionLabel;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      el.toast.classList.remove("show");
      actionFn();
    });
    el.toast.appendChild(btn);
  }

  el.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.toast.classList.remove("show"), actionLabel ? 4000 : 1800);
}

/* ---------- Jam & tanggal ---------- */
const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
let lastTime = "";
function tickClock() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const time = `${hh}:${mm}`;

  if (time !== lastTime && lastTime !== "") {
    const line = $(".clock-line");
    line.classList.remove("tick");
    void line.offsetWidth; // reflow supaya animasi ulang
    line.classList.add("tick");
  }
  lastTime = time;

  el.sbTime.textContent = time;
  el.bigClock.textContent = time;
  el.dateLine.textContent = `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}
tickClock();
setInterval(tickClock, 15000);

/* ---------- Build item daftar (dengan folder) ---------- */
function visibleApps() {
  return APPS.filter((a) => !(state.hiddenApps || []).includes(a.id));
}

function buildListItems(source = APPS) {
  const folders = state.folders || FOLDERS;
  const memberToFolder = {};
  Object.keys(folders).forEach((f) => folders[f].forEach((n) => (memberToFolder[n] = f)));

  const favs = state.favorites || [];
  const sorted = [...source].sort((a, b) => {
    const la = firstLetter(a.name), lb = firstLetter(b.name);
    if (la !== lb) return la.localeCompare(lb);
    if (state.sortByUsage) {
      const fa = favs.includes(a.name), fb = favs.includes(b.name);
      if (fa !== fb) return fa ? -1 : 1;
    }
    return a.name.localeCompare(b.name);
  });
  const items = [];
  const consumedFolders = new Set();

  sorted.forEach((app) => {
    const folder = memberToFolder[app.name];
    if (folder && !consumedFolders.has(folder)) {
      consumedFolders.add(folder);
      const members = folders[folder].map((n) => APP_BY_NAME[n]).filter(Boolean);
      items.push({ type: "folder", name: folder, members, letter: firstLetter(folder) });
      return;
    }
    if (folder && consumedFolders.has(folder)) return;
    items.push({ type: "app", app, letter: firstLetter(app.name) });
  });
  return items;
}

/* ---------- Render ---------- */
function renderTheme() {
  el.screen.classList.toggle("light", state.theme === "light");
  document.documentElement.style.setProperty("--accent", ACCENTS[state.accent].color);
  document.documentElement.style.setProperty("--icon-size", state.iconSize + "px");
  el.wallpaper.style.background = WALLPAPERS[state.wallpaper].css;
}

function renderFavorites() {
  el.favoritesWrap.style.display = state.showFav ? "" : "none";
  const visible = new Set(visibleApps().map((a) => a.name));
  el.favorites.innerHTML = (state.favorites || FAVORITES).filter((n) => visible.has(n)).map((n) => APP_BY_NAME[n])
    .filter(Boolean)
    .map((app) => `
      <div class="fav-item" data-app="${app.name}">
        ${iconHTML(app)}
        <div class="fav-name">${app.name}</div>
      </div>`).join("");
}

function visibleNotifs(app) {
  const dismissed = state.dismissedNotifs || [];
  return app.notifications
    .map((n, i) => ({ n, i }))
    .filter(({ i }) => !dismissed.includes(`${app.id}:${i}`));
}

function notifHTML(app) {
  const list = visibleNotifs(app);
  if (!state.showNotif || !list.length) return "";
  return `<div class="notif-stack">
    ${list.map(({ n, i }) => `
      <div class="notif-pill" data-app="${app.name}" data-notif="${i}" style="--nc:${n.color}">
        <span class="np-main"><span class="np-title">${n.title}</span> <span class="np-text">${n.text}</span></span>
        <span class="np-time">${n.time}</span>
      </div>`).join("")}
  </div>`;
}

function renderAppList(filter = "") {
  const q = filter.trim().toLowerCase();
  let items = buildListItems(visibleApps());
  if (q) {
    items = items.filter((it) =>
      it.type === "app"
        ? it.app.name.toLowerCase().includes(q)
        : it.name.toLowerCase().includes(q) || it.members.some((m) => m.name.toLowerCase().includes(q))
    );
  }

  el.listLabel.textContent = q ? `HASIL: ${items.length}` : "SEMUA APLIKASI";
  el.appList.innerHTML = items.map((it, idx) => {
    const delay = Math.min(idx, 16) * 32;
    if (it.type === "folder") {
      const stack = it.members.slice(0, 3).map((m) => iconHTML(m)).join("");
      return `
        <div class="app-row folder-row enter" style="animation-delay:${delay}ms" data-folder="${it.name}" data-letter="${it.letter}">
          <div class="folder-stack" style="display:flex;width:var(--icon-size);height:var(--icon-size);position:relative;flex:0 0 auto">${stack}</div>
          <div class="row-main">
            <div class="app-name">📁 ${it.name} <span class="notif-badge">${it.members.length}</span></div>
            <div class="folder-members">
              ${it.members.map((m) => `<span class="folder-member" data-app="${m.name}" style="font-size:11px;display:flex;align-items:center;gap:6px">${iconHTML(m).replace('class="app-icon ', 'class="app-icon member-icon ')}${m.name}</span>`).join("")}
            </div>
          </div>
        </div>`;
    }
    const app = it.app;
    const notifCount = visibleNotifs(app).length;
    const badge = notifCount && state.showNotif
      ? `<span class="notif-badge">${notifCount}</span>` : "";
    return `
      <div class="app-row enter" style="animation-delay:${delay}ms" data-app="${app.name}" data-letter="${it.letter}">
        ${iconHTML(app)}
        <div class="row-main">
          <div class="app-name">${app.name}${badge}</div>
          ${notifHTML(app)}
        </div>
      </div>`;
  }).join("");

  $$(".folder-stack .app-icon").forEach((ic, i) => {
    ic.style.position = "absolute";
    ic.style.width = "66%";
    ic.style.height = "66%";
    ic.style.fontSize = "13px";
    ic.style.left = `${i * 10}px`;
    ic.style.top = `${i * 6}px`;
    ic.style.zIndex = String(10 - i);
  });
  $$(".member-icon").forEach((ic) => { ic.style.width = "22px"; ic.style.height = "22px"; ic.style.fontSize = "12px"; });
}

function renderDock() {
  const visible = new Set(visibleApps().map((a) => a.name));
  const apps = (state.dock || DOCK).filter((n) => visible.has(n)).map((n) => APP_BY_NAME[n]).filter(Boolean);
  el.dock.innerHTML = apps.map((app) => `
    <div class="dock-item" data-app="${app.name}">
      ${iconHTML(app)}
      <span class="dot"></span>
    </div>`).join("") + `
    <div class="dock-item" data-action="settings">
      <div class="dock-settings">⚙️</div>
      <span class="dot"></span>
    </div>`;
}

function renderAlphaIndex() {
  el.alphaIndex.style.display = state.showIndex ? "" : "none";
  const letters = [...new Set(buildListItems(visibleApps()).map((i) => i.letter))].sort();
  el.alphaIndex.innerHTML = letters.map((l) => `<div class="alpha-letter" data-letter="${l}">${l}</div>`).join("");
}

function renderWidgets() {
  el.widgets.style.display = state.showWidgets ? "" : "none";
}

/* ---------- Buka app ---------- */
function openApp(name, notifIndex = null) {
  const app = APP_BY_NAME[name];
  if (!app) return;
  $("#openedIcon").textContent = app.icon;
  $("#openedIcon").style.background = app.color;
  $("#openedName").textContent = app.name;
  $("#openedCategory").textContent = `kategori: ${app.category}`;
  $("#openedNotif").innerHTML = app.notifications.length
    ? app.notifications.map((n, i) => `
        <div class="notif-pill" style="--nc:${n.color};${i === notifIndex ? "outline:1px solid var(--accent)" : ""}">
          <span><span class="np-title">${n.title}</span> <span class="np-text">${n.text}</span></span>
          <span class="np-time">${n.time}</span>
        </div>`).join("")
    : `<div style="text-align:center;color:var(--text-dim);font-size:12px;padding:10px">Tidak ada notifikasi</div>`;
  el.appOverlay.classList.add("show");
}

/* ---------- Overlay ---------- */
function openOverlay(node) { node.classList.add("show"); }
function closeOverlay(node) { node.classList.remove("show"); }
function openSettings() {
  settingsView = "home";
  renderSettings();
  openOverlay(el.settingsOverlay);
}

/* ---------- Search ---------- */
function renderSearch(q) {
  const query = q.trim().toLowerCase();
  const pool = visibleApps();
  const results = query
    ? pool.filter((a) => a.name.toLowerCase().includes(query))
    : pool.slice(0, 12);
  el.searchResults.innerHTML = results.length
    ? results.map((app, i) => `
        <div class="search-row" style="animation-delay:${Math.min(i, 12) * 28}ms" data-app="${app.name}">
          ${iconHTML(app)}
          <span class="sr-name">${app.name}</span>
          ${app.notifications.length ? `<span class="notif-badge">${app.notifications.length}</span>` : ""}
        </div>`).join("")
    : `<div class="search-empty">Tidak ada aplikasi cocok.</div>`;
}
function openSearch() {
  renderSearch("");
  el.searchInput.value = "";
  openOverlay(el.searchOverlay);
  setTimeout(() => el.searchInput.focus(), 60);
}
$("#searchTrigger").addEventListener("click", openSearch);
$("#searchClose").addEventListener("click", () => closeOverlay(el.searchOverlay));
el.searchInput.addEventListener("input", (e) => renderSearch(e.target.value));

/* ---------- Settings (berhalaman, full free — tanpa Pro) ---------- */
const SETTINGS_HOME = [
  { id: "productivity", icon: "⭐", title: "Productivity", sub: "Stay efficient and organized" },
  { id: "themes", icon: "🎨", title: "Themes", sub: "Give your home screen your personal touch" },
  { id: "about", icon: "💙", title: "About Iel", sub: "100% free — no Pro, no paywall" },
  { id: "help", icon: "❓", title: "Help & Feedback", sub: "Guides, requests, and support" },
  { id: "community", icon: "👋", title: "Community", sub: "Join the Iel Launcher community" },
  { id: "advanced", icon: "⋯", title: "Advanced", sub: "Backup, info, and more" },
];

const row = (icon, title, sub, extra = {}) => ({ icon, title, sub, ...extra });
const tRow = (icon, title, sub, key) => row(icon, title, sub, { type: "toggle", key });
const pRow = (icon, title, sub, page) => row(icon, title, sub, { type: "link", page });
const aRow = (icon, title, sub, action) => row(icon, title, sub, { type: "action", action });

const SETTINGS_PAGES = {
  productivity: {
    title: "Productivity",
    groups: [
      { section: "Instant Access", rows: [
        tRow("💬", "Home Screen Notifications", "Read and reply to messages right from your home screen", "showNotif"),
        aRow("📅", "Calendar Agenda", "Open your calendar agenda by tapping the date", "calendar"),
        tRow("🗓️", "Calendar Preview", "See upcoming events on your home screen", "showCalendar"),
        tRow("⛅", "Weather Forecast", "See the full forecast by tapping the current weather", "showWidgets"),
        tRow("▶️", "Media Player", "Control music and videos from your home screen", "showMusic"),
        aRow("🎵", "Music Apps", "Show music apps when connecting headphones or speakers", "musicApps"),
      ]},
      { section: "Digital Wellbeing", rows: [
        tRow("⏱️", "Usage Breaker", "Get reminders to take breaks", "usageBreaker"),
        tRow("🔔", "Notification Summary", "Bundle notifications to reduce distractions", "notifSummary"),
      ]},
      { section: "App Organization", rows: [
        pRow("🙈", "Hide Apps", "Hide apps from your app list", "hiddenApps"),
        pRow("📁", "Folders & Pop-Ups", "Group apps to keep your app list tidy", "folders"),
        tRow("✨", "Suggest Often-Used Apps", "Directly access often-used apps from your favorites", "suggestApps"),
        tRow("🕒", "Sort App List by Usage", "Prioritize most-used apps for each letter", "sortByUsage"),
      ]},
      { section: "Smart Search", rows: [
        aRow("🔍", "Smart Search", "Apps, contacts, and web in one place", "smartSearch"),
      ]},
      { section: "Shortcuts & Gestures", rows: [
        tRow("ⓘ", "Iel Button", "Run quick actions from your home screen", "showIndex"),
        tRow("🔒", "Quick Lock", "Double-tap the alphabet to lock your phone", "quickLock"),
      ]},
      { section: "Advanced", rows: [
        aRow("🗣️", "Add Custom Widget", "Add a third-party widget", "customWidget"),
        aRow("↕️", "Move Widget", "Rearrange your widgets", "moveWidget"),
        tRow("🔋", "Show Battery Percentage", "Show battery number in status bar", "showBattery"),
        tRow("🔄", "Allow Home Screen Rotation", "When device is rotated", "rotation"),
        tRow("📳", "Allow Haptic Feedback", "Follow system", "haptic"),
      ]},
    ],
  },
  themes: {
    title: "Themes",
    groups: [{ rows: [
      pRow("➕", "Create Theme", "Build a new theme from scratch", "themeEditor"),
      pRow("✏️", "Edit Current Theme", "Fine-tune your setup", "themeEditor"),
      pRow("📂", "My Themes", "Your custom creations", "themeEditor"),
      pRow("🎨", "Ready-Made Themes", "Pick from handcrafted themes", "themeEditor"),
      aRow("❤️", "Community Themes", "Discover themes made by the community", "communityThemes"),
    ]}],
  },
  about: {
    title: "About Iel",
    groups: [{ rows: [
      aRow("💙", "Iel Launcher", "100% free — no Pro version, no paywall, no ads", "about"),
      aRow("🏷️", "Version", "1.0.0 (prototype)", "version"),
      aRow("📄", "Open source licenses", "MIT License", "licenses"),
    ]}],
  },
  help: {
    title: "Help & Feedback",
    groups: [
      { rows: [
        aRow("📖", "How-To's", "Learn how to use Iel Launcher's features", "guide"),
        aRow("👋", "Ask our community", "Join our community for assistance and tips", "community"),
        aRow("💙", "No Pro version", "Everything is free — no premium membership", "about"),
        aRow("💡", "Request a feature", "Do you have an idea for Iel Launcher?", "request"),
        aRow("🐛", "Report a bug", "Is something not working as it should?", "bug"),
      ]},
      { section: "Do you need help with something else?", rows: [
        aRow("❓", "Help Page", "Read documented features and design philosophy", "guide"),
        aRow("✉️", "Contact our support", "Get in touch for complex issues", "support"),
      ]},
    ],
  },
  community: {
    title: "Community",
    groups: [{ rows: [
      aRow("💬", "Discord", "Request features, ask for help, or just chat", "link"),
      aRow("𝕏", "X", "Get the latest news and updates", "link"),
      aRow("📝", "Medium", "Read our blog", "link"),
      aRow("✈️", "Telegram", "Join the discussion group", "link"),
      aRow("📸", "Instagram", "Follow us for updates", "link"),
      aRow("🟠", "Reddit", "Visit the subreddit", "link"),
      aRow("🎁", "Share Iel Launcher", "Invite a friend — 100% free", "share"),
      aRow("⭐", "Rate Us", "Leave a rating", "rate"),
      aRow("🌐", "Help Translate", "Help localize Iel Launcher", "translate"),
      aRow("🏆", "Credits", "People who made this possible", "credits"),
      aRow("📰", "Press kit", "Media resources", "press"),
    ]}],
  },
  advanced: {
    title: "Advanced",
    groups: [{ rows: [
      aRow("ⓘ", "App Info", "Version 1.0.0", "appInfo"),
      aRow("💾", "Backup & Restore", "Export or import your settings", "backup"),
      aRow("📥", "Restore Settings", "Import a backup file", "restore"),
      aRow("↩️", "Restore Notifikasi", "Pulihkan semua notifikasi yang dihapus", "restoreNotifs"),
      aRow("📜", "Changelog", "See what's new", "changelog"),
      aRow("🏠", "Change Default Launcher", "Set Iel as your home screen", "defaultLauncher"),
      aRow("🗑️", "Uninstall launcher", "Remove Iel Launcher", "uninstall"),
      aRow("🔁", "Restart Iel Launcher", "Have you tried turning it off and on again?", "restart"),
      aRow("🔒", "Privacy Policy", "How your data is handled", "info"),
      aRow("📄", "Terms of Service", "Terms and conditions", "info"),
      aRow("⚙️", "Privacy Settings", "Manage your preferences", "info"),
      aRow("📚", "Open source licenses", "MIT License", "licenses"),
    ]}],
  },
  hiddenApps: { title: "Hide Apps", groups: [{}] },
  folders: { title: "Folders & Pop-Ups", groups: [{}] },
};

let settingsView = "home";

function refreshDynamicPages() {
  const hidden = state.hiddenApps || [];
  SETTINGS_PAGES.hiddenApps.groups[0].rows = hidden.length
    ? hidden.map((id) => {
        const app = APPS.find((a) => a.id === id);
        return aRow(app ? app.icon : "📱", app ? app.label : id, "Tap untuk tampilkan lagi", "unhide:" + id);
      })
    : [aRow("✅", "Tidak ada app disembunyikan", "Semua aplikasi sudah tampil", "none")];

  const folders = state.folders || {};
  SETTINGS_PAGES.folders.groups[0].rows = Object.keys(folders).length
    ? Object.keys(folders).map((f) => aRow("📁", f, `${folders[f].length} aplikasi`, "folder:" + f))
    : [aRow("✅", "Belum ada folder", "Buat folder lewat menu long-press app", "none")];
}

function homeHTML() {
  return `<div class="settings-home">
    <div class="set-logo"><span></span><span></span></div>
    <h2 class="set-title">Iel Settings</h2>
    <p class="set-subtitle">Full free version</p>
    <div class="set-free-badge">100% FREE · NO PRO · NO ADS</div>
    <div class="set-menu">${SETTINGS_HOME.map((m) => `
      <div class="set-menu-row" data-page="${m.id}">
        <span class="set-menu-icon">${m.icon}</span>
        <div><div class="set-menu-title">${m.title}</div><div class="set-menu-sub">${m.sub}</div></div>
      </div>`).join("")}</div>
  </div>`;
}

function pageHTML(page) {
  let html = `<button class="set-page-back" data-settings-back>←</button>
              <div class="set-page-head">${page.title}</div>`;
  page.groups.forEach((g) => {
    html += `<div class="set-group">`;
    if (g.section) html += `<div class="set-section">${g.section}</div>`;
    (g.rows || []).forEach((r) => {
      if (r.type === "toggle") {
        html += `<div class="set-row" data-toggle="${r.key}">
          <span class="set-row-icon">${r.icon}</span>
          <div class="set-row-body"><div class="set-row-title">${r.title}</div><div class="set-row-sub">${r.sub}</div></div>
          <div class="toggle ${state[r.key] ? "on" : ""}"></div>
        </div>`;
      } else {
        const attr = r.type === "link" ? `data-page="${r.page}"` : `data-action="${r.action}"`;
        html += `<div class="set-row" ${attr}>
          <span class="set-row-icon">${r.icon}</span>
          <div class="set-row-body"><div class="set-row-title">${r.title}</div>${r.sub ? `<div class="set-row-sub">${r.sub}</div>` : ""}</div>
          <span class="set-chevron">›</span>
        </div>`;
      }
    });
    html += `</div>`;
  });
  return html;
}

function themeEditorHTML() {
  return `<button class="set-page-back" data-settings-back>←</button>
    <div class="set-page-head">Edit Theme</div>
    <div class="set-editor">
      <div class="set-edit-row"><span>Tema</span>
        <div class="seg" id="themeSeg">
          <button data-theme="dark" class="${state.theme === "dark" ? "active" : ""}">Gelap</button>
          <button data-theme="light" class="${state.theme === "light" ? "active" : ""}">Terang</button>
        </div>
      </div>
      <div class="set-edit-row"><span>Wallpaper</span>
        <div class="swatches" id="wallSwatches">${WALLPAPERS.map((w, i) =>
          `<div class="swatch ${i === state.wallpaper ? "active" : ""}" data-wall="${i}" style="background:${w.css}" title="${w.name}"></div>`).join("")}</div>
      </div>
      <div class="set-edit-row"><span>Warna aksen</span>
        <div class="swatches" id="accentSwatches">${ACCENTS.map((a, i) =>
          `<div class="swatch ${i === state.accent ? "active" : ""}" data-accent="${i}" style="background:${a.color}" title="${a.name}"></div>`).join("")}</div>
      </div>
      <div class="set-edit-row"><span>Ukuran ikon</span>
        <input type="range" id="iconSize" min="34" max="56" value="${state.iconSize}" />
      </div>
    </div>`;
}

function bindThemeEditor() {
  $("#themeSeg").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-theme]");
    if (!b) return;
    state.theme = b.dataset.theme;
    apply(true);
  });
  $("#wallSwatches").addEventListener("click", (e) => {
    const s = e.target.closest("[data-wall]"); if (!s) return;
    state.wallpaper = +s.dataset.wall;
    apply(true);
  });
  $("#accentSwatches").addEventListener("click", (e) => {
    const s = e.target.closest("[data-accent]"); if (!s) return;
    state.accent = +s.dataset.accent;
    apply(true);
  });
  $("#iconSize").addEventListener("input", (e) => {
    state.iconSize = +e.target.value;
    apply(true);
  });
}

function renderSettings() {
  const c = $("#settingsContainer");
  if (settingsView === "home") { c.innerHTML = homeHTML(); return; }
  if (settingsView === "themeEditor") { c.innerHTML = themeEditorHTML(); bindThemeEditor(); return; }
  refreshDynamicPages();
  const page = SETTINGS_PAGES[settingsView];
  if (!page) { settingsView = "home"; c.innerHTML = homeHTML(); return; }
  c.innerHTML = pageHTML(page);
}

function exportState() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "iel-launcher-settings.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast("Backup settings diunduh");
}

function restoreState() {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "application/json,.json";
  input.addEventListener("change", () => {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        Object.assign(state, data);
        apply();
        toast("Settings berhasil dipulihkan");
      } catch { toast("File backup tidak valid"); }
    };
    reader.readAsText(file);
  });
  input.click();
}

function settingsAction(action) {
  if (action.startsWith("unhide:")) {
    const id = action.slice(7);
    state.hiddenApps = (state.hiddenApps || []).filter((x) => x !== id);
    apply();
    toast("App ditampilkan lagi");
    return;
  }
  if (action.startsWith("folder:")) {
    toast(`Folder "${action.slice(7)}" — kelola lewat menu long-press app`);
    return;
  }
  switch (action) {
    case "guide":
      closeOverlay(el.settingsOverlay); openOverlay(el.guideOverlay); break;
    case "community": settingsView = "community"; renderSettings(); break;
    case "about": settingsView = "about"; renderSettings(); break;
    case "restoreNotifs":
      if ((state.dismissedNotifs || []).length) {
        state.dismissedNotifs = [];
        apply(true);
        toast("Semua notifikasi dipulihkan");
      } else toast("Tidak ada notifikasi yang dihapus");
      break;
    case "backup": exportState(); break;
    case "restore": restoreState(); break;
    case "restart": location.reload(); break;
    case "defaultLauncher": toast("Setel sebagai default lewat pengaturan HP"); break;
    case "uninstall": toast("Prototype web: tidak bisa uninstall dari browser"); break;
    case "link": toast("Link komunitas belum dikonfigurasi"); break;
    case "share":
      if (navigator.share) {
        navigator.share({ title: "Iel Launcher", text: "Launcher Android minimalis, 100% gratis" }).catch(() => {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(location.href);
        toast("Link disalin ke clipboard");
      } else toast("Bagikan lewat browser");
      break;
    case "none": break;
    default: toast(action.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()) + " — demo");
  }
}

/* Navigasi & toggle di settings */
$("#settingsContainer").addEventListener("click", (e) => {
  const back = e.target.closest("[data-settings-back]");
  if (back) { settingsView = "home"; renderSettings(); return; }

  const pageLink = e.target.closest("[data-page]");
  if (pageLink) { settingsView = pageLink.dataset.page; renderSettings(); return; }

  const toggleEl = e.target.closest("[data-toggle]");
  if (toggleEl) {
    const key = toggleEl.dataset.toggle;
    state[key] = !state[key];
    toggleEl.querySelector(".toggle").classList.toggle("on", !!state[key]);
    haptic(10);
    apply(true);
    return;
  }

  const actionEl = e.target.closest("[data-action]");
  if (actionEl) settingsAction(actionEl.dataset.action);
});

/* ---------- Gestur tarik bawah ---------- */
(function setupSwipeDown() {
  const handle = $("#gestureHandle");
  let startY = null;
  const down = (y) => { startY = y; };
  const up = (y) => {
    if (startY !== null && y - startY > 45) openSettings();
    startY = null;
  };
  handle.addEventListener("touchstart", (e) => down(e.touches[0].clientY), { passive: true });
  handle.addEventListener("touchend", (e) => up(e.changedTouches[0].clientY), { passive: true });
  handle.addEventListener("mousedown", (e) => down(e.clientY));
  handle.addEventListener("mouseup", (e) => up(e.clientY));
  handle.addEventListener("click", () => openSettings());
})();

/* ---------- Indeks A–Z: tap & drag ---------- */
(function setupAlphaIndex() {
  let dragging = false;
  const jump = (clientX, clientY) => {
    const target = document.elementFromPoint(clientX, clientY);
    const letterEl = target && target.closest(".alpha-letter");
    if (!letterEl) return;
    const letter = letterEl.dataset.letter;
    const row = el.appList.querySelector(`[data-letter="${letter}"]`);
    if (row) {
      const targetTop = row.offsetTop - el.scrollArea.offsetTop - 6;
      el.scrollArea.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
    }
    $$(".alpha-letter").forEach((l) => l.classList.toggle("active", l.dataset.letter === letter));
    haptic(8);
  };
  let lastTapLetter = null, lastTapAt = 0;
  el.alphaIndex.addEventListener("pointerdown", (e) => {
    dragging = true;
    el.alphaIndex.setPointerCapture(e.pointerId);
    jump(e.clientX, e.clientY);
    const letter = document.elementFromPoint(e.clientX, e.clientY)?.closest(".alpha-letter")?.dataset.letter;
    if (letter && state.quickLock && letter === lastTapLetter && Date.now() - lastTapAt < 320) {
      haptic(30);
      toast("Layar dikunci (simulasi Quick Lock)");
    }
    lastTapLetter = letter;
    lastTapAt = Date.now();
  });
  el.alphaIndex.addEventListener("pointermove", (e) => { if (dragging) jump(e.clientX, e.clientY); });
  el.alphaIndex.addEventListener("pointerup", () => { dragging = false; });
  el.alphaIndex.addEventListener("pointercancel", () => { dragging = false; });
})();

/* Highlight huruf aktif saat scroll */
el.scrollArea.addEventListener("scroll", () => {
  // Parallax: widget atas & favorit ikut naik dan memudar saat scroll
  const sy = el.scrollArea.scrollTop;
  const fade = Math.min(sy / 130, 1);
  const topWidgets = $(".top-widgets");
  const fav = $("#favoritesWrap");
  topWidgets.style.transform = `translateY(${-Math.min(sy * 0.18, 22)}px)`;
  topWidgets.style.opacity = String(1 - fade * 0.45);
  fav.style.transform = `translateY(${-Math.min(sy * 0.12, 14)}px)`;
  fav.style.opacity = String(1 - fade * 0.8);

  if (!state.showIndex) return;
  const rows = [...el.appList.querySelectorAll("[data-letter]")];
  const top = el.scrollArea.scrollTop + 20;
  let current = rows[0]?.dataset.letter;
  for (const r of rows) {
    if (r.offsetTop - el.scrollArea.offsetTop <= top) current = r.dataset.letter;
    else break;
  }
  if (current) $$(".alpha-letter").forEach((l) => l.classList.toggle("active", l.dataset.letter === current));
}, { passive: true });

/* ---------- Menu app (long-press) ---------- */
let currentMenuApp = null;
let pressTimer = null, pressTarget = null, pressStart = null, suppressClick = false;
const LONG_PRESS_SELECTOR =
  ".app-row[data-app], .fav-item[data-app], .dock-item[data-app], .search-row[data-app], .folder-member[data-app]";

function openAppMenu(name) {
  const app = APP_BY_NAME[name];
  if (!app) return;
  currentMenuApp = app;
  $("#menuIcon").textContent = app.icon;
  $("#menuIcon").style.background = app.color;
  $("#menuName").textContent = app.name;
  $("#menuFavLabel").textContent = (state.favorites || []).includes(app.name)
    ? "Remove from Favorites" : "Edit Favorites";
  $("#menuHideLabel").textContent = (state.hiddenApps || []).includes(app.id)
    ? "Unhide app" : "Hide app";
  $("#menuMoreBody").classList.remove("open");
  $("#moreChevron").classList.remove("open");
  openOverlay(el.appMenuOverlay);
}
function closeAppMenu() {
  closeOverlay(el.appMenuOverlay);
  currentMenuApp = null;
}
function withMenuApp(fn) {
  if (!currentMenuApp) return;
  const app = currentMenuApp;
  fn(app);
  closeAppMenu();
}
function showAppInfo() {
  withMenuApp((app) => toast(`${app.name} · ${app.category} · id: ${app.id}`));
}

$("#menuFav").addEventListener("click", () => withMenuApp((app) => {
  state.favorites = state.favorites || [];
  const i = state.favorites.indexOf(app.name);
  if (i >= 0) { state.favorites.splice(i, 1); toast(`${app.name} dihapus dari favorit`); }
  else { state.favorites.push(app.name); toast(`${app.name} masuk favorit`); }
  apply();
}));

$("#menuFolder").addEventListener("click", () => withMenuApp((app) => {
  const folders = state.folders || {};
  const current = Object.keys(folders).find((f) => folders[f].includes(app.name)) || "";
  const list = Object.keys(folders).join(", ") || "-";
  const answer = prompt(
    `Folder untuk ${app.name}\n(kosongkan untuk hapus dari folder)\n\nFolder tersedia: ${list}`,
    current
  );
  if (answer === null) return;
  Object.keys(folders).forEach((f) => {
    folders[f] = folders[f].filter((n) => n !== app.name);
  });
  const name = answer.trim();
  if (name) folders[name] = [...(folders[name] || []), app.name];
  state.folders = folders;
  toast(name ? `${app.name} masuk folder "${name}"` : `${app.name} keluar dari folder`);
  apply();
}));

$("#menuUninstall").addEventListener("click", () => withMenuApp((app) => {
  state.hiddenApps = state.hiddenApps || [];
  if (!state.hiddenApps.includes(app.id)) state.hiddenApps.push(app.id);
  toast(`Simulasi uninstall: ${app.name}`);
  apply();
}));

$("#menuMore").addEventListener("click", () => {
  const body = $("#menuMoreBody");
  const open = !body.classList.contains("open");
  body.classList.toggle("open", open);
  $("#moreChevron").classList.toggle("open", open);
});

$("#menuHide").addEventListener("click", () => withMenuApp((app) => {
  state.hiddenApps = state.hiddenApps || [];
  const i = state.hiddenApps.indexOf(app.id);
  if (i >= 0) { state.hiddenApps.splice(i, 1); toast(`${app.name} ditampilkan lagi`); }
  else { state.hiddenApps.push(app.id); toast(`${app.name} disembunyikan`); }
  apply();
}));

$("#menuInfo").addEventListener("click", showAppInfo);
$("#menuInfo2").addEventListener("click", showAppInfo);
$("#menuSettings").addEventListener("click", () => {
  closeAppMenu();
  openSettings();
});
el.appMenuOverlay.querySelector("[data-close-menu]").addEventListener("click", closeAppMenu);

/* Deteksi long-press (tap-tahan ~450ms) */
document.addEventListener("pointerdown", (e) => {
  if (e.button > 0) return;
  const target = e.target.closest(LONG_PRESS_SELECTOR);
  if (!target) return;
  pressTarget = target;
  pressStart = { x: e.clientX, y: e.clientY };
  target.classList.add("pressing");
  pressTimer = setTimeout(() => {
    suppressClick = true;
    target.classList.remove("pressing");
    openAppMenu(target.dataset.app);
    haptic(15);
  }, 450);
}, true);

document.addEventListener("pointermove", (e) => {
  if (!pressTarget || !pressStart) return;
  if (Math.hypot(e.clientX - pressStart.x, e.clientY - pressStart.y) > 10) {
    clearTimeout(pressTimer);
    pressTarget.classList.remove("pressing");
    pressTarget = null;
  }
}, true);

["pointerup", "pointercancel"].forEach((type) =>
  document.addEventListener(type, () => {
    clearTimeout(pressTimer);
    if (pressTarget) pressTarget.classList.remove("pressing");
    pressTarget = null;
  }, true)
);

/* ---------- Event delegation untuk semua klik app/notifikasi ---------- */
document.addEventListener("click", (e) => {
  if (suppressClick) {
    suppressClick = false;
    e.preventDefault();
    e.stopPropagation();
    return;
  }
  const notif = e.target.closest(".notif-pill[data-app][data-notif]");
  if (notif) {
    e.stopPropagation();
    openApp(notif.dataset.app, +notif.dataset.notif);
    return;
  }
  const folder = e.target.closest(".folder-row");
  if (folder) {
    if (e.target.closest(".folder-member")) {
      const appName = e.target.closest(".folder-member").dataset.app;
      openApp(appName);
      return;
    }
    const members = folder.querySelector(".folder-members");
    const open = !members.classList.contains("open");
    members.classList.toggle("open", open);
    toast(open ? `Folder ${folder.dataset.folder} dibuka` : "Folder ditutup");
    return;
  }
  const target = e.target.closest("[data-app]");
  if (target) { openApp(target.dataset.app); return; }
  const action = e.target.closest("[data-action='settings']");
  if (action) openSettings();
});

/* ---------- Tombol overlay ---------- */
$("#appClose").addEventListener("click", () => closeOverlay(el.appOverlay));
$("#guideClose").addEventListener("click", () => closeOverlay(el.guideOverlay));
$("#btnGuide").addEventListener("click", () => openOverlay(el.guideOverlay));
$("#btnRestart").addEventListener("click", () => {
  Object.assign(state, JSON.parse(JSON.stringify(DEFAULT_STATE)));
  apply();
  el.scrollArea.scrollTop = 0;
  toast("Pengaturan di-reset");
});

/* ---------- Widget musik (demo) ---------- */
let playing = false;
$("#musicPlay").addEventListener("click", () => {
  playing = !playing;
  $("#musicPlay").textContent = playing ? "⏸" : "▶";
  toast(playing ? "Memutar musik" : "Musik dijeda");
});

/* ---------- Swipe gesture: notif dismiss / app row / search ---------- */
(function setupSwipes() {
  let startX = 0, startY = 0, target = null, axis = null;

  document.addEventListener("pointerdown", (e) => {
    if (e.button > 0) return;
    const notif = e.target.closest(".notif-pill[data-app][data-notif]");
    const row = e.target.closest(".app-row[data-app]");
    if (!notif && !row) return;
    target = notif || row;
    startX = e.clientX;
    startY = e.clientY;
    axis = null;
  }, true);

  document.addEventListener("pointermove", (e) => {
    if (!target) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (axis === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      axis = Math.abs(dx) > Math.abs(dy) * 1.2 ? "x" : "y";
    }
    if (axis !== "x") return;
    const notif = target.classList.contains("notif-pill");
    const shift = notif
      ? Math.min(Math.max(dx, -150), 0)
      : Math.max(Math.min(dx, 150), -150);
    target.style.transform = `translateX(${shift}px)`;
    target.style.opacity = String(1 - Math.abs(shift) / 340);
  }, true);

  const finish = (e, cancelled) => {
    if (!target) return;
    const dx = cancelled ? 0 : e.clientX - startX;
    const t = target;
    target = null;
    t.style.transform = "";
    t.style.opacity = "";
    if (cancelled || axis !== "x") { axis = null; return; }
    axis = null;

    if (t.classList.contains("notif-pill")) {
      if (dx < -70) {
        suppressClick = true;
        const app = APP_BY_NAME[t.dataset.app];
        const key = `${app.id}:${t.dataset.notif}`;
        state.dismissedNotifs = state.dismissedNotifs || [];
        if (!state.dismissedNotifs.includes(key)) state.dismissedNotifs.push(key);
        haptic(14);
        apply(true);
        toast("Notifikasi dihapus", "Undo", () => {
          state.dismissedNotifs = (state.dismissedNotifs || []).filter((k) => k !== key);
          apply(true);
          toast("Notifikasi dipulihkan");
        });
      }
      return;
    }

    const name = t.dataset.app;
    const app = APP_BY_NAME[name];
    if (!app) return;

    if (dx > 80) {
      suppressClick = true;
      state.favorites = state.favorites || [];
      const i = state.favorites.indexOf(name);
      if (i >= 0) toast(`${name} dihapus dari favorit`);
      else { state.favorites.push(name); toast(`${name} masuk favorit`); }
      haptic(12);
      apply(true);
    } else if (dx < -80) {
      suppressClick = true;
      state.hiddenApps = state.hiddenApps || [];
      if (!state.hiddenApps.includes(app.id)) state.hiddenApps.push(app.id);
      haptic(12);
      toast(`${name} disembunyikan`);
      apply(true);
    }
  };

  document.addEventListener("pointerup", (e) => finish(e, false), true);
  document.addEventListener("pointercancel", (e) => finish(e, true), true);
})();

/* Swipe ke atas dari puncak daftar → buka Search */
(function setupSwipeUpSearch() {
  const area = el.scrollArea;
  let y0 = null, t0 = 0;
  area.addEventListener("pointerdown", (e) => {
    y0 = e.clientY;
    t0 = Date.now();
  }, true);
  area.addEventListener("pointerup", (e) => {
    if (y0 === null) return;
    const dy = e.clientY - y0;
    const dur = Date.now() - t0;
    if (dy < -110 && dur < 550 && area.scrollTop <= 8) {
      haptic(10);
      openSearch();
    }
    y0 = null;
  }, true);
})();

/* ---------- Ripple feedback ---------- */
document.addEventListener("pointerdown", (e) => {
  const target = e.target.closest(
    ".app-row, .search-pill, .dock-item, .icon-btn, .ghost-btn, .primary-btn, .search-row, .fav-item"
  );
  if (!target) return;
  const rect = target.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 2;
  const ripple = document.createElement("span");
  ripple.className = "ripple";
  ripple.style.width = ripple.style.height = `${size}px`;
  ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
  ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
  target.appendChild(ripple);
  setTimeout(() => ripple.remove(), 600);
});

/* ---------- Apply semua ---------- */
function apply(skipSettings = false) {
  saveState();
  renderTheme();
  $("#dateLine").style.display = state.showCalendar === false ? "none" : "";
  $("#musicWidget").style.display = state.showMusic === false ? "none" : "";
  $("#batteryPct").style.display = state.showBattery ? "" : "none";
  renderFavorites();
  renderAppList();
  renderDock();
  renderAlphaIndex();
  renderWidgets();
  if (!skipSettings) renderSettings();
}

apply();
