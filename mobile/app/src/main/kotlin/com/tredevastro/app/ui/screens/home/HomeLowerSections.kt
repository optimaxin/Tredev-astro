package com.tredevastro.app.ui.screens.home

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Chat
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.NightsStay
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.WbSunny
import androidx.compose.material.icons.filled.WbTwilight
import androidx.compose.material.icons.outlined.Cancel
import androidx.compose.material.icons.outlined.GridView
import androidx.compose.material.icons.outlined.ShoppingBag
import androidx.compose.material.icons.outlined.ShoppingCart
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.tredevastro.app.R
import com.tredevastro.app.data.Astrologer
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.network.dto.PanchangDto
import com.tredevastro.app.network.dto.PoojaVideoDto
import com.tredevastro.app.ui.components.StoreProduct
import com.tredevastro.app.ui.theme.NotoSerif
import com.tredevastro.app.util.formatIsoTime24h
import com.tredevastro.app.util.formatWindow24h

private val Cream = Color(0xFFFCF0DF)
private val ButtonGold = Brush.verticalGradient(listOf(Color(0xFFDDB66F), Color(0xFF9A6F2F)))

@Composable
internal fun AstrologerStrip(astrologers: List<Astrologer>, onClick: (Astrologer) -> Unit) {
    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp), contentPadding = PaddingValues(horizontal = 25.dp, vertical = 2.dp)) {
        items(astrologers) { astrologer ->
            val shape = RoundedCornerShape(12.dp)
            Column(
                modifier = Modifier.width(135.dp).height(172.dp).clip(shape).background(Color.White)
                    .border(1.dp, Color(0xFFE6E6E6), shape).clickable { onClick(astrologer) },
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Box(modifier = Modifier.fillMaxWidth().height(102.dp)) {
                    if (astrologer.avatarUrl != null) {
                        AsyncImage(astrologer.avatarUrl, astrologer.name, contentScale = ContentScale.Crop, alignment = Alignment.TopCenter, modifier = Modifier.fillMaxSize())
                    } else {
                        Box(Modifier.fillMaxSize().background(Cream), contentAlignment = Alignment.Center) {
                            Text(astrologer.name.take(1).uppercase(), color = Gold, fontFamily = NotoSerif, fontSize = 40.sp)
                        }
                    }
                    // An unrated astrologer shows no score rather than "0.0".
                    if (astrologer.rating > 0) {
                        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(4.dp).background(Color.White.copy(alpha = 0.85f), RoundedCornerShape(50)).padding(horizontal = 5.dp, vertical = 2.dp)) {
                            Icon(Icons.Filled.Star, null, tint = Color(0xFF0A0A3C), modifier = Modifier.size(12.dp))
                            Text("%.1f".format(astrologer.rating), color = Color(0xFF0A0A3C), fontSize = 11.sp, lineHeight = 14.sp, modifier = Modifier.padding(start = 2.dp))
                        }
                    }
                }
                Text(astrologer.name, color = Color(0xFF0A0A3C), fontSize = 12.sp, lineHeight = 15.sp, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(top = 9.dp, start = 6.dp, end = 6.dp))
                if (astrologer.pricePerMinute > 0) Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.padding(top = 6.dp).background(Color(0xFFE8EEFB), RoundedCornerShape(50)).padding(horizontal = 11.dp, vertical = 4.dp),
                ) {
                    Icon(Icons.AutoMirrored.Filled.Chat, null, tint = Color(0xFF2D4A8C), modifier = Modifier.size(12.dp))
                    Text("₹${astrologer.pricePerMinute}/min", color = Color(0xFF2D4A8C), fontSize = 11.sp, lineHeight = 14.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(start = 6.dp))
                }
            }
        }
    }
}

