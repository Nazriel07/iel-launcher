package com.example.iellauncher.notifications

import com.example.iellauncher.model.NotifInfo
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

/**
 * Menyimpan notifikasi aktif per package name. Launcher mengamati StateFlow ini
 * lalu menyuntikkan notifikasi ke baris aplikasi yang bersangkutan.
 */
object NotificationRepository {

    private val _notifications = MutableStateFlow<Map<String, List<NotifInfo>>>(emptyMap())
    val notifications: StateFlow<Map<String, List<NotifInfo>>> = _notifications.asStateFlow()

    fun post(info: NotifInfo) {
        _notifications.update { current ->
            val list = current[info.packageName].orEmpty()
                .filterNot { it.key == info.key }
                .plus(info)
                .take(MAX_PER_APP)
            current + (info.packageName to list)
        }
    }

    fun remove(packageName: String, id: Int) {
        val key = "$packageName:$id"
        _notifications.update { current ->
            val list = current[packageName].orEmpty().filterNot { it.key == key }
            if (list.isEmpty()) current - packageName else current + (packageName to list)
        }
    }

    /** Notifikasi yang di-swipe, disimpan sementara agar bisa di-undo. */
    private val dismissed = LinkedHashMap<String, NotifInfo>()

    fun dismiss(info: NotifInfo) {
        dismissed[info.key] = info
        remove(info.packageName, info.id)
    }

    fun undoLastDismiss(): Boolean {
        val key = dismissed.keys.lastOrNull() ?: return false
        val info = dismissed.remove(key) ?: return false
        post(info)
        return true
    }

    fun restoreAllDismissed(): Int {
        val all = dismissed.values.toList()
        dismissed.clear()
        all.forEach { post(it) }
        return all.size
    }

    fun clear() = _notifications.update { emptyMap() }

    private const val MAX_PER_APP = 3
}
