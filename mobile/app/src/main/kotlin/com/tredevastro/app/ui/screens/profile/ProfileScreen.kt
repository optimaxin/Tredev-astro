package com.tredevastro.app.ui.screens.profile

import com.google.android.gms.auth.api.signin.GoogleSignInOptions
import com.google.android.gms.auth.api.signin.GoogleSignIn
import com.google.firebase.auth.FirebaseAuth
import com.tredevastro.app.data.WalletStore
import com.tredevastro.app.network.TokenRefresher
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.provider.Settings
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.ChatBubble
import androidx.compose.material.icons.filled.Description
import androidx.compose.material.icons.filled.Explore
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Settings as Gear
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.Translate
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material.icons.filled.VerifiedUser
import androidx.compose.material.icons.outlined.AccountBalanceWallet
import androidx.compose.material.icons.outlined.CalendarMonth
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.History
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.LocationOn
import androidx.compose.material.icons.outlined.ManageAccounts
import androidx.compose.material.icons.outlined.Settings as GearOutline
import androidx.compose.material.icons.outlined.Share
import androidx.compose.material.icons.outlined.StarOutline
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.R
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.network.BirthProfileStore
import com.tredevastro.app.network.TokenStore
import com.tredevastro.app.ui.theme.NotoSerif
import com.tredevastro.app.ui.theme.ThemeMode
import java.text.SimpleDateFormat
import java.util.Locale

private val Page = Brush.verticalGradient(listOf(Color(0xFFFEF2D9), Color(0xFFFEF6E8), Color(0xFFFDEDC9)))

/** The "Menu" frame. [onOpenPage] takes a website path, such as "account/reports". */
@Composable
fun ProfileScreen(
    themeMode: ThemeMode,
    onToggleTheme: () -> Unit,
    onSignIn: () -> Unit,
    onSignOut: () -> Unit,
    onOpenWallet: () -> Unit,
    isHindi: Boolean,
    onToggleLanguage: (Boolean) -> Unit,
    onBack: () -> Unit,
    onEditProfile: () -> Unit,
    onOpenTab: (String) -> Unit,
    onOpenPage: (String) -> Unit,
) {
    val context = LocalContext.current
    val signedIn = TokenStore.isSignedIn
    // The design has no theme switch, so it lives behind the gear.
    val settings = listOf(
        (if (themeMode == ThemeMode.Dark) "Light theme" else "Dark theme") to onToggleTheme,
        "Notification settings" to { openNotificationSettings(context) },
    )

    Column(Modifier.fillMaxSize().background(Page).verticalScroll(rememberScrollState())) {
        Box(Modifier.fillMaxWidth()) {
            Image(painterResource(R.drawable.menu_wheel), null, modifier = Modifier.align(Alignment.TopEnd).padding(end = 26.dp).size(152.dp, 70.dp))
            Image(painterResource(R.drawable.menu_lotus), null, modifier = Modifier.align(Alignment.TopEnd).padding(top = 58.dp).size(128.dp, 94.dp))
            Column(Modifier.padding(horizontal = 13.dp)) {
                Row(Modifier.padding(top = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                    RoundButton(Icons.AutoMirrored.Filled.ArrowBack, "Back", onBack)
                    Text(tr("Menu"), color = MenuColors.Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 21.sp, modifier = Modifier.weight(1f).padding(start = 10.dp))
                    WithMenu(settings) { open -> RoundButton(Icons.Outlined.GearOutline, "Settings", open) }
                }
                Identity(signedIn, onEditProfile)
                Row(Modifier.padding(top = 10.dp, bottom = 3.dp), horizontalArrangement = Arrangement.spacedBy(9.dp)) {
                    Action(Icons.Outlined.ManageAccounts, "Edit Profile", Modifier.weight(1f), onEditProfile)
                    Action(Icons.Outlined.Share, "Share Profile", Modifier.weight(1f)) { share(context) }
                    Action(Icons.Outlined.AccountBalanceWallet, "Wallet", Modifier.weight(1f), onOpenWallet)
                }
            }
        }

        Column(Modifier.padding(horizontal = 13.dp)) {
            MenuCard(Icons.Filled.Person, "Account") {
                MenuRow(Icons.Outlined.Home, "My Profile", "View and manage your profile", disc = true, onClick = onEditProfile)
                MenuRow(Icons.Outlined.History, "My Activity", "Check your past consultations & reports", disc = true) { if (signedIn) onOpenPage("account/reports") else onSignIn() }
                MenuRow(Icons.Outlined.StarOutline, "My Saved Items", "Saved astrologers, reports & more", disc = true, onClick = null)
            }
            MenuCard(Icons.Filled.Explore, "Explore", onViewAll = { onOpenPage("blog") }) {
                MenuRow(Icons.Filled.Star, "Saved Articles", "Your favourite reads", onClick = null)
                MenuRow(Icons.Outlined.StarOutline, "Favourite Astrologers", "Your trusted experts", onClick = null)
            }
            MenuCard(Icons.Filled.Gear, "Preferences") {
                MenuRow(Icons.Filled.Translate, "Language", value = if (isHindi) "हिंदी" else "English") { onToggleLanguage(!isHindi) }
                MenuRow(Icons.Filled.Notifications, "Notification Preferences", "Manage your alerts") { openNotificationSettings(context) }
            }
            MenuCard(Icons.Filled.Info, "Others") {
                MenuRow(Icons.Filled.ChatBubble, "Help & Support", "Get help anytime") { onOpenPage("help-centre") }
                MenuRow(Icons.Filled.Description, "About TredevaAstro", "Learn more about us") { onOpenPage("about") }
                WithMenu(listOf("Privacy Policy" to { onOpenPage("privacy") }, "Terms & Conditions" to { onOpenPage("terms") })) { open ->
                    Column { MenuRow(Icons.Filled.VerifiedUser, "Privacy Policy & Terms", "Your data is safe with us", onClick = open) }
                }
            }
            SessionButton(signedIn) { if (signedIn) { signOut(context); onSignOut() } else onSignIn() }
        }
    }
}

@Composable
private fun Identity(signedIn: Boolean, onEditProfile: () -> Unit) {
    val name = TokenStore.userName?.takeIf { it.isNotBlank() } ?: BirthProfileStore.name?.takeIf { it.isNotBlank() } ?: tr("Guest User")
    val initials = name.split(' ').filter { it.isNotBlank() }.take(2).joinToString("") { it.take(1) }.uppercase()
    val dob = BirthProfileStore.dobMillis?.let { SimpleDateFormat("d MMMM, yyyy", Locale.getDefault()).format(it) }
    val place = BirthProfileStore.place?.takeIf { it.isNotBlank() }

    Row(Modifier.padding(top = 9.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.size(64.dp)) {
            Box(Modifier.fillMaxSize().background(Color(0xFFFBE8BC), CircleShape).border(2.dp, Color(0xFFF6D68E), CircleShape), contentAlignment = Alignment.Center) {
                Text(initials, color = MenuColors.Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 22.sp)
            }
            Box(
                Modifier.align(Alignment.BottomEnd).size(20.dp).clip(CircleShape).background(MenuColors.Card).border(1.dp, MenuColors.Line, CircleShape).clickable(onClick = onEditProfile),
                contentAlignment = Alignment.Center,
            ) { Icon(Icons.Outlined.Edit, "Edit profile", tint = MenuColors.Ink, modifier = Modifier.size(11.dp)) }
        }
        Column(Modifier.padding(start = 17.dp).width(215.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(name, color = MenuColors.Ink, fontFamily = NotoSerif, fontWeight = FontWeight.SemiBold, fontSize = 20.sp, maxLines = 1, modifier = Modifier.weight(1f, fill = false))
                // The tick marks a signed-in, verified account.
                if (signedIn) Icon(Icons.Filled.Verified, "Verified", tint = MenuColors.Gold, modifier = Modifier.padding(start = 6.dp).size(14.dp))
            }
            if (signedIn) TokenStore.userEmail?.let { Text(it, color = MenuColors.Soft, fontSize = 10.sp) }
            dob?.let { Detail(Icons.Outlined.CalendarMonth, it) }
            place?.let { Detail(Icons.Outlined.LocationOn, it) }
        }
    }
}

@Composable
private fun Detail(icon: ImageVector, text: String) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Icon(icon, null, tint = MenuColors.Gold, modifier = Modifier.size(12.dp))
        Text(text, color = MenuColors.Soft, fontSize = 10.sp, lineHeight = 15.sp, maxLines = 1, modifier = Modifier.padding(start = 6.dp))
    }
}

