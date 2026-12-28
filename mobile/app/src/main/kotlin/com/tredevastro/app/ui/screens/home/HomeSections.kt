package com.tredevastro.app.ui.screens.home

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.WbSunny
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.saveable.rememberSaveable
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
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.R
import com.tredevastro.app.data.ZODIAC_SIGNS
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.navigation.Routes
import com.tredevastro.app.ui.theme.NotoSerif
import java.text.SimpleDateFormat
import java.util.Locale

// Colours sampled from the home frame of the customer Figma design.
internal val Ink = Color(0xFF141414)
internal val SubInk = Color(0xFF666666)
internal val Gold = Color(0xFFC68E2C)
private val Terracotta = Color(0xFFA8603C)
private val LinkNavy = Color(0xFF0A0A6E)
private val TileBorder = Color(0xFFF3C94F)

/** General sign traits. Not a forecast: the dated forecast is on the Horoscope screen. */
private val SIGN_TRAITS = mapOf(
    "Aries" to "Bold, energetic and full of ideas. Trust your instincts!",
    "Taurus" to "Steady, patient and grounded. Value what lasts.",
    "Gemini" to "Curious, quick and expressive. Stay open to learning.",
    "Cancer" to "Caring, intuitive and protective. Listen to your heart.",
    "Leo" to "Warm, confident and generous. Let your light show.",
    "Virgo" to "Thoughtful, precise and helpful. Details matter.",
    "Libra" to "Fair, graceful and social. Seek balance.",
    "Scorpio" to "Deep, focused and determined. Look beneath the surface.",
    "Sagittarius" to "Free-spirited, hopeful and honest. Aim high.",
    "Capricorn" to "Disciplined, practical and patient. Build step by step.",
    "Aquarius" to "Original, independent and humane. Think ahead.",
    "Pisces" to "Imaginative, kind and sensitive. Make room to dream.",
)

@Composable
internal fun GreetingBanner(name: String) {
    Box(modifier = Modifier.fillMaxWidth().height(98.dp)) {
        Image(painterResource(R.drawable.home_greeting), null, contentScale = ContentScale.FillBounds, modifier = Modifier.fillMaxSize())
        Column(modifier = Modifier.align(Alignment.CenterStart).padding(start = 114.dp)) {
            Text(tr("Namaste"), color = Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 25.sp, lineHeight = 28.sp)
            Text(name, color = Ink, fontSize = 12.sp, lineHeight = 16.sp, maxLines = 1, modifier = Modifier.padding(start = 3.dp))
        }
    }
}

@Composable
internal fun NakshatraPill(text: String, onClick: () -> Unit) {
    val shape = RoundedCornerShape(50)
    Box(
        modifier = Modifier.fillMaxWidth().height(40.dp).shadow(4.dp, shape).background(Color(0xFFEBDDD1), shape).clip(shape).clickable(onClick = onClick),
        contentAlignment = Alignment.CenterStart,
    ) {
        Text(tr(text), color = Terracotta, fontSize = 12.sp, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(horizontal = 13.dp))
    }
}

@Composable
internal fun HoroscopeCard(onOpen: (Int) -> Unit) {
    var signIndex by rememberSaveable { mutableIntStateOf(0) }
    val sign = ZODIAC_SIGNS[signIndex]
    var menuOpen by remember { mutableStateOf(false) }
    val date = remember { SimpleDateFormat("dd MMM, yyyy", Locale.getDefault()).format(java.util.Date()) }
    val shape = RoundedCornerShape(14.dp)

    Column(
        modifier = Modifier.fillMaxWidth().height(94.dp).shadow(3.dp, shape).background(Color(0xFFFDF5E8))
            .border(1.dp, Gold, shape).clickable { onOpen(signIndex) }.padding(horizontal = 26.dp, vertical = 9.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(Icons.Filled.WbSunny, null, tint = Color(0xFFD89A2B), modifier = Modifier.size(17.dp))
            Text(tr("Today's Horoscope"), color = Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 13.sp, lineHeight = 16.sp, modifier = Modifier.weight(1f).padding(start = 6.dp))
            Text(date, color = Ink, fontSize = 8.sp, lineHeight = 11.sp)
        }
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(top = 2.dp)) {
            if (sign.eng == "Aries") {
                Image(painterResource(R.drawable.home_aries), null, modifier = Modifier.size(56.dp))
            } else {
                Box(Modifier.size(56.dp).background(Color(0xFFFDECC8), CircleShape).border(1.dp, Color(0xFFF2D08A), CircleShape), contentAlignment = Alignment.Center) {
                    Image(painterResource(sign.iconRes), null, modifier = Modifier.size(40.dp))
                }
            }
            Column(modifier = Modifier.weight(1f).padding(start = 18.dp, end = 8.dp)) {
                Box {
                    Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.clickable { menuOpen = true }) {
                        Text(tr(sign.eng), color = Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 14.sp, lineHeight = 16.sp)
                        Icon(Icons.Filled.KeyboardArrowDown, "Choose sign", tint = Ink, modifier = Modifier.padding(start = 6.dp).size(15.dp))
                    }
                    DropdownMenu(expanded = menuOpen, onDismissRequest = { menuOpen = false }) {
                        ZODIAC_SIGNS.forEachIndexed { index, option ->
                            DropdownMenuItem(text = { Text(tr(option.eng)) }, onClick = { signIndex = index; menuOpen = false })
                        }
                    }
                }
                Text(tr(SIGN_TRAITS[sign.eng].orEmpty()), color = Color(0xFF444444), fontSize = 8.5.sp, lineHeight = 12.sp, maxLines = 2)
            }
            ArrowDisc(Color(0xFFFCE7BF), Ink)
        }
    }
}

