package com.tredevastro.app.ui.screens.panchang

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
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
import androidx.compose.material.icons.filled.Block
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.NightsStay
import androidx.compose.material.icons.filled.Public
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.Spa
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.WbSunny
import androidx.compose.material.icons.filled.WbTwilight
import androidx.compose.material.icons.outlined.FilterVintage
import androidx.compose.material.icons.outlined.Waves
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
import com.tredevastro.app.R
import com.tredevastro.app.data.PLANET_META
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.network.ApiClient
import com.tredevastro.app.network.ApiResult
import com.tredevastro.app.network.PanchangBody
import com.tredevastro.app.network.dto.GrahaPositionDto
import com.tredevastro.app.network.dto.PanchangDto
import com.tredevastro.app.network.safeApiCall
import com.tredevastro.app.ui.components.ErrorBlock
import com.tredevastro.app.ui.components.LoadingBlock
import com.tredevastro.app.ui.theme.NotoSerif
import com.tredevastro.app.util.formatIsoTime24h
import com.tredevastro.app.util.formatWindow24h
import java.text.SimpleDateFormat
import java.util.Locale

private const val LATITUDE = 28.6139
private const val LONGITUDE = 77.2090
private const val LOCATION = "New Delhi, India"

private val Ink = Color(0xFF1C1230)
private val Soft = Color(0xFF6A5F5A)
private val Gold = Color(0xFFB98220)
private val Panel = Color(0xFFFEF6E9)
private val Edge = Color(0xFFF5DFB8)
private val Disc = Color(0xFFFCE9C4)

