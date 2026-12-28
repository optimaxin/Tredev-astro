package com.tredevastro.app.ui.screens.reports

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.MenuBook
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.R
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.network.dto.ReportDto
import com.tredevastro.app.ui.components.ErrorBlock
import com.tredevastro.app.ui.components.LoadingBlock
import com.tredevastro.app.ui.theme.NotoSerif

private fun art(category: String) = when (category) {
    "Career" -> R.drawable.report_career
    "Love" -> R.drawable.report_love
    "Marriage" -> R.drawable.report_marriage
    "Finance" -> R.drawable.report_finance
    else -> R.drawable.report_personality
}

/** The Reports tab: the live catalogue in the design's cards. Buying stays on the website. */
@Composable
fun ReportsScreen(onOpenReport: (Int) -> Unit, onViewAll: () -> Unit) {
    val catalogue = rememberCatalogue()
    Column(
        Modifier.fillMaxSize().background(ReportColors.Page).verticalScroll(rememberScrollState()).padding(horizontal = 13.dp, vertical = 9.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Hero()
        catalogue.error?.let { ErrorBlock(message = it, onRetry = catalogue.retry) }
        if (catalogue.reports == null && catalogue.error == null) LoadingBlock()
        catalogue.reports?.forEach { report -> ReportCard(report) { onOpenReport(report.id) } }
        ExploreMore(onViewAll)
    }
}

@Composable
private fun Hero() {
    val shape = RoundedCornerShape(14.dp)
    Box(Modifier.fillMaxWidth().height(96.dp).clip(shape).background(ReportColors.Card).border(1.dp, ReportColors.Line, shape)) {
        Image(painterResource(R.drawable.report_globe), null, contentScale = ContentScale.FillHeight, modifier = Modifier.align(Alignment.CenterEnd).fillMaxHeight())
        Column(Modifier.align(Alignment.CenterStart).padding(start = 16.dp).width(200.dp)) {
            Text(tr("Go Deeper with Jyotish"), color = ReportColors.Ink, fontFamily = NotoSerif, fontWeight = FontWeight.Medium, fontSize = 18.sp, lineHeight = 22.sp)
            Text(
                tr("Detailed, manuscript-grade Kundli readings translating cosmic alignment into direct life direction."),
                color = ReportColors.Ink, fontSize = 9.5.sp, lineHeight = 13.sp, modifier = Modifier.padding(top = 7.dp),
            )
        }
    }
}

@Composable
private fun ReportCard(report: ReportDto, onOpen: () -> Unit) {
    val shape = RoundedCornerShape(14.dp)
    Box(Modifier.fillMaxWidth().shadow(1.dp, shape).clip(shape).background(ReportColors.Card).border(1.dp, ReportColors.Line, shape).clickable(onClick = onOpen)) {
        Image(painterResource(art(report.category)), null, contentScale = ContentScale.Fit, modifier = Modifier.align(Alignment.TopEnd).padding(top = 8.dp, end = 12.dp).size(width = 74.dp, height = 50.dp))
        Column(Modifier.padding(horizontal = 15.dp, vertical = 8.dp)) {
            ReportTag(report.category)
            Text(tr(report.title), color = ReportColors.Ink, fontFamily = NotoSerif, fontWeight = FontWeight.Medium, fontSize = 17.sp, lineHeight = 21.sp, modifier = Modifier.padding(top = 4.dp, end = 80.dp))
            report.subtitle?.let { Text(tr(it), color = ReportColors.Soft, fontSize = 9.5.sp, lineHeight = 14.sp, modifier = Modifier.padding(end = 90.dp)) }
            Row(Modifier.padding(top = 7.dp), verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.AutoMirrored.Outlined.MenuBook, null, tint = ReportColors.Gold, modifier = Modifier.size(13.dp))
                Text(tr("${report.pages} pages"), color = ReportColors.Soft, fontSize = 9.5.sp, modifier = Modifier.padding(start = 6.dp))
                Box(Modifier.padding(horizontal = 10.dp).size(width = 1.dp, height = 12.dp).background(ReportColors.Tag))
                Text("₹ ${report.price}", color = ReportColors.Ink, fontSize = 11.sp, fontWeight = FontWeight.Bold, modifier = Modifier.weight(1f))
                ReportPill("View Details", filled = false, onClick = onOpen)
            }
        }
    }
}

@Composable
private fun ExploreMore(onViewAll: () -> Unit) {
    val shape = RoundedCornerShape(14.dp)
    Column(Modifier.fillMaxWidth().clip(shape).background(ReportColors.Card).border(1.dp, ReportColors.Line, shape).padding(horizontal = 16.dp, vertical = 10.dp)) {
        Text(tr("Explore More Reports"), color = ReportColors.Ink, fontFamily = NotoSerif, fontWeight = FontWeight.Medium, fontSize = 17.sp)
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(tr("Unlock a deeper understanding of your cosmic journey."), color = ReportColors.Soft, fontSize = 9.5.sp, lineHeight = 13.sp, modifier = Modifier.weight(1f))
            ReportPill("View All Reports", filled = true, modifier = Modifier.padding(start = 10.dp), onClick = onViewAll)
        }
    }
}
