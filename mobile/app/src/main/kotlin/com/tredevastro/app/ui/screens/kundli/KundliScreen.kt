package com.tredevastro.app.ui.screens.kundli

import androidx.activity.compose.BackHandler
import com.tredevastro.app.util.coordinatesFor
import androidx.compose.ui.text.style.TextAlign
import com.tredevastro.app.ui.components.ToolColors
import androidx.compose.foundation.background
import com.tredevastro.app.ui.components.DateSheet
import com.tredevastro.app.ui.components.ForWhom
import com.tredevastro.app.ui.components.savedBirthDetails
import com.tredevastro.app.ui.theme.NotoSerif
import com.tredevastro.app.ui.components.BrandEmblem
import androidx.compose.animation.AnimatedContent
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TimePicker
import androidx.compose.material3.rememberTimePickerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.data.PLANET_META
import com.tredevastro.app.data.rashiIndexOf
import com.tredevastro.app.data.rulingGrahaFor
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.network.ApiClient
import com.tredevastro.app.network.ApiResult
import com.tredevastro.app.network.BirthDetailsBody
import com.tredevastro.app.network.dto.GeocodeDto
import com.tredevastro.app.network.dto.KundliDto
import com.tredevastro.app.network.dto.KundliFullDto
import com.tredevastro.app.network.safeApiCall
import com.tredevastro.app.ui.components.ErrorBlock
import com.tredevastro.app.ui.components.GlassCard
import com.tredevastro.app.ui.components.GoldButton
import com.tredevastro.app.ui.components.LoadingBlock
import com.tredevastro.app.ui.components.CosmicBackground
import com.tredevastro.app.ui.components.OutlineGoldButton
import com.tredevastro.app.ui.components.PlaceAutocompleteField
import com.tredevastro.app.ui.components.SectionHeader
import com.tredevastro.app.ui.theme.LocalAppColors
import com.tredevastro.app.util.formatIsoTime24h
import com.tredevastro.app.util.formatWindow24h
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale
import java.util.TimeZone

private val PLANET_ABBR = mapOf(
    "sun" to "Su", "moon" to "Mo", "mars" to "Ma", "mercury" to "Me",
    "jupiter" to "Ju", "venus" to "Ve", "saturn" to "Sa", "rahu" to "Ra", "ketu" to "Ke",
)

internal fun houseToPlanets(kundli: KundliDto): Map<Int, List<String>> {
    return kundli.planets
        .mapNotNull { p -> PLANET_ABBR[p.id]?.let { p.house to it } }
        .groupBy({ it.first }, { it.second })
}

/** house->abbr map for any generic {id, rashi, house} planet list — the
 * shape every varga/chandra/bhavChalit chart shares. */
internal fun vargaHouseToPlanets(planets: List<com.tredevastro.app.network.dto.VargaPlanetDto>): Map<Int, List<String>> =
    planets.mapNotNull { p -> PLANET_ABBR[p.id]?.let { p.house to it } }.groupBy({ it.first }, { it.second })

