package com.tredevastro.app.ui.screens.reports

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Description
import androidx.compose.material.icons.outlined.Forum
import androidx.compose.material.icons.outlined.HeadsetMic
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.R
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.ui.components.ErrorBlock
import com.tredevastro.app.ui.components.LoadingBlock
import com.tredevastro.app.ui.theme.NotoSerif

private class Option(val title: String, val note: String, val extra: Int, val icon: ImageVector)

// The website's three configurations: its report page adds these amounts to the report's price.
private val OPTIONS = listOf(
    Option("Digital Manuscript Only", "Detailed manuscript with astrological insights.", 0, Icons.Outlined.Description),
    Option("Manuscript + 2 Astrologist Qs", "Get a detailed manuscript with personalised queries.", 300, Icons.Outlined.Forum),
    Option("Manuscript + 15-min Consult", "Get a manuscript and a 15-minute consultation.", 900, Icons.Outlined.HeadsetMic),
)

/** One report: description, the three configurations and the book preview. */
@Composable
fun ReportDetailScreen(reportId: Int, onSelect: () -> Unit) {
    val catalogue = rememberCatalogue()
    val report = catalogue.reports?.firstOrNull { it.id == reportId }

    Column(Modifier.fillMaxSize().background(ReportColors.Page).verticalScroll(rememberScrollState())) {
        if (report == null) {
            catalogue.error?.let { ErrorBlock(message = it, onRetry = catalogue.retry) }
            if (catalogue.reports == null && catalogue.error == null) LoadingBlock(Modifier.padding(top = 40.dp))
            if (catalogue.reports != null) Text(tr("This report is no longer available."), color = ReportColors.Soft, modifier = Modifier.padding(20.dp))
            return@Column
        }

        Box(Modifier.fillMaxWidth()) {
            Image(painterResource(R.drawable.report_wheel), null, contentScale = ContentScale.FillWidth, modifier = Modifier.align(Alignment.TopEnd).width(158.dp))
            Column(Modifier.padding(horizontal = 22.dp, vertical = 13.dp).width(188.dp)) {
                ReportTag(report.category)
                Text(tr(report.title), color = ReportColors.Ink, fontFamily = NotoSerif, fontWeight = FontWeight.Medium, fontSize = 28.sp, lineHeight = 27.sp, modifier = Modifier.padding(top = 9.dp))
                report.subtitle?.let { Text(tr(it), color = ReportColors.Soft, fontSize = 11.sp, lineHeight = 16.sp, modifier = Modifier.padding(top = 9.dp)) }
                report.description?.let { Text(tr(it), color = ReportColors.Soft, fontSize = 10.5.sp, lineHeight = 15.sp, modifier = Modifier.padding(top = 12.dp)) }
                Text(tr("${report.pages} pages · ${report.sections} sections"), color = ReportColors.Gold, fontSize = 10.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(top = 8.dp))
            }
        }

        Column(Modifier.padding(horizontal = 13.dp)) {
            Box(Modifier.padding(top = 6.dp, bottom = 10.dp)) { SectionRule("Select Configuration") }
            OPTIONS.forEach { OptionCard(it, report.price + it.extra, onSelect) }
            Why(report.category)
        }

        BookPreview(report.title)
    }
}

@Composable
private fun OptionCard(option: Option, price: Int, onSelect: () -> Unit) {
    val shape = RoundedCornerShape(13.dp)
    Row(
        Modifier.padding(bottom = 9.dp).fillMaxWidth().shadow(1.dp, shape).clip(shape).background(ReportColors.Card)
            .border(1.dp, ReportColors.Line, shape).clickable(onClick = onSelect).padding(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.size(48.dp).background(Color(0xFFFDEDC8), CircleShape), contentAlignment = Alignment.Center) {
            Icon(option.icon, null, tint = ReportColors.Gold, modifier = Modifier.size(25.dp))
        }
        Column(Modifier.weight(1f).padding(horizontal = 12.dp)) {
            Text(tr(option.title), color = ReportColors.Ink, fontFamily = NotoSerif, fontWeight = FontWeight.Medium, fontSize = 15.sp, lineHeight = 17.sp)
            Text(tr(option.note), color = ReportColors.Soft, fontSize = 9.5.sp, lineHeight = 13.sp, modifier = Modifier.padding(top = 5.dp))
        }
        Column(horizontalAlignment = Alignment.End) {
            Text("₹ $price", color = ReportColors.Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 17.sp)
            ReportPill("Select", filled = true, modifier = Modifier.padding(top = 9.dp), onClick = onSelect)
        }
    }
}

@Composable
private fun Why(category: String) {
    val shape = RoundedCornerShape(13.dp)
    Column(Modifier.padding(top = 6.dp, bottom = 18.dp).fillMaxWidth().background(ReportColors.Card, shape).border(1.dp, ReportColors.Line, shape).padding(horizontal = 16.dp, vertical = 14.dp)) {
        Text(tr("Why Choose This Report?"), color = ReportColors.Ink, fontFamily = NotoSerif, fontWeight = FontWeight.Medium, fontSize = 14.sp)
        Text(
            tr("Gain clarity about your ${category.lowercase()}, unlock your potential and align with your true purpose."),
            color = ReportColors.Soft, fontSize = 9.5.sp, lineHeight = 14.sp, modifier = Modifier.padding(top = 6.dp),
        )
    }
}

@Composable
private fun BookPreview(title: String) {
    Column(Modifier.fillMaxWidth().background(Color(0xFF261A0E)).padding(horizontal = 13.dp, vertical = 24.dp)) {
        Box(Modifier.fillMaxWidth()) {
            Image(painterResource(R.drawable.report_book), null, contentScale = ContentScale.FillWidth, modifier = Modifier.fillMaxWidth())
            // Sits on the blank band of the cover art, about a tenth of the way down.
            Box(Modifier.matchParentSize()) {
                Column(Modifier.fillMaxSize()) {
                    Box(Modifier.weight(0.07f))
                    Text(tr(title), color = Color(0xFFF6EEDD), fontFamily = NotoSerif, fontWeight = FontWeight.Medium, fontSize = 27.sp, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(horizontal = 24.dp))
                    Box(Modifier.weight(0.93f))
                }
            }
        }
        Text(tr("✦ Traditional Book Preview (Open Manuscript View) ✦"), color = Color(0xFFA89C8A), fontSize = 12.sp, fontStyle = FontStyle.Italic, modifier = Modifier.padding(top = 16.dp))
    }
}
