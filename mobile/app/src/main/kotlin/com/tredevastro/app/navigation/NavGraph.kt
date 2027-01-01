package com.tredevastro.app.navigation

import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.imePadding
import androidx.compose.ui.platform.LocalContext
import android.content.Context
import android.net.Uri
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.compose.runtime.LaunchedEffect
import com.tredevastro.app.data.WalletStore
import com.tredevastro.app.ui.components.AppTopBar
import com.tredevastro.app.ui.components.BottomNavBar
import com.tredevastro.app.ui.screens.alltools.AllToolsScreen
import com.tredevastro.app.ui.screens.astrologers.AstrologerProfileScreen
import com.tredevastro.app.ui.screens.astrologers.AstrologersScreen
import com.tredevastro.app.ui.screens.astrologers.ConsultScreen
import com.tredevastro.app.ui.screens.astrologers.ScheduleScreen
import com.tredevastro.app.ui.screens.auth.LoginScreen
import com.tredevastro.app.ui.screens.gemstone.GemstoneScreen
import com.tredevastro.app.ui.screens.tools.BabyNameScreen
import com.tredevastro.app.ui.screens.tools.ChineseZodiacScreen
import com.tredevastro.app.ui.screens.tools.FlamesScreen
import com.tredevastro.app.ui.screens.tools.KaalSarpDoshaScreen
import com.tredevastro.app.ui.screens.tools.LalKitabScreen
import com.tredevastro.app.ui.screens.tools.LuckyAttributesScreen
import com.tredevastro.app.ui.screens.tools.NakshatraFinderScreen
import com.tredevastro.app.ui.screens.tools.NumerologyHoroscopeScreen
import com.tredevastro.app.ui.screens.tools.NumerologyMatchScreen
import com.tredevastro.app.ui.screens.tools.NumerologyScreen
import com.tredevastro.app.ui.screens.tools.PitraDoshaScreen
import com.tredevastro.app.ui.screens.tools.RahuKetuTransitScreen
import com.tredevastro.app.ui.screens.home.HomeScreen
import com.tredevastro.app.ui.screens.horoscope.HoroscopeScreen
import com.tredevastro.app.ui.screens.kundli.KundliScreen
import com.tredevastro.app.ui.screens.kundlimatching.KundliMatchingScreen
import com.tredevastro.app.ui.screens.muhurat.AbhijitMuhuratScreen
import com.tredevastro.app.ui.screens.muhurat.ChoghadiyaScreen
import com.tredevastro.app.ui.screens.muhurat.MuhuratFinderScreen
import com.tredevastro.app.i18n.LocalHindi
import com.tredevastro.app.consult.ConsultationService
import com.tredevastro.app.consult.LiveSession
import com.tredevastro.app.network.BirthProfileStore
import com.tredevastro.app.ui.screens.onboarding.OnboardingScreen
import com.tredevastro.app.ui.screens.panchang.PanchangScreen
import com.tredevastro.app.ui.screens.pooja.PoojaScreen
import com.tredevastro.app.ui.screens.sadesati.SadeSatiScreen
import com.tredevastro.app.ui.screens.profile.ProfileScreen
import com.tredevastro.app.ui.screens.reports.ReportDetailScreen
import com.tredevastro.app.ui.screens.reports.ReportsScreen
import com.tredevastro.app.ui.screens.splash.SplashScreen
import com.tredevastro.app.ui.screens.wallet.WalletScreen
import com.tredevastro.app.ui.screens.webview.WebViewScreen
import com.tredevastro.app.network.IntroStore
import com.tredevastro.app.ui.screens.intro.IntroWalkthroughScreen
import com.tredevastro.app.ui.theme.LocalAppColors

