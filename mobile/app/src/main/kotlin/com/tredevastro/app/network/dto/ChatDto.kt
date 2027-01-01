package com.tredevastro.app.network.dto

/** Mirrors the parts of backend/app/models/types.ts that a client's chat needs. */
data class ConsultationDto(
    val id: String,
    val astrologerId: Int,
    val type: String,
    val status: String,
    val pricePerMin: Double = 0.0,
    val startedAt: Long? = null,
)

data class QueueEntryDto(val id: String, val astrologerId: Int, val type: String = "chat")

/** GET /api/users/sync. Not wrapped in the usual envelope. */
data class UserSyncDto(
    val consultation: ConsultationDto? = null,
    val queueEntry: QueueEntryDto? = null,
    val position: Int? = null,
    val eta: Double? = null,
)

data class ConsultationRequestBody(
    val requestId: String,
    val astrologerId: Int,
    val userName: String,
    val category: String,
    val type: String = "chat",
)

/** `outcome` is ASSIGNED, QUEUED or UNAVAILABLE. */
data class ConsultationRequestDto(
    val outcome: String,
    val reason: String? = null,
    val consultation: ConsultationDto? = null,
)

data class ChatMessageDto(
    val id: String,
    val senderRole: String,
    val messageType: String,
    val content: String,
    val createdAt: Long,
)

data class ChatSendBody(val content: String, val messageType: String = "TEXT")
