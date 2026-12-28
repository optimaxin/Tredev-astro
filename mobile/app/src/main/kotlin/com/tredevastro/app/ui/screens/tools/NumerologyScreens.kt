package com.tredevastro.app.ui.screens.tools

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.network.ApiClient
import com.tredevastro.app.network.ApiResult
import com.tredevastro.app.network.DateOnlyBody
import com.tredevastro.app.network.NameDateBody
import com.tredevastro.app.network.NumerologyMatchBody
import com.tredevastro.app.network.dto.NumerologyMatchResultDto
import com.tredevastro.app.network.dto.NumerologyProfileDto
import com.tredevastro.app.network.dto.PersonalNumerologyCycleDto
import com.tredevastro.app.network.safeApiCall
import com.tredevastro.app.ui.components.ErrorBlock
import com.tredevastro.app.ui.components.LoadingBlock
import com.tredevastro.app.ui.components.Lora
import com.tredevastro.app.ui.components.ToolButton
import com.tredevastro.app.ui.components.ToolColors
import com.tredevastro.app.ui.components.ToolDateField
import com.tredevastro.app.ui.components.ToolNote
import com.tredevastro.app.ui.components.ToolPage
import com.tredevastro.app.ui.components.ToolPanel
import com.tredevastro.app.ui.components.ToolTextField
import kotlinx.coroutines.launch
import java.util.Calendar
import java.util.Locale

internal fun Long.toDateStr(): String {
    val cal = Calendar.getInstance().apply { timeInMillis = this@toDateStr }
    return String.format(Locale.US, "%04d-%02d-%02d", cal.get(Calendar.YEAR), cal.get(Calendar.MONTH) + 1, cal.get(Calendar.DAY_OF_MONTH))
}

/** Result, progress and error of one calculation. */
internal class Calculation<T> {
    var result by mutableStateOf<T?>(null)
    var loading by mutableStateOf(false)
    var error by mutableStateOf<String?>(null)
}

@Composable
internal fun <T> rememberCalculation(): Pair<Calculation<T>, (suspend () -> ApiResult<T>) -> Unit> {
    val state = remember { Calculation<T>() }
    val scope = rememberCoroutineScope()
    return state to { call ->
        if (!state.loading) {
            state.loading = true
            state.error = null
            scope.launch {
                when (val response = call()) {
                    is ApiResult.Success -> state.result = response.data
                    is ApiResult.Failure -> state.error = response.message
                }
                state.loading = false
            }
        }
    }
}

/** The pinned button of an input frame, with its hint and any error. */
@Composable
internal fun Submit(label: String, hint: String?, ready: Boolean, state: Calculation<*>, onClick: () -> Unit) {
    state.error?.let { ErrorBlock(message = it, onRetry = onClick) }
    if (state.loading) LoadingBlock() else ToolButton(label) { if (ready) onClick() }
    if (hint != null && !ready) ToolNote(hint)
}

@Composable
fun NumerologyScreen(onBack: () -> Unit) {
    var name by rememberSaveable { mutableStateOf("") }
    var dob by rememberSaveable { mutableStateOf<Long?>(null) }
    val (state, run) = rememberCalculation<NumerologyProfileDto>()
    val result = state.result
    val calculate = { dob?.let { date -> run { safeApiCall { ApiClient.service.getNumerology(NameDateBody(name, date.toDateStr())) } } }; Unit }

    ToolPage(onBack, footer = {
        if (result == null) Submit("Calculate My Numbers", "Fill in your name and date of birth to continue.", name.isNotBlank() && dob != null, state, calculate)
        else ToolButton("Check Another", filled = false) { state.result = null }
    }) {
        if (result == null) {
            BookHero("Numerology", "Your core numbers from name and birth date")
            ToolPanel(Modifier.padding(top = 12.dp)) {
                Text(tr("Enter your details"), color = ToolColors.Brown, fontFamily = Lora, fontWeight = FontWeight.SemiBold, fontSize = 17.sp)
                ToolTextField("Full name", name, { name = it }, "As on your birth record")
                ToolDateField(dob, { dob = it })
            }
            Text(tr("You will discover"), color = ToolColors.Brown, fontFamily = Lora, fontWeight = FontWeight.SemiBold, fontSize = 15.sp, modifier = Modifier.padding(start = 3.dp, top = 16.dp))
            listOf("Life Path" to "Destiny", "Soul Urge" to "Personality").forEach { (a, b) ->
                Row(Modifier.padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Chip(a, Modifier.weight(1f)); Chip(b, Modifier.weight(1f))
                }
            }
        } else {
            BookHero("Your numbers", "Core numbers from your name and birth date")
            TraitGrid(
                listOf("Life Path" to result.lifePathNumber, "Destiny" to result.destinyNumber, "Soul Urge" to result.soulUrgeNumber, "Personality" to result.personalityNumber),
                CORE_TRAITS,
            )
        }
    }
}

