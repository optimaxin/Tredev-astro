package com.tredevastro.app.ui.components

import com.tredevastro.app.i18n.tr
import androidx.compose.ui.platform.LocalContext
import android.widget.Toast
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.ui.draw.shadow
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ShoppingCart
import androidx.compose.material.icons.outlined.Notifications
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.R
import com.tredevastro.app.ui.theme.LocalAppColors
import com.tredevastro.app.ui.theme.NotoSerif

/** Header from the customer design: logo and wordmark, EN/हिं, bell and cart. */
@Composable
fun AppTopBar(
    onCartClick: () -> Unit,
    isHindi: Boolean,
    onToggleLanguage: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
) {
    val colors = LocalAppColors.current
    Row(
        modifier = modifier
            .fillMaxWidth()
            .shadow(if (colors.isDark) 0.dp else 4.dp)
            .background(if (colors.isDark) colors.bgSecondary else Color(0xFFEBE4D8))
            .statusBarsPadding()
            .height(62.dp).padding(start = 16.dp, end = 14.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Image(
            painter = painterResource(R.drawable.logo_mark),
            contentDescription = null,
            modifier = Modifier.size(30.dp).clip(CircleShape).background(Color.White),
        )
        // The brand name is never translated.
        Text(
            text = "TredevaAstro",
            color = if (colors.isDark) colors.textPrimary else Color(0xFF141414),
            fontFamily = NotoSerif,
            fontWeight = FontWeight.SemiBold,
            fontSize = 23.sp,
            maxLines = 1,
            modifier = Modifier.padding(start = 8.dp).weight(1f),
        )
        LanguagePill(isHindi, onToggleLanguage)
        Spacer(modifier = Modifier.width(9.dp))
        val context = LocalContext.current
        val noNotifications = tr("No notifications yet")
        Icon(
            Icons.Outlined.Notifications, contentDescription = "Notifications", tint = colors.textPrimary,
            modifier = Modifier.size(28.dp).clip(RoundedCornerShape(50))
                .clickable { Toast.makeText(context, noNotifications, Toast.LENGTH_SHORT).show() }.padding(4.5.dp),
        )
        Spacer(modifier = Modifier.width(2.dp))
        Icon(
            Icons.Filled.ShoppingCart,
            contentDescription = "Store",
            tint = colors.textPrimary,
            modifier = Modifier.size(28.dp).clip(RoundedCornerShape(50)).clickable(onClick = onCartClick).padding(4.5.dp),
        )
    }
}

@Composable
internal fun LanguagePill(isHindi: Boolean, onToggle: (Boolean) -> Unit) {
    val colors = LocalAppColors.current
    val shape = RoundedCornerShape(50)
    Row(
        modifier = Modifier.width(50.dp).height(23.dp).clip(shape).border(1.dp, colors.goldPrimary, shape),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        listOf(false to "EN", true to "हिं").forEachIndexed { index, (hindi, label) ->
            if (index == 1) Box(Modifier.width(1.dp).fillMaxHeight().background(colors.goldPrimary))
            Box(Modifier.weight(1f).fillMaxHeight().clickable { onToggle(hindi) }, contentAlignment = Alignment.Center) {
                Text(
                    label,
                    color = if (isHindi == hindi) colors.goldPrimary else colors.textMuted,
                    fontWeight = if (isHindi == hindi) FontWeight.Bold else FontWeight.Normal,
                    fontSize = 12.sp,
                    lineHeight = 14.sp,
                )
            }
        }
    }
}
