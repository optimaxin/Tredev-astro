package com.tredevastro.app.ui.components

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.R
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.ui.theme.LocalAppColors
import com.tredevastro.app.ui.theme.NotoSerif

/** The brown-to-gold page banner from the customer design, with the back
 * button (when given) on the page above it. [artRes] replaces the logo disc. */
@Composable
fun HeroBanner(
    title: String,
    subtitle: String,
    modifier: Modifier = Modifier,
    iconRes: Int = R.drawable.logo_mark,
    artRes: Int? = null,
    trailingContent: (@Composable () -> Unit)? = null,
    onBack: (() -> Unit)? = null,
) {
    val colors = LocalAppColors.current
    Column(modifier = modifier.fillMaxWidth()) {
        if (onBack != null) {
            IconButton(
                onClick = onBack,
                modifier = Modifier
                    .padding(bottom = 12.dp)
                    .size(42.dp)
                    .background(colors.surface, CircleShape)
                    .border(1.dp, colors.borderSubtle, CircleShape),
            ) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = colors.textPrimary, modifier = Modifier.size(20.dp))
            }
        }
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(20.dp))
                .background(Brush.linearGradient(listOf(BannerDark, BannerMid, BannerLight)))
                .heightIn(min = 130.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column(modifier = Modifier.weight(1f).padding(18.dp)) {
                Text(tr(title), color = Color.White, fontFamily = NotoSerif, fontSize = 25.sp, lineHeight = 31.sp)
                Text(tr(subtitle), color = Color.White.copy(alpha = 0.88f), fontSize = 14.sp, lineHeight = 20.sp, modifier = Modifier.padding(top = 8.dp))
                trailingContent?.invoke()
            }
            if (artRes != null) {
                Image(painter = painterResource(artRes), contentDescription = null, modifier = Modifier.size(130.dp))
            } else {
                Image(
                    painter = painterResource(iconRes),
                    contentDescription = null,
                    modifier = Modifier.padding(end = 16.dp).size(86.dp).clip(CircleShape).background(Color.White).padding(6.dp),
                )
            }
        }
    }
}

private val BannerDark = Color(0xFF6B4007)
private val BannerMid = Color(0xFF94600F)
private val BannerLight = Color(0xFFB8862F)
