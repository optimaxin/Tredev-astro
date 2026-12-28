package com.tredevastro.app.ui.screens.alltools

import androidx.compose.material.icons.outlined.SelfImprovement
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Tag
import androidx.compose.material.icons.outlined.CalendarToday
import androidx.compose.material.icons.outlined.Diamond
import androidx.compose.material.icons.outlined.GridOn
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.JoinInner
import androidx.compose.material.icons.outlined.WarningAmber
import androidx.compose.material.icons.outlined.WbSunny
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
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.R
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.navigation.Routes
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

private val Ink = Color(0xFF17161E)
private val Gold = Color(0xFF8A5F10)
private val Soft = Color(0xFF6E685E)
private val Card = Color(0xFFFFFBF0)
private val Line = Color(0xFFEFE0B4)
private val Band = Color(0xFFF6EACB)
private val GoldFill = Brush.linearGradient(listOf(Color(0xFFE6C675), Color(0xFFBA8A2C)))

private data class AllTool(val name: String, val note: String, val route: String?)
private data class ToolCategory(val label: String, val icon: ImageVector, val tools: List<AllTool>)

// The design's tool list. Several names share one route, as they do on the website.
// A null route shows "Soon": Vastu has no backend endpoint.
private val CATEGORIES = listOf(
    ToolCategory(
        "Daily Astrology", Icons.Outlined.WbSunny,
        listOf(
            AllTool("Today's Panchang", "Tithi, nakshatra, yoga", Routes.PANCHANG),
            AllTool("Muhurat Finder", "Auspicious timings", Routes.MUHURAT_FINDER),
            AllTool("Choghadiya", "Day's good & bad slots", Routes.CHOGHADIYA),
            AllTool("Abhijit Muhurat", "Most favourable time", Routes.ABHIJIT_MUHURAT),
        ),
    ),
    ToolCategory(
        "Birth Details", Icons.Outlined.GridOn,
        listOf(
            AllTool("Free Kundli", "Your birth chart", Routes.KUNDLI),
            AllTool("Moon Sign Calculator", "Find your Rashi", Routes.NAKSHATRA_FINDER),
            AllTool("Nakshatra Finder", "Your birth star", Routes.NAKSHATRA_FINDER),
            AllTool("Lucky Color & Date", "Personal lucky picks", Routes.LUCKY),
            AllTool("Baby Name Calculator", "Names by nakshatra", Routes.BABY_NAME),
            AllTool("Lal Kitab", "Lal Kitab remedies", Routes.LAL_KITAB),
        ),
    ),
    ToolCategory(
        "Matching", Icons.Outlined.JoinInner,
        listOf(
            AllTool("Kundli Matching", "Ashtakoot Guna Milan", Routes.KUNDLI_MATCHING),
            AllTool("Love Compatibility", "Check your match", Routes.KUNDLI_MATCHING),
            AllTool("FLAMES", "Classic name game", Routes.FLAMES),
        ),
    ),
    ToolCategory(
        "Doshas", Icons.Outlined.WarningAmber,
        listOf(
            AllTool("Kaal Sarp Dosha", "Check & remedies", Routes.KAAL_SARP),
            AllTool("Pitra Dosha", "Check & remedies", Routes.PITRA_DOSHA),
            AllTool("Sade Sati", "Saturn transit status", Routes.SADE_SATI),
            AllTool("Rahu Ketu Transit", "Current transit effects", Routes.RAHU_KETU_TRANSIT),
        ),
    ),
    ToolCategory("Pooja", Icons.Outlined.SelfImprovement, listOf(AllTool("Pooja & Rituals", "Sessions and videos", Routes.POOJA))),
    ToolCategory(
        "Numerology", Icons.Filled.Tag,
        listOf(
            AllTool("My Numerology", "Your core numbers", Routes.NUMEROLOGY),
            AllTool("Life Path Number", "From your birth date", Routes.NUMEROLOGY),
            AllTool("Name Numerology", "From your name", Routes.NUMEROLOGY),
            AllTool("Numerology Match", "Number compatibility", Routes.NUMEROLOGY_MATCH),
            AllTool("Numerology Horoscope", "Daily by number", Routes.NUMEROLOGY_HOROSCOPE),
            AllTool("Chinese Zodiac", "Your animal sign", Routes.CHINESE_ZODIAC),
        ),
    ),
    ToolCategory(
        "Gemstones", Icons.Outlined.Diamond,
        listOf(
            AllTool("Gemstone Finder", "Stones for your chart", Routes.GEMSTONE),
            AllTool("Birthstone Guide", "By month & rashi", Routes.GEMSTONE),
        ),
    ),
    ToolCategory("Vastu", Icons.Outlined.Home, listOf(AllTool("Vastu Calculator", "", null))),
)

