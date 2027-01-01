package com.tredevastro.app.ui.screens.astrologers

import android.content.Intent
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Chat
import androidx.compose.material.icons.filled.AccountCircle
import androidx.compose.material.icons.filled.CardGiftcard
import androidx.compose.material.icons.filled.Group
import androidx.compose.material.icons.filled.Phone
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material.icons.outlined.AllInclusive
import androidx.compose.material.icons.outlined.CalendarMonth
import androidx.compose.material.icons.outlined.Schedule
import androidx.compose.material.icons.outlined.Share
import androidx.compose.material.icons.outlined.Spa
import androidx.compose.material.icons.outlined.StarOutline
import androidx.compose.material.icons.outlined.VerifiedUser
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.tredevastro.app.R
import com.tredevastro.app.data.Astrologer
import com.tredevastro.app.data.fetchAstrologers
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.network.ApiResult
import com.tredevastro.app.ui.components.LoadingBlock

private val Ink = Color(0xFF101440)
private val Accent = Color(0xFFB07C22)

/** Loads one astrologer from the catalogue and shows [content], or says why it cannot. */
@Composable
internal fun WithAstrologer(id: Int, content: @Composable (Astrologer) -> Unit) {
    var found by remember { mutableStateOf<Astrologer?>(null) }
    var message by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(id) {
        when (val result = fetchAstrologers()) {
            is ApiResult.Success -> {
                found = result.data.firstOrNull { it.id == id }
                if (found == null) message = "This astrologer is no longer listed."
            }
            is ApiResult.Failure -> message = result.message
        }
    }
    val astrologer = found
    when {
        astrologer != null -> content(astrologer)
        message != null -> Text(tr(message!!), color = Muted, fontSize = 13.sp, modifier = Modifier.padding(24.dp))
        else -> LoadingBlock()
    }
}

@Composable
fun AstrologerProfileScreen(id: Int, onBack: () -> Unit, onChat: (Int) -> Unit, onCall: (Int) -> Unit) {
    val context = LocalContext.current
    Column(Modifier.fillMaxSize().background(Color(0xFFFCF1DF)).verticalScroll(rememberScrollState()).padding(horizontal = 13.dp, vertical = 8.dp)) {
        ScreenHeader(onBack) {
            RoundIconButton(Icons.Outlined.Share, "Share") {
                val send = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, "$SITE/astrologers/$id")
                context.startActivity(Intent.createChooser(send, null))
            }
        }
        WithAstrologer(id) { a -> ProfileBody(a, onCall = { onCall(id) }, onChat = { onChat(id) }) }
    }
}

@Composable
private fun Panel(modifier: Modifier = Modifier, content: @Composable BoxScope.() -> Unit) {
    val shape = RoundedCornerShape(16.dp)
    Box(modifier.fillMaxWidth().shadow(2.dp, shape).background(Color(0xFFFEF7EC))) { content() }
}

