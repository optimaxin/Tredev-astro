package com.tredevastro.app.ui.screens.horoscope

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.Call
import androidx.compose.material.icons.filled.ExpandLess
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.LocalFireDepartment
import androidx.compose.material.icons.filled.VpnKey
import androidx.compose.material.icons.outlined.Air
import androidx.compose.material.icons.outlined.CalendarMonth
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.Landscape
import androidx.compose.material.icons.outlined.StarOutline
import androidx.compose.material.icons.outlined.WaterDrop
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.R
import com.tredevastro.app.data.HOUSE_MEANINGS
import com.tredevastro.app.data.PLANET_META
import com.tredevastro.app.data.ZODIAC_SIGNS
import com.tredevastro.app.data.ordinal
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.network.ApiClient
import com.tredevastro.app.network.ApiResult
import com.tredevastro.app.network.HoroscopeBody
import com.tredevastro.app.network.HoroscopePeriodBody
import com.tredevastro.app.network.safeApiCall
import com.tredevastro.app.ui.components.ErrorBlock
import com.tredevastro.app.ui.components.LoadingBlock
import com.tredevastro.app.ui.theme.NotoSerif
import kotlinx.coroutines.launch

private val Ink = Color(0xFF1C1230)
private val Soft = Color(0xFF4A4250)
private val Gold = Color(0xFFB98220)
private val Deep = Color(0xFF7A4C0C)
private val Card = Color(0xFFFDF1DE)
private val Edge = Color(0xFFF5DFB8)
private val SignTint = ColorFilter.tint(Color(0xFF9A6A18))
private val DeepFill = Brush.horizontalGradient(listOf(Color(0xFFB07A22), Color(0xFF734608)))

private fun periodIcon(key: String): ImageVector = when (key) {
    "weekly-love" -> Icons.Outlined.FavoriteBorder
    "daily", "weekly" -> Icons.Outlined.CalendarMonth
    else -> Icons.Outlined.StarOutline
}

private fun elementIcon(element: String): ImageVector = when (element) {
    "Fire" -> Icons.Filled.LocalFireDepartment
    "Water" -> Icons.Outlined.WaterDrop
    "Air" -> Icons.Outlined.Air
    else -> Icons.Outlined.Landscape
}

/** The sign picked on Home, taken once by the next Horoscope screen. */
object PendingSign {
    var index = 0
}

