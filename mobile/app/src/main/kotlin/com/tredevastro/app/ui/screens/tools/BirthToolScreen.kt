package com.tredevastro.app.ui.screens.tools

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.tredevastro.app.network.ApiResult
import com.tredevastro.app.network.dto.ApiEnvelope
import com.tredevastro.app.network.safeApiCall
import com.tredevastro.app.ui.components.BirthDetailsForm
import com.tredevastro.app.ui.components.ErrorBlock
import com.tredevastro.app.ui.components.ForWhom
import com.tredevastro.app.ui.components.savedBirthDetails
import com.tredevastro.app.ui.components.GlassCard
import com.tredevastro.app.ui.components.LoadingBlock
import com.tredevastro.app.ui.components.ToolButton
import com.tredevastro.app.ui.components.ToolNote
import com.tredevastro.app.ui.components.ToolPage
import com.tredevastro.app.ui.components.rememberBirthDetailsState
import com.tredevastro.app.util.resolvedCoordinates
import com.tredevastro.app.util.toBirthDetailsBody
import kotlinx.coroutines.launch

/** One engine for every "fill in your birth details, get a small result"
 * calculator (Nakshatra Finder, Lucky Color, Lal Kitab, Kaal Sarp Dosha,
 * Pitra Dosha, Rahu Ketu Transit, …) — each of those is a thin ~10-line
 * wrapper around this, supplying only its endpoint call and how to turn
 * the result into label/value rows. */
@Composable
fun <T> BirthToolScreen(
    title: String,
    subtitle: String,
    buttonText: String,
    onBack: () -> Unit,
    call: suspend (com.tredevastro.app.network.BirthDetailsBody) -> ApiEnvelope<T>,
    // True when resultContent draws its own cards.
    ownCards: Boolean = false,
    // Start with the design's "For you / For Other" step.
    askWhom: Boolean = false,
    resultContent: @Composable (T) -> Unit,
) {
    val scope = rememberCoroutineScope()
    val stateHolder = rememberBirthDetailsState()
    var state by stateHolder

    var result by remember { mutableStateOf<T?>(null) }
    var asked by remember { mutableStateOf(!askWhom) }
    var isLoading by remember { mutableStateOf(false) }
    var errorMessage by remember { mutableStateOf<String?>(null) }

    val canGenerate = state.name.isNotBlank() && state.dobMillis != null && state.place.isNotBlank() && !isLoading

    fun generate() {
        errorMessage = null
        isLoading = true
        scope.launch {
            when (val geo = state.resolvedCoordinates()) {
                is ApiResult.Success -> {
                    val (lat, lng) = geo.data
                    val body = state.toBirthDetailsBody(lat, lng)
                    when (val res = safeApiCall { call(body) }) {
                        is ApiResult.Success -> result = res.data
                        is ApiResult.Failure -> errorMessage = res.message
                    }
                }
                is ApiResult.Failure -> errorMessage = "Couldn't find \"${state.place}\" — ${geo.message}"
            }
            isLoading = false
        }
    }

    val current = result
    if (!asked) {
        ToolPage(onBack) {
            ForWhom(title) { forSelf ->
                if (forSelf) state = savedBirthDetails()
                asked = true
            }
        }
        return
    }
    ToolPage(onBack, footer = {
        if (current != null) {
            ToolButton("Check Another", filled = false) { result = null }
        } else {
            errorMessage?.let { ErrorBlock(message = it, onRetry = { generate() }) }
            if (isLoading) LoadingBlock() else ToolButton(buttonText) { if (canGenerate) generate() }
            if (!canGenerate && !isLoading) ToolNote("Fill in your name, date and place of birth to continue.")
        }
    }) {
        RingHero(title, subtitle, height = 147, digits = false)
        Column(Modifier.fillMaxWidth().padding(top = 12.dp)) {
            if (current == null) {
                BirthDetailsForm(state = state, onStateChange = { state = it })
            } else if (ownCards) {
                resultContent(current)
            } else {
                GlassCard(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(18.dp)) { resultContent(current) }
                }
            }
        }
    }
}
