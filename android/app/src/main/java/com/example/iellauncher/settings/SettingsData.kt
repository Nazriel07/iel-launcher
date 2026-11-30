package com.example.iellauncher.settings

import com.example.iellauncher.data.PreferencesManager

/** Definisi baris untuk halaman settings generik. */
sealed class SettingItem {
    data class Section(val title: String) : SettingItem()
    data class Row(
        val icon: String,
        val title: String,
        val sub: String,
        val kind: Kind,
        val value: String,
        val defaultOn: Boolean = false,
    ) : SettingItem()

    enum class Kind { TOGGLE, LINK, ACTION }
}

/** Katalog halaman settings — full free, tanpa Pro. */
object SettingsData {

    private fun s(title: String) = SettingItem.Section(title)
    private fun t(i: String, ti: String, sub: String, key: String) =
        SettingItem.Row(i, ti, sub, SettingItem.Kind.TOGGLE, key)
    private fun p(i: String, ti: String, sub: String, page: String) =
        SettingItem.Row(i, ti, sub, SettingItem.Kind.LINK, page)
    private fun a(i: String, ti: String, sub: String, action: String) =
        SettingItem.Row(i, ti, sub, SettingItem.Kind.ACTION, action)

    private val trueKeys = setOf(
        "show_notif", "show_calendar", "show_widgets", "show_music", "show_index", "haptic"
    )

    fun isOn(prefs: PreferencesManager, row: SettingItem.Row): Boolean = when (row.value) {
        "theme_dark" -> prefs.theme == "dark"
        "show_notif" -> prefs.showNotifications
        "show_index" -> prefs.showAlphaIndex
        else -> prefs.bool(row.value, row.value in trueKeys)
    }

