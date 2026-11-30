package com.example.iellauncher.settings

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Switch
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import com.example.iellauncher.R
import com.example.iellauncher.data.PreferencesManager

class SettingAdapter(
    private val items: List<SettingItem>,
    private val prefs: PreferencesManager,
    private val onClick: (SettingItem.Row) -> Unit
) : RecyclerView.Adapter<RecyclerView.ViewHolder>() {

    override fun getItemViewType(position: Int) =
        if (items[position] is SettingItem.Section) TYPE_SECTION else TYPE_ROW

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): RecyclerView.ViewHolder {
        val inflater = LayoutInflater.from(parent.context)
        return if (viewType == TYPE_SECTION) {
            SectionVH(inflater.inflate(R.layout.item_setting_section, parent, false))
        } else {
            RowVH(inflater.inflate(R.layout.item_setting_row, parent, false))
        }
    }

    override fun onBindViewHolder(holder: RecyclerView.ViewHolder, position: Int) {
        when (val item = items[position]) {
            is SettingItem.Section -> (holder as SectionVH).bind(item)
            is SettingItem.Row -> (holder as RowVH).bind(item)
        }
    }

    override fun getItemCount() = items.size

    private inner class SectionVH(view: View) : RecyclerView.ViewHolder(view) {
        private val title: TextView = view.findViewById(R.id.text1)
        fun bind(item: SettingItem.Section) { title.text = item.title }
    }

    private inner class RowVH(view: View) : RecyclerView.ViewHolder(view) {
        private val icon: TextView = view.findViewById(R.id.rowIcon)
        private val title: TextView = view.findViewById(R.id.rowTitle)
        private val sub: TextView = view.findViewById(R.id.rowSub)
        private val switch: Switch = view.findViewById(R.id.rowSwitch)
        private val chevron: View = view.findViewById(R.id.rowChevron)

        fun bind(row: SettingItem.Row) {
            icon.text = row.icon
            title.text = row.title
            sub.text = row.sub

            val isToggle = row.kind == SettingItem.Kind.TOGGLE
            switch.visibility = if (isToggle) View.VISIBLE else View.GONE
            chevron.visibility = if (isToggle) View.GONE else View.VISIBLE
            if (isToggle) switch.isChecked = SettingsData.isOn(prefs, row)

            itemView.setOnClickListener { onClick(row) }
        }
    }

    companion object {
        private const val TYPE_SECTION = 0
        private const val TYPE_ROW = 1
    }
}
