package com.example.iellauncher.data

import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import com.example.iellauncher.model.AppInfo

/**
 * Mengambil daftar aplikasi terpasang lewat PackageManager dan meluncurkannya.
 */
class AppsRepository(private val context: Context) {

    private val pm: PackageManager = context.packageManager
    private val prefs = PreferencesManager(context)

    fun loadApps(): List<AppInfo> {
        val intent = Intent(Intent.ACTION_MAIN, null).addCategory(Intent.CATEGORY_LAUNCHER)
        val resolved = pm.queryIntentActivities(intent, PackageManager.MATCH_ALL)

        return resolved.mapNotNull { info ->
            val pkg = info.activityInfo.packageName
            val label = info.loadLabel(pm).toString()
            if (label.isBlank() || prefs.isHidden(pkg)) return@mapNotNull null

            AppInfo(
                packageName = pkg,
                label = label,
                icon = info.loadIcon(pm),
                isFavorite = prefs.isFavorite(pkg),
                isDocked = prefs.isDocked(pkg),
                folder = prefs.folderOf(pkg),
            )
        }
            .distinctBy { it.packageName }
            .sortedWith(compareBy(String.CASE_INSENSITIVE_ORDER) { it.label })
    }

    fun launch(app: AppInfo) {
        val intent = pm.getLaunchIntentForPackage(app.packageName) ?: return
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        runCatching { context.startActivity(intent) }
    }

    fun appIcon(pkg: String) = runCatching { pm.getApplicationIcon(pkg) }.getOrNull()
    fun appLabel(pkg: String): String =
        runCatching { pm.getApplicationLabel(pm.getApplicationInfo(pkg, 0)).toString() }
            .getOrDefault(pkg)
}
