package com.tredevastro.app.ui.screens.astrologers

import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.TextButton
import androidx.core.content.ContextCompat
import com.tredevastro.app.consult.ConsultationService
import com.tredevastro.app.consult.LIVE_STATUSES
import com.tredevastro.app.consult.LiveSession
import com.tredevastro.app.consult.attempt
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.data.Astrologer
import com.tredevastro.app.data.WalletStore
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.network.ApiClient
import com.tredevastro.app.network.ApiResult
import com.tredevastro.app.network.TokenStore
import com.tredevastro.app.network.dto.ChatSendBody
import com.tredevastro.app.network.dto.ConsultationDto
import com.tredevastro.app.network.dto.ConsultationRequestBody
import com.tredevastro.app.network.safeApiCall
import java.util.UUID
import kotlin.math.ceil
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

private val Ink = Color(0xFF101440)

/** `type` is "chat" or "voice". */
@Composable
fun ConsultScreen(id: Int, type: String, onBack: () -> Unit, onRecharge: () -> Unit, onSignIn: () -> Unit) {
    var leaving by remember { mutableStateOf(false) }
    // Leaving a running session keeps the meter going, so ask first.
    val running = LiveSession.live?.status?.let { it != "ASSIGNED" } == true
    val back = { if (running) leaving = true else onBack() }
    BackHandler(enabled = running) { leaving = true }
    Column(Modifier.fillMaxSize().background(Color(0xFFFCF1DF)).padding(horizontal = 13.dp, vertical = 8.dp)) {
        ScreenHeader(back) {}
        if (!TokenStore.isSignedIn) {
            Notice("Sign in to talk to an astrologer.")
            PillButton(tr("Sign In"), true, Modifier.fillMaxWidth(), onClick = onSignIn)
        } else {
            WithAstrologer(id) { a -> Session(a, type, onRecharge) }
        }
    }
    if (leaving) {
        val context = LocalContext.current
        AlertDialog(
            onDismissRequest = { leaving = false },
            title = { Text(tr("Your session is still running")) },
            text = { Text(tr("You are charged until it ends. You can also end it later from the notification.")) },
            confirmButton = {
                TextButton({
                    leaving = false
                    ConsultationService.end(context)
                    onBack()
                }) { Text(tr("End and leave")) }
            },
            dismissButton = { TextButton({ leaving = false; onBack() }) { Text(tr("Leave it running")) } },
        )
    }
}

/** The server holds the state (waiting, queued, live, ended); this shows the matching view. */
@Composable
private fun ColumnScope.Session(a: Astrologer, type: String, onRecharge: () -> Unit) {
    var error by remember { mutableStateOf<String?>(null) }
    var busy by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    val context = LocalContext.current

    /** Hands a queued or live session to the service, which then does the polling. */
    fun watch() {
        val voice = (LiveSession.live?.type ?: LiveSession.sync?.queueEntry?.type) == "voice"
        if (LiveSession.busy) ConsultationService.start(context, voice)
    }

    val microphone = rememberLauncherForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { watch() }

    fun permissions(voice: Boolean) = buildList {
        if (voice) add(Manifest.permission.RECORD_AUDIO)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) add(Manifest.permission.POST_NOTIFICATIONS)
    }.filter { ContextCompat.checkSelfPermission(context, it) != PackageManager.PERMISSION_GRANTED }

    LaunchedEffect(Unit) {
        WalletStore.refresh()
        error = LiveSession.refresh()
        val missing = permissions(LiveSession.live?.type == "voice")
        if (LiveSession.busy && missing.isNotEmpty()) microphone.launch(missing.toTypedArray()) else watch()
    }
    // Keeps trying while there is no session for the service to watch.
    LaunchedEffect(LiveSession.sync == null) {
        while (LiveSession.sync == null) {
            delay(3000)
            error = LiveSession.refresh()
            watch()
        }
    }
    LaunchedEffect(LiveSession.live?.status) { if (LiveSession.live == null) WalletStore.refresh() }

    fun act(call: suspend () -> Unit) {
        if (busy) return
        busy = true
        error = null
        scope.launch {
            error = attempt(call)
            LiveSession.refresh()
            watch()
            busy = false
        }
    }

    val state = LiveSession.sync
    val current: ConsultationDto? = state?.consultation
    val live = LiveSession.live
    val ended = current?.takeIf { it.id == LiveSession.trackedId && it.astrologerId == a.id && it.status !in LIVE_STATUSES }

    Text(a.name, color = Ink, fontFamily = Playfair, fontWeight = FontWeight.SemiBold, fontSize = 18.sp, modifier = Modifier.padding(vertical = 6.dp))
    error?.let { Text(tr(it), color = Color(0xFFB3261E), fontSize = 12.sp, modifier = Modifier.padding(bottom = 6.dp)) }

    when {
        state == null -> if (error == null) Notice("Connecting…")
        state.queueEntry != null -> {
            Notice("You are number ${state.position ?: 1} in the queue" + (state.eta?.let { ", about ${ceil(it).toInt()} min" } ?: "") + ".")
            PillButton(tr("Leave Queue"), false, Modifier.fillMaxWidth()) { act { ApiClient.service.leaveQueue(state.queueEntry.id) } }
        }
        live != null && live.astrologerId != a.id -> {
            Notice("You already have a session with another astrologer. Close it to start a new one.")
            PillButton(tr(if (live.status == "ASSIGNED") "Cancel That Request" else "End That Session"), false, Modifier.fillMaxWidth()) {
                act { ApiClient.service.closeConsultation(live.id, if (live.status == "ASSIGNED") "cancel" else "end") }
            }
        }
        live?.status == "ASSIGNED" -> {
            Notice("Waiting for ${a.name} to accept…")
            PillButton(tr("Cancel Request"), false, Modifier.fillMaxWidth()) { act { ApiClient.service.closeConsultation(live.id, "cancel") } }
        }
        live != null -> {
            val chat = live.type == "chat"
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("₹${live.pricePerMin.toInt()}/min · ${tr("billing runs until you end it")}", color = Muted, fontSize = 11.sp, modifier = Modifier.weight(1f))
                PillButton(tr(if (chat) "End Chat" else "End Call"), false, Modifier.widthIn(min = 92.dp)) { act { ApiClient.service.closeConsultation(live.id, "end") } }
            }
            if (chat) {
                Messages(LiveSession.messages)
                Composer { text ->
                    val result = safeApiCall { ApiClient.service.sendChatMessage(live.id, ChatSendBody(text)) }
                    if (result is ApiResult.Success) {
                        LiveSession.messages = LiveSession.messages.filter { it.id != result.data.id } + result.data
                        error = null
                    } else {
                        error = (result as ApiResult.Failure).message
                    }
                    result is ApiResult.Success
                }
            } else {
                CallControls { permissions(true).let { if (it.isEmpty()) watch() else microphone.launch(it.toTypedArray()) } }
            }
        }
        else -> {
            if (ended != null) {
                Notice(
                    when (ended.status) {
                        "DECLINED" -> "${a.name} could not take your request right now."
                        "CANCELLED" -> "Request cancelled."
                        else -> "This session has ended."
                    },
                )
                if (ended.type == "chat") Messages(LiveSession.messages)
            }
            val voice = type == "voice"
            val price = if (voice) a.callPrice else a.pricePerMinute
            val balance = WalletStore.balance
            Notice("${if (voice) "An audio call" else "Chat"} costs ₹$price per minute from your wallet" + (balance?.let { " (balance ₹$it)" } ?: "") + ". Billing starts when the astrologer accepts.")
            if (balance != null && balance <= 0) {
                PillButton(tr("Recharge Wallet"), true, Modifier.fillMaxWidth(), onClick = onRecharge)
            } else {
                fun request() = act {
                    val name = TokenStore.userName?.takeIf { it.isNotBlank() } ?: "TredevaAstro user"
                    val result = ApiClient.service.requestConsultation(
                        ConsultationRequestBody(UUID.randomUUID().toString(), a.id, name, a.specialties.firstOrNull() ?: "General", type),
                    )
                    if (result.outcome == "UNAVAILABLE") error(result.reason ?: "This astrologer is unavailable right now.")
                }
                val ask = rememberLauncherForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) {
                    // A call without the microphone would be paid silence, so it is not requested.
                    if (voice && permissions(true).contains(Manifest.permission.RECORD_AUDIO)) {
                        error = "Allow the microphone to make a call."
                    } else {
                        request()
                    }
                }
                PillButton(tr(if (busy) "Please wait…" else if (voice) "Start Call" else "Start Chat"), true, Modifier.fillMaxWidth()) {
                    val missing = permissions(voice)
                    if (missing.isEmpty()) request() else ask.launch(missing.toTypedArray())
                }
                if (a.presence.name == "OFFLINE") Notice("${a.name} is offline right now.")
            }
        }
    }
}

