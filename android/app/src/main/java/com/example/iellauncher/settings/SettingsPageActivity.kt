package com.example.iellauncher.settings

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.provider.Settings
import android.view.View
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import com.example.iellauncher.LauncherActivity
import com.example.iellauncher.R
import com.example.iellauncher.data.PreferencesManager
import com.example.iellauncher.notifications.NotificationRepository

/** Halaman settings generik yang dirender dari [SettingsData]. */
class SettingsPageActivity : AppCompatActivity() {

    private lateinit var prefs: PreferencesManager
    private lateinit var adapter: SettingAdapter
    private lateinit var pageKey: String

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_settings_page)

        prefs = PreferencesManager(this)
        pageKey = intent.getStringExtra(SettingsActivity.EXTRA_PAGE) ?: "productivity"

        val (title, items) = SettingsData.get(pageKey)
        findViewById<TextView>(R.id.pageTitle).text = title

        adapter = SettingAdapter(items, prefs) { handleRow(it) }
        findViewById<RecyclerView>(R.id.pageRecycler).apply {
            layoutManager = LinearLayoutManager(this@SettingsPageActivity)
            this.adapter = this@SettingsPageActivity.adapter
        }
        findViewById<View>(R.id.pageBack).setOnClickListener { finish() }
    }

    private fun handleRow(row: SettingItem.Row) {
        when (row.kind) {
            SettingItem.Kind.TOGGLE -> {
                val next = !SettingsData.isOn(prefs, row)
                when (row.value) {
                    "theme_dark" -> prefs.theme = if (next) "dark" else "light"
                    "show_notif" -> prefs.showNotifications = next
                    "show_index" -> prefs.showAlphaIndex = next
                    else -> prefs.setBool(row.value, next)
                }
                adapter.notifyDataSetChanged()
            }
            SettingItem.Kind.LINK -> openPage(row.value)
            SettingItem.Kind.ACTION -> handleAction(row.value)
        }
    }

    private fun openPage(page: String) {
        startActivity(
            Intent(this, SettingsPageActivity::class.java)
                .putExtra(SettingsActivity.EXTRA_PAGE, page)
        )
    }

    private fun handleAction(action: String) {
        when (action) {
            "community", "about" -> openPage(action)
            "guide" -> toast("Tap-tahan app untuk menu · geser indeks A–Z untuk lompat")
            "share" -> runCatching {
                startActivity(
                    Intent.createChooser(
                        Intent(Intent.ACTION_SEND).apply {
                            type = "text/plain"
                            putExtra(Intent.EXTRA_TEXT, "Iel Launcher — 100% free, no Pro")
                        },
                        "Bagikan Iel Launcher"
                    )
                )
            }
            "default_launcher" -> runCatching { startActivity(Intent(Settings.ACTION_HOME_SETTINGS)) }
            "uninstall" -> runCatching {
                startActivity(Intent(Intent.ACTION_DELETE, Uri.parse("package:$packageName")))
            }
            "restart" -> {
                finishAffinity()
                startActivity(Intent(this, LauncherActivity::class.java))
            }
            "wallpaper" -> {
                val next = (prefs.intValue("wallpaper") + 1) % 5
                prefs.setInt("wallpaper", next)
                toast("Wallpaper ${next + 1}/5")
            }
            "accent" -> {
                val next = (prefs.intValue("accent") + 1) % 5
                prefs.setInt("accent", next)
                toast("Warna aksen ${next + 1}/5")
            }
            "icon_size" -> {
                val sizes = listOf(40, 44, 48, 52, 56)
                val idx = (sizes.indexOf(prefs.intValue("icon_size", 44)) + 1) % sizes.size
                prefs.setInt("icon_size", sizes[idx])
                toast("Ukuran ikon ${sizes[idx]}dp")
            }
            "link" -> toast("Link komunitas belum dikonfigurasi")
            "backup" -> toast("Backup belum tersedia di versi native")
            "restore_notifs" -> {
                val n = NotificationRepository.restoreAllDismissed()
                toast(if (n > 0) "$n notifikasi dipulihkan" else "Tidak ada notifikasi yang dihapus")
            }
            "version", "app_info" -> toast("Iel Launcher 1.0.0")
            "licenses" -> toast("MIT License — bebas dipakai")
            "info", "changelog", "community_themes", "request", "bug", "support",
            "calendar", "music_apps", "smart_search", "custom_widget", "move_widget",
            "credits" -> toast("$action — demo")
            else -> toast("$action — demo")
        }
    }

    private fun toast(msg: String) {
        Toast.makeText(this, msg, Toast.LENGTH_SHORT).show()
    }
}
