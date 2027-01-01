package com.tredevastro.app.ui.screens.astrologers

import android.content.Context
import android.content.Intent
import android.media.MediaPlayer
import android.util.Base64
import android.webkit.MimeTypeMap
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.FileProvider
import coil.compose.AsyncImage
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.network.dto.ChatMessageDto
import java.io.File

private val Ink = Color(0xFF101440)

/** Attachments arrive as `data:<mime>;base64,<payload>`. */
private class Attachment(val mime: String, val bytes: ByteArray)

private fun decode(content: String): Attachment? = runCatching {
    val comma = content.indexOf(',')
    val header = content.substring(0, comma)
    require(header.startsWith("data:") && header.endsWith(";base64"))
    Attachment(header.removePrefix("data:").substringBefore(';'), Base64.decode(content.substring(comma + 1), Base64.DEFAULT))
}.getOrNull()

/** Written under a name and extension of our own choosing, never one taken from the message. */
private fun save(context: Context, id: String, attachment: Attachment): File {
    val extension = MimeTypeMap.getSingleton().getExtensionFromMimeType(attachment.mime) ?: "bin"
    val folder = File(context.cacheDir, "chat").apply { mkdirs() }
    return File(folder, "${id.filter { it.isLetterOrDigit() || it == '-' }}.$extension").apply { if (!exists()) writeBytes(attachment.bytes) }
}

@Composable
internal fun ColumnScope.Messages(messages: List<ChatMessageDto>) {
    LazyColumn(Modifier.weight(1f).fillMaxWidth(), reverseLayout = true, verticalArrangement = Arrangement.spacedBy(6.dp)) {
        items(messages.asReversed(), key = { it.id }) { message ->
            val mine = message.senderRole == "USER"
            Box(Modifier.fillMaxWidth(), contentAlignment = if (mine) Alignment.CenterEnd else Alignment.CenterStart) {
                Box(
                    Modifier.widthIn(max = 280.dp)
                        .background(if (mine) Color(0xFFF8DCA4) else Color.White, RoundedCornerShape(14.dp))
                        .padding(horizontal = 12.dp, vertical = 8.dp),
                ) { Body(message) }
            }
        }
    }
}

@Composable
private fun Body(message: ChatMessageDto) {
    if (message.messageType == "TEXT" || message.messageType == "SYSTEM") {
        Text(message.content, color = Ink, fontSize = 13.sp)
        return
    }
    val attachment = remember(message.id) { decode(message.content) }
    when {
        attachment == null -> Text(tr("This attachment could not be opened."), color = Muted, fontSize = 12.sp)
        message.messageType == "IMAGE" && attachment.mime.startsWith("image/") -> AsyncImage(
            attachment.bytes, tr("Photo"), contentScale = ContentScale.Fit,
            modifier = Modifier.widthIn(max = 240.dp).heightIn(min = 80.dp, max = 320.dp).clip(RoundedCornerShape(10.dp)),
        )
        message.messageType == "AUDIO" -> VoiceNote(message.id, attachment)
        else -> FileLink(message.id, attachment)
    }
}

@Composable
private fun VoiceNote(id: String, attachment: Attachment) {
    val context = LocalContext.current
    var playing by remember { mutableStateOf(false) }
    var player by remember { mutableStateOf<MediaPlayer?>(null) }
    var failed by remember { mutableStateOf(false) }
    DisposableEffect(id) { onDispose { player?.release() } }
    Text(
        tr(if (failed) "Voice note could not be played" else if (playing) "❚❚  Pause voice note" else "▶  Play voice note"),
        color = Ink,
        fontSize = 13.sp,
        modifier = Modifier.clickable {
            failed = runCatching {
                val current = player ?: MediaPlayer().apply {
                    setDataSource(save(context, id, attachment).absolutePath)
                    prepare()
                    setOnCompletionListener { playing = false }
                }.also { player = it }
                if (playing) current.pause() else current.start()
                playing = !playing
            }.isFailure
        },
    )
}

@Composable
private fun FileLink(id: String, attachment: Attachment) {
    val context = LocalContext.current
    var failed by remember { mutableStateOf(false) }
    Text(
        tr(if (failed) "No app on this phone can open this file" else "📄  Open file"),
        color = Ink,
        fontSize = 13.sp,
        modifier = Modifier.clickable {
            failed = runCatching {
                val uri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", save(context, id, attachment))
                context.startActivity(
                    Intent(Intent.ACTION_VIEW).setDataAndType(uri, attachment.mime).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION),
                )
            }.isFailure
        },
    )
}
