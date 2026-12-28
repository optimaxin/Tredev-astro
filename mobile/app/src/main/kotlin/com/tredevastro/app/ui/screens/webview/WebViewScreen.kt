package com.tredevastro.app.ui.screens.webview

import androidx.activity.compose.BackHandler
import android.webkit.WebResourceRequest
import android.content.Intent
import android.annotation.SuppressLint
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.ScaffoldDefaults
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import com.tredevastro.app.ui.theme.LocalAppColors

/** A generic in-app browser — used for anything that should open a real
 * website page inside the app instead of handing off to an external browser
 * (TredevaStore's catalogue, and anything else that's a real live web page
 * rather than a native screen). */
@SuppressLint("SetJavaScriptEnabled")
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun WebViewScreen(url: String, title: String, onBack: (() -> Unit)?) {
    val colors = LocalAppColors.current
    var isLoading by remember { mutableStateOf(true) }
    var web by remember { mutableStateOf<WebView?>(null) }
    var canGoBack by remember { mutableStateOf(false) }
    // Back returns to the previous web page before it leaves the screen.
    BackHandler(enabled = canGoBack) { web?.goBack() }

    Scaffold(
        containerColor = colors.bgPrimary,
        topBar = {
            // Null when shown as a bottom tab, under the app's own top bar.
            if (onBack != null) {
                TopAppBar(
                    title = { Text(title, color = colors.textPrimary) },
                    navigationIcon = {
                        IconButton(onClick = onBack) {
                            Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = colors.textPrimary)
                        }
                    },
                )
            }
        },
        contentWindowInsets = if (onBack != null) ScaffoldDefaults.contentWindowInsets else WindowInsets(0),
    ) { insets ->
        Box(modifier = Modifier.fillMaxSize().padding(insets), contentAlignment = Alignment.Center) {
            AndroidView(
                modifier = Modifier.fillMaxSize(),
                factory = { context ->
                    WebView(context).apply {
                        settings.javaScriptEnabled = true
                        settings.domStorageEnabled = true
                        webViewClient = object : WebViewClient() {
                            override fun onPageFinished(view: WebView?, url: String?) {
                                isLoading = false
                            }

                            override fun doUpdateVisitedHistory(view: WebView, url: String?, isReload: Boolean) {
                                canGoBack = view.canGoBack()
                            }

                            // UPI, phone and mail links belong to other apps.
                            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                                val link = request.url
                                if (link.scheme == "http" || link.scheme == "https") return false
                                runCatching {
                                    val intent = if (link.scheme == "intent") Intent.parseUri(link.toString(), Intent.URI_INTENT_SCHEME)
                                    else Intent(Intent.ACTION_VIEW, link)
                                    intent.addCategory(Intent.CATEGORY_BROWSABLE)
                                    intent.component = null
                                    intent.selector = null
                                    context.startActivity(intent)
                                }
                                return true
                            }
                        }
                        web = this
                        loadUrl(url)
                    }
                },
            )
            if (isLoading) {
                CircularProgressIndicator(color = colors.goldPrimary)
            }
        }
    }
}
