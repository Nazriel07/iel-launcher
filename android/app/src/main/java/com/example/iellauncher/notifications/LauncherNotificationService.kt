package com.example.iellauncher.notifications

import android.app.Notification
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * Layanan pembaca notifikasi. Harus diaktifkan pengguna lewat
 * Settings -> Notifications -> Notification access / Device & app notifications.
 */
class LauncherNotificationService : NotificationListenerService() {

    override fun onNotificationPosted(sbn: StatusBarNotification) {
        // Abaikan notifikasi ongoing (musik, navigasi) agar daftar tetap bersih
        if (sbn.isOngoing) return

        val extras = sbn.notification.extras
        val title = extras.getCharSequence(Notification.EXTRA_TITLE)?.toString().orEmpty()
        val text = extras.getCharSequence(Notification.EXTRA_TEXT)?.toString().orEmpty()
        if (title.isBlank() && text.isBlank()) return

        val time = SimpleDateFormat("HH:mm", Locale.getDefault()).format(Date(sbn.postTime))

        NotificationRepository.post(
            com.example.iellauncher.model.NotifInfo(
                id = sbn.id,
                packageName = sbn.packageName,
                title = title,
                text = text,
                time = time,
                color = sbn.notification.color,
            )
        )
    }

    override fun onNotificationRemoved(sbn: StatusBarNotification) {
        NotificationRepository.remove(sbn.packageName, sbn.id)
    }
}
