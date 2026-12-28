package com.tredevastro.app.ui.screens.astrologers

import android.content.Intent
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ChatBubbleOutline
import androidx.compose.material.icons.outlined.Phone
import androidx.compose.material.icons.outlined.Share
import androidx.compose.material.icons.outlined.Videocam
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.network.ApiClient
import com.tredevastro.app.network.dto.ConsultationSlotDto
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

private data class Mode(val type: String, val title: String, val text: String, val icon: ImageVector)

private val MODES = listOf(
    Mode("chat", "Live Chat", "Type your questions and reread the answers anytime.", Icons.Outlined.ChatBubbleOutline),
    Mode("voice", "Voice Call", "A real conversation, your chart explained as you listen.", Icons.Outlined.Phone),
    Mode("video", "Video Call", "Face-to-face guidance with your chart shared on screen.", Icons.Outlined.Videocam),
)

private fun format(pattern: String, millis: Long) = SimpleDateFormat(pattern, Locale.getDefault()).format(Date(millis))
private fun rupees(amount: Int) = "₹%,d".format(amount)

/**
 * Real slots published for this astrologer (GET /api/astrologers/{id}/slots): their dates,
 * times, lengths and prices. Booking and payment are completed on the website.
 */
@Composable
fun ScheduleScreen(id: Int, onBack: () -> Unit) {
    val context = LocalContext.current
    var slots by remember { mutableStateOf<List<ConsultationSlotDto>?>(null) }
    var failed by remember { mutableStateOf(false) }
    var type by remember { mutableStateOf("voice") }
    var day by remember { mutableStateOf<String?>(null) }
    var slotId by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(id) {
        slots = try {
            ApiClient.service.getAstrologerSlots(id).data.orEmpty()
                .filter { !it.isBooked && it.scheduledAt > System.currentTimeMillis() }
                .sortedBy { it.scheduledAt }
        } catch (e: Exception) {
            failed = true
            emptyList()
        }
    }

    val ofType = slots.orEmpty().filter { it.type == type }
    val days = ofType.groupBy { format("yyyy-MM-dd", it.scheduledAt) }
    val currentDay = day?.takeIf { it in days } ?: days.keys.firstOrNull()
    val chosen = ofType.firstOrNull { it.id == slotId }
    val website = { openSite(context, "raghav-booking") }

    Column(Modifier.fillMaxSize().background(PageFill)) {
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(horizontal = 15.dp, vertical = 8.dp)) {
            ScreenHeader(onBack) {
                RoundIconButton(Icons.Outlined.Share, "Share") {
                    val send = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, "$SITE/raghav-booking")
                    context.startActivity(Intent.createChooser(send, null))
                }
            }
            Text(tr("SCHEDULE NOW"), color = Brown, fontSize = 11.sp, modifier = Modifier.padding(top = 6.dp))
            Text(tr("Choose how you'd like to connect"), color = Night, fontFamily = Playfair, fontWeight = FontWeight.Bold, fontSize = 23.sp, lineHeight = 28.sp, modifier = Modifier.padding(top = 3.dp))

            WithAstrologer(id) { a ->
                Text("${tr("With")} ${a.name}", color = Muted, fontSize = 11.5.sp, modifier = Modifier.padding(top = 4.dp))
            }

            MODES.forEach { mode ->
                val active = mode.type == type
                val cheapest = slots.orEmpty().filter { it.type == mode.type }.minByOrNull { it.price }
                val shape = RoundedCornerShape(18.dp)
                Row(
                    Modifier.padding(top = 10.dp).fillMaxWidth().clip(shape).background(if (active) Color(0xFFFCF1D4) else CardCream)
                        .border(1.dp, if (active) GoldEdge else GoldLine, shape)
                        .clickable { type = mode.type; slotId = null }.padding(15.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Box(Modifier.size(44.dp).background(PaleGold, CircleShape), contentAlignment = Alignment.Center) {
                        Icon(mode.icon, null, tint = Brown, modifier = Modifier.size(18.dp))
                    }
                    Column(Modifier.weight(1f).padding(horizontal = 11.dp)) {
                        Text(tr(mode.title), color = Night, fontFamily = Playfair, fontWeight = FontWeight.SemiBold, fontSize = 15.sp)
                        Text(tr(mode.text), color = Muted, fontSize = 11.sp, lineHeight = 16.sp)
                        if (cheapest != null) {
                            Row(Modifier.padding(top = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                                Text("${cheapest.durationMinutes} min", color = Night, fontSize = 10.sp, modifier = Modifier.background(PaleGold, RoundedCornerShape(50)).padding(horizontal = 8.dp, vertical = 3.dp))
                                Text(rupees(cheapest.price), color = Brown, fontWeight = FontWeight.Bold, fontSize = 13.sp, modifier = Modifier.padding(start = 8.dp))
                            }
                        }
                    }
                    Box(Modifier.size(22.dp).border(1.5.dp, GoldEdge, CircleShape), contentAlignment = Alignment.Center) {
                        if (active) Box(Modifier.size(9.dp).background(Brown, CircleShape))
                    }
                }
            }

            when {
                slots == null -> Text(tr("Loading…"), color = Muted, fontSize = 12.sp, modifier = Modifier.padding(top = 18.dp))
                currentDay == null -> Section("Pick a time") {
                    Text(
                        tr(if (failed) "Could not load the available times. Please try again." else "No times are open for this format right now."),
                        color = Muted, fontSize = 12.sp,
                    )
                    PillButton("Request a time on our website", false, Modifier.padding(top = 10.dp).fillMaxWidth(), onClick = website)
                }
                else -> {
                    Section("Pick a date") {
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                            items(days.keys.toList()) { key ->
                                val at = days.getValue(key).first().scheduledAt
                                val active = key == currentDay
                                val shape = RoundedCornerShape(13.dp)
                                Column(
                                    Modifier.width(59.dp).clip(shape).background(if (active) Color(0xFF8A5A0C) else CardCream)
                                        .border(1.dp, if (active) Color(0xFF8A5A0C) else GoldLine, shape)
                                        .clickable { day = key; slotId = null }.padding(vertical = 8.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                ) {
                                    Text(format("EEE", at), color = if (active) Color.White else Night, fontSize = 10.sp)
                                    Text(format("d MMM", at), color = if (active) Color.White else Night, fontFamily = Playfair, fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                                }
                            }
                        }
                    }
                    Section("Pick a time") {
                        days.getValue(currentDay).chunked(2).forEach { pair ->
                            Row(Modifier.padding(bottom = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                pair.forEach { slot ->
                                    val active = slot.id == slotId
                                    val shape = RoundedCornerShape(50)
                                    Text(
                                        format("h:mm a", slot.scheduledAt),
                                        color = Night, fontSize = 11.5.sp, textAlign = TextAlign.Center,
                                        modifier = Modifier.weight(1f).clip(shape).background(if (active) PaleGold else CardCream)
                                            .border(1.dp, if (active) GoldEdge else GoldLine, shape)
                                            .clickable { slotId = slot.id }.padding(vertical = 10.dp),
                                    )
                                }
                                if (pair.size == 1) Spacer(Modifier.weight(1f))
                            }
                        }
                    }
                }
            }

            if (chosen != null) {
                Row(Modifier.padding(top = 15.dp).fillMaxWidth().background(Color(0xFFFCF0D8), RoundedCornerShape(16.dp)).padding(15.dp), verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text(tr("Your session"), color = Muted, fontSize = 10.5.sp)
                        Text("${tr(MODES.first { it.type == type }.title)} · ${format("d MMM, h:mm a", chosen.scheduledAt)}", color = Night, fontWeight = FontWeight.SemiBold, fontSize = 12.sp)
                    }
                    Text(rupees(chosen.price), color = Brown, fontFamily = Playfair, fontWeight = FontWeight.SemiBold, fontSize = 16.sp)
                }
            }
            Spacer(Modifier.height(16.dp))
        }

        if (chosen != null) {
            Row(Modifier.fillMaxWidth().background(CardCream).padding(horizontal = 15.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(tr("Total"), color = Muted, fontSize = 10.5.sp)
                    Text(rupees(chosen.price), color = Night, fontFamily = Playfair, fontWeight = FontWeight.Bold, fontSize = 17.sp)
                }
                PillButton("Continue to Payment", true, Modifier.width(194.dp).height(50.dp), onClick = website)
            }
        }
    }
}

@Composable
private fun Section(title: String, content: @Composable () -> Unit) {
    val shape = RoundedCornerShape(18.dp)
    Column(Modifier.padding(top = 15.dp).fillMaxWidth().background(CardCream, shape).border(1.dp, GoldLine, shape).padding(15.dp)) {
        Text(tr(title), color = Night, fontFamily = Playfair, fontWeight = FontWeight.SemiBold, fontSize = 16.sp, modifier = Modifier.padding(bottom = 10.dp))
        content()
    }
}
