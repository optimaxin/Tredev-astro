package com.tredevastro.app.consult

import android.content.Context
import android.media.AudioManager
import com.tredevastro.app.network.ApiClient
import com.tredevastro.app.network.TokenStore
import io.socket.client.IO
import io.socket.client.Socket
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import org.json.JSONObject
import org.webrtc.AudioSource
import org.webrtc.AudioTrack
import org.webrtc.DataChannel
import org.webrtc.IceCandidate
import org.webrtc.MediaConstraints
import org.webrtc.MediaStream
import org.webrtc.PeerConnection
import org.webrtc.PeerConnectionFactory
import org.webrtc.SdpObserver
import org.webrtc.SessionDescription
import org.webrtc.audio.JavaAudioDeviceModule

/**
 * The client's side of a voice call, speaking the same signalling as
 * web/frontend/src/components/CallWindow/CallWindow.tsx: the client offers, the astrologer
 * answers, and both relay through the backend socket.
 */
class VoiceCall(private val context: Context, private val consultationId: String, private val scope: CoroutineScope) {
    private val audio = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
    private var socket: Socket? = null
    private var factory: PeerConnectionFactory? = null
    private var peer: PeerConnection? = null
    private var source: AudioSource? = null
    private var track: AudioTrack? = null
    private var job: Job? = null
    private var controls: Job? = null
    private val waiting = mutableListOf<IceCandidate>()
    @Volatile private var answered = false
    @Volatile private var closed = false

    fun start() {
        LiveSession.callStatus = "Connecting…"
        LiveSession.muted = false
        LiveSession.speaker = false
        job = scope.launch {
            try {
                connect()
            } catch (e: kotlinx.coroutines.CancellationException) {
                throw e
            } catch (e: Exception) {
                LiveSession.callStatus = "Call failed"
            }
        }
    }

    private suspend fun connect() {
        val servers = iceServers()
        PeerConnectionFactory.initialize(PeerConnectionFactory.InitializationOptions.builder(context).createInitializationOptions())
        val device = JavaAudioDeviceModule.builder(context).createAudioDeviceModule()
        val made = PeerConnectionFactory.builder().setAudioDeviceModule(device).createPeerConnectionFactory()
        device.release()
        factory = made
        audio.mode = AudioManager.MODE_IN_COMMUNICATION

        val config = PeerConnection.RTCConfiguration(servers).apply { sdpSemantics = PeerConnection.SdpSemantics.UNIFIED_PLAN }
        val connection = made.createPeerConnection(config, observer) ?: error("No peer connection")
        peer = connection
        source = made.createAudioSource(MediaConstraints())
        track = made.createAudioTrack("mic", source).also { connection.addTrack(it, listOf("local")) }

        val options = IO.Options.builder()
            .setAuth(mapOf("token" to TokenStore.accessToken.orEmpty()))
            .setTransports(arrayOf("websocket", "polling"))
            .build()
        val link = IO.socket(ApiClient.BASE_URL.trimEnd('/'), options)
        socket = link
        link.on("call:answer") { args -> signal(args) { onAnswer(it) } }
        link.on("call:ice-candidate") { args -> signal(args) { onCandidate(it) } }
        link.on("call:hangup") { args -> signal(args) { onHangup() } }
        link.connect()

        controls = scope.launch {
            while (!closed) {
                track?.setEnabled(!LiveSession.muted)
                @Suppress("DEPRECATION")
                if (audio.isSpeakerphoneOn != LiveSession.speaker) audio.isSpeakerphoneOn = LiveSession.speaker
                delay(200)
            }
        }

        connection.createOffer(
            object : Sdp() {
                override fun onCreateSuccess(description: SessionDescription) {
                    connection.setLocalDescription(Sdp(), description)
                    // The astrologer's page may still be opening its microphone, so repeat until it answers.
                    scope.launch {
                        var tries = 0
                        while (!closed && !answered && tries++ < 15) {
                            val sdp = synchronized(waiting) { peer?.localDescription?.description } ?: description.description
                            send("call:offer", JSONObject().put("type", "offer").put("sdp", sdp))
                            delay(4000)
                        }
                        if (!closed && !answered) LiveSession.callStatus = "Call failed"
                    }
                }
            },
            MediaConstraints(),
        )
    }

    private fun signal(args: Array<out Any>, handle: (JSONObject) -> Unit) {
        val data = args.firstOrNull() as? JSONObject ?: return
        if (closed || data.optString("consultationId") != consultationId) return
        handle(data.optJSONObject("payload") ?: JSONObject())
    }

