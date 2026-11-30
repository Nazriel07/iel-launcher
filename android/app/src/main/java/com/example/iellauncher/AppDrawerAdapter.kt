package com.example.iellauncher

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.ImageView
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import com.example.iellauncher.model.AppInfo
import com.example.iellauncher.model.NotifInfo

/** Baris di RecyclerView: aplikasi atau notifikasi miliknya. */
sealed class DrawerItem {
    data class AppItem(val app: AppInfo) : DrawerItem()
    data class NotifItem(val app: AppInfo, val notif: NotifInfo) : DrawerItem()
}

class AppDrawerAdapter(
    private val onAppClick: (AppInfo) -> Unit,
    private val onAppLongClick: (AppInfo) -> Unit
) : RecyclerView.Adapter<RecyclerView.ViewHolder>() {

    private val items = mutableListOf<DrawerItem>()

    fun submit(apps: List<AppInfo>, notifications: Map<String, List<NotifInfo>>, showNotifications: Boolean) {
        items.clear()
        apps.forEach { app ->
            items += DrawerItem.AppItem(app)
            if (showNotifications) {
                notifications[app.packageName]?.forEach { notif ->
                    items += DrawerItem.NotifItem(app, notif)
                }
            }
        }
        notifyDataSetChanged()
    }

    fun firstPositionOf(initial: Char): Int =
        items.indexOfFirst { it is DrawerItem.AppItem && it.app.initial == initial }

    fun initialAt(position: Int): Char? =
        (items.getOrNull(position) as? DrawerItem.AppItem)?.app?.initial

    fun itemAt(position: Int): DrawerItem? = items.getOrNull(position)

    override fun getItemViewType(position: Int) = when (items[position]) {
        is DrawerItem.AppItem -> TYPE_APP
        is DrawerItem.NotifItem -> TYPE_NOTIF
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): RecyclerView.ViewHolder {
        val inflater = LayoutInflater.from(parent.context)
        return if (viewType == TYPE_APP) {
            AppViewHolder(inflater.inflate(R.layout.item_app, parent, false))
        } else {
            NotifViewHolder(inflater.inflate(R.layout.item_notification, parent, false))
        }
    }

    override fun onBindViewHolder(holder: RecyclerView.ViewHolder, position: Int) {
        when (val item = items[position]) {
            is DrawerItem.AppItem -> (holder as AppViewHolder).bind(item.app)
            is DrawerItem.NotifItem -> (holder as NotifViewHolder).bind(item.notif)
        }
    }

    override fun getItemCount() = items.size

    private inner class AppViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        private val icon: ImageView = view.findViewById(R.id.appIcon)
        private val name: TextView = view.findViewById(R.id.appName)
        private val folderChip: TextView = view.findViewById(R.id.folderChip)

        fun bind(app: AppInfo) {
            icon.setImageDrawable(app.icon)
            name.text = if (app.isFavorite) "★ ${app.label}" else app.label
            folderChip.visibility = if (app.folder.isNullOrBlank()) View.GONE else View.VISIBLE
            folderChip.text = "📁 ${app.folder}"
            itemView.setOnClickListener { onAppClick(app) }
            itemView.setOnLongClickListener {
                onAppLongClick(app)
                true
            }
        }
    }

    private inner class NotifViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        private val bar: View = view.findViewById(R.id.notifBar)
        private val title: TextView = view.findViewById(R.id.notifTitle)
        private val text: TextView = view.findViewById(R.id.notifText)
        private val time: TextView = view.findViewById(R.id.notifTime)

        fun bind(notif: NotifInfo) {
            title.text = notif.title
            text.text = notif.text
            time.text = notif.time
            bar.setBackgroundColor(
                if (notif.color != 0) notif.color
                else itemView.context.getColor(R.color.accent)
            )
        }
    }

    companion object {
        private const val TYPE_APP = 0
        private const val TYPE_NOTIF = 1
    }
}
