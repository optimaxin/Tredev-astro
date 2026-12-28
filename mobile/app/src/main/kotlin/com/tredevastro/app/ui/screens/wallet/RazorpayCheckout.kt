package com.tredevastro.app.ui.screens.wallet

import android.annotation.SuppressLint
import android.content.Intent
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.viewinterop.AndroidView
import com.tredevastro.app.network.dto.PaymentConfirmBody
import com.tredevastro.app.network.dto.PaymentOrderDto
import org.json.JSONObject

/** Razorpay's Checkout.js, the same one the website opens. onDone gets the signed
 * proof after a payment, or null if the person backed out. */
@SuppressLint("SetJavaScriptEnabled", "JavascriptInterface")
@Composable
internal fun RazorpayCheckout(order: PaymentOrderDto, onDone: (PaymentConfirmBody?) -> Unit) {
    BackHandler { onDone(null) }
    AndroidView(
        modifier = Modifier.fillMaxSize().systemBarsPadding(),
        factory = { context ->
            WebView(context).apply {
                settings.javaScriptEnabled = true
                settings.domStorageEnabled = true
                val web = this
                addJavascriptInterface(
                    object {
                        @JavascriptInterface
                        fun paid(orderId: String, paymentId: String, signature: String) {
                            web.post { onDone(PaymentConfirmBody(orderId, paymentId, signature)) }
                        }

                        @JavascriptInterface
                        fun closed() {
                            web.post { onDone(null) }
                        }
                    },
                    "TredevaPay",
                )
                webViewClient = object : WebViewClient() {
                    // UPI apps are opened by links the WebView cannot load itself.
                    override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                        val url = request.url
                        if (url.scheme == "http" || url.scheme == "https") return false
                        runCatching {
                            val intent = if (url.scheme == "intent") Intent.parseUri(url.toString(), Intent.URI_INTENT_SCHEME)
                            else Intent(Intent.ACTION_VIEW, url)
                            intent.addCategory(Intent.CATEGORY_BROWSABLE)
                            intent.component = null
                            intent.selector = null
                            context.startActivity(intent)
                        }
                        return true
                    }
                }
                loadDataWithBaseURL("https://tredevaastro.com", checkoutHtml(order), "text/html", "utf-8", null)
            }
        },
        onRelease = { it.destroy() },
    )
}

private fun checkoutHtml(order: PaymentOrderDto): String {
    val options = JSONObject()
        .put("key", order.razorpayKeyId)
        .put("order_id", order.razorpayOrderId)
        .put("amount", order.amountPaise)
        .put("currency", order.currency)
        .put("name", "TredevaAstro")
        .put(
            "prefill",
            JSONObject().put("name", order.prefill?.name.orEmpty()).put("email", order.prefill?.email.orEmpty())
                .put("contact", order.prefill?.contact.orEmpty()),
        )
        .put("theme", JSONObject().put("color", "#b58a3b"))
        // A name with "</script>" in it must not end the script.
        .toString().replace("<", "\\u003c")
    return """<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1">
<script src="https://checkout.razorpay.com/v1/checkout.js"></script></head>
<body style="margin:0;background:#faf5e9"><script>
var options = $options;
options.handler = function (r) { TredevaPay.paid(r.razorpay_order_id, r.razorpay_payment_id, r.razorpay_signature); };
options.modal = { ondismiss: function () { TredevaPay.closed(); } };
new Razorpay(options).open();
</script></body></html>"""
}
