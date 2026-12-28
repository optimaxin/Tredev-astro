package com.tredevastro.app.ui.screens.astrologers

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ChatBubbleOutline
import androidx.compose.material.icons.outlined.Notifications
import androidx.compose.material.icons.outlined.Phone
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.tredevastro.app.data.Astrologer
import com.tredevastro.app.data.PresenceStatus
import com.tredevastro.app.i18n.tr

private fun initials(name: String) = name.split(' ').filter { it.isNotBlank() }.take(2).joinToString("") { it.take(1).uppercase() }

@Composable
private fun Avatar(astrologer: Astrologer, size: Dp) {
    Box(Modifier.size(size)) {
        Box(Modifier.fillMaxSize().clip(CircleShape).background(GoldFill), contentAlignment = Alignment.Center) {
            Text(initials(astrologer.name), color = Night, fontFamily = Playfair, fontWeight = FontWeight.SemiBold, fontSize = 15.sp)
            if (astrologer.avatarUrl != null) {
                AsyncImage(astrologer.avatarUrl, astrologer.name, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxSize())
            }
        }
        val dot = when (astrologer.presence) {
            PresenceStatus.AVAILABLE -> Color(0xFF1E8A4C)
            PresenceStatus.BUSY -> Color(0xFFE0A21B)
            PresenceStatus.OFFLINE -> Color(0xFF8B8FA3)
        }
        Box(Modifier.align(Alignment.BottomEnd).size(12.dp).background(dot, CircleShape).border(2.dp, CardCream, CircleShape))
    }
}

@Composable
private fun Chip(text: String, background: Color, color: Color) {
    Text(text, color = color, fontSize = 9.5.sp, lineHeight = 12.sp, maxLines = 1, modifier = Modifier.background(background, RoundedCornerShape(50)).padding(horizontal = 8.dp, vertical = 4.dp))
}

private fun ratingText(a: Astrologer) = if (a.reviewCount == 0 || a.rating <= 0) "★ New" else "★ %.1f".format(a.rating)

/** The dark spotlight card for the website's featured astrologer. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
internal fun FeaturedCard(astrologer: Astrologer, onProfile: () -> Unit, onSchedule: () -> Unit, onNotify: () -> Unit) {
    val soft = Color(0xFF38344B)
    Column(Modifier.fillMaxWidth().background(Night, RoundedCornerShape(18.dp)).padding(14.dp)) {
        Row {
            Avatar(astrologer, 68.dp)
            Column(Modifier.weight(1f).padding(start = 12.dp)) {
                Text(astrologer.name, color = Color.White, fontFamily = Playfair, fontWeight = FontWeight.SemiBold, fontSize = 17.sp, lineHeight = 20.sp)
                if (astrologer.title.isNotBlank()) Text(tr(astrologer.title), color = Color(0xFFD8D5E2), fontSize = 10.5.sp, modifier = Modifier.padding(top = 2.dp))
                Text("${ratingText(astrologer)} · ${astrologer.reviewCount} reviews", color = Color(0xFFE6C46A), fontSize = 10.sp)
            }
            Box(Modifier.size(34.dp).border(1.dp, Color(0xFF8D7840), CircleShape).clip(CircleShape).clickable(onClick = onNotify), contentAlignment = Alignment.Center) {
                Icon(Icons.Outlined.Notifications, "Notify me", tint = Color(0xFFE6C46A), modifier = Modifier.size(14.dp))
            }
        }
        FlowRow(Modifier.padding(top = 12.dp), horizontalArrangement = Arrangement.spacedBy(5.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
            Chip("${astrologer.experienceYears}+ yrs exp.", soft, Color.White)
            if (astrologer.languages.isNotEmpty()) Chip(astrologer.languages.joinToString(", "), soft, Color.White)
            astrologer.specialties.forEach { Chip(tr(it), soft, Color.White) }
        }
        Box(Modifier.padding(top = 12.dp).fillMaxWidth().height(1.dp).background(soft))
        Row(Modifier.padding(top = 18.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            PillButton("View Profile", false, Modifier.weight(1f), outline = Color(0xFFE6C46A), text = Color(0xFFE6C46A), onClick = onProfile)
            PillButton("Schedule Now", true, Modifier.weight(1f), onClick = onSchedule)
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
internal fun ListCard(astrologer: Astrologer, onProfile: () -> Unit, onCall: () -> Unit, onChat: () -> Unit, onNotify: () -> Unit) {
    val shape = RoundedCornerShape(16.dp)
    Column(Modifier.fillMaxWidth().clip(shape).background(CardCream).border(1.dp, GoldLine, shape).clickable(onClick = onProfile).padding(11.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Avatar(astrologer, 41.dp)
            Column(Modifier.weight(1f).padding(start = 9.dp)) {
                Text(astrologer.name, color = Night, fontFamily = Playfair, fontWeight = FontWeight.SemiBold, fontSize = 13.sp, maxLines = 1)
                if (astrologer.title.isNotBlank()) Text(tr(astrologer.title), color = Muted, fontSize = 9.5.sp, maxLines = 1)
            }
            Box(Modifier.size(34.dp).border(1.dp, GoldLine, CircleShape).clip(CircleShape).clickable(onClick = onNotify), contentAlignment = Alignment.Center) {
                Icon(Icons.Outlined.Notifications, "Notify me", tint = Night, modifier = Modifier.size(14.dp))
            }
        }
        Row(Modifier.padding(top = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            FlowRow(Modifier.weight(1f), horizontalArrangement = Arrangement.spacedBy(5.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                Chip(ratingText(astrologer), PaleGold, Night)
                Chip("${astrologer.experienceYears} yrs exp.", PaleGold, Night)
                if (astrologer.languages.isNotEmpty()) Chip(astrologer.languages.joinToString(", "), PaleGold, Night)
            }
            // A zero price means none has been set yet, not a free consultation.
            if (astrologer.pricePerMinute > 0) {
                Text("₹${astrologer.pricePerMinute}/min", color = Brown, fontWeight = FontWeight.Bold, fontSize = 12.sp, modifier = Modifier.padding(start = 6.dp))
            }
        }
        Box(Modifier.padding(top = 9.dp).fillMaxWidth().height(1.dp).background(GoldLine))
        Row(Modifier.padding(top = 9.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            PillButton("Call", false, Modifier.weight(1f), Icons.Outlined.Phone, onClick = onCall)
            PillButton("Chat", true, Modifier.weight(1f), Icons.Outlined.ChatBubbleOutline, onClick = onChat)
        }
    }
}