@Composable
internal fun HomePanchang(panchang: PanchangDto?, onViewFull: () -> Unit) {
    Column(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 0.dp).height(136.dp).clip(RoundedCornerShape(14.dp))
            .background(Brush.verticalGradient(listOf(Color(0xFFFDF6EA), Color(0xFFF9E4C0)))),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(start = 14.dp, end = 10.dp, top = 10.dp)) {
            Icon(Icons.Filled.WbSunny, null, tint = Color(0xFFD89A2B), modifier = Modifier.size(20.dp))
            Text(tr("Today's Panchang"), color = Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 17.sp, lineHeight = 20.sp, modifier = Modifier.weight(1f).padding(start = 10.dp))
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.background(Color(0xFFFCE9C6), RoundedCornerShape(50)).clickable(onClick = onViewFull).padding(horizontal = 9.dp, vertical = 4.dp),
            ) {
                Text(tr("View Full") + "  →", color = Color(0xFF9A6A18), fontSize = 9.sp, lineHeight = 12.sp)
            }
        }
        Row(modifier = Modifier.fillMaxWidth().padding(top = 6.dp)) {
            PanchangColumn(Icons.Filled.CalendarMonth, "Tithi", panchang?.tithi?.name, Modifier.weight(1f))
            PanchangColumn(Icons.Filled.Star, "Nakshatra", panchang?.nakshatra?.name, Modifier.weight(1f))
            PanchangColumn(Icons.Filled.NightsStay, "Moon Rashi", panchang?.moonRashi, Modifier.weight(1f))
        }
        Box(modifier = Modifier.fillMaxSize().padding(top = 5.dp).background(Color(0x40E3B564))) {
            Image(painterResource(R.drawable.home_hill_left), null, modifier = Modifier.align(Alignment.BottomStart).size(56.dp, 38.dp))
            Image(painterResource(R.drawable.home_hill_right), null, modifier = Modifier.align(Alignment.BottomEnd).size(56.dp, 38.dp))
            Row(modifier = Modifier.fillMaxSize(), horizontalArrangement = Arrangement.SpaceEvenly, verticalAlignment = Alignment.CenterVertically) {
                SunTime("Sunrise", formatIsoTime24h(panchang?.sunrise))
                Box(Modifier.width(1.dp).height(26.dp).background(Color(0x55B07A22)))
                SunTime("Sunset", formatIsoTime24h(panchang?.sunset))
            }
        }
    }
}

@Composable
private fun PanchangColumn(icon: ImageVector, label: String, value: String?, modifier: Modifier) {
    Column(modifier = modifier, horizontalAlignment = Alignment.CenterHorizontally) {
        Icon(icon, null, tint = Color(0xFFD89A2B), modifier = Modifier.size(14.dp))
        Text(tr(label), color = SubInk, fontSize = 9.sp, lineHeight = 13.sp, modifier = Modifier.padding(top = 3.dp))
        Text(tr(value ?: "—"), color = Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 11.5.sp, lineHeight = 13.sp, maxLines = 1)
    }
}

@Composable
private fun SunTime(label: String, time: String) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Icon(Icons.Filled.WbTwilight, null, tint = Color(0xFFD89A2B), modifier = Modifier.size(24.dp))
        Column(modifier = Modifier.padding(start = 10.dp)) {
            Text(tr(label), color = Color(0xFF9A6A18), fontSize = 9.sp, lineHeight = 12.sp)
            Text(time, color = Ink, fontSize = 12.sp, lineHeight = 14.sp)
        }
    }
}

