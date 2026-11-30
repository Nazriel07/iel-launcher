package com.example.iellauncher.settings

import android.content.Intent
import android.os.Bundle
import android.view.View
import androidx.appcompat.app.AppCompatActivity
import com.example.iellauncher.R

/**
 * Halaman utama Settings — menyerupai struktur Iel Settings (full free,
 * tanpa menu Pro / paywall).
 */
class SettingsActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_settings)

        bind(R.id.navProductivity, "productivity")
        bind(R.id.navThemes, "themes")
        bind(R.id.navAbout, "about")
        bind(R.id.navHelp, "help")
        bind(R.id.navCommunity, "community")
        bind(R.id.navAdvanced, "advanced")
    }

    private fun bind(id: Int, page: String) {
        findViewById<View>(id).setOnClickListener {
            startActivity(
                Intent(this, SettingsPageActivity::class.java).putExtra(EXTRA_PAGE, page)
            )
        }
    }

    companion object {
        const val EXTRA_PAGE = "page"
    }
}
