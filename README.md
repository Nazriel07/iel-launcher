# Iel Launcher

![Iel Launcher icon](assets/iel-launcher-icon.png)

Launcher home screen minimalis untuk Android, dibuat dalam dua bentuk:

1. **`web/`** — prototype interaktif (HTML/CSS/JS murni), bisa langsung dibuka di browser.
2. **`android/`** — struktur proyek Android native (Kotlin + Gradle) sebagai dasar aplikasi launcher sungguhan.

---

## 📲 Cara pasang di HP (Android)

### Opsi 0 — Download langsung (paling gampang, tanpa nunggu CI)
https://github.com/Nazriel07/iel-launcher/raw/main/downloads/iel-launcher-v1.0.0-debug.apk

File APK juga tersimpan di folder `downloads/` di repo. Buka link itu di Chrome HP → download → install (izinkan *unknown sources*).

### Opsi 1 — Download APK dari tab Releases (paling gampang)
1. Buka repo → tab **Releases** → pilih release terbaru (`v1.0.0`)
2. Download **`iel-launcher-v1.0.0-debug.apk`** → tap untuk install
3. Release dibuat otomatis lewat workflow `.github/workflows/release.yml` saat ada tag `v*`

Untuk bikin release baru:
```bash
git tag v1.0.0
git push origin v1.0.0
```
Lalu tunggu workflow **Release APK** selesai di tab Actions.

### Opsi 2 — Download APK dari GitHub Actions artifacts
1. Buka repo → tab **Actions**
2. Pilih workflow **Build APK** → klik run teratas (yang sudah hijau ✓)
3. Di bawah *Artifacts*, download **`iel-launcher-debug`** (file .zip)
4. Ekstrak di HP, dapat `app-debug.apk` → tap untuk install
5. Kalau diminta, izinkan **Install from unknown sources / Install aplikasi dari sumber tidak dikenal**

### Opsi 3 — Build sendiri pakai Android Studio
1. Buka folder `android/` di Android Studio (JDK 17, SDK 35)
2. **Build → Build Bundle(s)/APK(s) → Build APK(s)**
3. APK ada di `android/app/build/outputs/apk/debug/app-debug.apk`, lalu pindahkan ke HP dan install

### Setelah terpasang
- Tekan tombol **Home** → pilih **Iel Launcher** sebagai launcher default
- Buka Iel Settings → tombol **Aktifkan akses notifikasi** → izinkan (biar notifikasi inline muncul)
- OEM (Xiaomi/Samsung/Oppo): izinkan autostart / matikan optimasi baterai untuk launcher ini

> Catatan: APK dari Actions adalah **debug build**, belum signed untuk Play Store. Untuk distribution publik, generate signed APK/Bundle via Android Studio.

Prototype web juga bisa dibuka langsung di browser HP lewat GitHub Pages (repo → Settings → Pages → branch `main` / root), tapi itu bukan launcher sungguhan.

---

## A. Menjalankan prototype web

Cukup buka `web/index.html` di browser. Alternatif pakai server lokal:

```bash
cd web
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

### Fitur yang bisa dicoba
- Daftar aplikasi alphabetis + indeks **A–Z** (tap / drag untuk lompat cepat)
- Notifikasi inline di bawah nama aplikasi (tap untuk membaca)
- **Menu long-press** (tap-tahan ~0,5 detik): Edit Favorites, Add to Folder, Uninstall (simulasi), More → Hide/App info, dan Iel Settings
- Baris **favorit** dan **dock** bawah
- **Search overlay** (tap pill “Cari aplikasi…”)
- **Iel Settings** berhalaman: home menu (Productivity / Themes / About Iel / Help & Feedback / Community / Advanced) dengan badge **100% FREE · NO PRO · NO ADS**, plus halaman theme editor (tema, wallpaper, aksen, ukuran ikon), backup/restore JSON, dan toggle yang benar-benar berfungsi
- Folders (tap 📁 untuk expand), widget musik & cuaca, toast, panduan
- Gestur: tarik handle atas ke bawah → pengaturan
- State tersimpan di `localStorage` (tombol **Reset** mengembalikan default)

---

## B. Membuka proyek Android

> Mesin pengembangan saat ini tidak punya Android SDK / Java, jadi tidak bisa di-build di sini.
> Buka folder `android/` dengan **Android Studio** (minimum JDK 17, Android SDK 35),
> lalu Sync Gradle dan jalankan ke emulator/perangkat.

### Struktur penting

```
android/app/src/main/
├── AndroidManifest.xml                 # HOME intent-filter + NotificationListenerService
├── java/com/example/iellauncher/
│   ├── LauncherActivity.kt             # home screen ( RecyclerView + favorit + dock + gestur )
│   ├── AppDrawerAdapter.kt             # baris app + notifikasi inline (sealed DrawerItem)
│   ├── data/
│   │   ├── AppsRepository.kt           # query PackageManager & launch app
│   │   └── PreferencesManager.kt       # SharedPreferences (tema, favorit, dock, folder, hidden)
│   ├── model/
│   │   ├── AppInfo.kt
│   │   └── NotifInfo.kt
│   ├── notifications/
│   │   ├── LauncherNotificationService.kt  # baca notifikasi sistem
│   │   └── NotificationRepository.kt       # StateFlow notifikasi per package
│   ├── search/SearchActivity.kt
│   ├── settings/
│   │   ├── SettingsActivity.kt          # home menu settings
│   │   ├── SettingsPageActivity.kt      # halaman generik (data-driven)
│   │   ├── SettingsData.kt              # katalog baris per halaman
│   │   └── SettingAdapter.kt
│   ├── menu/AppMenuBottomSheet.kt       # menu long-press (bottom sheet)
│   └── view/AlphaIndexView.kt          # custom view indeks A–Z (touch + haptic)
└── res/
    ├── layout/  (activity_launcher, item_app, item_notification, item_favorite, activity_search, activity_settings)
    ├── values/  (colors, strings, themes)
    ├── drawable/ (wallpaper_gradient, bg_pill, bg_notif, bg_panel, ic_launcher)
    └── anim/    (item_slide_in, slide_in_up, slide_out_down, fade_in, fade_out)
