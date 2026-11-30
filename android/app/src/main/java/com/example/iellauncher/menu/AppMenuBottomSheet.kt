package com.example.iellauncher.menu

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.provider.Settings
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.EditText
import android.widget.ImageView
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import com.example.iellauncher.R
import com.example.iellauncher.data.PreferencesManager
import com.example.iellauncher.model.AppInfo
import com.example.iellauncher.settings.SettingsActivity
import com.google.android.material.bottomsheet.BottomSheetDialogFragment

/**
 * Menu yang muncul saat aplikasi di-tap-tahan (long-press).
 */
class AppMenuBottomSheet(
    private val app: AppInfo,
    private val onChanged: () -> Unit
) : BottomSheetDialogFragment() {

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        val view = inflater.inflate(R.layout.sheet_app_menu, container, false)
        val prefs = PreferencesManager(requireContext())

        view.findViewById<ImageView>(R.id.menuIcon).setImageDrawable(app.icon)
        view.findViewById<TextView>(R.id.menuName).text = app.label

        val favLabel = view.findViewById<TextView>(R.id.menuFav)
        fun refreshFavLabel() {
            favLabel.text = if (prefs.isFavorite(app.packageName)) {
                "⭐  Remove from Favorites"
            } else {
                "⭐  Edit Favorites"
            }
        }
        refreshFavLabel()

        favLabel.setOnClickListener {
            val added = !prefs.isFavorite(app.packageName)
            prefs.toggleFavorite(app.packageName)
            Toast.makeText(
                requireContext(),
                if (added) "${app.label} masuk favorit" else "${app.label} dihapus dari favorit",
                Toast.LENGTH_SHORT
            ).show()
            onChanged()
            dismiss()
        }

        view.findViewById<View>(R.id.menuFolder).setOnClickListener {
            val input = EditText(requireContext()).apply {
                hint = "Nama folder"
                setText(prefs.folderOf(app.packageName) ?: "")
            }
            AlertDialog.Builder(requireContext())
                .setTitle("Add to Folder — ${app.label}")
                .setView(input)
                .setPositiveButton("Simpan") { _, _ ->
                    prefs.assignFolder(app.packageName, input.text.toString().ifBlank { null })
                    onChanged()
                    dismiss()
                }
                .setNegativeButton("Batal", null)
                .show()
        }

        view.findViewById<View>(R.id.menuUninstall).setOnClickListener {
            runCatching {
                startActivity(Intent(Intent.ACTION_DELETE, Uri.parse("package:${app.packageName}")))
            }.onFailure {
                Toast.makeText(requireContext(), "Tidak dapat membuka uninstall", Toast.LENGTH_SHORT).show()
            }
            dismiss()
        }

        val moreBody = view.findViewById<View>(R.id.menuMoreBody)
        view.findViewById<View>(R.id.menuMore).setOnClickListener {
            moreBody.visibility = if (moreBody.visibility == View.GONE) View.VISIBLE else View.GONE
        }

        view.findViewById<View>(R.id.menuHide).setOnClickListener {
            val hidden = !prefs.isHidden(app.packageName)
            prefs.toggleHidden(app.packageName)
            Toast.makeText(
                requireContext(),
                if (hidden) "${app.label} disembunyikan" else "${app.label} ditampilkan lagi",
                Toast.LENGTH_SHORT
            ).show()
            onChanged()
            dismiss()
        }

        view.findViewById<View>(R.id.menuInfo).setOnClickListener { openAppInfo(); dismiss() }
        view.findViewById<View>(R.id.menuInfo2).setOnClickListener { openAppInfo(); dismiss() }

        view.findViewById<View>(R.id.menuSettings).setOnClickListener {
            startActivity(Intent(requireContext(), SettingsActivity::class.java))
            dismiss()
        }

        return view
    }

    private fun openAppInfo() {
        runCatching {
            startActivity(
                Intent(
                    Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                    Uri.parse("package:${app.packageName}")
                )
            )
        }
    }
}
