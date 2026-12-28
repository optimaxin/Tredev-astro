package com.tredevastro.app.ui.theme

import androidx.compose.material3.Typography
import androidx.compose.ui.text.ExperimentalTextApi
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontVariation
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import com.tredevastro.app.R

// Mirrors the "Vedic Sanctuary" type scale from the Stitch design
// (Extra/stitch_tredev_mobile_app_design/vedic_sanctuary_light/DESIGN.md):
// Noto Serif for headings, DM Sans for body/labels.
// The headline face. The customer Figma design sets headings in Cormorant Garamond
// (SIL Open Font License); the name is kept so screens do not all have to change.
@OptIn(ExperimentalTextApi::class)
private fun cormorant(weight: FontWeight, axis: Int) =
    Font(R.font.cormorant_garamond_variable, weight, variationSettings = FontVariation.Settings(FontVariation.weight(axis)))

val NotoSerif = FontFamily(
    cormorant(FontWeight.Normal, 600),
    cormorant(FontWeight.Medium, 604),
    cormorant(FontWeight.SemiBold, 700),
)
@OptIn(ExperimentalTextApi::class)
private fun dmSans(weight: FontWeight) =
    Font(R.font.dm_sans_variable, weight, variationSettings = FontVariation.Settings(FontVariation.weight(weight.weight + 1)))

// Each weight sets the variable axis; without it every weight draws as Regular. Android skips a
// setting equal to the last one it applied, even to another font, so no two Font entries in the
// app may ask for the same number: DM Sans adds 1, Lora 2, Playfair 3.
val DmSans = FontFamily(dmSans(FontWeight.Normal), dmSans(FontWeight.Medium), dmSans(FontWeight.SemiBold), dmSans(FontWeight.Bold))

val AppTypography = Typography(
    displayLarge = TextStyle(fontFamily = NotoSerif, fontWeight = FontWeight.Medium, fontSize = 30.sp, lineHeight = 38.sp, letterSpacing = (-0.01).em),
    displayMedium = TextStyle(fontFamily = NotoSerif, fontWeight = FontWeight.Medium, fontSize = 26.sp, lineHeight = 34.sp),
    headlineLarge = TextStyle(fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 26.sp, lineHeight = 34.sp, letterSpacing = (-0.005).em),
    headlineMedium = TextStyle(fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 22.sp, lineHeight = 30.sp),
    headlineSmall = TextStyle(fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 18.sp, lineHeight = 26.sp),
    titleLarge = TextStyle(fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 18.sp, lineHeight = 26.sp),
    titleMedium = TextStyle(fontFamily = DmSans, fontWeight = FontWeight.SemiBold, fontSize = 16.sp, lineHeight = 24.sp, letterSpacing = 0.01.em),
    bodyLarge = TextStyle(fontFamily = DmSans, fontWeight = FontWeight.Normal, fontSize = 16.sp, lineHeight = 26.sp),
    bodyMedium = TextStyle(fontFamily = DmSans, fontWeight = FontWeight.Normal, fontSize = 14.sp, lineHeight = 22.sp),
    bodySmall = TextStyle(fontFamily = DmSans, fontWeight = FontWeight.Normal, fontSize = 12.sp, lineHeight = 18.sp),
    labelLarge = TextStyle(fontFamily = DmSans, fontWeight = FontWeight.Medium, fontSize = 13.sp, lineHeight = 18.sp, letterSpacing = 0.04.em),
    labelMedium = TextStyle(fontFamily = DmSans, fontWeight = FontWeight.Medium, fontSize = 12.sp, letterSpacing = 1.2.sp),
    labelSmall = TextStyle(fontFamily = DmSans, fontWeight = FontWeight.SemiBold, fontSize = 11.sp, lineHeight = 16.sp, letterSpacing = 0.08.em),
)
