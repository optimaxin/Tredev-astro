package com.tredevastro.app.ui.screens.astrologers

import android.widget.Toast
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Notifications
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.data.Astrologer
import com.tredevastro.app.data.fetchAstrologers
import com.tredevastro.app.data.refreshPresence
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.navigation.PendingAstrologerFilter
import com.tredevastro.app.network.ApiClient
import com.tredevastro.app.network.ApiResult
import com.tredevastro.app.ui.components.ErrorBlock
import com.tredevastro.app.ui.components.LoadingBlock
import kotlinx.coroutines.delay

// Same category set as the website's Astrologers page, filtered by the server.
private val CATEGORY_FILTERS = listOf("All", "Love", "Marriage", "Career", "Finance", "Family", "Vastu", "Spirituality", "Pooja")

@Composable
fun AstrologersScreen(
    onBack: () -> Unit,
    onOpenProfile: (Int) -> Unit,
    onSchedule: (Int) -> Unit,
    onChat: (Int) -> Unit,
    onCall: (Int) -> Unit,
    onOpenWallet: () -> Unit,
    isHindi: Boolean,
    onToggleLanguage: (Boolean) -> Unit,
) {
    val context = LocalContext.current
    var astrologers by remember { mutableStateOf<List<Astrologer>?>(null) }
    var featuredId by remember { mutableStateOf<Int?>(null) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    var reloadKey by remember { mutableStateOf(0) }
    var query by rememberSaveable { mutableStateOf("") }
    // Seeded once by Pooja's "Book a Pandit", then cleared.
    var category by rememberSaveable {
        mutableStateOf(PendingAstrologerFilter.category?.also { PendingAstrologerFilter.category = null } ?: "All")
    }

    LaunchedEffect(reloadKey, category) {
        errorMessage = null
        astrologers = null
        when (val result = fetchAstrologers(category = category.takeIf { it != "All" })) {
            is ApiResult.Success -> astrologers = result.data
            is ApiResult.Failure -> {
                errorMessage = result.message
                astrologers = emptyList()
            }
        }
    }
    LaunchedEffect(Unit) {
        featuredId = try { ApiClient.service.getFeaturedAstrologer().data?.astrologerId } catch (e: Exception) { null }
    }
    // Keeps the availability dot current while the screen is open.
    LaunchedEffect(Unit) {
        while (true) {
            delay(15_000)
            astrologers?.takeIf { it.isNotEmpty() }?.let { astrologers = refreshPresence(it) }
        }
    }

    val matches = astrologers.orEmpty().filter { a ->
        query.isBlank() || (listOf(a.name, a.title) + a.languages + a.specialties).any { it.contains(query.trim(), ignoreCase = true) }
    }
    val featured = matches.firstOrNull { it.id == featuredId }
    val profile: (Int) -> Unit = { id -> openSite(context, "astrologers/$id") }

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(PageFill),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        item {
            ScreenHeader(onBack) {
                HeaderPill("Wallet", onOpenWallet)
                Box(Modifier.padding(horizontal = 5.dp)) { HeaderPill(if (isHindi) "हिं" else "EN") { onToggleLanguage(!isHindi) } }
                val context = LocalContext.current
                val none = tr("No notifications yet")
                RoundIconButton(Icons.Outlined.Notifications, "Notifications") { Toast.makeText(context, none, Toast.LENGTH_SHORT).show() }
            }
        }
        item {
            Text(tr("Talk to a Verified Astrologer"), color = Night, fontFamily = Playfair, fontWeight = FontWeight.Bold, fontSize = 24.sp, lineHeight = 28.sp)
        }
        item {
            val shape = RoundedCornerShape(50)
            Box(Modifier.fillMaxWidth().height(39.dp).background(CardCream, shape).border(1.dp, GoldLine, shape).padding(horizontal = 15.dp), contentAlignment = Alignment.CenterStart) {
                if (query.isEmpty()) Text(tr("Search by name, language or topic"), color = Muted, fontSize = 11.5.sp)
                BasicTextField(query, { query = it }, singleLine = true, textStyle = TextStyle(color = Night, fontSize = 11.5.sp), modifier = Modifier.fillMaxWidth())
            }
        }
        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                items(CATEGORY_FILTERS) { filter ->
                    val active = filter == category
                    val shape = RoundedCornerShape(50)
                    Text(
                        tr(filter),
                        color = if (active) Color.White else Night,
                        fontSize = 11.5.sp,
                        modifier = Modifier.clip(shape).background(if (active) Night else CardCream)
                            .border(1.dp, if (active) Night else GoldLine, shape)
                            .clickable { category = filter }.padding(horizontal = 14.dp, vertical = 9.dp),
                    )
                }
            }
        }

        if (astrologers == null) {
            item { LoadingBlock() }
        } else {
            errorMessage?.let { message -> item { ErrorBlock(message = message, onRetry = { reloadKey++ }) } }
            featured?.let { a ->
                item { FeaturedCard(a, onProfile = { onOpenProfile(a.id) }, onSchedule = { onSchedule(a.id) }, onNotify = { profile(a.id) }) }
            }
            val rest = matches.filter { it.id != featured?.id }
            if (rest.isNotEmpty()) {
                item { Text(tr("All astrologers"), color = Night, fontFamily = Playfair, fontWeight = FontWeight.SemiBold, fontSize = 17.sp, modifier = Modifier.padding(top = 8.dp)) }
                items(rest, key = { it.id }) { a ->
                    ListCard(a, onProfile = { onOpenProfile(a.id) }, onCall = { onCall(a.id) }, onChat = { onChat(a.id) }, onNotify = { profile(a.id) })
                }
            } else if (featured == null && errorMessage == null) {
                item { Text(tr("No astrologers match this filter right now."), color = Muted, fontSize = 12.sp) }
            }
        }
    }
}

@Composable
private fun HeaderPill(label: String, onClick: () -> Unit) {
    val shape = RoundedCornerShape(50)
    Box(Modifier.height(32.dp).clip(shape).background(CardCream).border(1.dp, GoldLine, shape).clickable(onClick = onClick).padding(horizontal = 11.dp), contentAlignment = Alignment.Center) {
        Text(label, color = Night, fontSize = 10.sp, fontWeight = FontWeight.SemiBold, maxLines = 1)
    }
}
