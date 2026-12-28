package com.tredevastro.app.ui.screens.profile

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.ui.theme.NotoSerif

internal object MenuColors {
    val Ink = Color(0xFF14122B)
    val Brown = Color(0xFF5A2E0A)
    val Gold = Color(0xFFBE7C14)
    val Soft = Color(0xFF5E5A66)
    val Card = Color(0xFFFEF6E6)
    val Line = Color(0xFFF7E4BE)
    val Disc = Color(0xFFFCECC8)
}

/** A card with its icon and title, an optional "View All", then rows. */
@Composable
internal fun MenuCard(icon: ImageVector, title: String, onViewAll: (() -> Unit)? = null, content: @Composable ColumnScope.() -> Unit) {
    val shape = RoundedCornerShape(16.dp)
    Column(Modifier.padding(top = 9.dp).fillMaxWidth().background(MenuColors.Card, shape).border(1.dp, MenuColors.Line, shape).padding(horizontal = 14.dp, vertical = 5.dp)) {
        Row(Modifier.height(34.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(icon, null, tint = MenuColors.Gold, modifier = Modifier.size(20.dp))
            Text(tr(title), color = MenuColors.Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 17.sp, modifier = Modifier.weight(1f).padding(start = 14.dp))
            if (onViewAll != null) {
                Row(Modifier.clip(RoundedCornerShape(50)).clickable(onClick = onViewAll).padding(4.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(tr("View All"), color = MenuColors.Gold, fontSize = 10.sp)
                    Icon(Icons.AutoMirrored.Filled.ArrowForward, null, tint = MenuColors.Gold, modifier = Modifier.padding(start = 4.dp).size(12.dp))
                }
            }
        }
        content()
    }
}

/** One row. [disc] puts the icon on a round tint; a null [onClick] marks the row "Soon". */
@Composable
internal fun MenuRow(icon: ImageVector, label: String, note: String = "", value: String? = null, disc: Boolean = false, onClick: (() -> Unit)?) {
    Box(Modifier.fillMaxWidth().padding(start = if (disc) 42.dp else 34.dp).height(1.dp).background(MenuColors.Line))
    Row(
        Modifier.fillMaxWidth().clickable(enabled = onClick != null) { onClick?.invoke() }.padding(vertical = if (disc) 6.dp else 5.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.size(if (disc) 30.dp else 20.dp).then(if (disc) Modifier.background(MenuColors.Disc, CircleShape) else Modifier), contentAlignment = Alignment.Center) {
            Icon(icon, null, tint = MenuColors.Gold, modifier = Modifier.size(17.dp))
        }
        Column(Modifier.weight(1f).padding(start = 13.dp)) {
            Text(tr(label), color = MenuColors.Ink, fontSize = 11.5.sp, lineHeight = 15.sp, fontWeight = FontWeight.Medium)
            if (note.isNotEmpty()) Text(tr(note), color = MenuColors.Soft, fontSize = 9.5.sp, lineHeight = 13.sp)
        }
        value?.let { Text(it, color = MenuColors.Ink, fontSize = 11.sp, modifier = Modifier.padding(end = 12.dp)) }
        if (onClick != null) Icon(Icons.Filled.ChevronRight, null, tint = MenuColors.Ink, modifier = Modifier.size(17.dp))
        else Text(tr("Soon"), color = MenuColors.Soft, fontSize = 9.sp, modifier = Modifier.background(MenuColors.Disc, RoundedCornerShape(50)).padding(horizontal = 8.dp, vertical = 2.dp))
    }
}

/** [anchor] opens a small menu of [choices]. */
@Composable
internal fun WithMenu(choices: List<Pair<String, () -> Unit>>, modifier: Modifier = Modifier, anchor: @Composable (open: () -> Unit) -> Unit) {
    var expanded by remember { mutableStateOf(false) }
    Box(modifier) {
        anchor { expanded = true }
        DropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
            choices.forEach { (label, action) -> DropdownMenuItem(text = { Text(tr(label)) }, onClick = { expanded = false; action() }) }
        }
    }
}
