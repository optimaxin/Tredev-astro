package com.tredevastro.app.ui.screens.tools

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.R
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.network.ApiClient
import com.tredevastro.app.network.ChineseZodiacBody
import com.tredevastro.app.network.FlamesBody
import com.tredevastro.app.network.dto.ChineseZodiacResultDto
import com.tredevastro.app.network.dto.FlamesOutcomeDto
import com.tredevastro.app.network.safeApiCall
import com.tredevastro.app.ui.components.Lora
import com.tredevastro.app.ui.components.ToolButton
import com.tredevastro.app.ui.components.ToolColors
import com.tredevastro.app.ui.components.ToolDateField
import com.tredevastro.app.ui.components.ToolPage
import com.tredevastro.app.ui.components.ToolPanel
import com.tredevastro.app.ui.components.ToolTextField
import java.util.Calendar

@Composable
private fun Result(label: String, value: String, modifier: Modifier = Modifier) {
    Column(modifier.background(ToolColors.Field, RoundedCornerShape(12.dp)).padding(horizontal = 14.dp, vertical = 12.dp)) {
        Text(tr(label), color = ToolColors.Soft, fontSize = 11.sp)
        Text(tr(value), color = ToolColors.Ink, fontFamily = Lora, fontWeight = FontWeight.Medium, fontSize = 17.sp)
    }
}

@Composable
fun ChineseZodiacScreen(onBack: () -> Unit) {
    var dob by rememberSaveable { mutableStateOf<Long?>(null) }
    val (state, run) = rememberCalculation<ChineseZodiacResultDto>()
    val result = state.result
    val calculate = {
        dob?.let { date ->
            val year = Calendar.getInstance().apply { timeInMillis = date }.get(Calendar.YEAR)
            run { safeApiCall { ApiClient.service.getChineseZodiac(ChineseZodiacBody(year)) } }
        }
        Unit
    }

    ToolPage(onBack, footer = {
        if (result == null) Submit("Find My Chinese Zodiac", "Pick a date of birth to continue.", dob != null, state, calculate)
        else ToolButton("✦ " + tr("Check Another")) { state.result = null }
    }) {
        Box(Modifier.fillMaxWidth().height(160.dp).clip(RoundedCornerShape(20.dp)).background(Brush.horizontalGradient(listOf(Color(0xFFB07C28), Color(0xFFE8C885))))) {
            Image(painterResource(R.drawable.zodiac_dragon), null, contentScale = ContentScale.FillHeight, modifier = Modifier.align(Alignment.CenterEnd).fillMaxHeight())
            Column(Modifier.align(Alignment.CenterStart).padding(start = 20.dp).width(160.dp)) {
                Text(tr("Chinese Zodiac"), color = Color.White, fontFamily = Lora, fontWeight = FontWeight.Medium, fontSize = 28.sp, lineHeight = 30.sp)
                Text(tr("Discover your animal sign and elemental profile"), color = Color.White, fontSize = 11.sp, lineHeight = 15.sp, modifier = Modifier.padding(top = 9.dp))
            }
        }
        ToolPanel(Modifier.padding(top = 14.dp)) {
            Text(tr(if (result == null) "Enter Your Details" else "Your Result"), color = ToolColors.Ink, fontFamily = Lora, fontWeight = FontWeight.Medium, fontSize = 15.sp, modifier = Modifier.align(Alignment.CenterHorizontally))
            if (result == null) {
                ToolDateField(dob, { dob = it })
            } else {
                Row(Modifier.padding(top = 10.dp), horizontalArrangement = Arrangement.spacedBy(9.dp)) {
                    Result("Animal", result.animal, Modifier.weight(1f))
                    Result("Element", result.element, Modifier.weight(1f))
                }
                Result("Label", result.label, Modifier.padding(top = 9.dp).fillMaxWidth())
            }
        }
        ToolPanel(Modifier.padding(top = 14.dp)) {
            Text(tr("Chinese Zodiac helps you understand your personality, strengths and compatibility."), color = ToolColors.Soft, fontSize = 11.sp, lineHeight = 16.sp)
        }
    }
}

/** No frame of its own in the design; styled like the other tool frames. */
@Composable
fun FlamesScreen(onBack: () -> Unit) {
    var name1 by rememberSaveable { mutableStateOf("") }
    var name2 by rememberSaveable { mutableStateOf("") }
    val (state, run) = rememberCalculation<FlamesOutcomeDto>()
    val result = state.result
    val calculate = { run { safeApiCall { ApiClient.service.getFlames(FlamesBody(name1, name2)) } } }

    ToolPage(onBack, footer = {
        if (result == null) Submit("Reveal FLAMES", "Fill in both names to continue.", name1.isNotBlank() && name2.isNotBlank(), state, calculate)
        else ToolButton("Check Another", filled = false) { state.result = null }
    }) {
        RingHero("FLAMES", "Friends, Love, Affection, Marriage, Enemies, Siblings", height = 138, digits = false)
        ToolPanel(Modifier.padding(top = 14.dp)) {
            if (result == null) {
                ToolTextField("Your name", name1, { name1 = it }, "Full name")
                ToolTextField("Their name", name2, { name2 = it }, "Full name")
            } else {
                Result("Result", result.result, Modifier.fillMaxWidth())
                Result("Landed On", result.letter, Modifier.padding(top = 9.dp).fillMaxWidth())
            }
        }
    }
}
