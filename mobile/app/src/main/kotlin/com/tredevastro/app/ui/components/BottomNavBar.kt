package com.tredevastro.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountCircle
import androidx.compose.material.icons.filled.Book
import androidx.compose.material.icons.filled.ShoppingCart
import androidx.compose.material.icons.outlined.Groups
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.navigation.BottomTab
import com.tredevastro.app.navigation.Routes
import com.tredevastro.app.ui.theme.LocalAppColors

private fun iconFor(tab: BottomTab) = when (tab) {
    BottomTab.Home -> Icons.Outlined.Home
    BottomTab.Astrologers -> Icons.Outlined.Groups
    BottomTab.Reports -> Icons.Filled.Book
    BottomTab.Store -> Icons.Filled.ShoppingCart
    BottomTab.Profile -> Icons.Filled.AccountCircle
}

/** Floating rounded bar from the customer design. */
@Composable
fun BottomNavBar(
    currentRoute: String?,
    onSelect: (BottomTab) -> Unit,
    modifier: Modifier = Modifier,
) {
    val colors = LocalAppColors.current
    val shape = RoundedCornerShape(24.dp)
    Row(
        modifier = modifier
            .fillMaxWidth()
            .background(if (colors.isDark) colors.bgPrimary else Color.White)
            .navigationBarsPadding()
            .padding(horizontal = 10.dp, vertical = 6.dp)
            .shadow(8.dp, shape)
            .background(if (colors.isDark) colors.surface else Color.White, shape)
            .padding(vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        BottomTab.entries.forEach { tab ->
            // A report's detail page belongs to the Reports tab.
            val tint = if (currentRoute == tab.route || (currentRoute == Routes.REPORT && tab.route == Routes.REPORTS)) colors.goldPrimary else if (colors.isDark) colors.textMuted else Color(0xFF707070)
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier
                    .weight(1f)
                    .clickable(interactionSource = remember { MutableInteractionSource() }, indication = null) { onSelect(tab) }
                    .padding(vertical = 4.dp),
            ) {
                Icon(iconFor(tab), contentDescription = null, tint = tint, modifier = Modifier.size(26.dp))
                Text(
                    text = tr(tab.label),
                    color = tint,
                    fontSize = 11.sp, lineHeight = 14.sp,
                    fontWeight = FontWeight.Medium,
                    maxLines = 1,
                    softWrap = false,
                    modifier = Modifier.padding(top = 2.dp),
                )
            }
        }
    }
}
