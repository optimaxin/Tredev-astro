package com.tredevastro.app.consult

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.tredevastro.app.network.ApiClient
import com.tredevastro.app.network.ApiResult
import com.tredevastro.app.network.TokenStore
import com.tredevastro.app.network.dto.ChatMessageDto
import com.tredevastro.app.network.dto.ConsultationDto
import com.tredevastro.app.network.dto.UserSyncDto
import com.tredevastro.app.network.safeApiCall
import kotlinx.coroutines.CancellationException
import org.json.JSONObject
import retrofit2.HttpException

val LIVE_STATUSES = setOf("ASSIGNED", "ACCEPTED", "ACTIVE")

/** For the endpoints that answer `{ "error": "..." }` instead of the envelope. Returns the error text, or null. */
suspend fun attempt(call: suspend () -> Unit): String? = try {
    call()
    null
} catch (e: CancellationException) {
    throw e
} catch (e: HttpException) {
    runCatching { JSONObject(e.response()!!.errorBody()!!.string()).getString("error") }.getOrDefault("Something went wrong (${e.code()}).")
} catch (e: Exception) {
    e.message?.takeIf { e is IllegalStateException } ?: "Couldn't reach TredevaAstro. Check your connection and try again."
}

/** The one copy of the chat/call state, shared by the screens and [ConsultationService]. */
object LiveSession {
    var sync by mutableStateOf<UserSyncDto?>(null)
        private set
    var messages by mutableStateOf(emptyList<ChatMessageDto>())
    var trackedId by mutableStateOf<String?>(null)

    /** "", "Connecting…", "Connected", "Call failed" or "Call ended". */
    var callStatus by mutableStateOf("")
    var muted by mutableStateOf(false)
    var speaker by mutableStateOf(false)

    /** Set when a notification is tapped: the astrologer whose screen to open. */
    var openRequest by mutableStateOf<Int?>(null)

    /** True while the app itself is on screen. */
    var appVisible = false
    var serviceRunning = false

    val live: ConsultationDto? get() = sync?.consultation?.takeIf { it.status in LIVE_STATUSES }
    val busy: Boolean get() = live != null || sync?.queueEntry != null

    /** Returns the error text, or null. A failure keeps the last known state. */
    suspend fun refresh(): String? {
        val error = attempt {
            val next = ApiClient.service.getUserSync()
            val c = next.consultation
            if (c != null && c.status in LIVE_STATUSES && c.id != trackedId) {
                trackedId = c.id
                messages = emptyList()
                callStatus = ""
            }
            sync = next
        }
        val id = trackedId
        if (id != null && sync?.consultation?.type == "chat") {
            val result = safeApiCall { ApiClient.service.getChatMessages(id) }
            if (result is ApiResult.Success) messages = result.data
        }
        return error
    }

    /** Forgets everything when the account changes. */
    fun clearIfSignedOut() {
        if (TokenStore.isSignedIn) return
        sync = null
        messages = emptyList()
        trackedId = null
        callStatus = ""
    }
}
