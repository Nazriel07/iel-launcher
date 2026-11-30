package com.example.iellauncher

import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.MotionEvent
import android.view.View
import android.view.animation.AnimationUtils
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.recyclerview.widget.ItemTouchHelper
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.drawable.ColorDrawable
import com.example.iellauncher.data.AppsRepository
import com.example.iellauncher.data.PreferencesManager
import com.example.iellauncher.menu.AppMenuBottomSheet
import com.example.iellauncher.model.AppInfo
import com.example.iellauncher.notifications.NotificationRepository
import com.example.iellauncher.search.SearchActivity
import com.example.iellauncher.settings.SettingsActivity
import com.example.iellauncher.view.AlphaIndexView
import com.google.android.material.snackbar.Snackbar
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * Home screen Iel Launcher: daftar aplikasi alphabetis, notifikasi inline,
 * favorit, dock, dan indeks A–Z.
 */
class LauncherActivity : AppCompatActivity() {

    private lateinit var repo: AppsRepository
    private lateinit var prefs: PreferencesManager
    private lateinit var adapter: AppDrawerAdapter
    private lateinit var recyclerView: RecyclerView
    private lateinit var alphaIndex: AlphaIndexView

    private var apps: List<AppInfo> = emptyList()
    private var touchStartY = 0f

    private val handler = Handler(Looper.getMainLooper())
    private val clockTick = object : Runnable {
        override fun run() {
            val now = Date()
            findViewById<TextView>(R.id.clockText).text =
                SimpleDateFormat("HH:mm", Locale.getDefault()).format(now)
            findViewById<TextView>(R.id.dateText).text =
                SimpleDateFormat("EEEE, d MMMM yyyy", Locale.getDefault()).format(now)
            handler.postDelayed(this, 30_000L)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_launcher)

        repo = AppsRepository(this)
        prefs = PreferencesManager(this)

        adapter = AppDrawerAdapter(
            onAppClick = { app -> repo.launch(app) },
            onAppLongClick = { app -> showAppMenu(app) }
        )
        recyclerView = findViewById(R.id.appRecyclerView)
        recyclerView.layoutManager = LinearLayoutManager(this)
        recyclerView.adapter = adapter

        alphaIndex = findViewById(R.id.alphaIndex)
        alphaIndex.visibility = if (prefs.showAlphaIndex) View.VISIBLE else View.GONE

        loadApps()
        animateListEntrance()
        setupListeners()
        setupNotificationObserver()
        setupSwipeDownGesture()
        setupSwipeGestures()

        handler.post(clockTick)
    }

    override fun onResume() {
        super.onResume()
        // Preferensi bisa berubah dari SettingsActivity
        loadApps()
        alphaIndex.visibility = if (prefs.showAlphaIndex) View.VISIBLE else View.GONE
    }

    override fun onDestroy() {
        handler.removeCallbacks(clockTick)
        super.onDestroy()
    }

    private fun loadApps() {
        apps = repo.loadApps()
        adapter.submit(apps, NotificationRepository.notifications.value, prefs.showNotifications)
        alphaIndex.letters = apps.map { it.initial }.distinct().sorted()
        alphaIndex.onLetterClicked = { letter ->
            val pos = adapter.firstPositionOf(letter)
            if (pos >= 0) {
                (recyclerView.layoutManager as LinearLayoutManager)
                    .scrollToPositionWithOffset(pos, 0)
            }
        }
        renderFavorites()
        renderDock()
    }

    private fun renderFavorites() {
        val row = findViewById<LinearLayout>(R.id.favoritesRow)
        row.removeAllViews()
        row.visibility = if (prefs.showFavorites) View.VISIBLE else View.GONE

        apps.filter { it.isFavorite }.take(6).forEach { app ->
            val view = layoutInflater.inflate(R.layout.item_favorite, row, false)
            view.findViewById<ImageView>(R.id.favIcon).setImageDrawable(app.icon)
            view.findViewById<TextView>(R.id.favName).text = app.label
            view.setOnClickListener { repo.launch(app) }
            view.setOnLongClickListener {
                showAppMenu(app)
                true
            }
            row.addView(view)
        }
    }

    private fun renderDock() {
        val row = findViewById<LinearLayout>(R.id.dockRow)
        row.removeAllViews()

        apps.filter { it.isDocked }.take(4).forEach { app ->
            val view = layoutInflater.inflate(R.layout.item_favorite, row, false)
            view.findViewById<ImageView>(R.id.favIcon).setImageDrawable(app.icon)
            view.findViewById<TextView>(R.id.favName).visibility = View.GONE
            view.setOnClickListener { repo.launch(app) }
            row.addView(view)
        }
    }

    private fun setupListeners() {
        findViewById<View>(R.id.searchButton).setOnClickListener {
            startActivity(Intent(this, SearchActivity::class.java))
        }
        findViewById<View>(R.id.settingsButton).setOnClickListener {
            startActivity(Intent(this, SettingsActivity::class.java))
        }

        recyclerView.addOnScrollListener(object : RecyclerView.OnScrollListener() {
            override fun onScrolled(rv: RecyclerView, dx: Int, dy: Int) {
                val lm = rv.layoutManager as? LinearLayoutManager ?: return
                val first = lm.findFirstVisibleItemPosition()
                adapter.initialAt(first)?.let { alphaIndex.activeLetter = it }
            }
        })
    }

