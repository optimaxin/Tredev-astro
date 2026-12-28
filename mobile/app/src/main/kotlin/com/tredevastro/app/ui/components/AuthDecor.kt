package com.tredevastro.app.ui.components

import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.R
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.ui.theme.LocalAppColors
import com.tredevastro.app.ui.theme.NotoSerif

/** Cream backdrop for sign-in and onboarding: gold corner swirl on top, zodiac wheel below. */
@Composable
fun AuthBackground(showWheel: Boolean = true) {
    Box(modifier = Modifier.fillMaxSize()) {
        CosmicBackground()
        Image(
            painter = painterResource(R.drawable.art_corner),
            contentDescription = null,
            contentScale = ContentScale.FillWidth,
            modifier = Modifier.fillMaxWidth().align(Alignment.TopCenter),
        )
        if (showWheel) {
            Image(
                painter = painterResource(R.drawable.art_zodiac_wheel),
                contentDescription = null,
                contentScale = ContentScale.FillWidth,
                modifier = Modifier.fillMaxWidth().align(Alignment.BottomCenter),
            )
        }
    }
}

/** The sunburst logo shown above sign-in and onboarding titles. */
@Composable
fun BrandEmblem(modifier: Modifier = Modifier) {
    Image(
        painter = painterResource(R.drawable.art_emblem),
        contentDescription = null,
        modifier = modifier.height(84.dp),
    )
}

@Composable
fun BrandHeader() {
    BrandEmblem()
    Text(text = "TredevaAstro", color = LocalAppColors.current.textPrimary, fontFamily = NotoSerif, fontSize = 32.sp)
}
