package com.example.iellauncher.data

import android.content.Context

/**
 * Menyimpan preferensi launcher: tema, favorit, dock, app disembunyikan, folder.
 */
class PreferencesManager(context: Context) {

    private val sp = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    var theme: String
        get() = sp.getString(KEY_THEME, "dark") ?: "dark"
        set(value) = sp.edit().putString(KEY_THEME, value).apply()

    var showNotifications: Boolean
        get() = sp.getBoolean(KEY_SHOW_NOTIF, true)
        set(value) = sp.edit().putBoolean(KEY_SHOW_NOTIF, value).apply()

    var showFavorites: Boolean
        get() = sp.getBoolean(KEY_SHOW_FAV, true)
        set(value) = sp.edit().putBoolean(KEY_SHOW_FAV, value).apply()

    var showAlphaIndex: Boolean
        get() = sp.getBoolean(KEY_SHOW_INDEX, true)
        set(value) = sp.edit().putBoolean(KEY_SHOW_INDEX, value).apply()

    private fun setOf(key: String): Set<String> =
        sp.getStringSet(key, emptySet())?.toSet() ?: emptySet()

    fun isFavorite(pkg: String) = pkg in setOf(KEY_FAVORITES)
    fun isDocked(pkg: String) = pkg in setOf(KEY_DOCK)
    fun isHidden(pkg: String) = pkg in setOf(KEY_HIDDEN)

    fun toggleIn(key: String, pkg: String) {
        val next = setOf(key).toMutableSet().apply {
            if (pkg in this) remove(pkg) else add(pkg)
        }
        sp.edit().putStringSet(key, next).apply()
    }

    fun toggleFavorite(pkg: String) = toggleIn(KEY_FAVORITES, pkg)
    fun toggleDocked(pkg: String) = toggleIn(KEY_DOCK, pkg)
    fun toggleHidden(pkg: String) = toggleIn(KEY_HIDDEN, pkg)

    fun folderOf(pkg: String): String? {
        val folders = sp.getStringSet(KEY_FOLDERS, emptySet()) ?: emptySet()
        return folders.firstOrNull { it.startsWith("$pkg|") }?.substringAfter("|")
    }

    fun assignFolder(pkg: String, folder: String?) {
        val folders = setOf(KEY_FOLDERS).toMutableSet()
        folders.removeAll { it.startsWith("$pkg|") }
        if (!folder.isNullOrBlank()) folders.add("$pkg|$folder")
        sp.edit().putStringSet(KEY_FOLDERS, folders).apply()
    }

    /** Toggle tambahan yang tidak punya getter khusus. */
    fun bool(key: String, default: Boolean = false): Boolean = sp.getBoolean(key, default)
    fun setBool(key: String, value: Boolean) = sp.edit().putBoolean(key, value).apply()
    fun intValue(key: String, default: Int = 0): Int = sp.getInt(key, default)
    fun setInt(key: String, value: Int) = sp.edit().putInt(key, value).apply()

    fun reset() = sp.edit().clear().apply()

    companion object {
        private const val PREFS_NAME = "iel_prefs"
        private const val KEY_THEME = "theme"
        private const val KEY_SHOW_NOTIF = "show_notif"
        private const val KEY_SHOW_FAV = "show_fav"
        private const val KEY_SHOW_INDEX = "show_index"
        private const val KEY_FAVORITES = "favorites"
        private const val KEY_DOCK = "dock"
        private const val KEY_HIDDEN = "hidden"
        private const val KEY_FOLDERS = "folders"
    }
}