    /** Menu bottom-sheet saat aplikasi di-tap-tahan. */
    private fun showAppMenu(app: AppInfo) {
        AppMenuBottomSheet(app) { loadApps() }
            .show(supportFragmentManager, "AppMenu")
    }

    /** Entrance bertahap untuk baris yang terlihat saat home screen pertama tampil. */
    private fun animateListEntrance() {
        recyclerView.post {
            val lm = recyclerView.layoutManager as? LinearLayoutManager ?: return@post
            val first = lm.findFirstVisibleItemPosition()
            val last = lm.findLastVisibleItemPosition()
            for (i in first..last) {
                val view = lm.getChildAt(i - first) ?: continue
                val anim = AnimationUtils.loadAnimation(this, R.anim.item_slide_in).apply {
                    startOffset = ((i - first) * 35L).coerceAtMost(300L)
                }
                view.startAnimation(anim)
            }
        }
    }

    private fun setupNotificationObserver() {
        lifecycleScope.launch {
            repeatOnLifecycle(Lifecycle.State.STARTED) {
                NotificationRepository.notifications.collect { map ->
                    adapter.submit(apps, map, prefs.showNotifications)
                }
            }
        }
    }

    /** Geser bawah → Settings; geser atas dari puncak daftar → Search. */
    private fun setupSwipeDownGesture() {
        findViewById<View>(R.id.root).setOnTouchListener { _, event ->
            when (event.actionMasked) {
                MotionEvent.ACTION_DOWN -> touchStartY = event.y
                MotionEvent.ACTION_UP -> {
                    val dy = event.y - touchStartY
                    when {
                        dy > 140f -> startActivity(Intent(this, SettingsActivity::class.java))
                        dy < -140f -> {
                            val lm = recyclerView.layoutManager as? LinearLayoutManager
                            if (lm != null && lm.findFirstVisibleItemPosition() == 0) {
                                startActivity(Intent(this, SearchActivity::class.java))
                            }
                        }
                    }
                }
            }
            false
        }
    }

    /** Swipe notifikasi = dismiss; swipe app kanan = favorit, kiri = hide. */
    private fun setupSwipeGestures() {
        val callback = object : ItemTouchHelper.SimpleCallback(
            0, ItemTouchHelper.LEFT or ItemTouchHelper.RIGHT
        ) {
            override fun onMove(
                rv: RecyclerView, vh: RecyclerView.ViewHolder, target: RecyclerView.ViewHolder
            ) = false

            override fun getSwipeDirs(rv: RecyclerView, vh: RecyclerView.ViewHolder): Int {
                val position = vh.bindingAdapterPosition
                return if (adapter.itemAt(position) is DrawerItem.NotifItem) {
                    ItemTouchHelper.LEFT
                } else {
                    ItemTouchHelper.LEFT or ItemTouchHelper.RIGHT
                }
            }

            override fun onSwiped(vh: RecyclerView.ViewHolder, direction: Int) {
                when (val item = adapter.itemAt(vh.bindingAdapterPosition)) {
                    is DrawerItem.NotifItem -> {
                        NotificationRepository.dismiss(item.notif)
                        Snackbar.make(
                            findViewById<View>(R.id.root),
                            "Notifikasi dihapus",
                            Snackbar.LENGTH_LONG
                        ).setAction("Undo") {
                            NotificationRepository.undoLastDismiss()
                        }.show()
                    }
                    is DrawerItem.AppItem -> {
                        val pkg = item.app.packageName
                        if (direction == ItemTouchHelper.RIGHT) {
                            prefs.toggleFavorite(pkg)
                            Toast.makeText(this@LauncherActivity, "Favorit diubah", Toast.LENGTH_SHORT).show()
                        } else {
                            prefs.toggleHidden(pkg)
                            Toast.makeText(this@LauncherActivity, "App disembunyikan", Toast.LENGTH_SHORT).show()
                        }
                        loadApps()
                    }
                    else -> Unit
                }
            }

            override fun onChildDraw(
                c: Canvas,
                rv: RecyclerView,
                vh: RecyclerView.ViewHolder,
                dX: Float,
                dY: Float,
                actionState: Int,
                isCurrentlyActive: Boolean
            ) {
                val view = vh.itemView
                val color = if (dX > 0) "#1DB954" else "#EA4335"
                val bg = ColorDrawable(Color.parseColor(color))
                bg.alpha = 90
                if (dX > 0) {
                    bg.setBounds(view.left, view.top, view.left + dX.toInt(), view.bottom)
                } else {
                    bg.setBounds(view.left + dX.toInt(), view.top, view.right, view.bottom)
                }
                bg.draw(c)
                super.onChildDraw(c, rv, vh, dX, dY, actionState, isCurrentlyActive)
            }
        }
        ItemTouchHelper(callback).attachToRecyclerView(recyclerView)
    }
}
