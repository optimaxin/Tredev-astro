package com.tredevastro.app.ui.components

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.RadioButtonChecked
import androidx.compose.material.icons.filled.RadioButtonUnchecked
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.R
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.network.BirthProfileStore
import com.tredevastro.app.ui.theme.NotoSerif

private val Navy = Color(0xFF101C48)
private val Amber = Color(0xFFB87C14)
private val Slate = Color(0xFF45505C)

/** The saved onboarding details as a filled-in form, for "For you". */
fun savedBirthDetails() = BirthDetailsState(
    name = BirthProfileStore.name.orEmpty(),
    place = BirthProfileStore.place.orEmpty(),
    dobMillis = BirthProfileStore.dobMillis?.takeIf { it <= System.currentTimeMillis() },
    hour = BirthProfileStore.hour,
    minute = BirthProfileStore.minute,
    resolvedLatitude = BirthProfileStore.latitude,
    resolvedLongitude = BirthProfileStore.longitude,
)

/** The design's first step for a birth reading: is it for you or someone else? */
@Composable
fun ForWhom(title: String, onContinue: (forSelf: Boolean) -> Unit) {
    var forSelf by rememberSaveable { mutableStateOf(true) }
    Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
        Image(painterResource(R.drawable.for_whom_scroll), null, modifier = Modifier.size(224.dp, 137.dp))
        Text(tr(title), color = Navy, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 33.sp, textAlign = TextAlign.Center)
        Box(Modifier.padding(vertical = 8.dp).width(240.dp).height(1.dp).background(Amber))
        Text(
            tr("Get your personalised $title for accurate astrological insights"),
            color = Slate, fontSize = 13.sp, lineHeight = 19.sp, textAlign = TextAlign.Center, modifier = Modifier.width(230.dp),
        )
        Row(Modifier.fillMaxWidth().padding(top = 18.dp, bottom = 2.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(Icons.Filled.Groups, null, tint = Navy, modifier = Modifier.size(22.dp))
            Text(tr("To"), color = Navy, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 18.sp, modifier = Modifier.padding(start = 10.dp))
        }
        Choice(Icons.Filled.Person, Amber, "For you", "Your personal $title", forSelf) { forSelf = true }
        Choice(Icons.Filled.Groups, Navy, "For Other", "For someone else", !forSelf) { forSelf = false }
        Row(
            Modifier.align(Alignment.End).padding(top = 28.dp, bottom = 8.dp).shadow(3.dp, RoundedCornerShape(50)).clip(RoundedCornerShape(50))
                .background(Brush.horizontalGradient(listOf(Color(0xFFDDA12A), Color(0xFF9C620C))))
                .clickable { onContinue(forSelf) }.padding(horizontal = 24.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(tr("Continue"), color = Color.White, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 16.sp)
            Icon(Icons.AutoMirrored.Filled.ArrowForward, null, tint = Color.White, modifier = Modifier.padding(start = 10.dp).size(17.dp))
        }
    }
}

@Composable
private fun Choice(icon: ImageVector, iconTint: Color, label: String, note: String, selected: Boolean, onClick: () -> Unit) {
    val shape = RoundedCornerShape(13.dp)
    Row(
        Modifier.padding(top = 8.dp).fillMaxWidth().shadow(if (selected) 0.dp else 1.dp, shape).clip(shape)
            .background(if (selected) Color(0xFFFEEAC2) else Color(0xFFFEF6E6))
            .border(1.dp, if (selected) Amber else Color(0xFFF7E6C4), shape).clickable(onClick = onClick).padding(horizontal = 18.dp, vertical = 13.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.size(34.dp), contentAlignment = Alignment.Center) { Icon(icon, null, tint = iconTint, modifier = Modifier.size(32.dp)) }
        Column(Modifier.weight(1f).padding(start = 17.dp)) {
            Text(tr(label), color = Navy, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 17.sp)
            Text(tr(note), color = Navy, fontSize = 10.5.sp)
        }
        Icon(
            if (selected) Icons.Filled.RadioButtonChecked else Icons.Filled.RadioButtonUnchecked, null,
            tint = if (selected) Amber else Color(0xFF8A8A8A), modifier = Modifier.clip(CircleShape).size(20.dp),
        )
    }
}
