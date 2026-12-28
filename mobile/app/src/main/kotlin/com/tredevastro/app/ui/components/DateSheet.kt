package com.tredevastro.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.i18n.tr
import java.text.DateFormatSymbols
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.GregorianCalendar
import java.util.Locale

private val Selected = Color(0xFF8A5A0C)

/** "Date of birth" bottom sheet: month and year menus, a day grid, Cancel / Confirm Date.
 * Returns local noon of the chosen day, so no time zone can move it to another date. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DateSheet(initialMillis: Long?, onDismiss: () -> Unit, onConfirm: (Long) -> Unit) {
    val now = remember { Calendar.getInstance() }
    val start = remember { Calendar.getInstance().apply { if (initialMillis != null) timeInMillis = initialMillis else add(Calendar.YEAR, -25) } }
    var year by remember { mutableIntStateOf(start.get(Calendar.YEAR)) }
    var month by remember { mutableIntStateOf(start.get(Calendar.MONTH)) }
    var day by remember { mutableIntStateOf(start.get(Calendar.DAY_OF_MONTH)) }

    val first = GregorianCalendar(year, month, 1)
    val length = first.getActualMaximum(Calendar.DAY_OF_MONTH)
    val chosen = GregorianCalendar(year, month, day.coerceAtMost(length), 12, 0)
    val inFuture = GregorianCalendar(year, month, day.coerceAtMost(length)).timeInMillis > now.timeInMillis
    val months = remember { DateFormatSymbols.getInstance().months.take(12) }

    ModalBottomSheet(onDismissRequest = onDismiss, sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true), containerColor = Color(0xFFFEFAF0), dragHandle = null) {
        Column(Modifier.padding(horizontal = 18.dp, vertical = 18.dp)) {
            Text(tr("Date of birth"), color = ToolColors.Soft, fontSize = 12.sp)
            Text(SimpleDateFormat("d MMM yyyy", Locale.getDefault()).format(chosen.time), color = Color(0xFF14143C), fontFamily = Lora, fontWeight = FontWeight.SemiBold, fontSize = 28.sp)
            Row(Modifier.padding(top = 9.dp), horizontalArrangement = Arrangement.spacedBy(9.dp)) {
                Menu(months[month], months, Modifier.weight(1f)) { month = it }
                val years = remember { (now.get(Calendar.YEAR) downTo 1900).map { it.toString() } }
                Menu(year.toString(), years, Modifier.weight(1f)) { year = years[it].toInt() }
            }
            Row(Modifier.padding(top = 12.dp)) {
                listOf("Su", "Mo", "Tu", "We", "Th", "Fr", "Sa").forEach {
                    Text(it, color = ToolColors.Soft, fontSize = 11.sp, textAlign = TextAlign.Center, modifier = Modifier.weight(1f))
                }
            }
            val lead = first.get(Calendar.DAY_OF_WEEK) - Calendar.SUNDAY
            val cells = List(lead) { 0 } + (1..length).toList()
            cells.chunked(7).forEach { week ->
                Row(Modifier.padding(top = 4.dp)) {
                    repeat(7) { i ->
                        val value = week.getOrNull(i) ?: 0
                        Box(Modifier.weight(1f).height(36.dp), contentAlignment = Alignment.Center) {
                            if (value > 0) {
                                val active = value == day.coerceAtMost(length)
                                Box(
                                    Modifier.size(36.dp).clip(CircleShape).background(if (active) Selected else Color.Transparent).clickable { day = value },
                                    contentAlignment = Alignment.Center,
                                ) { Text("$value", color = if (active) Color.White else Color(0xFF14143C), fontSize = 13.sp) }
                            }
                        }
                    }
                }
            }
            Row(Modifier.padding(top = 16.dp, bottom = 8.dp), horizontalArrangement = Arrangement.spacedBy(9.dp)) {
                Box(Modifier.weight(1f)) { ToolButton("Cancel", filled = false, onClick = onDismiss) }
                // A birth date cannot be in the future.
                Box(Modifier.weight(1f)) { ToolButton("Confirm Date") { if (!inFuture) onConfirm(chosen.timeInMillis) } }
            }
        }
    }
}

@Composable
private fun Menu(value: String, options: List<String>, modifier: Modifier, onPick: (Int) -> Unit) {
    var open by remember { mutableStateOf(false) }
    val shape = RoundedCornerShape(11.dp)
    Box(modifier) {
        Row(
            Modifier.fillMaxWidth().height(40.dp).clip(shape).background(ToolColors.Field).border(1.dp, ToolColors.Line, shape).clickable { open = true }.padding(horizontal = 13.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(value, color = ToolColors.Ink, fontSize = 13.sp, modifier = Modifier.weight(1f))
            Icon(Icons.Filled.KeyboardArrowDown, null, tint = ToolColors.Ink, modifier = Modifier.size(16.dp))
        }
        DropdownMenu(expanded = open, onDismissRequest = { open = false }, modifier = Modifier.heightIn(max = 300.dp)) {
            options.forEachIndexed { i, option -> DropdownMenuItem(text = { Text(option) }, onClick = { onPick(i); open = false }) }
        }
    }
}