@Composable
private fun RoundButton(icon: ImageVector, label: String, onClick: () -> Unit) {
    Box(
        Modifier.shadow(1.dp, CircleShape).size(38.dp).clip(CircleShape).background(Color(0xFFFFFAF0)).clickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { Icon(icon, label, tint = MenuColors.Ink, modifier = Modifier.size(19.dp)) }
}

@Composable
private fun Action(icon: ImageVector, label: String, modifier: Modifier, onClick: () -> Unit) {
    val shape = RoundedCornerShape(50)
    Row(
        modifier.height(30.dp).clip(shape).background(MenuColors.Card).border(1.dp, Color(0xFFF2D595), shape).clickable(onClick = onClick),
        horizontalArrangement = Arrangement.Center,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(icon, null, tint = MenuColors.Brown, modifier = Modifier.size(15.dp))
        Text(tr(label), color = MenuColors.Brown, fontSize = 10.sp, fontWeight = FontWeight.Medium, maxLines = 1, modifier = Modifier.padding(start = 6.dp))
    }
}

@Composable
private fun SessionButton(signedIn: Boolean, onClick: () -> Unit) {
    val shape = RoundedCornerShape(50)
    val red = Color(0xFF9C2A10)
    Row(
        Modifier.padding(top = 12.dp, bottom = 18.dp, start = 55.dp, end = 55.dp).fillMaxWidth().height(34.dp).clip(shape)
            .background(Color(0xFFFCE3CE)).border(1.dp, Color(0xFFF3CBA8), shape).clickable(onClick = onClick),
        horizontalArrangement = Arrangement.Center,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(Icons.AutoMirrored.Filled.Logout, null, tint = red, modifier = Modifier.size(15.dp))
        Text(tr(if (signedIn) "Log Out" else "Sign In"), color = red, fontSize = 11.5.sp, fontWeight = FontWeight.Medium, modifier = Modifier.padding(start = 9.dp))
    }
}

/** Shares a link to the site, never the person's birth details. */
private fun share(context: Context) {
    val send = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, "TredevaAstro: https://tredevaastro.com")
    context.startActivity(Intent.createChooser(send, null))
}

private fun openNotificationSettings(context: Context) {
    val intent = if (android.os.Build.VERSION.SDK_INT >= 26) {
        Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)
    } else {
        Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", context.packageName, null))
    }
    context.startActivity(intent)
}

/** Leaves nothing of this person behind for whoever uses the phone next. */
private fun signOut(context: Context) {
    TokenRefresher.logout()
    TokenStore.clear()
    BirthProfileStore.clear()
    WalletStore.balance = null
    FirebaseAuth.getInstance().signOut()
    GoogleSignIn.getClient(context, GoogleSignInOptions.DEFAULT_SIGN_IN).signOut()
}