    private fun onAnswer(payload: JSONObject) {
        val connection = synchronized(waiting) { peer } ?: return
        if (answered) return
        answered = true
        connection.setRemoteDescription(
            object : Sdp() {
                override fun onSetSuccess() {
                    synchronized(waiting) {
                        waiting.forEach { connection.addIceCandidate(it) }
                        waiting.clear()
                    }
                }
            },
            SessionDescription(SessionDescription.Type.ANSWER, payload.optString("sdp")),
        )
    }

    private fun onCandidate(payload: JSONObject) {
        val candidate = IceCandidate(payload.optString("sdpMid"), payload.optInt("sdpMLineIndex"), payload.optString("candidate"))
        synchronized(waiting) {
            val connection = peer ?: return
            if (connection.remoteDescription != null) connection.addIceCandidate(candidate) else waiting.add(candidate)
        }
    }

    private fun onHangup() {
        scope.launch {
            LiveSession.callStatus = "Call ended"
            attempt { ApiClient.service.closeConsultation(consultationId, "end") }
        }
    }

    private fun send(event: String, payload: JSONObject?) {
        val data = JSONObject().put("consultationId", consultationId)
        if (payload != null) data.put("payload", payload)
        socket?.emit(event, data)
    }

    private val observer = object : PeerConnection.Observer {
        override fun onIceCandidate(candidate: IceCandidate) {
            send(
                "call:ice-candidate",
                JSONObject().put("candidate", candidate.sdp).put("sdpMid", candidate.sdpMid).put("sdpMLineIndex", candidate.sdpMLineIndex),
            )
        }

        override fun onConnectionChange(newState: PeerConnection.PeerConnectionState) {
            scope.launch {
                if (closed || LiveSession.callStatus == "Call ended") return@launch
                when (newState) {
                    PeerConnection.PeerConnectionState.CONNECTED -> LiveSession.callStatus = "Connected"
                    PeerConnection.PeerConnectionState.FAILED, PeerConnection.PeerConnectionState.DISCONNECTED -> LiveSession.callStatus = "Call failed"
                    else -> Unit
                }
            }
        }

        override fun onSignalingChange(state: PeerConnection.SignalingState) = Unit
        override fun onIceConnectionChange(state: PeerConnection.IceConnectionState) = Unit
        override fun onIceConnectionReceivingChange(receiving: Boolean) = Unit
        override fun onIceGatheringChange(state: PeerConnection.IceGatheringState) = Unit
        override fun onIceCandidatesRemoved(candidates: Array<out IceCandidate>) = Unit
        override fun onAddStream(stream: MediaStream) = Unit
        override fun onRemoveStream(stream: MediaStream) = Unit
        override fun onDataChannel(channel: DataChannel) = Unit
        override fun onRenegotiationNeeded() = Unit
    }

    /** Short-lived relay credentials from the backend; plain STUN if that fails. */
    private suspend fun iceServers(): List<PeerConnection.IceServer> {
        val found = mutableListOf<PeerConnection.IceServer>()
        attempt {
            val list = JSONObject(ApiClient.service.getTurnCredentials().string()).getJSONArray("iceServers")
            for (i in 0 until list.length()) {
                val entry = list.getJSONObject(i)
                val raw = entry.get("urls")
                val urls = if (raw is org.json.JSONArray) List(raw.length()) { raw.getString(it) } else listOf(raw.toString())
                found.add(
                    PeerConnection.IceServer.builder(urls)
                        .setUsername(entry.optString("username"))
                        .setPassword(entry.optString("credential"))
                        .createIceServer(),
                )
            }
        }
        return found.ifEmpty { listOf(PeerConnection.IceServer.builder("stun:stun.l.google.com:19302").createIceServer()) }
    }

    fun close() {
        if (closed) return
        closed = true
        job?.cancel()
        controls?.cancel()
        send("call:hangup", null)
        socket?.off()
        socket?.disconnect()
        synchronized(waiting) {
            peer?.dispose()
            peer = null
        }
        source?.dispose()
        factory?.dispose()
        @Suppress("DEPRECATION")
        run { audio.isSpeakerphoneOn = false }
        audio.mode = AudioManager.MODE_NORMAL
        LiveSession.callStatus = "Call ended"
    }

    private open class Sdp : SdpObserver {
        override fun onCreateSuccess(description: SessionDescription) = Unit
        override fun onSetSuccess() = Unit
        override fun onCreateFailure(message: String?) = Unit
        override fun onSetFailure(message: String?) = Unit
    }
}
