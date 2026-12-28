package com.tredevastro.app.ui.screens.reports

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.network.ApiClient
import com.tredevastro.app.network.ApiResult
import com.tredevastro.app.network.dto.ReportDto
import com.tredevastro.app.network.safeApiCall

internal object ReportColors {
    val Ink = Color(0xFF2A1208)
    val Soft = Color(0xFF6B6058)
    val Gold = Color(0xFFC07F12)
    val Line = Color(0xFFF8E6C0)
    val Tag = Color(0xFFFCE3AE)
    val Page = Color(0xFFFEF6E6)
    val Card = Brush.horizontalGradient(listOf(Color(0xFFFEF8EC), Color(0xFFFEF3DD)))
    val Pill = Brush.horizontalGradient(listOf(Color(0xFFFCE5B0), Color(0xFFF7D387)))
}

/** The report catalogue: null while loading, with the error and a retry when it fails. */
internal class Catalogue(val reports: List<ReportDto>?, val error: String?, val retry: () -> Unit)

@Composable
internal fun rememberCatalogue(): Catalogue {
    var attempt by remember { mutableIntStateOf(0) }
    var reports by remember { mutableStateOf<List<ReportDto>?>(null) }
    var error by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(attempt) {
        error = null
        when (val result = safeApiCall { ApiClient.service.getReports() }) {
            is ApiResult.Success -> reports = result.data
            is ApiResult.Failure -> error = result.message
        }
    }
    return Catalogue(reports, error) { attempt++ }
}

@Composable
internal fun ReportTag(category: String) {
    Row(
        Modifier.background(ReportColors.Tag, RoundedCornerShape(50)).padding(horizontal = 9.dp, vertical = 2.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.size(5.dp).background(ReportColors.Gold, CircleShape))
        Text(tr(category).uppercase(), color = ReportColors.Ink, fontSize = 8.5.sp, lineHeight = 13.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(start = 5.dp))
    }
}

/** The small pill with an arrow: outlined on the list, filled on the detail page. */
@Composable
internal fun ReportPill(text: String, filled: Boolean, modifier: Modifier = Modifier, onClick: () -> Unit) {
    val shape = RoundedCornerShape(50)
    Row(
        modifier.clip(shape)
            .then(if (filled) Modifier.background(ReportColors.Pill) else Modifier.border(1.dp, Color(0xFFE7B75A), shape))
            .clickable(onClick = onClick).padding(horizontal = 13.dp, vertical = 6.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(tr(text), color = ReportColors.Ink, fontSize = 10.5.sp, lineHeight = 14.sp, fontWeight = FontWeight.SemiBold)
        Icon(Icons.AutoMirrored.Filled.ArrowForward, null, tint = ReportColors.Ink, modifier = Modifier.padding(start = 5.dp).size(12.dp))
    }
}

@Composable
internal fun SectionRule(text: String) {
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.weight(1f).size(1.dp).background(ReportColors.Tag))
        Text(tr(text), color = ReportColors.Ink, fontFamily = com.tredevastro.app.ui.theme.NotoSerif, fontWeight = FontWeight.Medium, fontSize = 20.sp, modifier = Modifier.padding(horizontal = 10.dp))
        Box(Modifier.weight(1f).size(1.dp).background(ReportColors.Tag))
    }
}