@Composable
fun TredevaAstroNavHost(
) {
    val navController = rememberNavController()
    val backStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = backStackEntry?.destination?.route
    val showBottomBar = BottomTab.entries.any { it.route == currentRoute } || currentRoute == Routes.ASTROLOGER ||
        currentRoute == Routes.REPORT ||
        currentRoute in listOf(Routes.KUNDLI, Routes.HOROSCOPE, Routes.PANCHANG, Routes.POOJA)
    // Profile draws its own "Menu" header.
    // Profile and the astrologer frames draw their own headers.
    val showTopBar = showBottomBar && currentRoute !in setOf(Routes.PROFILE, Routes.ASTROLOGERS, Routes.ASTROLOGER)
    val colors = LocalAppColors.current
    val prefs = LocalContext.current.getSharedPreferences("app_settings", Context.MODE_PRIVATE)
    var isHindi by remember { mutableStateOf(prefs.getBoolean("hindi", false)) }
    LaunchedEffect(isHindi) { prefs.edit().putBoolean("hindi", isHindi).apply() }

    // Home is the root of the tabs. (The graph's start is the splash screen, which is gone by then.)
    fun goToTab(route: String) {
        if (route == Routes.HOME && navController.popBackStack(Routes.HOME, inclusive = false)) return
        navController.navigate(route) {
            popUpTo(Routes.HOME) { saveState = true }
            launchSingleTop = true
            // A waiting "Book a Pandit" filter needs a fresh Astrologers screen.
            restoreState = PendingAstrologerFilter.category == null
        }
    }

    LaunchedEffect(currentRoute) {
        WalletStore.refresh()
        LiveSession.clearIfSignedOut()
    }

    // A session left running (the app was closed) gets its notification back on the next launch.
    val context = LocalContext.current
    val pastSplash = currentRoute != null && currentRoute != Routes.SPLASH
    LaunchedEffect(pastSplash) {
        if (!pastSplash || LiveSession.serviceRunning || !com.tredevastro.app.network.TokenStore.isSignedIn) return@LaunchedEffect
        LiveSession.refresh()
        // Calls are joined from their screen, which can ask for the microphone first.
        val live = LiveSession.live
        if (live?.type == "voice") navController.navigate(Routes.call(live.astrologerId))
        else if (LiveSession.busy) ConsultationService.start(context, voice = LiveSession.sync?.queueEntry?.type == "voice")
    }
    val opened = LiveSession.openRequest
    LaunchedEffect(opened, pastSplash) {
        if (opened == null || !pastSplash) return@LaunchedEffect
        LiveSession.openRequest = null
        val route = if (LiveSession.live?.type == "voice") Routes.call(opened) else Routes.chat(opened)
        navController.navigate(route) { launchSingleTop = true }
    }

    CompositionLocalProvider(LocalHindi provides isHindi) {
    Scaffold(
        containerColor = colors.bgPrimary,
        topBar = {
            if (showTopBar) {
                AppTopBar(
                    onCartClick = { goToTab(Routes.TREDEVASTORE) },
                    isHindi = isHindi,
                    onToggleLanguage = { isHindi = it },
                )
            }
        },
        bottomBar = {
            if (showBottomBar) {
                BottomNavBar(currentRoute = currentRoute, onSelect = { tab -> goToTab(tab.route) })
            }
        },
    ) { insets ->
        // Sign-in and onboarding draw their artwork edge to edge, behind the system bars.
        // One modifier chain with changing values: swapping chains left the insets marked as
        // consumed, which put the sign-in screen's language switch under the status bar.
        val edgeToEdge = currentRoute == Routes.LOGIN || currentRoute == Routes.ONBOARDING
        val screenInsets = if (edgeToEdge) PaddingValues() else insets
        NavHost(
            navController = navController,
            startDestination = Routes.SPLASH,
            modifier = Modifier.padding(screenInsets).consumeWindowInsets(screenInsets).imePadding(),
        ) {
            composable(Routes.SPLASH) {
                SplashScreen(
                    onFinished = {
                        val destination = when {
                            !IntroStore.introDone -> Routes.INTRO
                            com.tredevastro.app.network.TokenStore.isSignedIn -> Routes.HOME
                            IntroStore.guest && BirthProfileStore.onboardingDone -> Routes.HOME
                            else -> Routes.LOGIN
                        }
                        navController.navigate(destination) {
                            popUpTo(Routes.SPLASH) { inclusive = true }
                        }
                    },
                )
            }

            composable(Routes.INTRO) {
                IntroWalkthroughScreen(
                    onFinish = {
                        val destination = if (com.tredevastro.app.network.TokenStore.isSignedIn) Routes.HOME else Routes.LOGIN
                        navController.navigate(destination) {
                            popUpTo(Routes.INTRO) { inclusive = true }
                        }
                    },
                )
            }

            composable(Routes.LOGIN) {
                val afterAuth = {
                    val destination = if (BirthProfileStore.onboardingDone) Routes.HOME else Routes.ONBOARDING
                    navController.navigate(destination) {
                        popUpTo(Routes.LOGIN) { inclusive = true }
                    }
                }
                LoginScreen(
                    onContinue = afterAuth,
                    onGuest = {
                        IntroStore.guest = true
                        afterAuth()
                    },
                    isHindi = isHindi,
                    onToggleLanguage = { isHindi = it },
                )
            }

            composable(Routes.ONBOARDING) {
                OnboardingScreen(
                    isHindi = isHindi,
                    onToggleLanguage = { isHindi = it },
                    onComplete = {
                        // Editing from Profile just goes back there.
                        if (navController.previousBackStackEntry?.destination?.route == Routes.PROFILE) {
                            navController.popBackStack()
                        } else {
                            navController.navigate(Routes.HOME) {
                                popUpTo(Routes.ONBOARDING) { inclusive = true }
                            }
                        }
                    },
                )
            }

            composable(Routes.HOME) {
                HomeScreen(
                    onNavigate = { route ->
                        if (BottomTab.entries.any { it.route == route }) goToTab(route) else navController.navigate(route)
                    },
                )
            }

            composable(Routes.KUNDLI) { KundliScreen() }

            composable(Routes.ASTROLOGERS) {
                AstrologersScreen(
                    onBack = { navController.popBackStack() },
                    onOpenProfile = { navController.navigate(Routes.astrologer(it)) },
                    onSchedule = { navController.navigate(Routes.schedule(it)) },
                    onChat = { navController.navigate(Routes.chat(it)) },
                    onCall = { navController.navigate(Routes.call(it)) },
                    onOpenWallet = { navController.navigate(Routes.WALLET) },
                    isHindi = isHindi,
                    onToggleLanguage = { isHindi = it },
                )
            }

            composable(Routes.ASTROLOGER) { entry ->
                AstrologerProfileScreen(
                    id = entry.arguments?.getString("id")?.toIntOrNull() ?: -1,
                    onBack = { navController.popBackStack() },
                    onChat = { navController.navigate(Routes.chat(it)) },
                    onCall = { navController.navigate(Routes.call(it)) },
                )
            }

            listOf(Routes.CHAT to "chat", Routes.CALL to "voice").forEach { (route, type) ->
                composable(route) { entry ->
                    ConsultScreen(
                        id = entry.arguments?.getString("id")?.toIntOrNull() ?: -1,
                        type = type,
                        onBack = { navController.popBackStack() },
                        onRecharge = { navController.navigate(Routes.WALLET) },
                        onSignIn = { navController.navigate(Routes.LOGIN) { popUpTo(Routes.HOME) { inclusive = true } } },
                    )
                }
            }

            composable(Routes.SCHEDULE) { entry ->
                ScheduleScreen(
                    id = entry.arguments?.getString("id")?.toIntOrNull() ?: -1,
                    onBack = { navController.popBackStack() },
                )
            }

            composable(Routes.HOROSCOPE) { HoroscopeScreen(onTalk = { goToTab(Routes.ASTROLOGERS) }) }

            composable(Routes.PANCHANG) { PanchangScreen(onBack = { navController.popBackStack() }) }

            composable(Routes.POOJA) {
                PoojaScreen(
                    onRequireLogin = { navController.navigate(Routes.LOGIN) { popUpTo(Routes.HOME) { inclusive = true } } },
                    onBrowsePandits = {
                        PendingAstrologerFilter.category = "Pooja"
                        goToTab(Routes.ASTROLOGERS)
                    },
                )
            }

            composable(Routes.SADE_SATI) { SadeSatiScreen(onBack = { navController.popBackStack() }) }

            composable(Routes.KUNDLI_MATCHING) { KundliMatchingScreen(onBack = { navController.popBackStack() }) }

            composable(Routes.GEMSTONE) { GemstoneScreen(onBack = { navController.popBackStack() }) }
            composable(Routes.NAKSHATRA_FINDER) { NakshatraFinderScreen(onBack = { navController.popBackStack() }) }
            composable(Routes.LUCKY) { LuckyAttributesScreen(onBack = { navController.popBackStack() }) }
            composable(Routes.BABY_NAME) { BabyNameScreen(onBack = { navController.popBackStack() }) }
            composable(Routes.LAL_KITAB) { LalKitabScreen(onBack = { navController.popBackStack() }) }
            composable(Routes.KAAL_SARP) { KaalSarpDoshaScreen(onBack = { navController.popBackStack() }) }
            composable(Routes.PITRA_DOSHA) { PitraDoshaScreen(onBack = { navController.popBackStack() }) }
            composable(Routes.RAHU_KETU_TRANSIT) { RahuKetuTransitScreen(onBack = { navController.popBackStack() }) }
            composable(Routes.NUMEROLOGY) { NumerologyScreen(onBack = { navController.popBackStack() }) }
            composable(Routes.NUMEROLOGY_MATCH) { NumerologyMatchScreen(onBack = { navController.popBackStack() }) }
            composable(Routes.FLAMES) { FlamesScreen(onBack = { navController.popBackStack() }) }
            composable(Routes.CHINESE_ZODIAC) { ChineseZodiacScreen(onBack = { navController.popBackStack() }) }
            composable(Routes.NUMEROLOGY_HOROSCOPE) { NumerologyHoroscopeScreen(onBack = { navController.popBackStack() }) }
            composable(Routes.MUHURAT_FINDER) { MuhuratFinderScreen(onBack = { navController.popBackStack() }) }
            composable(Routes.CHOGHADIYA) { ChoghadiyaScreen(onBack = { navController.popBackStack() }) }
            composable(Routes.ABHIJIT_MUHURAT) { AbhijitMuhuratScreen(onBack = { navController.popBackStack() }) }

            composable(Routes.TREDEVASTORE) {
                WebViewScreen(url = "https://tredevastore.com/", title = "TredevaStore", onBack = null)
            }

            composable(Routes.REPORTS) {
                ReportsScreen(
                    onOpenReport = { navController.navigate(Routes.report(it)) },
                    onViewAll = { navController.navigate(Routes.info("reports")) },
                )
            }

            composable(Routes.REPORT) { entry ->
                ReportDetailScreen(
                    reportId = entry.arguments?.getString("id")?.toIntOrNull() ?: 0,
                    onSelect = { navController.navigate(Routes.info(Uri.encode("reports/${entry.arguments?.getString("id")}"))) },
                )
            }

            composable(Routes.INFO) { entry ->
                val page = entry.arguments?.getString("page").orEmpty()
                WebViewScreen(url = "https://tredevaastro.com/$page", title = "TredevaAstro", onBack = { navController.popBackStack() })
            }

            composable(Routes.WALLET) {
                WalletScreen(
                    isHindi = isHindi,
                    onToggleLanguage = { isHindi = it },
                    onBack = { navController.popBackStack() },
                    onSignIn = {
                        navController.navigate(Routes.LOGIN) {
                            popUpTo(Routes.HOME) { inclusive = true }
                        }
                    },
                )
            }

            composable(Routes.ALL_TOOLS) {
                AllToolsScreen(
                    onNavigate = { route ->
                        if (BottomTab.entries.any { it.route == route }) goToTab(route) else navController.navigate(route)
                    },
                    onBack = { navController.popBackStack() },
                )
            }

            composable(Routes.PROFILE) {
                val goToLogin = {
                    navController.navigate(Routes.LOGIN) {
                        popUpTo(Routes.HOME) { inclusive = true }
                    }
                }
                ProfileScreen(
                    onSignIn = goToLogin,
                    onSignOut = goToLogin,
                    onOpenWallet = { navController.navigate(Routes.WALLET) },
                    isHindi = isHindi,
                    onToggleLanguage = { isHindi = it },
                    onBack = { goToTab(Routes.HOME) },
                    onEditProfile = { navController.navigate(Routes.ONBOARDING) },
                    onOpenTab = { goToTab(it) },
                    onOpenPage = { navController.navigate(Routes.info(Uri.encode(it))) },
                )
            }
        }
    }
    }
}
