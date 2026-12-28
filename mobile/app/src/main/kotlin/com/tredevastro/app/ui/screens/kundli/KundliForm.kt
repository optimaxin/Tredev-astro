package com.tredevastro.app.ui.screens.kundli

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.outlined.CalendarMonth
import androidx.compose.material.icons.outlined.Info
import androidx.compose.material.icons.outlined.LocationOn
import androidx.compose.material.icons.outlined.PersonOutline
import androidx.compose.material.icons.outlined.Schedule
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.R
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.ui.components.ErrorBlock
import com.tredevastro.app.ui.components.LoadingBlock
import com.tredevastro.app.ui.components.PlaceAutocompleteField
import com.tredevastro.app.ui.theme.NotoSerif

private val Ink = Color(0xFF17101C)
private val Gold = Color(0xFF9A6A18)

/** The "Generate Your Kundli" frame. */
@Composable
internal fun KundliForm(
    name: String,
    onName: (String) -> Unit,
    dob: String?,
    onPickDate: () -> Unit,
    time: String?,
    onPickTime: () -> Unit,
    place: String,
    onPlace: (String) -> Unit,
    onResolved: (Double, Double) -> Unit,
    loading: Boolean,
    ready: Boolean,
    error: String?,
    onGenerate: () -> Unit,
) {
    Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
        Image(painterResource(R.drawable.kundli_header), null, contentScale = ContentScale.FillWidth, modifier = Modifier.fillMaxWidth())
        Text(tr("Generate Your Kundli"), color = Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 27.sp, textAlign = TextAlign.Center)
        Text(tr("Discover the cosmic blueprint of your life"), color = Color(0xFF55484A), fontSize = 11.5.sp, textAlign = TextAlign.Center)
        Text("✦", color = Gold, fontSize = 14.sp, modifier = Modifier.padding(vertical = 4.dp))

        Column(
            Modifier.fillMaxWidth().background(Color(0xFFFEF6E8), RoundedCornerShape(18.dp)).border(1.dp, Color(0xFFF5E2BC), RoundedCornerShape(18.dp)).padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            FormRow(Icons.Outlined.PersonOutline, "Full Name") { Input(name, onName, "Enter your name") }
            FormRow(Icons.Outlined.CalendarMonth, "Date of Birth", onPickDate, Icons.Outlined.CalendarMonth) { Value(dob, "DD / MM / YYYY") }
            FormRow(Icons.Outlined.Schedule, "Time of Birth (Optional)", onPickTime, Icons.Filled.KeyboardArrowDown) { Value(time, "Select time") }
            PlaceAutocompleteField(
                value = place,
                onValueChange = onPlace,
                onResolved = onResolved,
                input = { FormRow(Icons.Outlined.LocationOn, "Place of Birth") { Input(place, onPlace, "Enter your birthplace") } },
            )
            if (loading) {
                LoadingBlock()
            } else {
                Box(
                    Modifier.fillMaxWidth().height(40.dp).shadow(3.dp, RoundedCornerShape(50))
                        .background(Brush.verticalGradient(listOf(Color(0xFFBE8934), Color(0xFFA87425))))
                        .clickable { if (ready) onGenerate() },
                    contentAlignment = Alignment.Center,
                ) { Text(tr("Generate Kundli"), color = Color.White, fontSize = 13.sp) }
                if (!ready) {
                    Row(Modifier.align(Alignment.CenterHorizontally), verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Outlined.Info, null, tint = Color(0xFF55484A), modifier = Modifier.size(13.dp))
                        Text(tr("Fill in your details to continue"), color = Color(0xFF55484A), fontSize = 10.sp, modifier = Modifier.padding(start = 6.dp))
                    }
                }
                if (error != null) ErrorBlock(message = error, onRetry = onGenerate)
            }
        }
        Text("✦", color = Gold, fontSize = 14.sp, modifier = Modifier.padding(vertical = 10.dp))
    }
}

@Composable
private fun FormRow(icon: ImageVector, label: String, onClick: (() -> Unit)? = null, trailing: ImageVector? = null, content: @Composable () -> Unit) {
    val shape = RoundedCornerShape(14.dp)
    Row(
        Modifier.fillMaxWidth().height(48.dp).clip(shape).background(Color(0xFFFEF8EC)).border(1.dp, Color(0xFFEFDFBE), shape)
            .then(if (onClick != null) Modifier.clickable(onClick = onClick) else Modifier).padding(horizontal = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.size(32.dp).background(Color(0xFFFCEFD2), CircleShape), contentAlignment = Alignment.Center) {
            Icon(icon, null, tint = Gold, modifier = Modifier.size(19.dp))
        }
        Column(Modifier.weight(1f).padding(start = 12.dp)) {
            Text(tr(label), color = Ink, fontSize = 10.sp, lineHeight = 14.sp)
            content()
        }
        if (trailing != null) Icon(trailing, null, tint = Gold, modifier = Modifier.size(18.dp))
    }
}

@Composable
private fun Value(value: String?, placeholder: String) {
    Text(value ?: tr(placeholder), color = if (value == null) Color(0xFF8E8890) else Ink, fontSize = 11.5.sp, lineHeight = 16.sp)
}

@Composable
private fun Input(value: String, onValueChange: (String) -> Unit, placeholder: String) {
    Box {
        if (value.isEmpty()) Text(tr(placeholder), color = Color(0xFF8E8890), fontSize = 11.5.sp, lineHeight = 16.sp)
        BasicTextField(value, onValueChange, singleLine = true, textStyle = TextStyle(color = Ink, fontSize = 11.5.sp, lineHeight = 16.sp), modifier = Modifier.fillMaxWidth())
    }
}