@Composable
internal fun MuhuratRows(panchang: PanchangDto?, onClick: () -> Unit) {
    Column(
        modifier = Modifier.fillMaxWidth().background(Color(0xFFFDF3E6), RoundedCornerShape(20.dp)).padding(horizontal = 13.dp, vertical = 9.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        MuhuratRow("Abhijit Muhurat", "Supreme Auspicious Window", panchang?.abhijitMuhurat?.let { formatWindow24h(it) }, Color(0xFFEAF0DF), Color(0xFF3B8C3B), Icons.Outlined.GridView, onClick)
        MuhuratRow("Rahu Kaal", "Avoid Major Decisions", panchang?.rahuKaal?.let { formatWindow24h(it) }, Color(0xFFFBE0D3), Color(0xFFD9683C), Icons.Outlined.Cancel, onClick)
    }
}

@Composable
private fun MuhuratRow(title: String, subtitle: String, time: String?, background: Color, accent: Color, icon: ImageVector, onClick: () -> Unit) {
    Row(
        modifier = Modifier.fillMaxWidth().height(53.dp).clip(RoundedCornerShape(10.dp)).background(background).clickable(onClick = onClick).padding(horizontal = 9.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.size(7.dp).background(accent, CircleShape))
        Icon(icon, null, tint = accent, modifier = Modifier.padding(start = 9.dp).size(21.dp))
        Column(modifier = Modifier.weight(1f).padding(start = 12.dp)) {
            Text(tr(title), color = Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 13.sp, lineHeight = 15.sp)
            Text(tr(subtitle), color = SubInk, fontSize = 9.5.sp, lineHeight = 13.sp)
        }
        Text(time ?: "—", color = Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 12.5.sp, lineHeight = 15.sp, modifier = Modifier.padding(end = 10.dp))
        ArrowDisc(Color.White.copy(alpha = 0.5f), SubInk)
    }
}

@Composable
internal fun StoreBlock(onExplore: () -> Unit, onConsult: () -> Unit) {
    Column(modifier = Modifier.fillMaxWidth().background(Cream, RoundedCornerShape(14.dp))) {
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.height(52.dp).padding(start = 6.dp, end = 6.dp)) {
            Icon(Icons.Outlined.ShoppingBag, null, tint = Color(0xFF8A5A14), modifier = Modifier.size(27.dp))
            Column(modifier = Modifier.weight(1f).padding(start = 9.dp)) {
                Text(tr("Store"), color = Color(0xFF3A1D08), fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 17.sp, lineHeight = 19.sp)
                Text(tr("Explore spiritual and astrological essentials"), color = SubInk, fontSize = 9.sp, lineHeight = 12.sp, maxLines = 1)
            }
            Text(
                tr("Explore") + "  →",
                color = Color(0xFF5A3A10), fontSize = 9.sp, lineHeight = 12.sp,
                modifier = Modifier.border(1.dp, Color(0xFFEBD3A8), RoundedCornerShape(50)).clickable(onClick = onExplore).padding(horizontal = 11.dp, vertical = 6.dp),
            )
        }
        Box(
            modifier = Modifier.padding(horizontal = 2.dp).padding(bottom = 2.dp).fillMaxWidth().height(96.dp).clip(RoundedCornerShape(12.dp))
                .background(Brush.horizontalGradient(listOf(Color(0xFF7A4210), Color(0xFF8E5216), Color(0xFFA8691F)))),
        ) {
            Image(painterResource(R.drawable.home_lotus), null, modifier = Modifier.align(Alignment.CenterEnd).size(119.dp, 96.dp))
            Column(modifier = Modifier.padding(start = 20.dp, top = 9.dp)) {
                Text(tr("Unlock the Secrets\nof Your Horoscope"), color = Color(0xFFFFF1D6), fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 15.sp, lineHeight = 16.sp)
                Text(tr("Get personalized insights & remedies"), color = Color(0xFFFFF1D6), fontSize = 8.5.sp, lineHeight = 12.sp, modifier = Modifier.padding(top = 3.dp))
                Text(
                    tr("Consult Now") + "  →",
                    color = Color(0xFF4A2608), fontSize = 8.5.sp, lineHeight = 11.sp, fontWeight = FontWeight.SemiBold,
                    modifier = Modifier.padding(top = 5.dp).background(Color(0xFFF8DCA4), RoundedCornerShape(50)).clickable(onClick = onConsult).padding(horizontal = 12.dp, vertical = 4.dp),
                )
            }
        }
    }
}

