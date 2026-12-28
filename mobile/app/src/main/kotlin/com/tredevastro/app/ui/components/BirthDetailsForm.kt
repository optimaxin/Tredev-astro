package com.tredevastro.app.ui.components

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.ExperimentalMaterial3Api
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
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.ui.theme.LocalAppColors

data class BirthDetailsState(
    var name: String = "",
    var place: String = "",
    var dobMillis: Long? = null,
    var hour: Int? = null,
    var minute: Int? = null,
    // Set once a suggestion is picked/resolved in PlaceAutocompleteField, so
    // submit can skip its own geocode-on-submit call. Cleared whenever the
    // place text changes, since a stale resolution no longer matches it.
    var resolvedLatitude: Double? = null,
    var resolvedLongitude: Double? = null,
)

@Composable
fun rememberBirthDetailsState(): androidx.compose.runtime.MutableState<BirthDetailsState> =
    remember { mutableStateOf(BirthDetailsState()) }

/** The Name/DOB/TOB/Place fields shared by every birth-chart tool (Kundli,
 * Sade Sati, and both partners in Kundli Matching) — factored out once
 * three screens needed the same date/time plumbing. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun BirthDetailsForm(
    state: BirthDetailsState,
    onStateChange: (BirthDetailsState) -> Unit,
    modifier: Modifier = Modifier,
    namePlaceholder: String = "Full name",
) {
    val colors = LocalAppColors.current
    var showTimePicker by remember { mutableStateOf(false) }
    // Picking a place reports the label and the coordinates back to back, so each change
    // has to build on the previous one and not on the state this composition started with.
    val latest = remember { arrayOf(state) }
    latest[0] = state
    fun update(change: BirthDetailsState.() -> BirthDetailsState) {
        latest[0] = latest[0].change()
        onStateChange(latest[0])
    }

    ToolPanel(modifier) {
        ToolTextField(namePlaceholder, state.name, { onStateChange(state.copy(name = it)) }, "Your name")
        ToolDateField(state.dobMillis, { onStateChange(state.copy(dobMillis = it)) })
        ToolTimeField(state.hour, state.minute, { showTimePicker = true })
        val onPlace = { text: String -> update { copy(place = text, resolvedLatitude = null, resolvedLongitude = null) } }
        PlaceAutocompleteField(
            value = state.place,
            onValueChange = onPlace,
            onResolved = { lat, lng -> update { copy(resolvedLatitude = lat, resolvedLongitude = lng) } },
            input = { Column { ToolTextField("Place of birth", state.place, onPlace, "City, state, country") } },
        )
    }

    if (showTimePicker) {
        val pickerState = rememberTimePickerState(initialHour = state.hour ?: 6, initialMinute = state.minute ?: 0, is24Hour = false)
        androidx.compose.material3.AlertDialog(
            onDismissRequest = { showTimePicker = false },
            confirmButton = {
                TextButton(onClick = {
                    onStateChange(state.copy(hour = pickerState.hour, minute = pickerState.minute))
                    showTimePicker = false
                }) { Text(tr("OK"), color = colors.goldPrimary) }
            },
            dismissButton = {
                TextButton(onClick = { showTimePicker = false }) { Text(tr("Cancel"), color = colors.textMuted) }
            },
            text = {
                Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                    TimePicker(state = pickerState)
                }
            },
        )
    }
}

@Composable
fun birthFieldColors() = OutlinedTextFieldDefaults.colors(
    focusedTextColor = LocalAppColors.current.textPrimary,
    unfocusedTextColor = LocalAppColors.current.textPrimary,
    focusedBorderColor = LocalAppColors.current.goldPrimary,
    unfocusedBorderColor = LocalAppColors.current.borderStrong,
    focusedLabelColor = LocalAppColors.current.goldPrimary,
    unfocusedLabelColor = LocalAppColors.current.textMuted,
    focusedContainerColor = LocalAppColors.current.surface.copy(alpha = 0.4f),
    unfocusedContainerColor = LocalAppColors.current.surface.copy(alpha = 0.4f),
    cursorColor = LocalAppColors.current.goldPrimary,
)
