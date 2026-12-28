package com.tredevastro.app.network

import okhttp3.Authenticator
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import okhttp3.Response
import okhttp3.Route
import org.json.JSONObject
import java.util.concurrent.TimeUnit

/** The access token lasts minutes. On a 401 this trades the refresh token for a new
 * pair and repeats the request once. */
object TokenRefresher : Authenticator {
    private val client = OkHttpClient.Builder().connectTimeout(60, TimeUnit.SECONDS).readTimeout(60, TimeUnit.SECONDS).build()

    override fun authenticate(route: Route?, response: Response): Request? {
        val sent = response.request.header("Authorization") ?: return null
        if (response.priorResponse != null) return null
        // One refresh at a time: the server's refresh tokens work only once.
        val token = synchronized(this) {
            val current = TokenStore.accessToken ?: return null
            if (sent != "Bearer $current") current else refresh() ?: return null
        }
        return response.request.newBuilder().header("Authorization", "Bearer $token").build()
    }

    private fun refresh(): String? {
        val refreshToken = TokenStore.refreshToken ?: return null
        val body = JSONObject().put("refreshToken", refreshToken).toString().toRequestBody("application/json".toMediaType())
        return runCatching {
            client.newCall(Request.Builder().url(ApiClient.BASE_URL + "api/auth/refresh").post(body).build()).execute().use { reply ->
                // Rejected for good: forget the session so the app offers Sign In again.
                if (reply.code == 401 || reply.code == 403) {
                    TokenStore.clear()
                    return null
                }
                if (!reply.isSuccessful) return null
                val data = JSONObject(reply.body!!.string()).getJSONObject("data")
                TokenStore.accessToken = data.getString("accessToken")
                TokenStore.refreshToken = data.getString("refreshToken")
                TokenStore.accessToken
            }
        }.getOrNull()
    }

    /** Tells the server to end this session. */
    fun logout() {
        val refreshToken = TokenStore.refreshToken ?: return
        val body = JSONObject().put("refreshToken", refreshToken).toString().toRequestBody("application/json".toMediaType())
        client.newCall(Request.Builder().url(ApiClient.BASE_URL + "api/auth/logout").post(body).build())
            .enqueue(object : okhttp3.Callback {
                override fun onFailure(call: okhttp3.Call, e: java.io.IOException) = Unit
                override fun onResponse(call: okhttp3.Call, response: Response) = response.close()
            })
    }
}
