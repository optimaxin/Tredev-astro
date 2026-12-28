package com.tredevastro.app.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.Density
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalDensity

enum class ThemeMode { Dark, Light }

val LocalAppColors = staticCompositionLocalOf { cosmosColors() }

val AppShapes = Shapes(
    extraSmall = RoundedCornerShape(14.dp),
    small = RoundedCornerShape(8.dp),
    medium = RoundedCornerShape(12.dp),
    large = RoundedCornerShape(16.dp),
    extraLarge = RoundedCornerShape(24.dp),
)

@Composable
fun TredevaAstroTheme(
    themeMode: ThemeMode = ThemeMode.Dark,
    content: @Composable () -> Unit,
) {
    val appColors = if (themeMode == ThemeMode.Dark) cosmosColors() else parchmentColors()

    val materialScheme = if (themeMode == ThemeMode.Dark) {
        darkColorScheme(
            primary = appColors.goldPrimary,
            secondary = appColors.sacredAccent,
            background = appColors.bgPrimary,
            surface = appColors.surface,
            onPrimary = appColors.bgPrimary,
            onBackground = appColors.textPrimary,
            onSurface = appColors.textPrimary,
            // Pickers take these; the Material defaults are purple and pink.
            primaryContainer = appColors.surfaceHighlight,
            onPrimaryContainer = appColors.textPrimary,
            tertiaryContainer = appColors.surfaceHighlight,
            onTertiaryContainer = appColors.textPrimary,
            surfaceVariant = appColors.surfaceHighlight,
            surfaceContainerHighest = appColors.surfaceHighlight,
            outline = appColors.goldPrimary,
            surfaceContainer = appColors.surface,
            surfaceContainerHigh = appColors.surface,
            surfaceContainerLow = appColors.surface,
        )
    } else {
        lightColorScheme(
            primary = appColors.goldPrimary,
            secondary = appColors.sacredAccent,
            background = appColors.bgPrimary,
            surface = appColors.surface,
            onPrimary = appColors.bgPrimary,
            onBackground = appColors.textPrimary,
            onSurface = appColors.textPrimary,
            // Pickers take these; the Material defaults are purple and pink.
            primaryContainer = appColors.surfaceHighlight,
            onPrimaryContainer = appColors.textPrimary,
            tertiaryContainer = appColors.surfaceHighlight,
            onTertiaryContainer = appColors.textPrimary,
            surfaceVariant = appColors.surfaceHighlight,
            surfaceContainerHighest = appColors.surfaceHighlight,
            outline = appColors.goldPrimary,
            surfaceContainer = appColors.surface,
            surfaceContainerHigh = appColors.surface,
            surfaceContainerLow = appColors.surface,
        )
    }

    // Figma frames are 360 wide. On phones, scale dp so the screen is exactly 360 wide and
    // every size keeps the design's proportions; larger screens are left alone.
    val density = LocalDensity.current
    val widthDp = LocalConfiguration.current.screenWidthDp
    val designDensity = if (widthDp in 320..599) Density(density.density * widthDp / 360f, density.fontScale) else density

    CompositionLocalProvider(LocalAppColors provides appColors, LocalDensity provides designDensity) {
        MaterialTheme(
            colorScheme = materialScheme,
            typography = AppTypography,
            shapes = AppShapes,
            content = content,
        )
    }
}