    fun get(page: String): Pair<String, List<SettingItem>> = when (page) {
        "productivity" -> "Productivity" to listOf(
            s("Instant Access"),
            t("💬", "Home Screen Notifications", "Read and reply to messages right from your home screen", "show_notif"),
            a("📅", "Calendar Agenda", "Open your calendar agenda by tapping the date", "calendar"),
            t("🗓️", "Calendar Preview", "See upcoming events on your home screen", "show_calendar"),
            t("⛅", "Weather Forecast", "See the full forecast by tapping the current weather", "show_widgets"),
            t("▶️", "Media Player", "Control music and videos from your home screen", "show_music"),
            a("🎵", "Music Apps", "Show music apps when connecting headphones or speakers", "music_apps"),
            s("Digital Wellbeing"),
            t("⏱️", "Usage Breaker", "Get reminders to take breaks", "usage_breaker"),
            t("🔔", "Notification Summary", "Bundle notifications to reduce distractions", "notif_summary"),
            s("App Organization"),
            p("🙈", "Hide Apps", "Hide apps from your app list", "hiddenApps"),
            p("📁", "Folders & Pop-Ups", "Group apps to keep your app list tidy", "folders"),
            t("✨", "Suggest Often-Used Apps", "Directly access often-used apps from your favorites", "suggest_apps"),
            t("🕒", "Sort App List by Usage", "Prioritize most-used apps for each letter", "sort_by_usage"),
            s("Smart Search"),
            a("🔍", "Smart Search", "Apps, contacts, and web in one place", "smart_search"),
            s("Shortcuts & Gestures"),
            t("ⓘ", "Iel Button", "Run quick actions from your home screen", "show_index"),
            t("🔒", "Quick Lock", "Double-tap the alphabet to lock your phone", "quick_lock"),
            s("Advanced"),
            a("🗣️", "Add Custom Widget", "Add a third-party widget", "custom_widget"),
            a("↕️", "Move Widget", "Rearrange your widgets", "move_widget"),
            t("🔋", "Show Battery Percentage", "Show battery number in status bar", "show_battery"),
            t("🔄", "Allow Home Screen Rotation", "When device is rotated", "rotation"),
            t("📳", "Allow Haptic Feedback", "Follow system", "haptic"),
        )

        "themes" -> "Themes" to listOf(
            p("➕", "Create Theme", "Build a new theme from scratch", "themeEditor"),
            p("✏️", "Edit Current Theme", "Fine-tune your setup", "themeEditor"),
            p("📂", "My Themes", "Your custom creations", "themeEditor"),
            p("🎨", "Ready-Made Themes", "Pick from handcrafted themes", "themeEditor"),
            a("❤️", "Community Themes", "Discover themes made by the community", "community_themes"),
        )

        "themeEditor" -> "Edit Theme" to listOf(
            s("Tampilan"),
            t("🌙", "Tema gelap", "Aktifkan tema gelap", "theme_dark"),
            a("🖼️", "Wallpaper", "Ganti gradient wallpaper", "wallpaper"),
            a("🎨", "Warna aksen", "Ganti warna aksen", "accent"),
            a("🔠", "Ukuran ikon", "Atur ukuran ikon aplikasi", "icon_size"),
        )

        "about" -> "About Iel" to listOf(
            a("💙", "Iel Launcher", "100% free — no Pro version, no paywall, no ads", "about"),
            a("🏷️", "Version", "1.0.0", "version"),
            a("📄", "Open source licenses", "MIT License", "licenses"),
        )

        "help" -> "Help & Feedback" to listOf(
            a("📖", "How-To's", "Learn how to use Iel Launcher's features", "guide"),
            a("👋", "Ask our community", "Join our community for assistance and tips", "community"),
            a("💙", "No Pro version", "Everything is free — no premium membership", "about"),
            a("💡", "Request a feature", "Do you have an idea for Iel Launcher?", "request"),
            a("🐛", "Report a bug", "Is something not working as it should?", "bug"),
            s("Do you need help with something else?"),
            a("❓", "Help Page", "Read documented features and design philosophy", "guide"),
            a("✉️", "Contact our support", "Get in touch for complex issues", "support"),
        )

        "community" -> "Community" to listOf(
            a("💬", "Discord", "Request features, ask for help, or just chat", "link"),
            a("𝕏", "X", "Get the latest news and updates", "link"),
            a("📝", "Medium", "Read our blog", "link"),
            a("✈️", "Telegram", "Join the discussion group", "link"),
            a("📸", "Instagram", "Follow us for updates", "link"),
            a("🟠", "Reddit", "Visit the subreddit", "link"),
            a("🎁", "Share Iel Launcher", "Invite a friend — 100% free", "share"),
            a("⭐", "Rate Us", "Leave a rating", "link"),
            a("🌐", "Help Translate", "Help localize Iel Launcher", "link"),
            a("🏆", "Credits", "People who made this possible", "credits"),
            a("📰", "Press kit", "Media resources", "link"),
        )

        "advanced" -> "Advanced" to listOf(
            a("ⓘ", "App Info", "Version 1.0.0", "app_info"),
            a("💾", "Backup & Restore", "Export or import your settings", "backup"),
            a("↩️", "Restore Notifikasi", "Pulihkan notifikasi yang di-swipe", "restore_notifs"),
            a("📜", "Changelog", "See what's new", "changelog"),
            a("🏠", "Change Default Launcher", "Set Iel as your home screen", "default_launcher"),
            a("🗑️", "Uninstall launcher", "Remove Iel Launcher", "uninstall"),
            a("🔁", "Restart Iel Launcher", "Turn it off and on again", "restart"),
            a("🔒", "Privacy Policy", "How your data is handled", "info"),
            a("📄", "Terms of Service", "Terms and conditions", "info"),
            a("⚙️", "Privacy Settings", "Manage your preferences", "info"),
            a("📚", "Open source licenses", "MIT License", "licenses"),
        )

        "hiddenApps" -> "Hide Apps" to listOf(
            a("✅", "Kelola dari long-press", "Tap-tahan app → Hide app", "info")
        )

        "folders" -> "Folders & Pop-Ups" to listOf(
            a("📁", "Kelola dari long-press", "Tap-tahan app → Add to Folder", "info")
        )

        else -> "Iel Settings" to emptyList()
    }
}