internal enum class KundliTab(val label: String) {
    OVERVIEW("Overview"),
    CHARTS("Charts"),
    GOCHAR("Gochar"),
    TIMELINE("Timeline"),
    PREDICTIONS("Predictions"),
    REMEDIES("Remedies"),
    ADVANCED("Advanced"),
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun KundliScreen() {
    val colors = LocalAppColors.current
    val scope = rememberCoroutineScope()

    var name by remember { mutableStateOf("") }
    var place by remember { mutableStateOf("") }
    var resolvedLat by remember { mutableStateOf<Double?>(null) }
    var resolvedLng by remember { mutableStateOf<Double?>(null) }
    var dobMillis by remember { mutableStateOf<Long?>(null) }
    var hour by remember { mutableStateOf<Int?>(null) }
    var minute by remember { mutableStateOf<Int?>(null) }
    var showDatePicker by remember { mutableStateOf(false) }
    var showTimePicker by remember { mutableStateOf(false) }

    var result by remember { mutableStateOf<KundliFullDto?>(null) }
    var isLoading by remember { mutableStateOf(false) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    var selectedHouse by remember { mutableStateOf(1) }
    var birthTimezoneOffsetMinutes by remember { mutableStateOf(330) }
    // Asked once before the form; "For you" fills it from the saved profile.
    var asked by remember { mutableStateOf(false) }

    fun start(forSelf: Boolean) {
        if (forSelf) {
            val saved = savedBirthDetails()
            name = saved.name
            place = saved.place
            dobMillis = saved.dobMillis
            hour = saved.hour
            minute = saved.minute
            resolvedLat = saved.resolvedLatitude
            resolvedLng = saved.resolvedLongitude
        }
        asked = true
    }

    val dateFormatter = remember { SimpleDateFormat("dd MMM yyyy", Locale.getDefault()) }
    val canGenerate = name.isNotBlank() && dobMillis != null && place.isNotBlank() && !isLoading

    fun generate() {
        val dob = dobMillis ?: return
        errorMessage = null
        isLoading = true
        scope.launch {
            val lat = resolvedLat
            val lng = resolvedLng
            val geocodeResult = if (lat != null && lng != null) {
                ApiResult.Success(GeocodeDto(latitude = lat, longitude = lng, displayName = place))
            } else {
                when (val found = coordinatesFor(place)) {
                    is ApiResult.Success -> ApiResult.Success(GeocodeDto(latitude = found.data.first, longitude = found.data.second, displayName = place))
                    is ApiResult.Failure -> found
                }
            }
            when (geocodeResult) {
                is ApiResult.Success -> {
                    val cal = Calendar.getInstance().apply { timeInMillis = dob }
                    val dateStr = String.format(Locale.US, "%04d-%02d-%02d", cal.get(Calendar.YEAR), cal.get(Calendar.MONTH) + 1, cal.get(Calendar.DAY_OF_MONTH))
                    val timeStr = String.format(Locale.US, "%02d:%02d", hour ?: 6, minute ?: 0)
                    // No place->timezone lookup wired yet — approximates with this
                    // device's own timezone, same simplification the website's
                    // birth-details form makes by defaulting to one fixed zone.
                    val offsetMinutes = TimeZone.getDefault().getOffset(dob) / 60_000
                    val body = BirthDetailsBody(
                        date = dateStr,
                        time = timeStr,
                        timezoneOffsetMinutes = offsetMinutes,
                        latitude = geocodeResult.data.latitude,
                        longitude = geocodeResult.data.longitude,
                    )
                    when (val fullResult = safeApiCall { ApiClient.service.getKundliFull(body) }) {
                        is ApiResult.Success -> {
                            result = fullResult.data
                            resolvedLat = geocodeResult.data.latitude
                            resolvedLng = geocodeResult.data.longitude
                            birthTimezoneOffsetMinutes = offsetMinutes
                        }
                        is ApiResult.Failure -> errorMessage = fullResult.message
                    }
                }
                is ApiResult.Failure -> errorMessage = "Couldn't find \"$place\" — ${geocodeResult.message}"
            }
            isLoading = false
        }
    }

    // Back from a result returns to the form, not all the way Home.
    BackHandler(enabled = result != null) { result = null }

    Box(modifier = Modifier.fillMaxSize()) {
        Column(Modifier.fillMaxSize().background(ToolColors.Page).verticalScroll(rememberScrollState()).padding(horizontal = 16.dp)) {
            val current = result
            if (current == null && !asked) {
                ForWhom("Kundli", ::start)
            } else if (current == null) {
                KundliForm(
                    name = name,
                    onName = { name = it },
                    dob = dobMillis?.let { dateFormatter.format(it) },
                    onPickDate = { showDatePicker = true },
                    time = hour?.let { String.format(Locale.getDefault(), "%02d:%02d", it, minute ?: 0) },
                    onPickTime = { showTimePicker = true },
                    place = place,
                    onPlace = { place = it; resolvedLat = null; resolvedLng = null },
                    onResolved = { lat, lng -> resolvedLat = lat; resolvedLng = lng },
                    loading = isLoading,
                    ready = canGenerate,
                    error = errorMessage,
                    onGenerate = { generate() },
                )
            } else {
                KundliResult(
                    result = current,
                    profile = BirthProfile(
                        name = name, dobMillis = dobMillis ?: 0L, hour = hour, minute = minute, place = place,
                        latitude = resolvedLat, longitude = resolvedLng, timezoneOffsetMinutes = birthTimezoneOffsetMinutes,
                    ),
                    selectedHouse = selectedHouse,
                    onHouseSelected = { selectedHouse = it },
                    onEditDetails = { result = null },
                )
            }
        }

        if (showDatePicker) {
            DateSheet(dobMillis, onDismiss = { showDatePicker = false }, onConfirm = { dobMillis = it; showDatePicker = false })
        }

        if (showTimePicker) {
            val state = rememberTimePickerState(
                initialHour = hour ?: 6,
                initialMinute = minute ?: 0,
                is24Hour = false,
            )
            androidx.compose.material3.AlertDialog(
                onDismissRequest = { showTimePicker = false },
                confirmButton = {
                    TextButton(onClick = {
                        hour = state.hour
                        minute = state.minute
                        showTimePicker = false
                    }) { Text(tr("OK"), color = colors.goldPrimary) }
                },
                dismissButton = {
                    TextButton(onClick = { showTimePicker = false }) { Text(tr("Cancel"), color = colors.textMuted) }
                },
                text = {
                    Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                        TimePicker(state = state)
                    }
                },
            )
        }
    }
}

/** Name/DOB/TOB/place the visitor entered — carried alongside the API
 * result purely for display (PDF cover page, birth-details tile) since the
 * kundli-full response itself never echoes back what was typed. */
internal data class BirthProfile(
    val name: String,
    val dobMillis: Long,
    val hour: Int?,
    val minute: Int?,
    val place: String,
    val latitude: Double? = null,
    val longitude: Double? = null,
    val timezoneOffsetMinutes: Int = 330,
)