@Composable
private fun Chip(label: String, modifier: Modifier) {
    val shape = RoundedCornerShape(12.dp)
    Text(
        tr(label), color = ToolColors.Brown, fontSize = 12.sp, fontWeight = FontWeight.SemiBold, textAlign = TextAlign.Center,
        modifier = modifier.background(ToolColors.Field, shape).border(1.dp, ToolColors.Faint, shape).padding(vertical = 12.dp),
    )
}

@Composable
fun NumerologyMatchScreen(onBack: () -> Unit) {
    var name1 by rememberSaveable { mutableStateOf("") }
    var dob1 by rememberSaveable { mutableStateOf<Long?>(null) }
    var name2 by rememberSaveable { mutableStateOf("") }
    var dob2 by rememberSaveable { mutableStateOf<Long?>(null) }
    val (state, run) = rememberCalculation<NumerologyMatchResultDto>()
    val result = state.result
    val calculate = {
        val first = dob1
        val second = dob2
        if (first != null && second != null) {
            run { safeApiCall { ApiClient.service.getNumerologyMatch(NumerologyMatchBody(NameDateBody(name1, first.toDateStr()), NameDateBody(name2, second.toDateStr()))) } }
        }
    }

    ToolPage(onBack, footer = {
        if (result == null) Submit("Check Compatibility", "Fill in both names and birth dates to continue.", name1.isNotBlank() && dob1 != null && name2.isNotBlank() && dob2 != null, state, calculate)
        else ToolButton("Check Another Pair") { state.result = null }
    }) {
        if (result == null) {
            RingHero("Numerology Match", "Compare two people's core numbers", height = 138, digits = false)
            Person("Person 1", name1, { name1 = it }, dob1) { dob1 = it }
            Box(Modifier.fillMaxWidth().offset(y = 0.dp), contentAlignment = Alignment.Center) {
                Box(Modifier.padding(top = 4.dp).size(36.dp).background(ToolColors.Gold, RoundedCornerShape(12.dp)), contentAlignment = Alignment.Center) {
                    Icon(Icons.Filled.Favorite, null, tint = Color.White, modifier = Modifier.size(15.dp))
                }
            }
            Person("Person 2", name2, { name2 = it }, dob2) { dob2 = it }
        } else {
            BookHero("Numerology Match", "Compare two people's core numbers", golden = true)
            listOf(name1 to result.person1, name2 to result.person2).forEach { (name, p) ->
                ToolPanel(Modifier.padding(top = 11.dp)) {
                    Text(name, color = ToolColors.Ink, fontFamily = Lora, fontWeight = FontWeight.SemiBold, fontSize = 15.sp)
                    Pairs(listOf("Life Path Number" to "${p.lifePathNumber}", "Destiny Number" to "${p.destinyNumber}", "Soul Urge Number" to "${p.soulUrgeNumber}", "Personality Number" to "${p.personalityNumber}"))
                }
            }
            ToolPanel(Modifier.padding(top = 11.dp)) {
                fun String.title() = replaceFirstChar { it.uppercase() }
                Pairs(listOf("Life Path Affinity" to result.lifePathAffinity.title(), "Destiny Affinity" to result.destinyAffinity.title(), "Soul Urge Affinity" to result.soulUrgeAffinity.title()))
            }
        }
    }
}