@Composable
internal fun ArrowDisc(background: Color, tint: Color) {
    Box(Modifier.size(19.dp).background(background, CircleShape), contentAlignment = Alignment.Center) {
        Icon(Icons.AutoMirrored.Filled.ArrowForward, null, tint = tint, modifier = Modifier.size(12.dp))
    }
}

@Composable
internal fun SectionTitle(title: String, subtitle: String? = null, onViewAll: (() -> Unit)? = null) {
    Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        Column(modifier = Modifier.weight(1f)) {
            Text(tr(title), color = Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 25.sp, lineHeight = 28.sp)
            if (subtitle != null) Text(tr(subtitle), color = SubInk, fontSize = 12.sp, lineHeight = 15.sp)
        }
        if (onViewAll != null) {
            Text(tr("View All"), color = LinkNavy, fontSize = 12.sp, modifier = Modifier.clickable(onClick = onViewAll).padding(8.dp))
        }
    }
}

private data class Guide(val label: String, val icon: Int, val iconSize: Int, val route: String)

private val GUIDES = listOf(
    Guide("Kundli", R.drawable.home_ic_kundli, 54, Routes.KUNDLI),
    Guide("Panchang", R.drawable.home_ic_panchang, 39, Routes.PANCHANG),
    Guide("Horoscope", R.drawable.home_ic_horoscope, 35, Routes.HOROSCOPE),
    Guide("Gemstone", R.drawable.home_ic_gem, 32, Routes.GEMSTONE),
    Guide("Matching", R.drawable.home_ic_matching, 31, Routes.KUNDLI_MATCHING),
    Guide("Numerology", R.drawable.home_ic_numerology, 58, Routes.NUMEROLOGY),
)

@Composable
internal fun CosmicGuideGrid(onNavigate: (String) -> Unit) {
    Box(modifier = Modifier.fillMaxWidth().height(229.dp)) {
        Image(
            painterResource(R.drawable.home_wheel), null,
            contentScale = ContentScale.FillWidth,
            modifier = Modifier.fillMaxWidth().align(Alignment.Center).alpha(0.4f),
        )
        Column(modifier = Modifier.fillMaxWidth().padding(horizontal = 1.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            GUIDES.chunked(3).forEach { row ->
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    row.forEach { guide ->
                        val shape = RoundedCornerShape(14.dp)
                        Column(modifier = Modifier.weight(1f), horizontalAlignment = Alignment.CenterHorizontally) {
                            Box(
                                modifier = Modifier.fillMaxWidth().height(75.dp).shadow(3.dp, shape).background(Color.White)
                                    .border(1.dp, TileBorder, shape).clickable { onNavigate(guide.route) },
                                contentAlignment = Alignment.Center,
                            ) {
                                Image(painterResource(guide.icon), null, modifier = Modifier.size(guide.iconSize.dp))
                            }
                            Text(tr(guide.label), color = Ink, fontSize = 12.sp, lineHeight = 16.sp, textAlign = TextAlign.Center, modifier = Modifier.padding(top = 9.dp))
                        }
                    }
                }
            }
        }
    }
}

@Composable
internal fun JyotishBanner(onClick: () -> Unit) {
    Box(
        modifier = Modifier.fillMaxWidth().height(132.dp).shadow(6.dp, RoundedCornerShape(14.dp))
            .background(Brush.horizontalGradient(listOf(Color(0xFF0A1440), Color(0xFF0F1D4F)))).clickable(onClick = onClick),
    ) {
        Image(painterResource(R.drawable.home_jyotish), null, contentScale = ContentScale.FillHeight, modifier = Modifier.fillMaxHeight().align(Alignment.CenterEnd))
        Column(modifier = Modifier.padding(start = 17.dp, top = 13.dp).width(215.dp)) {
            Text(tr("VEDIC JYOTISH"), color = Color(0xFFE7B65C), fontSize = 10.sp, lineHeight = 13.sp, fontWeight = FontWeight.Bold)
            Text(
                tr("Discover the Map\nWritten at Your Birth"),
                color = Color.White, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 18.sp, lineHeight = 19.sp,
                modifier = Modifier.padding(top = 5.dp),
            )
            Text(tr("Explore your Rashis, Grahas and Nakshatras with an authentic Vedic Kundli — free, instantly."), color = Color(0xFFD9DCEA), fontSize = 8.5.sp, lineHeight = 11.sp, modifier = Modifier.padding(top = 4.dp))
        }
        Row(modifier = Modifier.align(Alignment.BottomCenter).offset(y = (-7).dp), horizontalArrangement = Arrangement.spacedBy(5.dp)) {
            listOf(1f, 0.45f, 0.45f).forEach { Box(Modifier.size(5.dp).clip(CircleShape).background(Color.White.copy(alpha = it))) }
        }
    }
}
