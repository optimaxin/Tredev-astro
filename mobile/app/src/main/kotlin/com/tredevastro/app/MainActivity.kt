package com.tredevastro.app

import android.content.pm.ApplicationInfo
import com.tredevastro.app.network.ApiClient
import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.core.content.ContextCompat
import com.tredevastro.app.navigation.TredevaAstroNavHost
import com.tredevastro.app.network.BirthProfileStore
import com.tredevastro.app.network.TokenStore
import com.tredevastro.app.notifications.startPromoNotifications
import com.tredevastro.app.ui.theme.ThemeMode
import com.tredevastro.app.ui.theme.TredevaAstroTheme

class MainActivity : ComponentActivity() {
    private val requestNotificationPermission =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) { startPromoNotifications(this) }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        TokenStore.init(this)
        BirthProfileStore.init(this)
        com.tredevastro.app.network.IntroStore.init(this)
        startNotifications()
        ApiClient.debugBuild = applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE != 0
        enableEdgeToEdge()
        setContent {
            val prefs = remember { getSharedPreferences("app_settings", MODE_PRIVATE) }
            var themeMode by remember { mutableStateOf(if (prefs.getBoolean("dark", false)) ThemeMode.Dark else ThemeMode.Light) }
            TredevaAstroTheme(themeMode = themeMode) {
                TredevaAstroNavHost(
                    themeMode = themeMode,
                    onToggleTheme = {
                        themeMode = if (themeMode == ThemeMode.Dark) ThemeMode.Light else ThemeMode.Dark
                        prefs.edit().putBoolean("dark", themeMode == ThemeMode.Dark).apply()
                    },
                )
            }
        }
    }

    private fun startNotifications() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU ||
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
        ) {
            startPromoNotifications(this)
        } else {
            requestNotificationPermission.launch(Manifest.permission.POST_NOTIFICATIONS)
        }
    }
}
