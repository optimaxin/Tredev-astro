package com.tredevastro.app.consult

import android.Manifest
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.app.ServiceCompat
import androidx.core.content.ContextCompat
import com.tredevastro.app.MainActivity
import com.tredevastro.app.R
import com.tredevastro.app.network.ApiClient
import com.tredevastro.app.network.TokenStore
import com.tredevastro.app.network.dto.ConsultationDto
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

private const val ONGOING_CHANNEL = "consultation_live"
private const val ALERT_CHANNEL = "consultation_alerts"
private const val ONGOING_ID = 71
private const val ALERT_ID = 72
private const val POLL_MS = 3000L
private const val EXTRA_VOICE = "voice"
private const val ACTION_END = "com.tredevastro.app.END_CONSULTATION"
const val EXTRA_OPEN_ASTROLOGER = "open_astrologer"

/**
 * Runs while a request is queued, waiting or live, so leaving the screen (or the app) does not
 * hide a session that is being billed: it shows an ongoing notification with an End button,
 * alerts when the astrologer accepts or replies, and keeps a voice call's audio going.
 */
class ConsultationService : Service() {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private var poll: Job? = null
    private var call: VoiceCall? = null
    private var wakeLock: PowerManager.WakeLock? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_END) {
            scope.launch { endSession() }
            return START_NOT_STICKY
        }
        createChannels()
        val voice = intent?.getBooleanExtra(EXTRA_VOICE, false) == true && hasMicrophone()
        val type = when {
            voice && Build.VERSION.SDK_INT >= Build.VERSION_CODES.R -> ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q -> ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC
            else -> 0
        }
        ServiceCompat.startForeground(this, ONGOING_ID, ongoing("Connecting…", null), type)
        LiveSession.serviceRunning = true
        if (wakeLock == null) {
            wakeLock = (getSystemService(Context.POWER_SERVICE) as PowerManager)
                .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "tredeva:consultation").apply { acquire(2 * 60 * 60 * 1000L) }
        }
        if (poll?.isActive != true) poll = scope.launch { watch() }
        return START_NOT_STICKY
    }

    private fun hasMicrophone() =
        ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED

    /** Android 15 caps data-sync services at six hours a day and crashes the app if one does not stop. */
    override fun onTimeout(startId: Int, fgsType: Int) = finish()

    private suspend fun watch() {
        var previous: ConsultationDto? = null
        var seen: Set<String>? = null
        while (TokenStore.isSignedIn) {
            val failed = LiveSession.refresh() != null
            val live = LiveSession.live
            if (!failed && !LiveSession.busy) {
                val last = previous
                if (last != null) alert(endedText(LiveSession.sync?.consultation?.status), last.astrologerId)
                break
            }
            if (live != null) {
                val active = live.status != "ASSIGNED"
                if (active && previous?.status == "ASSIGNED") alert("The astrologer accepted. Your ${kind(live)} has started.", live.astrologerId)
                if (live.type == "voice" && active && call == null && hasMicrophone()) {
                    call = VoiceCall(applicationContext, live.id, scope).also { it.start() }
                }
                val theirs = LiveSession.messages.filter { it.senderRole != "USER" }
                val known = seen
                if (known != null) {
                    theirs.lastOrNull { it.id !in known }?.let {
                        alert(if (it.messageType == "TEXT") it.content else "Sent you an attachment", live.astrologerId)
                    }
                }
                if (live.type == "chat") seen = theirs.map { it.id }.toSet()
                update(
                    if (active) "${kind(live).replaceFirstChar { it.uppercase() }} running at ₹${live.pricePerMin.toInt()}/min. Tap End to stop billing."
                    else "Waiting for the astrologer to accept…",
                    live.astrologerId,
                )
                previous = live
            } else {
                LiveSession.sync?.queueEntry?.let { update("In the queue, number ${LiveSession.sync?.position ?: 1}", it.astrologerId) }
            }
            delay(POLL_MS)
        }
        finish()
    }

    private suspend fun endSession() {
        LiveSession.refresh()
        val live = LiveSession.live
        val queued = LiveSession.sync?.queueEntry
        attempt {
            if (live != null) ApiClient.service.closeConsultation(live.id, if (live.status == "ASSIGNED") "cancel" else "end")
            else if (queued != null) ApiClient.service.leaveQueue(queued.id)
        }?.let { alert("Could not end it: $it", live?.astrologerId) }
        LiveSession.refresh()
        if (!LiveSession.busy) finish()
    }

    private fun finish() {
        call?.close()
        call = null
        LiveSession.serviceRunning = false
        ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    override fun onDestroy() {
        call?.close()
        call = null
        LiveSession.serviceRunning = false
        wakeLock?.takeIf { it.isHeld }?.release()
        scope.cancel()
        super.onDestroy()
    }

    private fun kind(c: ConsultationDto) = if (c.type == "chat") "chat" else "call"

    private fun endedText(status: String?) = when (status) {
        "DECLINED" -> "The astrologer could not take your request."
        "CANCELLED" -> "Your request was cancelled."
        else -> "Your consultation has ended."
    }

    private fun createChannels() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val manager = getSystemService(NotificationManager::class.java)
        manager.createNotificationChannel(NotificationChannel(ONGOING_CHANNEL, "Running consultation", NotificationManager.IMPORTANCE_LOW))
        manager.createNotificationChannel(NotificationChannel(ALERT_CHANNEL, "Astrologer replies", NotificationManager.IMPORTANCE_HIGH))
    }

    private fun open(astrologerId: Int?): PendingIntent {
        val intent = Intent(this, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        if (astrologerId != null) intent.putExtra(EXTRA_OPEN_ASTROLOGER, astrologerId)
        return PendingIntent.getActivity(this, astrologerId ?: 0, intent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
    }

    private fun ongoing(text: String, astrologerId: Int?): Notification {
        val end = PendingIntent.getService(
            this, 0, Intent(this, ConsultationService::class.java).setAction(ACTION_END), PendingIntent.FLAG_IMMUTABLE,
        )
        return NotificationCompat.Builder(this, ONGOING_CHANNEL)
            .setSmallIcon(R.drawable.ic_launcher_foreground)
            .setContentTitle("TredevaAstro")
            .setContentText(text)
            .setStyle(NotificationCompat.BigTextStyle().bigText(text))
            .setContentIntent(open(astrologerId))
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .addAction(0, "End", end)
            .build()
    }

    private fun update(text: String, astrologerId: Int) = post(ONGOING_ID, ongoing(text, astrologerId))

    /** Only when the app is not on screen: there the screen itself shows it. */
    private fun alert(text: String, astrologerId: Int?) {
        if (LiveSession.appVisible) return
        post(
            ALERT_ID,
            NotificationCompat.Builder(this, ALERT_CHANNEL)
                .setSmallIcon(R.drawable.ic_launcher_foreground)
                .setContentTitle("TredevaAstro")
                .setContentText(text)
                .setContentIntent(open(astrologerId))
                .setAutoCancel(true)
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .build(),
        )
    }

    private fun post(id: Int, notification: Notification) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) return
        NotificationManagerCompat.from(this).notify(id, notification)
    }

    companion object {
        fun end(context: Context) {
            context.startService(Intent(context, ConsultationService::class.java).setAction(ACTION_END))
        }

        /** Call only while the app is on screen: Android refuses foreground services started from the background. */
        fun start(context: Context, voice: Boolean) {
            runCatching { ContextCompat.startForegroundService(context, Intent(context, ConsultationService::class.java).putExtra(EXTRA_VOICE, voice)) }
        }
    }
}
