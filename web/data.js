/* ============================================================
   data.js — Data aplikasi & notifikasi untuk prototype
   Iel Launcher
   ============================================================ */

const RAW_APPS = [
  { name: "Actions", icon: "⚡", color: "#5E97F6", category: "tools" },
  { name: "Agar.io", icon: "🟢", color: "#66BB6A", category: "games" },
  { name: "Alarm Clock", icon: "⏰", color: "#37474F", category: "tools" },
  { name: "Amazon", icon: "📦", color: "#FF9900", category: "shopping" },
  { name: "Ampere", icon: "🔋", color: "#EF5350", category: "tools" },
  { name: "Android Auto", icon: "🚗", color: "#3DDC84", category: "tools" },
  { name: "AntiDuplicated", icon: "🧹", color: "#7E57C2", category: "tools" },
  { name: "B612", icon: "🐱", color: "#FF80AB", category: "photo" },
  { name: "Banking", icon: "🏦", color: "#2E7D32", category: "finance" },
  { name: "Bluetooth", icon: "🔵", color: "#2196F3", category: "system" },
  { name: "Buku", icon: "📖", color: "#8D6E63", category: "reading" },
  { name: "Calculator", icon: "🧮", color: "#616161", category: "tools" },
  { name: "Calendar", icon: "📅", color: "#4285F4", category: "tools" },
  { name: "Camera", icon: "📷", color: "#455A64", category: "system" },
  { name: "Clock", icon: "🕐", color: "#263238", category: "system" },
  { name: "Contacts", icon: "👤", color: "#1E88E5", category: "system" },
  { name: "Drive", icon: "🗂️", color: "#0F9D58", category: "productivity" },
  { name: "Dropbox", icon: "📥", color: "#0061FF", category: "productivity" },
  { name: "Duolingo", icon: "🦉", color: "#58CC02", category: "education" },
  { name: "E-mail", icon: "✉️", color: "#EA4335", category: "communication" },
  { name: "Feedly", icon: "📰", color: "#2BB24C", category: "reading" },
  { name: "Files", icon: "📁", color: "#5C6BC0", category: "tools" },
  { name: "Firefox", icon: "🦊", color: "#FF7139", category: "browser" },
  { name: "Gallery", icon: "🖼️", color: "#EC407A", category: "photo" },
  { name: "Gmail", icon: "📧", color: "#EA4335", category: "communication" },
  { name: "Google", icon: "🔍", color: "#4285F4", category: "browser" },
  { name: "Google Maps", icon: "🗺️", color: "#34A853", category: "navigation" },
  { name: "Google Photos", icon: "🌄", color: "#E040FB", category: "photo" },
  { name: "Instagram", icon: "📸", color: "#E1306C", category: "social" },
  { name: "Kamus", icon: "📕", color: "#D32F2F", category: "education" },
  { name: "Keep Notes", icon: "📝", color: "#F9AB00", category: "productivity" },
  { name: "Keyboard", icon: "⌨️", color: "#546E7A", category: "system" },
  { name: "LinkedIn", icon: "💼", color: "#0A66C2", category: "social" },
  { name: "Messages", icon: "💬", color: "#4CAF50", category: "communication" },
  { name: "Music", icon: "🎵", color: "#AB47BC", category: "media" },
  { name: "Netflix", icon: "🎬", color: "#E50914", category: "media" },
  { name: "Notes", icon: "🗒️", color: "#FFCA28", category: "productivity" },
  { name: "Phone", icon: "📞", color: "#43A047", category: "system" },
  { name: "Play Store", icon: "▶️", color: "#41B883", category: "system" },
  { name: "Podcast", icon: "🎧", color: "#8E24AA", category: "media" },
  { name: "Reddit", icon: "👽", color: "#FF4500", category: "social" },
  { name: "Settings", icon: "⚙️", color: "#607D8B", category: "system" },
  { name: "Spotify", icon: "🎶", color: "#1DB954", category: "media" },
  { name: "Telegram", icon: "✈️", color: "#26A5E4", category: "communication" },
  { name: "TikTok", icon: "🎵", color: "#010101", category: "social" },
  { name: "Todoist", icon: "✅", color: "#E44332", category: "productivity" },
  { name: "Twitter", icon: "🐦", color: "#1DA1F2", category: "social" },
  { name: "Weather", icon: "⛅", color: "#29B6F6", category: "tools" },
  { name: "WhatsApp", icon: "💬", color: "#25D366", category: "communication" },
  { name: "Wi-Fi", icon: "📶", color: "#3F51B5", category: "system" },
  { name: "YouTube", icon: "▶️", color: "#FF0033", category: "media" },
  { name: "Zeit", icon: "⏱️", color: "#455A64", category: "tools" },
];

