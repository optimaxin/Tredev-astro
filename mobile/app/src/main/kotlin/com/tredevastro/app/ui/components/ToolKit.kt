package com.tredevastro.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.outlined.CalendarToday
import androidx.compose.material.icons.outlined.Schedule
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
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.ExperimentalTextApi
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontVariation
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.R
import com.tredevastro.app.i18n.tr
import java.text.SimpleDateFormat
import java.util.Locale

// Shared pieces of the customer design's tool frames (numerology, zodiac, date picking).
@OptIn(ExperimentalTextApi::class)
private fun lora(weight: FontWeight) =
    Font(R.font.lora_variable, weight, variationSettings = FontVariation.Settings(FontVariation.weight(weight.weight + 2)))

val Lora = FontFamily(lora(FontWeight.Medium), lora(FontWeight.SemiBold))

object ToolColors {
    val Ink = Color(0xFF1A1A2E)
    val Brown = Color(0xFF6E4708)
    val Gold = Color(0xFF8A5A0C)
    val Soft = Color(0xFF55504A)
    val Panel = Color(0xFFFEF9EE)
    val Field = Color(0xFFFEF5E3)
    val Line = Color(0xFFE5CD98)
    val Faint = Color(0xFFF3E4C4)
    val Page = Brush.verticalGradient(listOf(Color(0xFFFEF6E4), Color(0xFFFDEDCB)))
    val Deep = Brush.linearGradient(listOf(Color(0xFF95610F), Color(0xFF7A4A07)))
    val Hero = Brush.linearGradient(listOf(Color(0xFF734608), Color(0xFF9A660F), Color(0xFFBD8526)))
}

/** Page with a round back button, scrolling [content] and an optional pinned [footer]. */
@Composable
fun ToolPage(onBack: () -> Unit, footer: (@Composable ColumnScope.() -> Unit)? = null, content: @Composable ColumnScope.() -> Unit) {
    Column(Modifier.fillMaxSize().background(ToolColors.Page)) {
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(horizontal = 13.dp)) {
            Box(
                Modifier.padding(top = 10.dp, bottom = 11.dp).size(40.dp).clip(CircleShape).background(ToolColors.Panel)
                    .border(1.dp, ToolColors.Faint, CircleShape).clickable(onClick = onBack),
                contentAlignment = Alignment.Center,
            ) { Icon(Icons.AutoMirrored.Filled.ArrowBack, "Back", tint = ToolColors.Ink, modifier = Modifier.size(19.dp)) }
            content()
            Box(Modifier.height(14.dp))
        }
        if (footer != null) {
            Column(Modifier.fillMaxWidth().padding(horizontal = 13.dp).padding(bottom = 12.dp), horizontalAlignment = Alignment.CenterHorizontally, content = footer)
        }
    }
}

@Composable
fun ToolPanel(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) {
    val shape = RoundedCornerShape(18.dp)
    Column(modifier.fillMaxWidth().background(ToolColors.Panel, shape).border(1.dp, ToolColors.Faint, shape).padding(15.dp), content = content)
}

@Composable
private fun FieldBox(onClick: (() -> Unit)? = null, content: @Composable () -> Unit) {
    val shape = RoundedCornerShape(11.dp)
    Box(
        Modifier.fillMaxWidth().height(42.dp).clip(shape).background(ToolColors.Field).border(1.dp, ToolColors.Line, shape)
            .then(if (onClick != null) Modifier.clickable(onClick = onClick) else Modifier).padding(horizontal = 12.dp),
        contentAlignment = Alignment.CenterStart,
    ) { content() }
}

@Composable
fun ToolTextField(label: String, value: String, onValueChange: (String) -> Unit, placeholder: String) {
    Text(tr(label), color = ToolColors.Soft, fontSize = 12.sp, modifier = Modifier.padding(top = 5.dp, bottom = 5.dp))
    FieldBox {
        if (value.isEmpty()) Text(tr(placeholder), color = Color(0xFF8A847C), fontSize = 13.sp)
        BasicTextField(value, onValueChange, singleLine = true, textStyle = TextStyle(color = ToolColors.Ink, fontSize = 13.sp), modifier = Modifier.fillMaxWidth())
    }
}

/** A dd/mm/yyyy box that opens the design's date sheet. */
@Composable
fun ToolDateField(millis: Long?, onChange: (Long) -> Unit, label: String = "Date of birth") {
    var picking by remember { mutableStateOf(false) }
    Text(tr(label), color = ToolColors.Soft, fontSize = 12.sp, modifier = Modifier.padding(top = 7.dp, bottom = 5.dp))
    FieldBox(onClick = { picking = true }) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(
                millis?.let { SimpleDateFormat("dd/MM/yyyy", Locale.getDefault()).format(it) } ?: "dd/mm/yyyy",
                color = ToolColors.Ink, fontSize = 13.sp, modifier = Modifier.weight(1f),
            )
            Icon(Icons.Outlined.CalendarToday, "Pick date", tint = ToolColors.Ink, modifier = Modifier.size(15.dp))
        }
    }
    if (picking) DateSheet(millis, onDismiss = { picking = false }, onConfirm = { onChange(it); picking = false })
}

/** A --:-- box; the caller opens its own time picker. */
@Composable
fun ToolTimeField(hour: Int?, minute: Int?, onClick: () -> Unit, label: String = "Time of birth") {
    Text(tr(label), color = ToolColors.Soft, fontSize = 12.sp, modifier = Modifier.padding(top = 7.dp, bottom = 5.dp))
    FieldBox(onClick = onClick) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            val text = if (hour == null) "--:-- --" else
                String.format(Locale.US, "%02d:%02d %s", (hour + 11) % 12 + 1, minute ?: 0, if (hour < 12) "AM" else "PM")
            Text(text, color = ToolColors.Ink, fontSize = 13.sp, modifier = Modifier.weight(1f))
            Icon(Icons.Outlined.Schedule, "Pick time", tint = ToolColors.Ink, modifier = Modifier.size(15.dp))
        }
    }
}

/** The large pill button. [filled] = false gives the outlined "Check Another" style. */
@Composable
fun ToolButton(text: String, filled: Boolean = true, onClick: () -> Unit) {
    val shape = RoundedCornerShape(50)
    Box(
        Modifier.fillMaxWidth().heightIn(min = 50.dp).then(if (filled) Modifier.shadow(3.dp, shape) else Modifier).clip(shape)
            .then(if (filled) Modifier.background(ToolColors.Deep) else Modifier.background(ToolColors.Panel).border(1.5.dp, Color(0xFFA06E18), shape))
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        Text(tr(text), color = if (filled) Color.White else ToolColors.Brown, fontFamily = Lora, fontWeight = FontWeight.SemiBold, fontSize = 16.sp, textAlign = TextAlign.Center)
    }
}

@Composable
fun ToolNote(text: String) {
    Text(tr(text), color = ToolColors.Soft, fontSize = 11.sp, textAlign = TextAlign.Center, modifier = Modifier.padding(top = 7.dp))
}
