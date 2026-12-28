package com.tredevastro.app.ui.screens.wallet

import com.tredevastro.app.network.dto.PaymentConfirmBody
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextAlign
import com.tredevastro.app.ui.components.LanguagePill
import com.tredevastro.app.ui.components.Lora
import com.tredevastro.app.ui.components.ToolColors
import com.tredevastro.app.ui.components.ToolPanel
import androidx.compose.ui.Alignment
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Icon
import androidx.compose.material.icons.outlined.AccountBalanceWallet
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.Icons
import com.tredevastro.app.ui.components.AuthBackground
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.data.WalletStore
import com.tredevastro.app.i18n.tr
import com.tredevastro.app.network.ApiClient
import com.tredevastro.app.network.ApiResult
import com.tredevastro.app.network.TokenStore
import com.tredevastro.app.network.WalletRechargeBody
import com.tredevastro.app.network.dto.PaymentOrderDto
import com.tredevastro.app.network.safeApiCall
import com.tredevastro.app.ui.components.LoadingBlock
import kotlinx.coroutines.launch

private val QUICK_AMOUNTS = listOf(50, 100, 200, 500, 1000)

@Composable
fun WalletScreen(onBack: () -> Unit, onSignIn: () -> Unit, isHindi: Boolean, onToggleLanguage: (Boolean) -> Unit) {
    val scope = rememberCoroutineScope()
    val signedIn = TokenStore.isSignedIn

    var balance by remember { mutableStateOf<Int?>(WalletStore.balance) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    var isLoading by remember { mutableStateOf(false) }
    var checkoutOrder by remember { mutableStateOf<PaymentOrderDto?>(null) }
    var statusMessage by remember { mutableStateOf<String?>(null) }
    var reloadKey by remember { mutableStateOf(0) }
    var chosen by remember { mutableStateOf(QUICK_AMOUNTS.first()) }

    LaunchedEffect(reloadKey) {
        if (!signedIn) return@LaunchedEffect
        errorMessage = null
        when (val result = safeApiCall { ApiClient.service.getWalletBalance() }) {
            is ApiResult.Success -> {
                balance = result.data.balance
                WalletStore.balance = result.data.balance
            }
            is ApiResult.Failure -> errorMessage = result.message
        }
    }

    fun startRecharge(amount: Int) {
        errorMessage = null
        statusMessage = null
        isLoading = true
        scope.launch {
            when (val result = safeApiCall { ApiClient.service.createWalletRechargeOrder(WalletRechargeBody(amount = amount)) }) {
                is ApiResult.Success -> checkoutOrder = result.data
                is ApiResult.Failure -> errorMessage = result.message
            }
            isLoading = false
        }
    }

    // proof is null when the person closed the payment page: then only ask what happened.
    fun onCheckoutDone(paymentId: String, proof: PaymentConfirmBody?) {
        checkoutOrder = null
        scope.launch {
            val result = safeApiCall {
                if (proof != null) ApiClient.service.confirmPayment(paymentId, proof) else ApiClient.service.getPaymentStatus(paymentId)
            }
            statusMessage = when {
                result is ApiResult.Success && result.data.status == "PAID" -> "Payment successful — wallet updated."
                result is ApiResult.Success && result.data.status == "FAILED" -> "Payment failed or was cancelled."
                proof != null -> "We couldn't confirm the payment yet — check your balance in a moment."
                else -> null
            }
            reloadKey++
        }
    }

    val activeOrder = checkoutOrder
    if (activeOrder != null) {
        RazorpayCheckout(activeOrder, onDone = { onCheckoutDone(activeOrder.paymentId, it) })
        return
    }

    Box(modifier = Modifier.fillMaxSize()) {
        AuthBackground()
        Column(modifier = Modifier.fillMaxSize().systemBarsPadding().verticalScroll(rememberScrollState()).padding(horizontal = 14.dp, vertical = 10.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    Modifier.size(40.dp).shadow(1.dp, CircleShape).clip(CircleShape).background(Color.White).clickable(onClick = onBack),
                    contentAlignment = Alignment.Center,
                ) { Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = ToolColors.Ink, modifier = Modifier.size(19.dp)) }
                Spacer(Modifier.weight(1f))
                Box(Modifier.background(Color(0xFFFEF9EE), RoundedCornerShape(50))) { LanguagePill(isHindi, onToggleLanguage) }
            }
            Column(modifier = Modifier.fillMaxWidth().padding(bottom = 16.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Box(Modifier.size(78.dp).background(Color(0x33E6C675), CircleShape), contentAlignment = Alignment.Center) {
                    Box(Modifier.size(56.dp).background(Color(0xFFFCEBB8), CircleShape), contentAlignment = Alignment.Center) {
                        Icon(Icons.Outlined.AccountBalanceWallet, contentDescription = null, tint = ToolColors.Gold, modifier = Modifier.size(28.dp))
                    }
                }
                Text(tr("Your Wallet"), color = ToolColors.Ink, fontFamily = Lora, fontWeight = FontWeight.Medium, fontSize = 27.sp, modifier = Modifier.padding(top = 9.dp))
                Text(tr("Your prepaid consultation balance"), color = ToolColors.Soft, fontSize = 12.sp, modifier = Modifier.padding(top = 4.dp))
            }

            if (!signedIn) {
                ToolPanel {
                    Text(tr("Sign in to use your wallet"), color = ToolColors.Ink, fontFamily = Lora, fontWeight = FontWeight.SemiBold, fontSize = 16.sp)
                    Text(
                        tr("Your wallet balance is tied to your account, so it carries over across devices."),
                        color = ToolColors.Soft, fontSize = 12.sp, modifier = Modifier.padding(top = 6.dp, bottom = 14.dp),
                    )
                    GoldPill("Sign In", onSignIn)
                }
                return@Column
            }

            ToolPanel {
                Text(tr("Available Balance"), color = ToolColors.Soft, fontSize = 11.sp)
                if (balance == null && errorMessage == null) {
                    LoadingBlock(modifier = Modifier.padding(top = 8.dp))
                } else {
                    Text("₹${balance ?: 0}", color = ToolColors.Gold, fontFamily = Lora, fontWeight = FontWeight.SemiBold, fontSize = 30.sp)
                }
            }

            statusMessage?.let { Text(it, color = ToolColors.Ink, fontSize = 12.sp, modifier = Modifier.padding(top = 12.dp)) }

            errorMessage?.let {
                Row(Modifier.padding(top = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(tr("Couldn't complete that · $it"), color = ToolColors.Soft, fontSize = 11.sp, modifier = Modifier.weight(1f).padding(end = 10.dp))
                    Text(
                        tr("Retry"), color = ToolColors.Gold, fontWeight = FontWeight.Bold, fontSize = 12.sp,
                        modifier = Modifier.clip(RoundedCornerShape(50)).border(1.dp, ToolColors.Line, RoundedCornerShape(50))
                            .clickable { reloadKey++ }.padding(horizontal = 16.dp, vertical = 7.dp),
                    )
                }
            }

            Text(tr("Add Money"), color = ToolColors.Ink, fontFamily = Lora, fontWeight = FontWeight.Medium, fontSize = 17.sp, modifier = Modifier.padding(top = 16.dp, bottom = 10.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                QUICK_AMOUNTS.forEach { amount ->
                    val shape = RoundedCornerShape(12.dp)
                    Text(
                        "₹$amount",
                        textAlign = TextAlign.Center,
                        color = ToolColors.Ink,
                        fontSize = 12.sp,
                        fontWeight = if (amount == chosen) FontWeight.Bold else FontWeight.Normal,
                        modifier = Modifier.weight(1f).clip(shape).background(Color(0xFFF7E9C4))
                            .border(1.5.dp, if (amount == chosen) ToolColors.Gold else Color.Transparent, shape)
                            .clickable { chosen = amount }.padding(vertical = 13.dp),
                    )
                }
            }

            if (isLoading) LoadingBlock(modifier = Modifier.padding(top = 18.dp))
            else Box(Modifier.padding(top = 18.dp)) { GoldPill("Add Money") { startRecharge(chosen) } }
        }
    }
}

@Composable
private fun GoldPill(text: String, onClick: () -> Unit) {
    val shape = RoundedCornerShape(50)
    Box(
        Modifier.fillMaxWidth().height(40.dp).shadow(3.dp, shape).clip(shape)
            .background(Brush.horizontalGradient(listOf(Color(0xFFE6C675), Color(0xFFBA8A2C)))).clickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { Text(tr(text), color = Color(0xFF17161E), fontWeight = FontWeight.Bold, fontSize = 13.sp) }
}
