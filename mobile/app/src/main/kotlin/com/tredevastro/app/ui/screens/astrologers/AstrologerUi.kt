package com.tredevastro.app.ui.screens.astrologers

import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.ExperimentalTextApi
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontVariation
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.R
import com.tredevastro.app.i18n.tr

// Colours sampled from the astrologer frames of the customer design.
internal val Night = Color(0xFF1E1B30)
internal val Brown = Color(0xFF6E4E0C)
internal val GoldLine = Color(0xFFEAD9A8)
internal val GoldEdge = Color(0xFFC49A3C)
internal val PaleGold = Color(0xFFF5E8C8)
internal val CardCream = Color(0xFFFFFDF6)
internal val Muted = Color(0xFF66606A)
internal val GoldFill = Brush.horizontalGradient(listOf(Color(0xFFE6C46A), Color(0xFFC29334)))
internal val PageFill = Brush.verticalGradient(0f to Color(0xFFF2E2AE), 0.3f to Color(0xFFFAF6E7), 1f to Color(0xFFFAF6E7))

@OptIn(ExperimentalTextApi::class)
private fun playfair(weight: FontWeight) =
    Font(R.font.playfair_variable, weight, variationSettings = FontVariation.Settings(FontVariation.weight(weight.weight + 3)))

internal val Playfair = FontFamily(playfair(FontWeight.SemiBold), playfair(FontWeight.Bold))

internal const val SITE = "https://tredevaastro.com"

/** Chat, call, payment and reminders run on the website; the app has no live consultation yet. */
internal fun openSite(context: Context, path: String) {
    context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("$SITE/$path")))
}

@Composable
internal fun RoundIconButton(icon: ImageVector, description: String, onClick: () -> Unit) {
    Box(
        modifier = Modifier.size(32.dp).clip(CircleShape).background(CardCream).border(1.dp, GoldLine, CircleShape).clickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { Icon(icon, description, tint = Night, modifier = Modifier.size(16.dp)) }
}

/** Back button, logo and wordmark, then whatever the frame puts on the right. */
@Composable
internal fun ScreenHeader(onBack: () -> Unit, trailing: @Composable () -> Unit) {
    Row(modifier = Modifier.fillMaxWidth().height(46.dp), verticalAlignment = Alignment.CenterVertically) {
        RoundIconButton(Icons.AutoMirrored.Filled.ArrowBack, "Back", onBack)
        Image(painterResource(R.drawable.logo_mark), null, modifier = Modifier.padding(start = 6.dp).size(30.dp).clip(CircleShape).background(Color.White))
        Text("TredevaAstro", color = Brown, fontFamily = Playfair, fontWeight = FontWeight.Bold, fontSize = 13.5.sp, maxLines = 1, softWrap = false, modifier = Modifier.weight(1f).padding(start = 6.dp))
        trailing()
    }
}

/** A filled or outlined pill button. */
@Composable
internal fun PillButton(label: String, filled: Boolean, modifier: Modifier = Modifier, icon: ImageVector? = null, outline: Color = GoldEdge, text: Color = Brown, onClick: () -> Unit) {
    val shape = RoundedCornerShape(50)
    Row(
        modifier = modifier.height(34.dp).clip(shape)
            .then(if (filled) Modifier.background(GoldFill) else Modifier.border(1.dp, outline, shape))
            .clickable(onClick = onClick),
        horizontalArrangement = Arrangement.Center,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        val color = if (filled) Night else text
        if (icon != null) Icon(icon, null, tint = color, modifier = Modifier.padding(end = 7.dp).size(13.dp))
        Text(tr(label), color = color, fontSize = 11.5.sp, fontWeight = FontWeight.SemiBold, maxLines = 1)
    }
}
