package com.tredevastro.app.ui.screens.kundli

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowDownward
import androidx.compose.material.icons.filled.ExpandLess
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.PictureAsPdf
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.data.PLANET_META
import com.tredevastro.app.data.rashiIndexOf
import com.tredevastro.app.data.rulingGrahaFor
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.network.dto.KundliFullDto
import com.tredevastro.app.ui.components.LoadingBlock
import com.tredevastro.app.ui.theme.NotoSerif
import com.tredevastro.app.util.formatIsoTime24h
import com.tredevastro.app.util.formatWindow24h
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Locale

private val Ink = Color(0xFF14102E)
private val Soft = Color(0xFF5A525C)
private val Gold = Color(0xFFA8741C)
private val Card = Color(0xFFFEF7EA)
private val Tint = Color(0xFFFCEDD0)

/** The design names four tabs; the app's other three sections follow them. */
private val TABS = listOf(
    KundliTab.OVERVIEW to "Kundli",
    KundliTab.TIMELINE to "Dasha",
    KundliTab.CHARTS to "Chart View",
    KundliTab.PREDICTIONS to "Insights",
    KundliTab.GOCHAR to "Gochar",
    KundliTab.REMEDIES to "Remedies",
    KundliTab.ADVANCED to "Advanced",
)

@Composable
internal fun KundliResult(
    result: KundliFullDto,
    profile: BirthProfile,
    selectedHouse: Int,
    onHouseSelected: (Int) -> Unit,
    onEditDetails: () -> Unit,
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var tab by remember { mutableStateOf(KundliTab.OVERVIEW) }
    var exporting by remember { mutableStateOf(false) }
    val born = remember(profile.dobMillis) { SimpleDateFormat("d MMMM, yyyy", Locale.getDefault()).format(profile.dobMillis) }

    Column(Modifier.padding(top = 10.dp, bottom = 14.dp)) {
        Text(tr("Generate Your Kundli"), color = Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 21.sp)
        Text(tr("Your complete astrological chart"), color = Soft, fontSize = 10.5.sp)

        Row(
            Modifier.padding(top = 9.dp).fillMaxWidth().background(Tint, RoundedCornerShape(12.dp)).padding(horizontal = 10.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text("$born  ·  ${profile.place}", color = Ink, fontSize = 10.sp, maxLines = 1, modifier = Modifier.weight(1f))
            Row(Modifier.clip(RoundedCornerShape(50)).background(Card).clickable(onClick = onEditDetails).padding(horizontal = 12.dp, vertical = 5.dp), verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Outlined.Edit, null, tint = Gold, modifier = Modifier.size(12.dp))
                Text(tr("Edit"), color = Ink, fontSize = 10.sp, modifier = Modifier.padding(start = 5.dp))
            }
        }

        LazyRow(Modifier.padding(top = 9.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            items(TABS) { (key, label) ->
                val active = key == tab
                Text(
                    tr(label), color = if (active) Color.White else Ink, fontSize = 10.sp,
                    modifier = Modifier.clip(RoundedCornerShape(50)).background(if (active) Color(0xFFB8842C) else Tint)
                        .clickable { tab = key }.padding(horizontal = 17.dp, vertical = 8.dp),
                )
            }
        }

        when (tab) {
            KundliTab.OVERVIEW -> Overview(result, selectedHouse, onHouseSelected, onDetail = { tab = KundliTab.CHARTS })
            KundliTab.CHARTS -> KundliChartsTab(result = result, modifier = Modifier.padding(top = 16.dp))
            KundliTab.GOCHAR -> KundliGocharTab(result = result, modifier = Modifier.padding(top = 16.dp))
            KundliTab.TIMELINE -> KundliTimelineTab(result = result, modifier = Modifier.padding(top = 16.dp))
            KundliTab.PREDICTIONS -> KundliPredictionsTab(result = result, modifier = Modifier.padding(top = 16.dp))
            KundliTab.REMEDIES -> KundliRemediesTab(result = result, modifier = Modifier.padding(top = 16.dp))
            KundliTab.ADVANCED -> KundliAdvancedTab(result = result, modifier = Modifier.padding(top = 16.dp))
        }

        if (exporting) {
            LoadingBlock(modifier = Modifier.padding(top = 16.dp))
        } else {
            val shape = RoundedCornerShape(16.dp)
            Row(
                Modifier.padding(top = 14.dp).fillMaxWidth().shadow(2.dp, shape).background(Card).clickable {
                    exporting = true
                    scope.launch {
                        exportKundliPdf(context, result, profile)
                        exporting = false
                    }
                }.padding(horizontal = 14.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Disc { Icon(Icons.Outlined.PictureAsPdf, null, tint = Gold, modifier = Modifier.size(17.dp)) }
                Column(Modifier.weight(1f).padding(start = 12.dp)) {
                    Text(tr("Download Kundli Report"), color = Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                    Text("(PDF)", color = Soft, fontSize = 9.5.sp)
                }
                Box(Modifier.size(28.dp).background(Color(0xFFA8741C), CircleShape), contentAlignment = Alignment.Center) {
                    Icon(Icons.Filled.ArrowDownward, "Download", tint = Color.White, modifier = Modifier.size(16.dp))
                }
            }
        }
    }
}

@Composable
private fun Disc(content: @Composable () -> Unit) {
    Box(Modifier.size(30.dp).background(Tint, CircleShape), contentAlignment = Alignment.Center) { content() }
}

@Composable
private fun Panel(content: @Composable ColumnScope.() -> Unit) {
    Column(Modifier.padding(top = 10.dp).fillMaxWidth().shadow(1.dp, RoundedCornerShape(14.dp)).background(Card).padding(10.dp), content = content)
}

@Composable
private fun Heading(title: String, action: String? = null, onAction: () -> Unit = {}) {
    Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
        Text("✦", color = Gold, fontSize = 13.sp)
        Text(tr(title), color = Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 13.sp, modifier = Modifier.weight(1f).padding(start = 8.dp))
        if (action != null) Text(tr(action) + "  ›", color = Gold, fontSize = 9.5.sp, modifier = Modifier.clickable(onClick = onAction))
    }
}

@Composable
private fun Overview(result: KundliFullDto, selectedHouse: Int, onHouseSelected: (Int) -> Unit, onDetail: () -> Unit) {
    val kundli = result.kundli
    val p = result.panchang
    val ascendant = kundli.ascendant.rashi
    val moon = kundli.planets.find { it.id == "moon" }?.rashi ?: "—"
    val sun = kundli.planets.find { it.id == "sun" }?.rashi ?: "—"

    Panel {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.weight(1.25f)) {
                KundliChart(
                    onHouseSelected = onHouseSelected,
                    ascendantRashiIndex = remember(kundli) { rashiIndexOf(ascendant) },
                    housePlanets = remember(kundli) { houseToPlanets(kundli) },
                )
            }
            Column(Modifier.weight(1f).padding(start = 9.dp)) {
                Text(tr("Your Kundli Chart"), color = Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 12.sp)
                listOf("Ascendant (Lagna)" to ascendant, "Moon Sign" to moon, "Sun Sign" to sun).forEach { (label, value) ->
                    Column(Modifier.padding(top = 7.dp)) {
                        Text(tr(label), color = Soft, fontSize = 8.5.sp, lineHeight = 11.sp)
                        Text(tr(value), color = Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 12.sp, lineHeight = 14.sp)
                    }
                }
                Text(
                    tr("View Detailed Chart") + "  ›", color = Ink, fontSize = 8.5.sp,
                    modifier = Modifier.padding(top = 9.dp).border(1.dp, Color(0xFFE5C989), RoundedCornerShape(50)).clickable(onClick = onDetail).padding(horizontal = 9.dp, vertical = 4.dp),
                )
            }
        }
        Text(
            tr("House $selectedHouse · Moon Nakshatra: ${kundli.moonNakshatra.name} (pada ${kundli.moonNakshatra.pada})"),
            color = Gold, fontSize = 10.sp, modifier = Modifier.padding(top = 8.dp),
        )
    }

    var more by remember { mutableStateOf(false) }
    Panel {
        Heading("Panchang at a Glance", if (more) "Hide Details" else "View Details") { more = !more }
        val glance = listOf(
            "Tithi" to "${p.tithi.paksha} ${p.tithi.name}", "Nakshatra" to p.nakshatra.name, "Yoga" to p.yoga,
            "Karana" to p.karana, "Sunrise" to formatIsoTime24h(p.sunrise), "Sunset" to formatIsoTime24h(p.sunset),
        )
        val extra = listOf(
            "Vara" to p.vara, "Nakshatra Pada" to "${p.nakshatra.pada}", "Nakshatra Lord" to p.nakshatra.lord.replaceFirstChar { it.uppercase() },
            "Moon Rashi" to p.moonRashi, "Ascendant Lord" to rulingGrahaFor(ascendant), "Abhijit Muhurat" to formatWindow24h(p.abhijitMuhurat),
            "Rahu Kalam" to formatWindow24h(p.rahuKaal), "Yamaganda" to formatWindow24h(p.yamagandaKaal), "Gulika Kalam" to formatWindow24h(p.gulikaKaal),
        )
        Tiles(if (more) glance + extra else glance, columns = 3)
    }

    var open by remember { mutableStateOf<String?>(null) }
    Panel {
        Heading("What Your Chart Means")
        val reading = result.ascendantPredictions
        Text(tr(reading.description), color = Ink, fontSize = 9.5.sp, lineHeight = 14.sp, modifier = Modifier.padding(top = 6.dp, start = 4.dp))
        val sections = listOf(
            "Personality" to reading.personality,
            "Love & Relationships" to reading.relationship,
            "Career & Profession" to reading.career,
            "Health & Wellness" to reading.health,
            "Ascendant" to result.analysis.lagna,
            "Moon" to result.analysis.moon,
            "Planets" to result.analysis.planets.joinToString("\n\n") { "${PLANET_META[it.id]?.name ?: it.id}: ${it.text}" },
        )
        sections.filter { it.second.isNotBlank() }.forEach { (title, text) ->
            val expanded = open == title
            Column(Modifier.fillMaxWidth().clickable { open = if (expanded) null else title }.padding(horizontal = 4.dp, vertical = 5.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(tr(title), color = Ink, fontSize = 10.sp, modifier = Modifier.weight(1f))
                    Icon(if (expanded) Icons.Filled.ExpandLess else Icons.Filled.ExpandMore, null, tint = Ink, modifier = Modifier.size(15.dp))
                }
                if (expanded) Text(tr(text), color = Soft, fontSize = 10.sp, lineHeight = 15.sp, modifier = Modifier.padding(top = 3.dp))
            }
        }
    }

    Text(tr("Avakhada Chakra"), color = Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 20.sp, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(top = 16.dp))
    Text(tr("Explore planetary combinations for deeper insights"), color = Soft, fontSize = 10.sp, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth())
    val a = result.avakhada
    Panel {
        Tiles(
            listOf(
                "Varna" to a.varna, "Vashya" to a.vashya, "Yoni" to a.yoni, "Gana" to a.gana, "Nadi" to a.nadi,
                "Paya" to a.paya, "Tatva" to a.tatva, "Sign Lord" to a.signLord.replaceFirstChar { it.uppercase() }, "Nakshatra Lord" to a.nakshatraLord.replaceFirstChar { it.uppercase() }, "Charan" to "${a.pada}",
            ),
            columns = 2,
        )
    }
}

@Composable
private fun Tiles(fields: List<Pair<String, String>>, columns: Int) {
    fields.chunked(columns).forEach { row ->
        Row(Modifier.padding(top = 6.dp).fillMaxWidth().height(IntrinsicSize.Min), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            row.forEach { (label, value) ->
                Column(Modifier.weight(1f).fillMaxHeight().background(Tint, RoundedCornerShape(10.dp)).padding(horizontal = 10.dp, vertical = 6.dp)) {
                    Text(tr(label), color = Soft, fontSize = 8.5.sp, lineHeight = 11.sp)
                    Text(tr(value), color = Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 11.5.sp, lineHeight = 14.sp)
                }
            }
            repeat(columns - row.size) { Spacer(Modifier.weight(1f)) }
        }
    }
}