@Composable
fun PanchangScreen(onBack: (() -> Unit)? = null) {
    val context = LocalContext.current
    var panchang by remember { mutableStateOf<PanchangDto?>(null) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    var reloadKey by remember { mutableStateOf(0) }
    val today = remember { SimpleDateFormat("EEEE, d MMMM yyyy", Locale.getDefault()).format(java.util.Date()) }

    LaunchedEffect(reloadKey) {
        errorMessage = null
        val date = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(java.util.Date())
        when (val result = safeApiCall { ApiClient.service.getPanchang(PanchangBody(date, LATITUDE, LONGITUDE)) }) {
            is ApiResult.Success -> panchang = result.data
            is ApiResult.Failure -> errorMessage = result.message
        }
    }

    Column(Modifier.fillMaxSize().background(Color(0xFFFEF3E0)).verticalScroll(rememberScrollState())) {
        Box(Modifier.fillMaxWidth().height(122.dp)) {
            Image(painterResource(R.drawable.panchang_temple), null, contentScale = ContentScale.FillHeight, modifier = Modifier.align(Alignment.BottomEnd).fillMaxHeight())
            Column(Modifier.padding(start = 21.dp, top = 17.dp)) {
                Text(tr("Sacred Panchang"), color = Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 26.sp, lineHeight = 29.sp)
                Text(tr("Your daily cosmic guide"), color = Soft, fontSize = 12.sp)
                Column(Modifier.padding(top = 8.dp).background(Color(0xD9FCEFD9), RoundedCornerShape(22.dp)).padding(horizontal = 14.dp, vertical = 6.dp)) {
                    HeroLine(Icons.Filled.CalendarMonth, today)
                    HeroLine(Icons.Filled.LocationOn, tr(LOCATION))
                }
            }
        }

        val p = panchang
        if (p == null) {
            val message = errorMessage
            if (message != null) ErrorBlock(message = message, onRetry = { reloadKey++ }) else LoadingBlock()
            return@Column
        }

        Column(Modifier.padding(horizontal = 12.dp).shadow(2.dp, RoundedCornerShape(16.dp)).background(Panel).padding(9.dp)) {
            TileRow {
                Tile(Icons.Filled.WbSunny, "Tithi", p.tithi.name, "${p.tithi.paksha} Paksha")
                Tile(Icons.Filled.Star, "Nakshatra", p.nakshatra.name, "Pada ${p.nakshatra.pada}")
                Tile(Icons.Filled.NightsStay, "Moon Rashi", p.moonRashi, null)
            }
            TileRow {
                Tile(Icons.Outlined.Waves, "Weekday", p.vara, null)
                Tile(Icons.Filled.Spa, "Yoga", p.yoga, null)
                Tile(Icons.Outlined.FilterVintage, "Karana", p.karana, null)
            }
            Row(Modifier.padding(top = 7.dp).fillMaxWidth().background(Color(0xFFFCEBCB), RoundedCornerShape(12.dp)).padding(9.dp), verticalAlignment = Alignment.CenterVertically) {
                SunMoon(Icons.Filled.WbTwilight, "Sunrise / Sunset", "${formatIsoTime24h(p.sunrise)} – ${formatIsoTime24h(p.sunset)}", Modifier.weight(1f))
                Box(Modifier.width(1.dp).height(28.dp).background(Color(0x66B98220)))
                SunMoon(Icons.Filled.NightsStay, "Moonrise / Moonset", "${formatIsoTime24h(p.moonrise)} – ${formatIsoTime24h(p.moonset)}", Modifier.weight(1f).padding(start = 8.dp))
            }

            val good = listOfNotNull(
                p.abhijitMuhurat?.let { "Abhijit Muhurat" to formatWindow24h(it) },
                p.vijayaMuhurat?.let { "Vijaya Muhurat" to formatWindow24h(it) },
                p.amritKaal?.let { "Amrit Kaal" to formatWindow24h(it) },
                if (p.sarvarthaSiddhiYoga) "Sarvartha Siddhi Yoga" to "Today" else null,
            )
            Times("Auspicious – Shubh", "Good Time", Icons.Filled.CheckCircle, good, Color(0xFFE6F0DA), Color(0xFF1F6B2A))
            val bad = listOfNotNull(
                p.rahuKaal?.let { "Rahu Kaal" to formatWindow24h(it) },
                p.yamagandaKaal?.let { "Yamaganda Kaal" to formatWindow24h(it) },
            )
            Times("Inauspicious – Ashubh", "Avoid", Icons.Filled.Block, bad, Color(0xFFFBDCCB), Color(0xFF9B2F1E))

            if (p.maas.isNotBlank() || p.samvat != null) {
                TileRow {
                    Tile(null, "Sun Rashi", p.sunRashi, null)
                    Tile(null, "Maas · Ritu", listOf(p.maas, p.ritu).filter { it.isNotBlank() }.joinToString(" · ").ifBlank { "—" }, null)
                    Tile(null, "Vikram / Shaka", p.samvat?.let { "${it.vikram} / ${it.shaka}" } ?: "—", null)
                }
            }
            if (p.grahaPositions.isNotEmpty()) Grahas(p.grahaPositions)
        }

        Row(
            Modifier.padding(horizontal = 28.dp, vertical = 12.dp).fillMaxWidth().height(36.dp).shadow(3.dp, RoundedCornerShape(50))
                .background(Brush.verticalGradient(listOf(Color(0xFFD6A242), Color(0xFF9C6A18))))
                .clickable { sharePanchangImage(context, p, LOCATION) },
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(Icons.Filled.Share, null, tint = Color.White, modifier = Modifier.size(15.dp))
            Text(tr("Share Panchang"), color = Color.White, fontSize = 12.sp, modifier = Modifier.padding(start = 9.dp))
        }
        Text(tr("Indian Standard Time (IST)"), color = Soft, fontSize = 9.5.sp, modifier = Modifier.align(Alignment.CenterHorizontally).padding(bottom = 12.dp))
    }
}

@Composable
private fun HeroLine(icon: ImageVector, text: String) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Icon(icon, null, tint = Color(0xFF8A5A14), modifier = Modifier.size(12.dp))
        Text(text, color = Ink, fontSize = 9.5.sp, lineHeight = 15.sp, modifier = Modifier.padding(start = 8.dp))
    }
}

@Composable
private fun TileRow(content: @Composable androidx.compose.foundation.layout.RowScope.() -> Unit) {
    Row(Modifier.padding(top = 7.dp).fillMaxWidth().height(IntrinsicSize.Min), horizontalArrangement = Arrangement.spacedBy(7.dp), content = content)
}

