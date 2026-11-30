package com.example.iellauncher.model

import android.graphics.drawable.Drawable

/**
 * Satu baris aplikasi di home screen.
 */
data class AppInfo(
    val packageName: String,
    val label: String,
    val icon: Drawable,
    val isFavorite: Boolean = false,
    val isDocked: Boolean = false,
    val folder: String? = null,
) {
    /** Huruf pertama untuk indeks A–Z. */
    val initial: Char
        get() = label.trim().firstOrNull()?.uppercaseChar() ?: '#'
}
