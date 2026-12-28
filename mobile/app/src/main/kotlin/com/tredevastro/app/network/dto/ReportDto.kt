package com.tredevastro.app.network.dto

/** One entry of GET /api/reports, the catalogue staff manage. Prices are whole rupees. */
data class ReportDto(
    val id: Int,
    val title: String,
    val subtitle: String?,
    val description: String?,
    val category: String,
    val pages: Int,
    val sections: Int,
    val price: Int,
)