@Composable
private fun Person(title: String, name: String, onName: (String) -> Unit, dob: Long?, onDob: (Long) -> Unit) {
    ToolPanel(Modifier.padding(top = 10.dp)) {
        Text(tr(title), color = ToolColors.Brown, fontFamily = Lora, fontWeight = FontWeight.SemiBold, fontSize = 15.sp)
        ToolTextField("Name", name, onName, "Full name")
        ToolDateField(dob, onDob)
    }
}

@Composable
private fun Pairs(items: List<Pair<String, String>>) {
    items.chunked(2).forEach { row ->
        Row(Modifier.padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            row.forEach { (label, value) ->
                Column(Modifier.weight(1f).background(ToolColors.Field, RoundedCornerShape(11.dp)).padding(horizontal = 12.dp, vertical = 7.dp)) {
                    Text(tr(label), color = ToolColors.Soft, fontSize = 10.sp)
                    Text(tr(value), color = ToolColors.Ink, fontFamily = Lora, fontWeight = FontWeight.SemiBold, fontSize = 16.sp)
                }
            }
        }
    }
}

@Composable
fun NumerologyHoroscopeScreen(onBack: () -> Unit) {
    var dob by rememberSaveable { mutableStateOf<Long?>(null) }
    val (state, run) = rememberCalculation<PersonalNumerologyCycleDto>()
    val result = state.result
    val calculate = { dob?.let { date -> run { safeApiCall { ApiClient.service.getNumerologyHoroscope(DateOnlyBody(date.toDateStr())) } } }; Unit }

    ToolPage(onBack, footer = if (result == null) null else {
        { ToolButton("Check Another", filled = false) { state.result = null } }
    }) {
        if (result == null) {
            RingHero("Numerology Horoscope", "Your current Personal Year, Month and Day numbers", height = 188, digits = true)
            ToolPanel(Modifier.padding(top = 15.dp)) {
                Text(tr("Enter your details"), color = ToolColors.Ink, fontFamily = Lora, fontWeight = FontWeight.Medium, fontSize = 17.sp, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth())
                ToolDateField(dob, { dob = it })
                Row(Modifier.padding(top = 11.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("Personal Year", "Personal Month", "Personal Day").forEach {
                        Column(Modifier.weight(1f).background(ToolColors.Field, RoundedCornerShape(12.dp)).padding(vertical = 10.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                            Text("–", color = ToolColors.Gold, fontFamily = Lora, fontSize = 18.sp)
                            Text(tr(it), color = ToolColors.Soft, fontSize = 10.sp)
                        }
                    }
                }
            }
            Box(Modifier.padding(top = 15.dp)) {
                Column { Submit("✦ " + tr("Find My Personal Cycle"), null, dob != null, state, calculate) }
            }
            ToolPanel(Modifier.padding(top = 13.dp)) {
                Text(tr("Your numbers are calculated from your date of birth and today's date."), color = ToolColors.Soft, fontSize = 12.sp, lineHeight = 18.sp)
            }
        } else {
            val year = CYCLE_TRAITS[result.personalYear]
            Column(
                Modifier.fillMaxWidth().background(ToolColors.Hero, RoundedCornerShape(20.dp)).padding(18.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text(tr("Your Personal Year"), color = Color(0xFFFFF7E6), fontFamily = Lora, fontSize = 18.sp)
                Box(Modifier.padding(vertical = 13.dp).size(118.dp).border(1.5.dp, Color(0xFFF5D998), androidx.compose.foundation.shape.CircleShape), contentAlignment = Alignment.Center) {
                    Text("${result.personalYear}", color = Color.White, fontFamily = Lora, fontWeight = FontWeight.SemiBold, fontSize = 50.sp)
                }
                if (year != null) {
                    Text(tr(year.title), color = Color.White, fontFamily = Lora, fontWeight = FontWeight.SemiBold, fontSize = 18.sp)
                    Text(tr(year.text), color = Color(0xFFFFF1D6), fontSize = 12.sp, textAlign = TextAlign.Center, modifier = Modifier.padding(top = 9.dp))
                }
            }
            TraitGrid(listOf("Personal Month" to result.personalMonth, "Personal Day" to result.personalDay), CYCLE_TRAITS)
        }
    }
}