@Composable
private fun androidx.compose.foundation.layout.RowScope.Tile(icon: ImageVector?, label: String, value: String, note: String?) {
    val shape = RoundedCornerShape(12.dp)
    Column(
        Modifier.weight(1f).fillMaxHeight().background(Color(0xFFFDF2DF), shape).border(1.dp, Edge, shape).padding(horizontal = 5.dp, vertical = 5.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        if (icon != null) {
            Box(Modifier.size(28.dp).background(Disc, CircleShape), contentAlignment = Alignment.Center) {
                Icon(icon, null, tint = Gold, modifier = Modifier.size(17.dp))
            }
        }
        Text(tr(label), color = Soft, fontSize = 9.5.sp, modifier = Modifier.padding(top = 3.dp))
        Text(tr(value), color = Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 13.sp, lineHeight = 14.sp, textAlign = TextAlign.Center)
        if (note != null) {
            Text(tr(note), color = Color(0xFF7A4C0C), fontSize = 8.5.sp, lineHeight = 11.sp, modifier = Modifier.padding(top = 4.dp).background(Disc, RoundedCornerShape(50)).padding(horizontal = 9.dp, vertical = 2.dp))
        }
    }
}

@Composable
private fun SunMoon(icon: ImageVector, label: String, value: String, modifier: Modifier) {
    Row(modifier, verticalAlignment = Alignment.CenterVertically) {
        Icon(icon, null, tint = Gold, modifier = Modifier.size(18.dp))
        Column(Modifier.padding(start = 9.dp)) {
            Text(tr(label), color = Soft, fontSize = 8.5.sp, lineHeight = 11.sp)
            Text(value, color = Ink, fontSize = 10.sp, lineHeight = 14.sp)
        }
    }
}

@Composable
private fun Times(title: String, badge: String, badgeIcon: ImageVector, times: List<Pair<String, String>>, background: Color, accent: Color) {
    if (times.isEmpty()) return
    Column(Modifier.padding(top = 9.dp).fillMaxWidth().background(background, RoundedCornerShape(12.dp)).padding(horizontal = 9.dp, vertical = 8.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(Icons.Filled.Spa, null, tint = accent, modifier = Modifier.size(19.dp))
            Text(tr(title), color = accent, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 13.sp, modifier = Modifier.weight(1f).padding(start = 9.dp))
            Icon(badgeIcon, null, tint = accent, modifier = Modifier.size(12.dp))
            Text(tr(badge), color = accent, fontSize = 9.sp, modifier = Modifier.padding(start = 4.dp))
        }
        times.chunked(3).forEach { row ->
            Row(Modifier.padding(top = 6.dp).fillMaxWidth()) {
                row.forEach { (name, time) ->
                    Column(Modifier.weight(1f), horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(tr(name), color = accent, fontSize = 9.5.sp, textAlign = TextAlign.Center)
                        Text(tr(time), color = Ink, fontSize = 9.5.sp)
                    }
                }
            }
        }
    }
}

@Composable
private fun Grahas(grahas: List<GrahaPositionDto>) {
    Column(Modifier.padding(top = 10.dp).fillMaxWidth().background(Color(0xFFFEF9EF), RoundedCornerShape(16.dp)).padding(12.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(Icons.Filled.Public, null, tint = Gold, modifier = Modifier.size(19.dp))
            Text(tr("Graha Positions"), color = Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 13.sp, modifier = Modifier.padding(start = 10.dp))
        }
        Row(Modifier.padding(top = 6.dp).fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(22.dp)) {
            listOf(grahas.take(4), grahas.drop(4)).forEach { half ->
                Column(Modifier.weight(1f).padding(start = 8.dp)) {
                    half.forEach { g ->
                        Row(Modifier.fillMaxWidth().padding(vertical = 1.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text(tr(PLANET_META[g.id]?.name?.substringBefore(' ') ?: g.id.replaceFirstChar { it.uppercase() }), color = Ink, fontSize = 9.5.sp)
                            Text(tr(g.rashi), color = Ink, fontSize = 9.5.sp)
                        }
                    }
                }
            }
        }
    }
}