/* Notifikasi yang "masuk" ke app tertentu */
const NOTIFICATIONS = {
  WhatsApp: [
    { title: "Rina", text: "Oke, ketemu jam 3 ya 👍", time: "2m", color: "#25D366" },
    { title: "Grup Keluarga", text: "Budi: Foto liburan 📷", time: "18m", color: "#25D366" },
  ],
  Gmail: [
    { title: "Google", text: "Laporan aktivitas akun kamu", time: "1h", color: "#EA4335" },
  ],
  Instagram: [
    { title: "andi_99", text: "menyukai fotomu.", time: "24m", color: "#E1306C" },
  ],
  Telegram: [
    { title: "Dev Channel", text: "Update versi 10.2 sudah rilis", time: "3h", color: "#26A5E4" },
  ],
  Messages: [
    { title: "Operator", text: "Pulsa kamu 12.500", time: "5h", color: "#4CAF50" },
  ],
};

/* App yang masuk ke baris favorit */
const FAVORITES = ["Phone", "Messages", "WhatsApp", "Camera", "Music"];

/* Dock bawah (quick bar) */
const DOCK = ["Phone", "Messages", "Google Maps", "Settings"];

/* App yang dikelompokkan ke folder */
const FOLDERS = {
  "Google": ["Google", "Drive", "Gmail", "Google Maps", "Google Photos"],
  "Sosial": ["Instagram", "Twitter", "Reddit", "TikTok", "LinkedIn"],
};

/* Widget kecil di bawah daftar app */
const WIDGETS = {
  music: { title: "Midnight City", artist: "M83", progress: 0.42 },
  weather: { temp: "29°", city: "Jakarta", icon: "⛅" },
};

/* Daftar wallpaper (gradient) */
const WALLPAPERS = [
  { name: "Aurora", css: "linear-gradient(160deg, #0f2027 0%, #203a43 45%, #2c5364 100%)" },
  { name: "Sunset", css: "linear-gradient(160deg, #42275a 0%, #734b6d 50%, #b06ab3 100%)" },
  { name: "Ocean", css: "linear-gradient(160deg, #0a192f 0%, #123c69 50%, #1b6ca8 100%)" },
  { name: "Forest", css: "linear-gradient(160deg, #134e5e 0%, #357a62 50%, #71b280 100%)" },
  { name: "Mono", css: "linear-gradient(160deg, #232526 0%, #414345 100%)" },
];

/* Theme warna aksen */
const ACCENTS = [
  { name: "Biru", color: "#4C8BF5" },
  { name: "Ungu", color: "#9B6DFF" },
  { name: "Hijau", color: "#1DB954" },
  { name: "Merah", color: "#EA4335" },
  { name: "Orange", color: "#FF9800" },
];

/* Bangun dictionary app by name + normalkan notifikasi */
const APPS = RAW_APPS.map((app) => ({
  ...app,
  id: app.name.toLowerCase().replace(/[^a-z0-9]/g, "-"),
  notifications: NOTIFICATIONS[app.name] || [],
  favorite: FAVORITES.includes(app.name),
  docked: DOCK.includes(app.name),
  folder: Object.keys(FOLDERS).find((f) => FOLDERS[f].includes(app.name)) || null,
}));

const APP_BY_NAME = Object.fromEntries(APPS.map((a) => [a.name, a]));
