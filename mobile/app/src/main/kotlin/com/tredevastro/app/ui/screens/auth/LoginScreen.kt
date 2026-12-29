package com.tredevastro.app.ui.screens.auth

import android.app.Activity
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.Image
import androidx.compose.material.icons.filled.AccountCircle
import androidx.compose.ui.graphics.Color
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.filled.Phone
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import com.tredevastro.app.ui.components.AuthBackground
import com.tredevastro.app.ui.components.BrandHeader
import com.tredevastro.app.ui.components.LanguageToggle
import com.tredevastro.app.ui.components.birthFieldColors
import kotlinx.coroutines.delay
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.google.android.gms.auth.api.signin.GoogleSignIn
import com.google.android.gms.auth.api.signin.GoogleSignInOptions
import com.google.android.gms.common.api.ApiException
import com.google.firebase.FirebaseException
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.GoogleAuthProvider
import com.google.firebase.auth.PhoneAuthCredential
import com.google.firebase.auth.PhoneAuthOptions
import com.google.firebase.auth.PhoneAuthProvider
import com.tredevastro.app.R
import com.tredevastro.app.network.ApiClient
import com.tredevastro.app.network.ApiResult
import com.tredevastro.app.network.BirthProfileStore
import com.tredevastro.app.network.FirebaseLoginBody
import com.tredevastro.app.network.IntroStore
import com.tredevastro.app.network.TokenStore
import com.tredevastro.app.network.safeApiCall
import com.tredevastro.app.ui.components.ErrorBlock
import com.tredevastro.app.ui.components.GoldButton
import com.tredevastro.app.ui.components.LoadingBlock
import com.tredevastro.app.ui.theme.LocalAppColors
import com.tredevastro.app.i18n.tr
import kotlinx.coroutines.launch
import java.util.concurrent.TimeUnit

private enum class LoginMode { START, PHONE_INPUT, OTP_INPUT }

private const val RESEND_SECONDS = 60
private const val SUCCESS_MILLIS = 1600L

