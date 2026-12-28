package com.tredevastro.app.ui.screens.tools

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
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.R
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.ui.components.Lora
import com.tredevastro.app.ui.components.ToolColors
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin

/** General meaning of each number, as shown under it on the result frames. */
internal data class Trait(val title: String, val text: String)

internal val CORE_TRAITS = mapOf(
    1 to Trait("Independence", "You like to lead your own way."),
    2 to Trait("Partnership", "You value harmony and cooperation."),
    3 to Trait("Expression", "You are creative and enjoy sharing ideas."),
    4 to Trait("The builder", "You are steady, practical and reliable."),
    5 to Trait("Freedom", "You welcome change and new experiences."),
    6 to Trait("The carer", "You take responsibility for those you love."),
    7 to Trait("The seeker", "You look for truth and deeper meaning."),
    8 to Trait("The achiever", "You are drawn to leadership and results."),
    9 to Trait("Compassion", "You care about the wider good."),
    11 to Trait("Intuition", "You sense things others may miss."),
    22 to Trait("Master builder", "You can turn large ideas into reality."),
    33 to Trait("Master teacher", "You guide others with patience and care."),
)

internal val CYCLE_TRAITS = mapOf(
    1 to Trait("New beginnings", "Start something and take the first step."),
    2 to Trait("Patience", "Cooperate, listen and let things grow."),
    3 to Trait("Expression", "Share ideas and enjoy good company."),
    4 to Trait("Steady work", "Get organised and build step by step."),
    5 to Trait("Change", "Stay flexible and try something new."),
    6 to Trait("Home and care", "A time for family, responsibility and balance."),
    7 to Trait("Reflection", "Slow down, study and look inward."),
    8 to Trait("Results", "Focus on goals, work and money matters."),
    9 to Trait("Completion", "Finish what is pending and let go."),
    11 to Trait("Inspiration", "Trust your intuition and share your vision."),
    22 to Trait("Big plans", "Lay foundations for something lasting."),
    33 to Trait("Service", "Support and guide the people around you."),
)

/** Gradient card with the wordless logo ringed by the digits 1-9. */
@Composable
internal fun RingHero(title: String, subtitle: String, height: Int, digits: Boolean) {
    Box(Modifier.fillMaxWidth().height(height.dp).clip(RoundedCornerShape(20.dp)).background(ToolColors.Hero)) {
        Box(Modifier.align(Alignment.CenterEnd).padding(end = if (digits) 0.dp else 16.dp).size(if (digits) 140.dp else 100.dp), contentAlignment = Alignment.Center) {
            Box(Modifier.size(if (digits) 140.dp else 100.dp).border(1.dp, Color(0x66FFF1D0), CircleShape))
            if (digits) {
                Box(Modifier.size(104.dp).border(1.dp, Color(0x66FFF1D0), CircleShape))
                for (n in 1..9) {
                    val angle = Math.toRadians((n - 1) * 40.0 - 90)
                    Text("$n", color = Color(0xFFFFF1D0), fontFamily = Lora, fontSize = 11.sp, modifier = Modifier.offset((cos(angle) * 61).roundToInt().dp, (sin(angle) * 61).roundToInt().dp))
                }
            }
            Box(Modifier.size(if (digits) 82.dp else 86.dp).background(Color.White, CircleShape), contentAlignment = Alignment.Center) {
                Image(painterResource(R.drawable.logo_mark), null, modifier = Modifier.size(if (digits) 64.dp else 70.dp))
            }
        }
        Column(Modifier.align(Alignment.CenterStart).padding(start = 17.dp).width(178.dp)) {
            Text(tr(title), color = Color(0xFFFFF7E6), fontFamily = Lora, fontWeight = FontWeight.Medium, fontSize = 26.sp, lineHeight = 29.sp)
            Text(tr(subtitle), color = Color(0xFFFFF1D6), fontSize = 12.sp, lineHeight = 18.sp, modifier = Modifier.padding(top = 9.dp))
        }
    }
}

/** Banner with the open-book artwork. */
@Composable
internal fun BookHero(title: String, subtitle: String, golden: Boolean = false) {
    Box(
        Modifier.fillMaxWidth().height(138.dp).clip(RoundedCornerShape(18.dp))
            .background(Brush.horizontalGradient(if (golden) listOf(Color(0xFF8A4E12), Color(0xFFA5651C)) else listOf(Color(0xFF3A2512), Color(0xFF6B4520)))),
    ) {
        Image(
            painterResource(if (golden) R.drawable.numerology_book_gold else R.drawable.numerology_book), null,
            contentScale = ContentScale.FillHeight, modifier = Modifier.align(Alignment.CenterEnd).fillMaxHeight(),
        )
        Column(Modifier.align(Alignment.CenterStart).padding(start = 20.dp).width(160.dp)) {
            Text(tr(title), color = Color(0xFFFFF7E6), fontFamily = Lora, fontWeight = FontWeight.Medium, fontSize = 23.sp, lineHeight = 25.sp)
            Text(tr(subtitle), color = Color(0xFFFFF1D6), fontSize = 11.sp, lineHeight = 15.sp, modifier = Modifier.padding(top = 9.dp))
        }
    }
}

/** Two-column grid of number cards: label, big number, meaning. */
@Composable
internal fun TraitGrid(entries: List<Pair<String, Int>>, traits: Map<Int, Trait>) {
    entries.chunked(2).forEach { row ->
        Row(Modifier.padding(top = 10.dp).fillMaxWidth().height(IntrinsicSize.Min), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            row.forEach { (label, number) ->
                val shape = RoundedCornerShape(18.dp)
                Column(
                    Modifier.weight(1f).fillMaxHeight().background(ToolColors.Panel, shape).border(1.dp, ToolColors.Faint, shape).padding(12.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Text(tr(label), color = ToolColors.Soft, fontSize = 12.sp)
                    Text("$number", color = ToolColors.Gold, fontFamily = Lora, fontWeight = FontWeight.SemiBold, fontSize = 38.sp)
                    traits[number]?.let {
                        Text(tr(it.title), color = ToolColors.Ink, fontFamily = Lora, fontWeight = FontWeight.Medium, fontSize = 14.sp, textAlign = TextAlign.Center)
                        Text(tr(it.text), color = ToolColors.Soft, fontSize = 11.sp, lineHeight = 16.sp, textAlign = TextAlign.Center, modifier = Modifier.padding(top = 6.dp))
                    }
                }
            }
        }
    }
}