private val ESSENTIALS = listOf(
    Triple("Kundli", Icons.Outlined.GridOn, Routes.KUNDLI),
    Triple("Panchang", Icons.Outlined.CalendarToday, Routes.PANCHANG),
    Triple("Horoscope", Icons.Outlined.WbSunny, Routes.HOROSCOPE),
    Triple("Numerology", Icons.Filled.Tag, Routes.NUMEROLOGY),
    Triple("Gemstones", Icons.Outlined.Diamond, Routes.GEMSTONE),
    Triple("Matching", Icons.Outlined.JoinInner, Routes.KUNDLI_MATCHING),
)

@Composable
fun AllToolsScreen(onNavigate: (String) -> Unit, onBack: () -> Unit) {
    var query by rememberSaveable { mutableStateOf("") }
    var filter by rememberSaveable { mutableStateOf("All") }

    val shown = CATEGORIES.filter { filter == "All" || it.label == filter }
        .map { c -> c.copy(tools = c.tools.filter { it.name.contains(query.trim(), ignoreCase = true) }) }
        .filter { it.tools.isNotEmpty() }
    val browsing = query.isBlank() && filter == "All"

    Box(Modifier.fillMaxSize().background(Color(0xFFFDF6E8))) {
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 18.dp)) {
            Box(
                Modifier.padding(top = 14.dp, bottom = 14.dp).shadow(1.dp, CircleShape).size(40.dp).clip(CircleShape)
                    .background(Color.White).clickable(onClick = onBack),
                contentAlignment = Alignment.Center,
            ) { Icon(Icons.AutoMirrored.Filled.ArrowBack, "Back", tint = Ink, modifier = Modifier.size(19.dp)) }
            Text(tr("TREDEVAASTRO · FREE TOOLS"), color = Gold, fontSize = 10.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.sp)
            Text(tr("All Vedic Tools"), color = Ink, fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold, fontSize = 30.sp)
            SearchBox(query) { query = it }

            if (browsing) TodayCard { onNavigate(Routes.PANCHANG) }

            Row(Modifier.padding(top = 15.dp).horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                (listOf("All") + CATEGORIES.map { it.label }).forEach { label -> Chip(label, filter == label) { filter = label } }
            }

            if (browsing) {
                Heading("Essentials")
                ESSENTIALS.chunked(3).forEach { row ->
                    Row(Modifier.padding(top = 9.dp), horizontalArrangement = Arrangement.spacedBy(9.dp)) {
                        row.forEach { (name, icon, route) -> Essential(name, icon, Modifier.weight(1f)) { onNavigate(route) } }
                    }
                }
            }

            if (shown.isNotEmpty()) {
                Heading("All Tools")
                val shape = RoundedCornerShape(18.dp)
                Column(Modifier.padding(top = 9.dp).fillMaxWidth().clip(shape).background(Card).border(1.dp, Line, shape)) {
                    shown.forEach { category ->
                        Text(
                            tr(category.label).uppercase(), color = Gold, fontSize = 10.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.sp,
                            modifier = Modifier.fillMaxWidth().background(Band).padding(horizontal = 13.dp, vertical = 9.dp),
                        )
                        category.tools.forEach { tool -> ToolRow(tool, category.icon) { tool.route?.let(onNavigate) } }
                    }
                }
            } else {
                Text(tr("No tools match your search."), color = Soft, fontSize = 13.sp, modifier = Modifier.padding(top = 24.dp))
            }
            Box(Modifier.height(24.dp))
        }
        Image(
            painterResource(R.drawable.home_chat_fab), "Talk to an astrologer",
            modifier = Modifier.align(Alignment.BottomEnd).padding(14.dp).size(46.dp).clickable { onNavigate(Routes.ASTROLOGERS) },
        )
    }
}

