package com.example.iellauncher.model

/**
 * Representasi notifikasi yang ditampilkan inline di bawah nama aplikasi.
 */
data class NotifInfo(
    val id: Int,
    val packageName: String,
    val title: String,
    val text: String,
    val time: String,
    val color: Int,
) {
    val key: String get() = "$packageName:$id"
}