@Composable
fun HoroscopeScreen(onTalk: () -> Unit) {
    var signIndex by rememberSaveable { mutableIntStateOf(PendingSign.index.also { PendingSign.index = 0 }) }
    var periodIndex by rememberSaveable { mutableIntStateOf(0) }
    val sign = ZODIAC_SIGNS[signIndex]
    val period = PERIODS[periodIndex]

    var data by remember { mutableStateOf<HoroscopeData?>(null) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    var reloadKey by remember { mutableStateOf(0) }
    var breakdownOpen by remember { mutableStateOf(false) }
    var openCategory by remember { mutableStateOf<String?>(null) }
    var signMenu by remember { mutableStateOf(false) }
    val signs = rememberLazyListState()
    val scroll = rememberScrollState()
    val scope = rememberCoroutineScope()

    LaunchedEffect(sign.eng, period.key, reloadKey) {
        data = null
        errorMessage = null
        openCategory = null
        if (period.apiPeriod == null) {
            when (val result = safeApiCall { ApiClient.service.getDailyHoroscope(HoroscopeBody(sign.eng)) }) {
                is ApiResult.Success -> result.data.let { data = HoroscopeData(it.moonSignRashi, it.date, it.transits) }
                is ApiResult.Failure -> errorMessage = result.message
            }
        } else {
            when (val result = safeApiCall { ApiClient.service.getHoroscopePeriod(HoroscopePeriodBody(sign.eng, period.apiPeriod)) }) {
                is ApiResult.Success -> result.data.let { data = HoroscopeData(it.moonSignRashi, it.date, it.transits, it.upcomingTransits) }
                is ApiResult.Failure -> errorMessage = result.message
            }
        }
    }

    Column(
        modifier = Modifier.fillMaxSize().background(Color(0xFFFEF5E6)).verticalScroll(scroll).padding(horizontal = 13.dp, vertical = 16.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Hero(sign.iconRes, onExplore = { scope.launch { scroll.animateScrollTo(scroll.maxValue) } })

        Ruled("✦  ${tr("RASHI RASHIPHAL")}  ✦", Gold, 10, Modifier.padding(top = 13.dp))
        Text(
            tr("Real, freshly-computed planetary transits, read against your Moon Sign — not a canned prediction."),
            color = Soft, fontSize = 10.sp, lineHeight = 13.sp, textAlign = TextAlign.Center,
            modifier = Modifier.padding(top = 5.dp, start = 34.dp, end = 34.dp),
        )

        LazyRow(
            modifier = Modifier.padding(top = 9.dp).fillMaxWidth().height(34.dp).background(Color(0xFFFBE8C8), RoundedCornerShape(50)),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            items(PERIODS.size) { i ->
                val tab = PERIODS[i]
                val active = i == periodIndex
                val color = if (active) Color.White else Ink
                Row(
                    Modifier.height(34.dp).clip(RoundedCornerShape(50))
                        .then(if (active) Modifier.background(DeepFill) else Modifier)
                        .clickable { periodIndex = i; breakdownOpen = false }.padding(horizontal = 15.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(periodIcon(tab.key), null, tint = color, modifier = Modifier.size(13.dp))
                    Text(tr(tab.label), color = color, fontSize = 10.sp, modifier = Modifier.padding(start = 6.dp))
                }
            }
        }

        Row(Modifier.padding(top = 12.dp).fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            LazyRow(state = signs, modifier = Modifier.weight(1f).padding(start = 14.dp), horizontalArrangement = Arrangement.spacedBy(18.dp)) {
                items(ZODIAC_SIGNS.size) { i ->
                    val item = ZODIAC_SIGNS[i]
                    val active = i == signIndex
                    Column(Modifier.width(43.dp).clickable { signIndex = i }, horizontalAlignment = Alignment.CenterHorizontally) {
                        Box(
                            Modifier.size(43.dp).background(Color(0xFFFCEACB), CircleShape).border(1.dp, if (active) Gold else Color.Transparent, CircleShape),
                            contentAlignment = Alignment.Center,
                        ) { Image(painterResource(item.iconRes), item.eng, contentScale = ContentScale.Fit, colorFilter = SignTint, modifier = Modifier.size(36.dp)) }
                        Text(tr(item.eng), color = if (active) Ink else Soft, fontSize = 9.sp, maxLines = 1, softWrap = false, modifier = Modifier.padding(top = 4.dp))
                    }
                }
            }
            Box(
                Modifier.padding(start = 8.dp, bottom = 14.dp).size(22.dp).clip(CircleShape).background(Color(0xFFFBE8C8))
                    .clickable { scope.launch { signs.animateScrollToItem((signs.firstVisibleItemIndex + 4).coerceAtMost(ZODIAC_SIGNS.size - 1)) } },
                contentAlignment = Alignment.Center,
            ) { Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, "More signs", tint = Ink, modifier = Modifier.size(16.dp)) }
        }

        // Sign details and the forecast share one card.
        Column(
            Modifier.padding(top = 12.dp).fillMaxWidth().shadow(2.dp, RoundedCornerShape(16.dp)).background(Color(0xFFFEF8EC)).padding(12.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Row(Modifier.fillMaxWidth().padding(start = 35.dp)) {
                Column(Modifier.weight(1f)) {
                    Text(tr(sign.sanskrit), color = Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 20.sp, lineHeight = 22.sp)
                    Text(tr("${sign.eng} Moon Sign"), color = Ink, fontSize = 11.sp)
                }
                Box {
                    Row(
                        Modifier.background(Color(0xFFFBE9CA), RoundedCornerShape(50)).clickable { signMenu = true }.padding(horizontal = 11.dp, vertical = 5.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(tr(sign.eng), color = Deep, fontSize = 10.sp)
                        Icon(Icons.Filled.KeyboardArrowDown, null, tint = Deep, modifier = Modifier.padding(start = 4.dp).size(13.dp))
                    }
                    DropdownMenu(expanded = signMenu, onDismissRequest = { signMenu = false }) {
                        ZODIAC_SIGNS.forEachIndexed { i, option ->
                            DropdownMenuItem(text = { Text(tr(option.eng)) }, onClick = { signIndex = i; signMenu = false })
                        }
                    }
                }
            }
            Row(Modifier.padding(top = 8.dp, start = 35.dp), horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                Spec("Ruling Graha", sign.rulingGraha, Icons.Outlined.StarOutline, Modifier.weight(1f))
                Spec("Element", sign.element, elementIcon(sign.element), Modifier.weight(1f))
                Spec("Traditional Key", "Rashi", Icons.Filled.VpnKey, Modifier.weight(1.2f))
            }

            val current = data
            if (current == null) {
                if (errorMessage != null) ErrorBlock(message = errorMessage.orEmpty(), onRetry = { reloadKey++ }) else LoadingBlock()
            } else {
                Row(Modifier.padding(top = 9.dp).fillMaxWidth().background(Card, RoundedCornerShape(11.dp)).padding(11.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text("✦", color = Gold, fontSize = 15.sp)
                    Text(
                        tr("Real planetary transits for ${current.date}, counted as houses from ${sign.eng} (treated as your Moon Sign) — the standard Vedic approach for rashi-based predictions."),
                        color = Ink, fontSize = 9.5.sp, lineHeight = 13.sp, modifier = Modifier.padding(start = 12.dp),
                    )
                }
                Ruled(tr(FORECAST_HEADING[period.key] ?: "Forecast"), Deep, 15, Modifier.padding(top = 9.dp))
                val relevant = PERIOD_RELEVANT_PLANETS[period.key]
                val transits = if (relevant != null) current.transits.filter { it.id in relevant } else current.transits
                fun reading(category: ForecastCategory) = buildForecastReading(category.houses, transits, current.upcomingTransits, signIndex)
                FORECAST_CATEGORIES.chunked(2).forEach { row ->
                    Row(Modifier.padding(top = 7.dp).fillMaxWidth().height(IntrinsicSize.Min), horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                        row.forEach { category ->
                            Forecast(category, reading(category), Modifier.weight(1f).fillMaxHeight()) {
                                openCategory = if (openCategory == category.label) null else category.label
                            }
                        }
                    }
                }
                FORECAST_CATEGORIES.firstOrNull { it.label == openCategory }?.let { category ->
                    Column(Modifier.padding(top = 7.dp).fillMaxWidth().background(Card, RoundedCornerShape(11.dp)).padding(12.dp)) {
                        Text("${category.emoji} ${tr(category.label)}", color = Deep, fontWeight = FontWeight.SemiBold, fontSize = 11.sp)
                        Text(tr(reading(category)), color = Soft, fontSize = 11.sp, lineHeight = 16.sp, modifier = Modifier.padding(top = 5.dp))
                    }
                }
            }
        }

        data?.let { current ->
            Row(
                Modifier.padding(top = 10.dp).height(24.dp).background(Color(0xFFFCEBCB), RoundedCornerShape(50)).clickable { breakdownOpen = !breakdownOpen }.padding(horizontal = 14.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(tr("Full technical transit breakdown"), color = Ink, fontSize = 10.sp)
                Icon(if (breakdownOpen) Icons.Filled.ExpandLess else Icons.Filled.ExpandMore, null, tint = Ink, modifier = Modifier.padding(start = 8.dp).size(15.dp))
            }
            if (breakdownOpen) Breakdown(current)
        }

        Row(
            Modifier.padding(top = 10.dp).fillMaxWidth().shadow(2.dp, RoundedCornerShape(16.dp)).background(Color(0xFFFEF8EC)).padding(horizontal = 22.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(Modifier.size(30.dp).background(Color(0xFFFBE9CA), CircleShape), contentAlignment = Alignment.Center) {
                Text("A", color = Deep, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
            }
            Column(Modifier.weight(1f).padding(horizontal = 14.dp)) {
                Text(tr("Want a full reading?"), color = Ink, fontWeight = FontWeight.SemiBold, fontSize = 11.sp)
                Text(tr("Talk to a live Vedic astrologer"), color = Soft, fontSize = 9.sp)
            }
            Row(
                Modifier.clip(RoundedCornerShape(11.dp)).background(DeepFill).clickable(onClick = onTalk).padding(horizontal = 18.dp, vertical = 7.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(Icons.Filled.Call, null, tint = Color.White, modifier = Modifier.size(13.dp))
                Text(tr("Talk"), color = Color.White, fontSize = 11.sp, modifier = Modifier.padding(start = 6.dp))
            }
        }
        Spacer(Modifier.height(8.dp))
    }
}

@Composable
private fun Hero(icon: Int, onExplore: () -> Unit) {
    Box(
        Modifier.fillMaxWidth().height(86.dp).clip(RoundedCornerShape(16.dp))
            .background(Brush.horizontalGradient(listOf(Color(0xFFDFAE55), Color(0xFFF8DFAE), Color(0xFFF9E3B8)))),
    ) {
        Image(painterResource(R.drawable.horoscope_sky), null, contentScale = ContentScale.FillHeight, modifier = Modifier.align(Alignment.CenterEnd).fillMaxHeight())
        Row(Modifier.fillMaxSize().padding(start = 11.dp), verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(67.dp).shadow(3.dp, CircleShape).background(Color(0xFFFFFDF7)), contentAlignment = Alignment.Center) {
                Image(painterResource(icon), null, colorFilter = SignTint, modifier = Modifier.size(54.dp))
            }
            Column(Modifier.padding(start = 12.dp)) {
                Text(tr("Free Horoscopes"), color = Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 21.sp)
                Text(tr("Real transits, read against\nyour Moon Sign"), color = Ink, fontSize = 10.sp, lineHeight = 14.sp)
            }
        }
        Text(
            tr("Explore") + "  →", color = Ink, fontSize = 10.sp,
            modifier = Modifier.align(Alignment.BottomEnd).padding(end = 13.dp, bottom = 7.dp).shadow(2.dp, RoundedCornerShape(50))
                .background(Color(0xFFFDF0D6)).clickable(onClick = onExplore).padding(horizontal = 11.dp, vertical = 5.dp),
        )
    }
}

/** A heading with a fading gold rule on each side. */
@Composable
private fun Ruled(text: String, color: Color, size: Int, modifier: Modifier = Modifier) {
    Row(modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.weight(1f).height(1.dp).background(Brush.horizontalGradient(listOf(Color.Transparent, Gold))))
        Text(text, color = color, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = size.sp, maxLines = 1, modifier = Modifier.padding(horizontal = 10.dp))
        Box(Modifier.weight(1f).height(1.dp).background(Brush.horizontalGradient(listOf(Gold, Color.Transparent))))
    }
}

@Composable
private fun Spec(label: String, value: String, icon: ImageVector, modifier: Modifier) {
    val shape = RoundedCornerShape(10.dp)
    Column(modifier.background(Card, shape).border(1.dp, Edge, shape).padding(vertical = 6.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Text(tr(label), color = Soft, fontSize = 8.5.sp, maxLines = 1)
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(top = 3.dp)) {
            Icon(icon, null, tint = Color(0xFFD89A2B), modifier = Modifier.size(12.dp))
            Text(tr(value), color = Ink, fontSize = 11.sp, maxLines = 1, modifier = Modifier.padding(start = 5.dp))
        }
    }
}

@Composable
private fun Forecast(category: ForecastCategory, text: String, modifier: Modifier, onClick: () -> Unit) {
    val shape = RoundedCornerShape(12.dp)
    Row(modifier.clip(shape).background(Card).border(1.dp, Edge, shape).clickable(onClick = onClick).padding(8.dp), verticalAlignment = Alignment.CenterVertically) {
        Text(category.emoji, fontSize = 17.sp, modifier = Modifier.align(Alignment.Top))
        Column(Modifier.weight(1f).padding(horizontal = 6.dp)) {
            Text(tr(category.label), color = Color(0xFF4A2608), fontWeight = FontWeight.SemiBold, fontSize = 8.5.sp, lineHeight = 11.sp)
            Text(tr(text), color = Soft, fontSize = 7.5.sp, lineHeight = 10.sp, maxLines = 2, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(top = 3.dp))
        }
        Box(Modifier.size(15.dp).background(Color(0xFFFBE6C0), CircleShape), contentAlignment = Alignment.Center) {
            Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, null, tint = Ink, modifier = Modifier.size(12.dp))
        }
    }
}

@Composable
private fun Breakdown(current: HoroscopeData) {
    Column(Modifier.padding(top = 8.dp).fillMaxWidth().background(Card, RoundedCornerShape(14.dp)).padding(13.dp)) {
        current.transits.sortedBy { it.house }.forEach { t ->
            val name = PLANET_META[t.id]?.name ?: t.id
            val dot = when (t.id) {
                in NATURAL_BENEFIC -> Color(0xFF4CAF7D)
                in NATURAL_MALEFIC -> Color(0xFFC85A5A)
                else -> Color(0xFF9A9A9A)
            }
            Row(Modifier.padding(vertical = 4.dp)) {
                Box(Modifier.padding(top = 5.dp).size(7.dp).background(dot, CircleShape))
                Column(Modifier.padding(start = 9.dp)) {
                    Text(tr("$name in ${t.rashi}") + if (t.retrograde) "  ℞" else "", color = Ink, fontSize = 11.sp, fontWeight = FontWeight.Medium)
                    Text(tr("${ordinal(t.house)} house — ${HOUSE_MEANINGS[t.house] ?: ""}"), color = Soft, fontSize = 10.sp)
                }
            }
        }
        if (current.upcomingTransits.isNotEmpty()) {
            Text(tr("Upcoming Sign Changes This Period"), color = Deep, fontSize = 12.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(top = 10.dp, bottom = 4.dp))
            current.upcomingTransits.forEach { event ->
                Row(Modifier.fillMaxWidth().padding(vertical = 3.dp)) {
                    Text("${PLANET_META[event.planetId]?.name ?: event.planetId}: ${event.fromRashi} → ${event.toRashi}", color = Ink, fontSize = 10.5.sp, modifier = Modifier.weight(1f))
                    Spacer(Modifier.width(8.dp))
                    Text(event.date.take(10), color = Soft, fontSize = 10.sp)
                }
            }
        }
        Text(
            tr("Dot colors show each planet's classical natural temperament (green = benefic, red = malefic, grey = neutral) — a fixed classical property of the planet itself, not a verdict on today specifically."),
            color = Soft, fontSize = 9.5.sp, lineHeight = 14.sp, modifier = Modifier.padding(top = 10.dp),
        )
    }
}
