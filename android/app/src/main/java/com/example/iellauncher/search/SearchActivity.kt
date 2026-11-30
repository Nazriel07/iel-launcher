package com.example.iellauncher.search

import android.os.Bundle
import android.view.View
import android.widget.EditText
import androidx.appcompat.app.AppCompatActivity
import androidx.core.widget.addTextChangedListener
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import com.example.iellauncher.AppDrawerAdapter
import com.example.iellauncher.R
import com.example.iellauncher.data.AppsRepository

/** Pencarian aplikasi (tap search pill di home screen). */
class SearchActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_search)

        val repo = AppsRepository(this)
        val apps = repo.loadApps()
        val adapter = AppDrawerAdapter(
            onAppClick = { app ->
                repo.launch(app)
                finish()
            },
            onAppLongClick = { }
        )

        findViewById<RecyclerView>(R.id.searchResults).apply {
            layoutManager = LinearLayoutManager(this@SearchActivity)
            this.adapter = adapter
        }

        adapter.submit(apps, emptyMap(), false)

        findViewById<EditText>(R.id.searchInput).addTextChangedListener { text ->
            val q = text.toString().trim()
            val results = if (q.isBlank()) apps else apps.filter { it.label.contains(q, ignoreCase = true) }
            adapter.submit(results, emptyMap(), false)
        }

        findViewById<View>(R.id.searchClose).setOnClickListener { finish() }
    }
}
