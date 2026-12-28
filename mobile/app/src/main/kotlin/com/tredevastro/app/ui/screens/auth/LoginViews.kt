package com.tredevastro.app.ui.screens.auth

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.outlined.Smartphone
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tredevastro.app.R
import com.tredevastro.app.i18n.tr

private val Night = Color(0xFF111111)
private val Gold = Brush.verticalGradient(listOf(Color(0xFFDDB56C), Color(0xFF9A6F2E)))

/** A sign-in choice: icon, divider, label, chevron. */
@Composable
internal fun SignInButton(label: String, filled: Boolean, modifier: Modifier = Modifier, onClick: () -> Unit, icon: @Composable (Color) -> Unit) {
    val shape = RoundedCornerShape(50)
    val ink = if (filled) Color.White else Color(0xFF14122B)
    val rule = if (filled) Color.White else Color(0xFF9A7B45)
    Row(
        modifier.fillMaxWidth().height(50.dp).shadow(if (filled) 3.dp else 0.dp, shape).clip(shape)
            .then(if (filled) Modifier.background(Gold) else Modifier.border(1.dp, Color(0xFF9A7B45), shape))
            .clickable(onClick = onClick).padding(start = 14.dp, end = 14.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.size(24.dp), contentAlignment = Alignment.Center) { icon(if (filled) Color.White else Color(0xFF9A7033)) }
        Box(Modifier.padding(start = 16.dp).width(1.dp).height(24.dp).background(rule))
        Text(tr(label), color = ink, fontSize = 13.sp, textAlign = TextAlign.Center, modifier = Modifier.weight(1f))
        Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, null, tint = if (filled) Color.White else Color(0xFF6E5328), modifier = Modifier.size(22.dp))
    }
}

/** The OTP frame: picture under an amber corner, then a grey sheet. */
@Composable
internal fun ColumnScope.OtpFrame(
    phone: String,
    otp: String,
    onOtp: (String) -> Unit,
    secondsLeft: Int,
    loading: Boolean,
    onVerify: () -> Unit,
    onResend: () -> Unit,
    onChange: () -> Unit,
    extra: @Composable () -> Unit,
) {
    // The picture carries the frame's amber corner, so it sits against the right edge.
    Box(Modifier.fillMaxWidth().height(258.dp), contentAlignment = Alignment.TopEnd) {
        Image(painterResource(R.drawable.art_otp), null, alignment = Alignment.TopEnd, modifier = Modifier.size(296.dp))
    }
    Column(
        Modifier.padding(top = 14.dp).fillMaxWidth().background(Color(0xFFD9D9D9), RoundedCornerShape(topStart = 32.dp, topEnd = 32.dp))
            .padding(horizontal = 22.dp, vertical = 22.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text(tr("OTP Verification"), color = Night, fontWeight = FontWeight.Bold, fontSize = 18.sp, modifier = Modifier.fillMaxWidth())
        Text(tr("A 6 digit code has been sent to your Mobile Number"), color = Night, fontSize = 12.sp, modifier = Modifier.fillMaxWidth().padding(top = 12.dp))
        Text("+91 $phone", color = Night, fontWeight = FontWeight.SemiBold, fontSize = 12.sp, modifier = Modifier.fillMaxWidth())
        Text("%02d:%02d".format(secondsLeft / 60, secondsLeft % 60), color = Night, fontSize = 12.sp, modifier = Modifier.padding(top = 4.dp, bottom = 10.dp))
        OtpBoxes(otp, onOtp)
        val shape = RoundedCornerShape(10.dp)
        Box(
            Modifier.padding(top = 20.dp).fillMaxWidth().height(36.dp).shadow(3.dp, shape).clip(shape).background(Gold).clickable(enabled = !loading, onClick = onVerify),
            contentAlignment = Alignment.Center,
        ) { Text(tr("Verify OTP"), color = Color.White, fontSize = 12.sp) }
        Text(tr("If you didn't receive a code!"), color = Night, fontSize = 12.sp, modifier = Modifier.padding(top = 10.dp))
        val canResend = secondsLeft == 0 && !loading
        Text(
            tr("Resend"), color = if (canResend) Color(0xFFD99A00) else Color(0xFF8A8A8A), fontWeight = FontWeight.Bold, fontSize = 12.sp,
            modifier = Modifier.clickable(enabled = canResend, onClick = onResend).padding(6.dp),
        )
        Row(
            Modifier.padding(top = 4.dp).fillMaxWidth().height(36.dp).clip(shape).border(1.dp, Night, shape).clickable(onClick = onChange).padding(horizontal = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(Icons.Outlined.Smartphone, null, tint = Night, modifier = Modifier.size(18.dp))
            Text(tr("Change Mobile Number"), color = Night, fontSize = 12.sp, textAlign = TextAlign.Center, modifier = Modifier.weight(1f))
        }
        extra()
    }
}

/** Shown for a moment once sign-in has succeeded. */
@Composable
internal fun VerifiedFrame(message: String) {
    Column(Modifier.fillMaxSize().background(Color(0xFFFCFCFC)).padding(horizontal = 24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Box(Modifier.weight(0.6f))
        Image(painterResource(R.drawable.success_wheel), null, modifier = Modifier.fillMaxWidth())
        Box(Modifier.padding(top = 40.dp).size(54.dp).background(Color(0xFFC98A1E), CircleShape), contentAlignment = Alignment.Center) {
            Icon(Icons.Filled.Check, null, tint = Color.White, modifier = Modifier.size(34.dp))
        }
        Text(tr(message), color = Night, fontSize = 15.sp, textAlign = TextAlign.Center, modifier = Modifier.padding(top = 24.dp).width(220.dp))
        Box(Modifier.weight(1f))
    }
}

/** Six boxes drawn over one hidden text field, so typing and paste behave normally. */
@Composable
private fun OtpBoxes(value: String, onValueChange: (String) -> Unit) {
    BasicTextField(
        value = value,
        onValueChange = { onValueChange(it.filter { c -> c.isDigit() }.take(6)) },
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.NumberPassword),
        decorationBox = {
            Row(horizontalArrangement = Arrangement.spacedBy(9.dp)) {
                repeat(6) { i ->
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier.size(width = 34.dp, height = 40.dp).background(Color.White, RoundedCornerShape(10.dp))
                            .border(1.dp, if (i == value.length) Color(0xFF9A6F2E) else Color.White, RoundedCornerShape(10.dp)),
                    ) { Text(value.getOrNull(i)?.toString().orEmpty(), color = Night, fontSize = 18.sp) }
                }
            }
        },
    )
}
