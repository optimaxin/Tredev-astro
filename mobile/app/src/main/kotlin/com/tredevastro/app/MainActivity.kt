package com.tredevastro.app

import android.content.Intent
import android.content.pm.ApplicationInfo
import com.tredevastro.app.consult.EXTRA_OPEN_ASTROLOGER
import com.tredevastro.app.consult.LiveSession
import com.tredevastro.app.network.ApiClient
import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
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
        openFrom(intent)
        setContent {
            // The designs are light only, so there is one theme.
            TredevaAstroTheme(themeMode = ThemeMode.Light) {
                TredevaAstroNavHost()
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        openFrom(intent)
    }

    override fun onStart() {
        super.onStart()
        LiveSession.appVisible = true
    }

    override fun onStop() {
        LiveSession.appVisible = false
        super.onStop()
    }

    private fun openFrom(intent: Intent) {
        val id = intent.getIntExtra(EXTRA_OPEN_ASTROLOGER, 0)
        if (id > 0) LiveSession.openRequest = id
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