```

### Catatan penting sebelum dipakai sebagai launcher
- Setelah install, tekan **Home** → pilih **Iel Launcher** sebagai default.
- Aktifkan **akses notifikasi**: Settings → tombol *“Aktifkan akses notifikasi”* → izinkan aplikasi ini. Tanpa itu, notifikasi inline tidak muncul.
- Beberapa OEM (Xiaomi/Samsung/Oppo) membatasi launcher pihak ketiga; mungkin perlu mengizinkan autostart / mematikan optimasi baterai.
- Fitur folder di native masih berupa label chip pada baris app (assign folder lewat `PreferencesManager.assignFolder`). Web prototype sudah punya folder expandable.

---

## Gesture yang didukung

| Gesture | Web | Android |
|---|---|---|
| Geser notifikasi ke kiri → dismiss + **Undo** | ✅ (toast tombol Undo) | ✅ (Snackbar "Undo" + `NotificationRepository.dismiss`) |
| Restore semua notifikasi yang dihapus | ✅ (Settings → Advanced) | ✅ (Settings → Advanced) |
| Geser baris app ke kanan → favorit | ✅ | ✅ (`ItemTouchHelper`, RIGHT) |
| Geser baris app ke kiri → hide | ✅ | ✅ (`ItemTouchHelper`, LEFT) |
| Swipe ke atas dari puncak daftar → Search | ✅ | ✅ |
| Tarik ke bawah → Settings | ✅ | ✅ |
| Tap-tahan app → menu bottom sheet | ✅ | ✅ |
| Drag/tap indeks A–Z + double-tap Quick Lock | ✅ | ✅ |

---

## Animasi yang ditambahkan

**Web:** entrance baris bertahap (stagger), notifikasi slide-in + overshoot, badge "pop", detak jam saat menit berubah, cahaya wallpaper bergerak, widget mengambang + shimmer progress, folder expand/collapse halus, ripple saat sentuh, parallax widget atas saat scroll, serta transisi overlay (slide/fade/scale) — otomatis dinonaktifkan jika sistem meminta *reduced motion*.

**Android:** `@anim/item_slide_in` + stagger untuk RecyclerView, transisi activity slide-up/fade (`PopupWindowAnimation`), dan ripple bawaan `selectableItemBackground` pada baris app/favorit.

---

## Perbedaan prototype vs native

| Fitur | Web | Android native |
|---|---|---|
| Daftar app alphabetis | ✅ (data dummy) | ✅ (app sungguhan dari PackageManager) |
| Notifikasi inline | ✅ (dummy) | ✅ (NotificationListenerService) |
| Indeks A–Z | ✅ | ✅ (custom View + haptic) |
| Search | ✅ | ✅ |
| Menu long-press app | ✅ (bottom sheet) | ✅ (BottomSheetDialogFragment) |
| Favorit / dock | ✅ | ✅ (edit lewat long-press / prefs) |
| Tema & wallpaper | ✅ (banyak pilihan) | ✅ (tema gelap/terang + wallpaper gradient) |
| Folder expandable | ✅ | ⚠️ label chip saja |
| Widget | ✅ (demo) | ❌ belum ada |
| Build & jalankan | Langsung di browser | Butuh Android Studio |

---

## Logo / Icon

- `assets/iel-launcher-icon.png` — icon utama 1024×1024 (dua kelopak biru di atas background gelap)
- `web/favicon.svg` + `web/favicon.png` — favicon untuk prototype web
- `android/app/src/main/res/mipmap-*/` — launcher icon untuk semua densitas ( tersedia juga versi bulat `ic_launcher_round.png`)
- `android/app/src/main/res/drawable/ic_iel_logo.xml` — versi vektor untuk dipakai di UI (halaman Settings)

---

## Lisensi

Bebas dipakai untuk belajar / eksperimen.