@Composable
private fun SearchBox(query: String, onQuery: (String) -> Unit) {
    val shape = RoundedCornerShape(50)
    Row(
        Modifier.padding(top = 14.dp).fillMaxWidth().height(45.dp).clip(shape).background(Card).border(1.dp, Line, shape).padding(horizontal = 16.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(Icons.Filled.Search, null, tint = Gold, modifier = Modifier.size(17.dp))
        Box(Modifier.padding(start = 10.dp).weight(1f)) {
            if (query.isEmpty()) Text(tr("Search kundli, panchang, gemstones..."), color = Soft, fontSize = 13.sp, maxLines = 1)
            BasicTextField(query, onQuery, singleLine = true, textStyle = TextStyle(color = Ink, fontSize = 13.sp), modifier = Modifier.fillMaxWidth())
        }
    }
}

@Composable
private fun TodayCard(onClick: () -> Unit) {
    val shape = RoundedCornerShape(18.dp)
    Row(
        Modifier.padding(top = 16.dp).fillMaxWidth().shadow(4.dp, shape).clip(shape).background(GoldFill).clickable(onClick = onClick).padding(16.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column(Modifier.weight(1f)) {
            Text(tr("TODAY"), color = Ink, fontSize = 10.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.sp)
            Text(tr("Today's Panchang"), color = Ink, fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold, fontSize = 20.sp)
            Text(SimpleDateFormat("EEEE, MMMM d", Locale.getDefault()).format(Date()), color = Ink, fontSize = 11.sp)
        }
        Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, null, tint = Ink, modifier = Modifier.size(20.dp))
    }
}

@Composable
private fun Chip(label: String, selected: Boolean, onClick: () -> Unit) {
    val shape = RoundedCornerShape(50)
    Text(
        tr(label), color = Ink, fontSize = 12.sp, fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
        modifier = Modifier.clip(shape)
            .then(if (selected) Modifier.background(GoldFill) else Modifier.background(Card).border(1.dp, Line, shape))
            .clickable(onClick = onClick).padding(horizontal = 15.dp, vertical = 9.dp),
    )
}

@Composable
private fun Heading(text: String) {
    Text(tr(text), color = Ink, fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold, fontSize = 18.sp, modifier = Modifier.padding(top = 20.dp))
}

@Composable
private fun Essential(name: String, icon: ImageVector, modifier: Modifier, onClick: () -> Unit) {
    val shape = RoundedCornerShape(16.dp)
    Column(
        modifier.clip(shape).background(Card).border(1.dp, Line, shape).clickable(onClick = onClick).padding(vertical = 12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Box(Modifier.size(35.dp).background(GoldFill, CircleShape), contentAlignment = Alignment.Center) {
            Icon(icon, null, tint = Ink, modifier = Modifier.size(18.dp))
        }
        Text(tr(name), color = Ink, fontSize = 11.5.sp, fontWeight = FontWeight.Bold, maxLines = 1, modifier = Modifier.padding(top = 7.dp))
    }
}

@Composable
private fun ToolRow(tool: AllTool, icon: ImageVector, onClick: () -> Unit) {
    Box(Modifier.fillMaxWidth().height(1.dp).background(Line))
    Row(
        Modifier.fillMaxWidth().clickable(enabled = tool.route != null, onClick = onClick).padding(horizontal = 13.dp, vertical = 9.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.size(32.dp).background(Band, CircleShape), contentAlignment = Alignment.Center) {
            Icon(icon, null, tint = Gold, modifier = Modifier.size(16.dp))
        }
        Column(Modifier.weight(1f).padding(start = 11.dp)) {
            Text(tr(tool.name), color = if (tool.route != null) Ink else Soft, fontSize = 13.sp, lineHeight = 18.sp, fontWeight = FontWeight.Medium)
            if (tool.note.isNotEmpty()) Text(tr(tool.note), color = Soft, fontSize = 11.sp, lineHeight = 15.sp)
        }
        if (tool.route != null) {
            Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, null, tint = Gold, modifier = Modifier.size(16.dp))
        } else {
            Text(tr("Soon"), color = Soft, fontSize = 10.sp, modifier = Modifier.background(Band, RoundedCornerShape(50)).padding(horizontal = 9.dp, vertical = 3.dp))
        }
    }
}
