package com.tredevastro.app.ui.screens.home

import com.tredevastro.app.ui.screens.pooja.PendingVideo
import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.R
import com.tredevastro.app.data.Astrologer
import com.tredevastro.app.data.fetchAstrologers
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.navigation.Routes
import com.tredevastro.app.network.ApiClient
import com.tredevastro.app.network.ApiResult
import com.tredevastro.app.network.BirthProfileStore
import com.tredevastro.app.network.PanchangBody
import com.tredevastro.app.network.TokenStore
import com.tredevastro.app.network.dto.BannerDto
import com.tredevastro.app.network.dto.PanchangDto
import com.tredevastro.app.network.dto.PoojaVideoDto
import com.tredevastro.app.network.safeApiCall
import com.tredevastro.app.ui.components.DynamicBannerPager
import com.tredevastro.app.ui.components.STORE_BASE_URL
import com.tredevastro.app.ui.components.STORE_PRODUCTS
import com.tredevastro.app.ui.screens.horoscope.PendingSign
import java.text.SimpleDateFormat
import java.util.Locale

/** The home frame of the customer Figma design, top to bottom. */
@Composable
fun HomeScreen(onNavigate: (String) -> Unit) {
    val context = LocalContext.current
    var astrologers by remember { mutableStateOf<List<Astrologer>>(emptyList()) }
    var panchang by remember { mutableStateOf<PanchangDto?>(null) }
    var videos by remember { mutableStateOf<List<PoojaVideoDto>>(emptyList()) }
    var banners by remember { mutableStateOf<List<BannerDto>>(emptyList()) }

    var attempt by remember { mutableIntStateOf(0) }
    var astrologersFailed by remember { mutableStateOf(false) }
    var panchangFailed by remember { mutableStateOf(false) }

    LaunchedEffect(attempt) {
        astrologersFailed = false
        when (val result = fetchAstrologers()) {
            is ApiResult.Success -> astrologers = result.data.take(6)
            is ApiResult.Failure -> astrologersFailed = true
        }
    }
    LaunchedEffect(attempt) {
        panchangFailed = false
        val date = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(java.util.Date())
        // New Delhi, the same default as the Panchang screen.
        val result = safeApiCall { ApiClient.service.getPanchang(PanchangBody(date, 28.6139, 77.2090)) }
        if (result is ApiResult.Success) panchang = result.data else panchangFailed = true
    }
    LaunchedEffect(Unit) {
        videos = try { ApiClient.service.getPoojaVideos() } catch (e: Exception) { emptyList() }
    }
    LaunchedEffect(Unit) {
        banners = try { ApiClient.service.getActiveBanners().filter { it.mediaType == "image" } } catch (e: Exception) { emptyList() }
    }

    fun open(url: String) {
        // A phone with no browser must not crash the app.
        runCatching { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url))) }
    }

    val name = TokenStore.userName?.takeIf { it.isNotBlank() }
        ?: BirthProfileStore.name?.takeIf { it.isNotBlank() }
        ?: tr("Guest")
    val pill = panchang?.let {
        "${it.nakshatra.name.uppercase()} NAKSHATRA • ${it.tithi.paksha.uppercase()} ${it.tithi.name.uppercase()}"
    } ?: if (panchangFailed) "Couldn't load today's Panchang. Tap to retry" else "Loading today's Panchang…"

    Box(modifier = Modifier.fillMaxSize().background(Color.White)) {
        Column(modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState())) {
            Gutter {
            Spacer(Modifier.height(28.dp))
            GreetingBanner(name)
            Spacer(Modifier.height(21.dp))
            NakshatraPill(pill, onClick = { if (panchangFailed) attempt++ else onNavigate(Routes.PANCHANG) })
            Spacer(Modifier.height(23.dp))
            HoroscopeCard(onOpen = { sign -> PendingSign.index = sign; onNavigate(Routes.HOROSCOPE) })
            Spacer(Modifier.height(23.dp))
            // The design's advertisement slot, shown when staff have uploaded a banner.
            if (banners.isNotEmpty()) {
                DynamicBannerPager(banners = banners, onLink = { link -> if (link?.startsWith("http") == true) open(link) })
            }
            Spacer(Modifier.height(12.dp))
            SectionTitle("Cosmic Guide", "Everything you need for your cosmic journey.", onViewAll = { onNavigate(Routes.ALL_TOOLS) })
            Spacer(Modifier.height(10.dp))
            CosmicGuideGrid(onNavigate)
            Spacer(Modifier.height(5.dp))
            JyotishBanner(onClick = { onNavigate(Routes.KUNDLI) })
            Spacer(Modifier.height(25.dp))
            Box(Modifier.padding(horizontal = 5.dp)) {
                SectionTitle("Astrologers", "Vetted Acharyas with rigorous lineage", onViewAll = { onNavigate(Routes.ASTROLOGERS) })
            }
            Spacer(Modifier.height(20.dp))
            }
            if (astrologersFailed && astrologers.isEmpty()) {
                Text(
                    tr("Couldn't load astrologers. Tap to retry"), color = SubInk, fontSize = 12.sp,
                    modifier = Modifier.fillMaxWidth().clickable { attempt++ }.padding(vertical = 24.dp),
                )
            } else {
                AstrologerStrip(astrologers) { onNavigate(if (it.id > 0) Routes.astrologer(it.id) else Routes.ASTROLOGERS) }
            }
            Gutter {
            Spacer(Modifier.height(15.dp))
            HomePanchang(panchang, onViewFull = { onNavigate(Routes.PANCHANG) })
            Spacer(Modifier.height(14.dp))
            MuhuratRows(panchang, onClick = { onNavigate(Routes.PANCHANG) })
            Spacer(Modifier.height(14.dp))
            StoreBlock(onExplore = { onNavigate(Routes.TREDEVASTORE) }, onConsult = { onNavigate(Routes.ASTROLOGERS) })
            Spacer(Modifier.height(15.dp))
            BestSellerBanner(onClick = { onNavigate(Routes.TREDEVASTORE) })
            Spacer(Modifier.height(18.dp))
            }
            ProductStrip(STORE_PRODUCTS, onOpen = { open("$STORE_BASE_URL/product/${it.slug}") })
            Gutter {
            if (videos.isNotEmpty()) {
                Spacer(Modifier.height(33.dp))
                SectionTitle("Pooja & Rituals")
                Spacer(Modifier.height(14.dp))
                PoojaCards(videos, onClick = { PendingVideo.video = it; onNavigate(Routes.POOJA) })
            }
            }
            Spacer(Modifier.height(24.dp))
        }

        Image(
            painterResource(R.drawable.home_chat_fab), "Talk to an astrologer",
            modifier = Modifier.align(Alignment.BottomEnd).padding(14.dp).size(46.dp).clickable { onNavigate(Routes.ASTROLOGERS) },
        )
    }
}

@Composable
private fun Gutter(content: @Composable ColumnScope.() -> Unit) {
    Column(Modifier.padding(horizontal = 16.dp), content = content)
}
