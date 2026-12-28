package com.tredevastro.app.ui.screens.horoscope

import com.tredevastro.app.data.PLANET_META
import com.tredevastro.app.data.ZODIAC_SIGNS
import com.tredevastro.app.data.ordinal
import com.tredevastro.app.network.dto.TransitDto
import com.tredevastro.app.network.dto.UpcomingTransitDto

// Exact port of web/frontend/src/pages/calculators/CalculatorPages.tsx's
// HoroscopePage() — same periods, same forecast categories/houses, same
// benefic/malefic sets, same period->planet-subset rules. Kept in sync by
// hand; there's no shared token source between the web and native apps.

internal data class PeriodTab(val key: String, val label: String, val apiPeriod: String?)

internal val PERIODS = listOf(
    PeriodTab("daily", "Daily", null),
    PeriodTab("weekly", "Weekly", "weekly"),
    PeriodTab("weekly-love", "Weekly Love", "weekly"),
    PeriodTab("monthly", "Monthly", "monthly"),
    PeriodTab("half-year", "Half-Year", "half-year"),
    PeriodTab("full-year", "Full Year", "full-year"),
)

internal data class ForecastCategory(val label: String, val emoji: String, val houses: List<Int>)

internal val FORECAST_CATEGORIES = listOf(
    ForecastCategory("Love & Relationships", "💞", listOf(5, 7)),
    ForecastCategory("Career & Growth", "💼", listOf(10)),
    ForecastCategory("Health & Wellness", "🌿", listOf(1, 6)),
    ForecastCategory("Finance & Gains", "💰", listOf(2, 11)),
)

internal val NATURAL_BENEFIC = setOf("jupiter", "venus", "moon")
internal val NATURAL_MALEFIC = setOf("saturn", "mars", "sun", "rahu", "ketu")

internal val PERIOD_RELEVANT_PLANETS: Map<String, List<String>?> = mapOf(
    "daily" to null,
    "weekly" to listOf("sun", "mercury", "venus", "mars", "jupiter", "saturn", "rahu", "ketu"),
    "weekly-love" to listOf("sun", "mercury", "venus", "mars", "jupiter", "saturn", "rahu", "ketu"),
    "monthly" to listOf("sun", "mercury", "venus", "mars", "jupiter", "saturn", "rahu", "ketu"),
    "half-year" to listOf("mars", "jupiter", "saturn", "rahu", "ketu"),
    "full-year" to listOf("mars", "jupiter", "saturn", "rahu", "ketu"),
)

internal val FORECAST_HEADING = mapOf(
    "daily" to "Today's Forecast",
    "weekly" to "This Week's Forecast",
    "weekly-love" to "This Week's Forecast",
    "monthly" to "This Month's Forecast",
    "half-year" to "This Half-Year's Forecast",
    "full-year" to "This Year's Forecast",
)

internal val RASHI_ORDER = ZODIAC_SIGNS.map { it.eng }

internal fun houseFromRashi(rashiEng: String, moonRashiIndex0: Int): Int {
    val idx = RASHI_ORDER.indexOf(rashiEng)
    if (idx == -1) return 0
    return ((idx - moonRashiIndex0 + 12) % 12) + 1
}

internal fun buildForecastReading(
    houses: List<Int>,
    transits: List<TransitDto>,
    upcoming: List<UpcomingTransitDto>,
    moonRashiIndex0: Int,
): String {
    val inPlay = transits.filter { it.house in houses }
    val currentSentences = inPlay.map { t ->
        val meta = PLANET_META[t.id]
        val name = meta?.name ?: t.id
        val quality = meta?.quality?.lowercase() ?: ""
        val retro = if (t.retrograde) " (retrograde — go slow here)" else ""
        "$name in your ${ordinal(t.house)} house brings $quality$retro."
    }
    val upcomingSentences = upcoming
        .map { it to houseFromRashi(it.toRashi, moonRashiIndex0) }
        .filter { (_, house) -> house in houses }
        .map { (ev, house) ->
            val meta = PLANET_META[ev.planetId]
            "${meta?.name ?: ev.planetId} enters your ${ordinal(house)} house around ${ev.date.take(10)}."
        }
    val sentences = currentSentences + upcomingSentences
    return if (sentences.isNotEmpty()) sentences.joinToString(" ") else "Nothing major here right now."
}

internal data class HoroscopeData(
    val moonSignRashi: String,
    val date: String,
    val transits: List<TransitDto>,
    val upcomingTransits: List<UpcomingTransitDto> = emptyList(),
)