@Composable
private fun CallControls(onRetry: () -> Unit) {
    var seconds by remember { mutableStateOf(0L) }
    val started = LiveSession.live?.startedAt
    LaunchedEffect(started) {
        while (started != null) {
            seconds = ((System.currentTimeMillis() - started) / 1000).coerceAtLeast(0)
            delay(1000)
        }
    }
    Notice(LiveSession.callStatus.ifEmpty { "Connecting…" })
    Text(
        "%02d:%02d".format(seconds / 60, seconds % 60),
        color = Ink, fontFamily = Playfair, fontWeight = FontWeight.SemiBold, fontSize = 34.sp,
        textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(bottom = 18.dp),
    )
    Row(horizontalArrangement = Arrangement.spacedBy(9.dp)) {
        PillButton(tr(if (LiveSession.muted) "Unmute" else "Mute"), LiveSession.muted, Modifier.weight(1f)) { LiveSession.muted = !LiveSession.muted }
        PillButton(tr(if (LiveSession.speaker) "Speaker On" else "Speaker Off"), LiveSession.speaker, Modifier.weight(1f)) { LiveSession.speaker = !LiveSession.speaker }
    }
    // Covers a session found after the app was closed, where the microphone is not yet allowed.
    if (LiveSession.callStatus.isEmpty()) PillButton(tr("Join Audio"), true, Modifier.fillMaxWidth().padding(top = 9.dp), onClick = onRetry)
}

@Composable
private fun Notice(text: String) {
    Text(tr(text), color = Muted, fontSize = 13.sp, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(vertical = 14.dp))
}

/** Keeps the typed text until the server has taken it. */
@Composable
private fun Composer(send: suspend (String) -> Boolean) {
    var draft by remember { mutableStateOf("") }
    var sending by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    Row(Modifier.fillMaxWidth().padding(top = 8.dp), verticalAlignment = Alignment.CenterVertically) {
        OutlinedTextField(
            value = draft,
            onValueChange = { draft = it.take(4000) },
            placeholder = { Text(tr("Type a message"), fontSize = 13.sp) },
            maxLines = 4,
            modifier = Modifier.weight(1f).padding(end = 8.dp),
        )
        PillButton(tr(if (sending) "…" else "Send"), true, Modifier.widthIn(min = 72.dp)) {
            val text = draft.trim()
            if (text.isNotEmpty() && !sending) {
                sending = true
                scope.launch {
                    if (send(text)) draft = ""
                    sending = false
                }
            }
        }
    }
}