@Composable
internal fun BestSellerBanner(onClick: () -> Unit) {
    Image(
        painterResource(R.drawable.home_bestseller), "Best Seller",
        contentScale = ContentScale.FillWidth,
        modifier = Modifier.fillMaxWidth().aspectRatio(655f / 248f).clickable(onClick = onClick),
    )
}

/** Real catalogue products. The design's star ratings are left out: there is no rating data. */
@Composable
internal fun ProductStrip(products: List<StoreProduct>, onOpen: (StoreProduct) -> Unit) {
    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp), contentPadding = PaddingValues(horizontal = 16.dp)) {
        items(products) { product ->
            Column(modifier = Modifier.width(106.dp).clickable { onOpen(product) }) {
                AsyncImage(product.imageUrl, product.name, contentScale = ContentScale.Crop, modifier = Modifier.size(106.dp).clip(RoundedCornerShape(10.dp)).background(Cream))
                Text(tr(product.name), color = Ink, fontSize = 9.5.sp, lineHeight = 12.sp, fontWeight = FontWeight.Bold, minLines = 2, maxLines = 2, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(top = 8.dp))
                Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(top = 5.dp)) {
                    Text("₹${product.price}", color = Ink, fontSize = 9.5.sp, lineHeight = 12.sp, fontWeight = FontWeight.Bold)
                    Text("₹${product.mrp}", color = SubInk, fontSize = 8.sp, lineHeight = 11.sp, textDecoration = TextDecoration.LineThrough, modifier = Modifier.padding(start = 3.dp))
                    Text(
                        "${(product.mrp - product.price) * 100 / product.mrp}% Off",
                        color = Color.White, fontSize = 7.5.sp, lineHeight = 10.sp, maxLines = 1, softWrap = false,
                        modifier = Modifier.padding(start = 4.dp).background(Color(0xFF0E7C66), RoundedCornerShape(50)).padding(horizontal = 5.dp),
                    )
                }
                Row(
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.padding(top = 9.dp).padding(horizontal = 4.dp).fillMaxWidth().height(27.dp).background(ButtonGold, RoundedCornerShape(12.dp)),
                ) {
                    Text(tr("Add to cart"), color = Color.White, fontSize = 10.sp, lineHeight = 13.sp)
                    Icon(Icons.Outlined.ShoppingCart, null, tint = Color.White, modifier = Modifier.padding(start = 5.dp).size(11.dp))
                }
            }
        }
    }
}

@Composable
internal fun PoojaCards(videos: List<PoojaVideoDto>, onClick: (PoojaVideoDto) -> Unit) {
    Row(modifier = Modifier.fillMaxWidth().background(Color(0xFFF5F0E4)).padding(horizontal = 7.dp, vertical = 10.dp), horizontalArrangement = Arrangement.spacedBy(9.dp)) {
        videos.take(2).forEach { video ->
            val shape = RoundedCornerShape(14.dp)
            Column(modifier = Modifier.weight(1f).clip(shape).background(Color(0xFFFBF8F0)).border(1.dp, Color(0xFFECE2C8), shape).clickable { onClick(video) }) {
                AsyncImage(video.thumbnailUrl, video.title, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxWidth().height(87.dp).background(Cream))
                Column(modifier = Modifier.padding(start = 9.dp, end = 9.dp, top = 10.dp, bottom = 12.dp)) {
                    Text(video.title, color = Color(0xFF101828), fontSize = 12.sp, lineHeight = 16.sp, minLines = 2, maxLines = 2, overflow = TextOverflow.Ellipsis)
                    Text(tr(video.category), color = Color(0xFF80848C), fontSize = 9.sp, lineHeight = 12.sp, modifier = Modifier.padding(top = 8.dp))
                }
            }
        }
        if (videos.size == 1) Box(Modifier.weight(1f))
    }
}