@Composable
private fun ProfileBody(a: Astrologer, onCall: () -> Unit, onChat: () -> Unit) {
    // Skip a title such as "Acharya" or "Dr." to reach the name.
    val words = a.name.split(' ').filter { it.isNotBlank() }
    val first = words.firstOrNull { it.trimEnd('.').lowercase() !in setOf("acharya", "dr", "pandit", "pt", "shri", "astro", "guru") } ?: a.name
    Panel(Modifier.padding(top = 10.dp)) {
        Row(Modifier.padding(end = 8.dp, bottom = 10.dp)) {
            Box(Modifier.size(width = 130.dp, height = 130.dp).background(Color(0xFFEDEDED)), contentAlignment = Alignment.Center) {
                Icon(Icons.Filled.AccountCircle, null, tint = Color(0xFF9A7236), modifier = Modifier.size(128.dp))
                if (a.avatarUrl != null) AsyncImage(a.avatarUrl, a.name, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxSize())
            }
            Column(Modifier.weight(1f).padding(start = 10.dp, top = 12.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(a.name, color = Ink, fontFamily = Playfair, fontWeight = FontWeight.SemiBold, fontSize = 20.sp, lineHeight = 23.sp, modifier = Modifier.weight(1f, fill = false))
                    Icon(Icons.Filled.Verified, "Verified", tint = Color(0xFFD89A2B), modifier = Modifier.padding(start = 5.dp).size(16.dp))
                }
                if (a.title.isNotBlank()) Text(tr(a.title), color = Ink, fontSize = 10.5.sp)
                if (a.languages.isNotEmpty()) {
                    Text(a.languages.joinToString("  |  "), color = Ink, fontSize = 10.sp, modifier = Modifier.padding(top = 6.dp).background(Color(0xFFFAEBD0), RoundedCornerShape(50)).padding(horizontal = 9.dp, vertical = 3.dp))
                }
                Row(Modifier.padding(top = 12.dp)) {
                    Stat(Icons.Filled.Star, if (a.reviewCount == 0) "New" else "%.1f".format(a.rating), "Rating", Modifier.weight(1f))
                    Stat(Icons.Outlined.Schedule, "${a.experienceYears} yrs", "Experience", Modifier.weight(1f))
                    Stat(Icons.Filled.Group, "${a.consultationCount}", "Consultations", Modifier.weight(1.2f))
                }
            }
        }
    }
    Row(Modifier.padding(top = 18.dp, start = 5.dp, end = 3.dp), horizontalArrangement = Arrangement.spacedBy(9.dp)) {
        ConsultButton(Icons.Filled.Phone, "Audio Call", a.callPrice, false, Modifier.weight(1f), onCall)
        ConsultButton(Icons.AutoMirrored.Filled.Chat, "Chat", a.pricePerMinute, true, Modifier.weight(1f), onChat)
    }
    if (a.bio.isNotBlank()) {
        var expanded by remember { mutableStateOf(false) }
        Panel(Modifier.padding(top = 17.dp)) {
            Image(painterResource(R.drawable.profile_wheel), null, modifier = Modifier.align(Alignment.BottomEnd).size(64.dp).alpha(0.7f))
            Column(Modifier.padding(14.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Outlined.Spa, null, tint = Accent, modifier = Modifier.size(22.dp))
                    Text("${tr("About")} $first", color = Ink, fontFamily = Playfair, fontWeight = FontWeight.SemiBold, fontSize = 14.sp, modifier = Modifier.weight(1f).padding(start = 9.dp))
                    Text(tr(if (expanded) "View Less" else "View More") + "  →", color = Accent, fontSize = 10.5.sp, modifier = Modifier.clickable { expanded = !expanded })
                }
                Text(tr(a.bio), color = Color(0xFF2E2A38), fontSize = 10.5.sp, lineHeight = 15.sp, maxLines = if (expanded) Int.MAX_VALUE else 5, modifier = Modifier.padding(top = 9.dp))
            }
        }
    }
    Panel(Modifier.padding(top = 11.dp)) {
        Column(Modifier.padding(14.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Outlined.CalendarMonth, null, tint = Accent, modifier = Modifier.size(18.dp))
                Text("${tr("Why Choose")} $first?", color = Ink, fontFamily = Playfair, fontWeight = FontWeight.SemiBold, fontSize = 13.sp, modifier = Modifier.padding(start = 11.dp))
            }
            Row(Modifier.padding(top = 9.dp)) {
                Reason(Icons.Outlined.Spa, "Trusted\nAstrologer", Modifier.weight(1f))
                Reason(Icons.Outlined.VerifiedUser, "Verified\nProfile", Modifier.weight(1f))
                Reason(Icons.Outlined.StarOutline, "Personalized\nGuidance", Modifier.weight(1f))
                Reason(Icons.Outlined.AllInclusive, "Holistic\nApproach", Modifier.weight(1f))
            }
        }
    }
    // Only an offer that is actually configured for this astrologer is shown.
    if (a.offerPercent > 0) {
        Row(Modifier.padding(top = 11.dp).fillMaxWidth().background(Color(0xFFFAE6C4), RoundedCornerShape(14.dp)).padding(horizontal = 16.dp, vertical = 9.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(Icons.Filled.CardGiftcard, null, tint = Accent, modifier = Modifier.size(22.dp))
            Column(Modifier.weight(1f).padding(start = 11.dp)) {
                Text("${a.offerPercent}% OFF", color = Ink, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                Text(tr("on your consultation"), color = Muted, fontSize = 9.5.sp)
            }
            PillButton("Claim Offer  →", false, Modifier.width(96.dp), onClick = onChat)
        }
    }
}

@Composable
private fun Stat(icon: ImageVector, value: String, label: String, modifier: Modifier) {
    Column(modifier, horizontalAlignment = Alignment.CenterHorizontally) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(icon, null, tint = Color(0xFFC68E2C), modifier = Modifier.size(12.dp))
            Text(tr(value), color = Ink, fontSize = 10.sp, maxLines = 1, softWrap = false, modifier = Modifier.padding(start = 2.dp))
        }
        Text(tr(label), color = Muted, fontSize = 8.sp, maxLines = 1, softWrap = false)
    }
}

@Composable
private fun ConsultButton(icon: ImageVector, label: String, price: Int, filled: Boolean, modifier: Modifier, onClick: () -> Unit) {
    val shape = RoundedCornerShape(50)
    val fill = if (filled) Brush.verticalGradient(listOf(Color(0xFFCB9136), Color(0xFFA06A18))) else Brush.verticalGradient(listOf(Color(0xFFFEF6E8), Color(0xFFFBE9CB)))
    Row(
        modifier.height(48.dp).shadow(2.dp, shape).background(fill).border(1.dp, Color(0xFFEFD29C), shape).clickable(onClick = onClick),
        horizontalArrangement = Arrangement.Center,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(icon, null, tint = if (filled) Color.White else Accent, modifier = Modifier.size(22.dp))
        Column(Modifier.padding(start = 12.dp)) {
            Text(tr(label), color = if (filled) Color.White else Ink, fontSize = 12.sp, lineHeight = 15.sp, fontWeight = FontWeight.Medium)
            if (price > 0) Text("₹$price/min", color = if (filled) Color.White else Muted, fontSize = 10.sp, lineHeight = 13.sp)
        }
    }
}

@Composable
private fun Reason(icon: ImageVector, label: String, modifier: Modifier) {
    Column(modifier, horizontalAlignment = Alignment.CenterHorizontally) {
        Box(Modifier.size(40.dp).clip(CircleShape).background(Color(0xFFFBEBCD)), contentAlignment = Alignment.Center) {
            Icon(icon, null, tint = Accent, modifier = Modifier.size(20.dp))
        }
        Text(tr(label), color = Color(0xFF2E2A38), fontSize = 9.sp, lineHeight = 12.sp, textAlign = TextAlign.Center, modifier = Modifier.padding(top = 6.dp))
    }
}
