package com.tredevastro.app.ui.screens.tools

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.network.dto.RahuKetuTransitResultDto
import com.tredevastro.app.ui.components.Lora
import com.tredevastro.app.ui.components.ToolColors
import com.tredevastro.app.ui.components.ToolPanel

/** General meaning of each house counted from the Moon: theme, then what a transit there may stir. */
private val HOUSES = listOf(
    "self, body and outlook" to "Your direction and image",
    "money, family and speech" to "Earnings and family matters",
    "courage, effort and siblings" to "Initiative and new skills",
    "home, mother and comfort" to "Home and property matters",
    "creativity, children and learning" to "Studies and creative work",
    "health, debts and daily work" to "Routines and obstacles",
    "marriage and partnership" to "Relationships and agreements",
    "change and hidden matters" to "Sudden changes and research",
    "fortune, faith and long journeys" to "Beliefs, teachers and travel",
    "career and reputation" to "Work and public standing",
    "gains and networks" to "Ambitions and new contacts",
    "expenses, rest and faraway places" to "Spending, sleep and solitude",
)

/** The "Rahu Ketu Transit" result frame. */
@Composable
internal fun RahuKetuResult(result: RahuKetuTransitResultDto) {
    ToolPanel {
        Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
            Text(tr("Your Moon Rashi"), color = ToolColors.Soft, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
            Text(tr(result.moonRashi.title()), color = ToolColors.Ink, fontFamily = Lora, fontWeight = FontWeight.SemiBold, fontSize = 27.sp)
        }
    }
    Transit("Rahu transit", result.rahuTransitRashi, result.rahuHouseFromMoon) { "$it may come into focus." }
    Transit("Ketu transit", result.ketuTransitRashi, result.ketuHouseFromMoon) { "You may feel drawn to reflect on ${it.lowercase()}." }
}

@Composable
private fun Transit(label: String, rashi: String, house: Int, focus: (String) -> String) {
    ToolPanel(Modifier.padding(top = 12.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(tr(label), color = ToolColors.Soft, fontSize = 13.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
            Text(
                tr("House $house"), color = ToolColors.Brown, fontSize = 12.sp, fontWeight = FontWeight.SemiBold,
                modifier = Modifier.background(ToolColors.Field, RoundedCornerShape(50)).border(1.dp, ToolColors.Faint, RoundedCornerShape(50)).padding(horizontal = 11.dp, vertical = 4.dp),
            )
        }
        Text(tr(rashi.title()), color = ToolColors.Gold, fontFamily = Lora, fontWeight = FontWeight.SemiBold, fontSize = 27.sp, modifier = Modifier.padding(top = 4.dp))
        HOUSES.getOrNull(house - 1)?.let { (theme, area) ->
            Text(tr("The house of $theme. ${focus(area)}"), color = ToolColors.Soft, fontSize = 13.sp, lineHeight = 19.sp, modifier = Modifier.padding(top = 7.dp))
        }
    }
}

private fun String.title() = replaceFirstChar { it.uppercase() }