@Composable
fun LoginScreen(
    onContinue: () -> Unit,
    onGuest: () -> Unit,
    isHindi: Boolean,
    onToggleLanguage: (Boolean) -> Unit,
) {
    val colors = LocalAppColors.current
    val context = LocalContext.current
    val activity = context as Activity
    val scope = rememberCoroutineScope()
    val entrance = remember { Animatable(0f) }

    var mode by remember { mutableStateOf(LoginMode.START) }
    var phone by remember { mutableStateOf("") }
    var otp by remember { mutableStateOf("") }
    var verificationId by remember { mutableStateOf<String?>(null) }
    var isLoading by remember { mutableStateOf(false) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    var resendToken by remember { mutableStateOf<PhoneAuthProvider.ForceResendingToken?>(null) }
    var secondsLeft by remember { mutableStateOf(0) }
    var codesSent by remember { mutableStateOf(0) }

    var verified by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(verified) {
        if (verified != null) {
            delay(SUCCESS_MILLIS)
            onContinue()
        }
    }

    LaunchedEffect(codesSent) {
        while (secondsLeft > 0) {
            delay(1000)
            secondsLeft--
        }
    }

    LaunchedEffect(Unit) { entrance.animateTo(1f, animationSpec = tween(600)) }

    val googleSignInClient = remember {
        val gso = GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
            .requestIdToken(context.getString(R.string.default_web_client_id))
            .requestEmail()
            .build()
        GoogleSignIn.getClient(context, gso)
    }

    fun exchangeFirebaseToken(firebaseIdToken: String) {
        isLoading = true
        errorMessage = null
        scope.launch {
            when (val result = safeApiCall { ApiClient.service.loginWithFirebase(FirebaseLoginBody(firebaseIdToken)) }) {
                is ApiResult.Success -> {
                    val auth = result.data
                    TokenStore.save(auth.accessToken, auth.refreshToken, auth.user.name, auth.user.email)
                    BirthProfileStore.restore(auth.user)
                    IntroStore.guest = false
                    verified = if (mode == LoginMode.START) "Email Id verification has successfully done" else "Mobile verification has successfully done"
                }
                is ApiResult.Failure -> errorMessage = result.message
            }
            isLoading = false
        }
    }

    fun onFirebaseCredentialResult(credentialTask: com.google.android.gms.tasks.Task<com.google.firebase.auth.AuthResult>) {
        credentialTask
            .addOnSuccessListener { authResult ->
                authResult.user?.getIdToken(false)
                    ?.addOnSuccessListener { tokenResult -> exchangeFirebaseToken(tokenResult.token ?: "") }
                    ?.addOnFailureListener { e -> isLoading = false; errorMessage = e.message ?: "Could not complete sign-in" }
            }
            .addOnFailureListener { e -> isLoading = false; errorMessage = e.message ?: "Sign-in failed" }
    }

    val googleLauncher = rememberLauncherForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
        val task = GoogleSignIn.getSignedInAccountFromIntent(result.data)
        try {
            val account = task.getResult(ApiException::class.java)
            val googleIdToken = account.idToken
            if (googleIdToken == null) {
                errorMessage = "Google sign-in didn't return a token"
                return@rememberLauncherForActivityResult
            }
            isLoading = true
            errorMessage = null
            val credential = GoogleAuthProvider.getCredential(googleIdToken, null)
            onFirebaseCredentialResult(FirebaseAuth.getInstance().signInWithCredential(credential))
        } catch (e: ApiException) {
            errorMessage = "Google sign-in failed (code ${e.statusCode})"
        }
    }

    fun sendOtp(resend: Boolean = false) {
        val digits = phone.filter { it.isDigit() }
        if (digits.length != 10) {
            errorMessage = "Enter a valid 10-digit phone number"
            return
        }
        errorMessage = null
        isLoading = true
        val callbacks = object : PhoneAuthProvider.OnVerificationStateChangedCallbacks() {
            override fun onVerificationCompleted(credential: PhoneAuthCredential) {
                isLoading = true
                onFirebaseCredentialResult(FirebaseAuth.getInstance().signInWithCredential(credential))
            }
            override fun onVerificationFailed(e: FirebaseException) {
                isLoading = false
                errorMessage = e.message ?: "Could not send OTP"
            }
            override fun onCodeSent(id: String, token: PhoneAuthProvider.ForceResendingToken) {
                isLoading = false
                verificationId = id
                resendToken = token
                otp = ""
                secondsLeft = RESEND_SECONDS
                codesSent++
                mode = LoginMode.OTP_INPUT
            }
        }
        val options = PhoneAuthOptions.newBuilder(FirebaseAuth.getInstance())
            .setPhoneNumber("+91$digits")
            .setTimeout(60L, TimeUnit.SECONDS)
            .setActivity(activity)
            .setCallbacks(callbacks)
            .apply { if (resend) resendToken?.let { setForceResendingToken(it) } }
            .build()
        PhoneAuthProvider.verifyPhoneNumber(options)
    }

    fun verifyOtp() {
        val id = verificationId ?: return
        if (otp.length < 6) {
            errorMessage = "Enter the 6-digit code"
            return
        }
        errorMessage = null
        isLoading = true
        val credential = PhoneAuthProvider.getCredential(id, otp)
        onFirebaseCredentialResult(FirebaseAuth.getInstance().signInWithCredential(credential))
    }

    val goBack = {
        errorMessage = null
        mode = if (mode == LoginMode.OTP_INPUT) LoginMode.PHONE_INPUT else LoginMode.START
    }
    BackHandler(enabled = mode != LoginMode.START) { goBack() }

    verified?.let {
        VerifiedFrame(it)
        return
    }

    Box(modifier = Modifier.fillMaxSize()) {
        if (mode == LoginMode.OTP_INPUT) {
            Box(Modifier.fillMaxSize().background(Color(0xFFFCFCFC)))
        } else {
            AuthBackground()
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .systemBarsPadding()
                .imePadding()
                .verticalScroll(rememberScrollState())
                .graphicsLayer {
                    alpha = entrance.value
                    translationY = (1f - entrance.value) * 40f
                },
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            val failure: @Composable () -> Unit = {
                errorMessage?.let {
                    ErrorBlock(
                        message = it,
                        onRetry = {
                            when (mode) {
                                LoginMode.START -> errorMessage = null
                                LoginMode.PHONE_INPUT -> sendOtp()
                                LoginMode.OTP_INPUT -> verifyOtp()
                            }
                        },
                        modifier = Modifier.padding(top = 12.dp),
                    )
                }
                if (isLoading) LoadingBlock(modifier = Modifier.padding(top = 12.dp))
            }

            if (mode == LoginMode.OTP_INPUT) {
                OtpFrame(phone, otp, { otp = it }, secondsLeft, isLoading, { verifyOtp() }, { sendOtp(resend = true) }, { goBack() }, failure)
                return@Column
            }

            Column(Modifier.fillMaxWidth().padding(horizontal = 28.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Row(modifier = Modifier.fillMaxWidth().padding(top = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                    if (mode != LoginMode.START) {
                        IconButton(onClick = goBack) {
                            Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = colors.textPrimary)
                        }
                    }
                    LanguageToggle(
                        isHindi = isHindi,
                        onToggle = onToggleLanguage,
                        modifier = Modifier.clip(RoundedCornerShape(50)).border(1.dp, colors.borderStrong, RoundedCornerShape(50)),
                        selectedBg = colors.goldPrimary,
                        selectedText = colors.surface,
                        unselectedText = colors.textSecondary,
                    )
                }

                Spacer(Modifier.height(20.dp))
                BrandHeader()
                Text(
                    text = tr(
                        if (mode == LoginMode.START) "Sign in to save your Kundli & consultations"
                        else "Enter your phone number to get a one-time code",
                    ),
                    color = colors.textSecondary,
                    fontSize = 13.sp,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.padding(top = 8.dp, bottom = 28.dp),
                )

                if (mode == LoginMode.START) {
                    SignInButton("Continue with Phone Number", filled = true, onClick = { errorMessage = null; mode = LoginMode.PHONE_INPUT }) { tint ->
                        Icon(Icons.Filled.Phone, null, tint = tint, modifier = Modifier.size(20.dp))
                    }
                    SignInButton(
                        "Continue with Google", filled = false, modifier = Modifier.padding(top = 12.dp),
                        onClick = { errorMessage = null; googleLauncher.launch(googleSignInClient.signInIntent) },
                    ) { Image(painterResource(R.drawable.ic_google), null, modifier = Modifier.size(21.dp)) }
                } else {
                    OutlinedTextField(
                        value = phone,
                        onValueChange = { phone = it.filter { c -> c.isDigit() }.take(10) },
                        placeholder = { Text(tr("Phone number"), color = colors.textMuted) },
                        prefix = { Text("+91  ", color = colors.textPrimary) },
                        leadingIcon = { Text("\uD83C\uDDEE\uD83C\uDDF3", fontSize = 20.sp) },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(50),
                        colors = birthFieldColors(),
                    )
                    if (!isLoading) {
                        GoldButton(text = tr("Send OTP"), onClick = { sendOtp() }, modifier = Modifier.padding(top = 16.dp))
                    }
                }

                failure()

                Text(tr("or"), color = colors.textPrimary, fontSize = 13.sp, modifier = Modifier.padding(vertical = 10.dp))
                SignInButton("Continue with Guest", filled = false, onClick = onGuest) { tint ->
                    Icon(Icons.Filled.AccountCircle, null, tint = tint, modifier = Modifier.size(22.dp))
                }
                Spacer(Modifier.height(200.dp))
            }
        }
    }
}
