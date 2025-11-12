import { NextRequest, NextResponse } from "next/server"
import nodemailer from "nodemailer"
import { generateQuoteRequestEmail } from "@/lib/email-templates"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { configuration, language = "en", customerName, customerEmail, customerPhone } = body

    // Generate request number
    const requestNumber = `REQ-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`

    // Generate email HTML
    const emailHtml = generateQuoteRequestEmail(
      requestNumber,
      configuration,
      language,
      customerName,
      customerEmail,
      customerPhone
    )

    // Create transporter using Gmail
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER, // Your Gmail address
        pass: process.env.EMAIL_PASSWORD, // Your Gmail App Password
      },
    })

    // Send email to business
    await transporter.sendMail({
      from: `"Parquet Quotes" <${process.env.EMAIL_USER}>`,
      to: "egjini17@gmail.com",
      subject: `📋 New Quote Request - ${requestNumber}`,
      html: emailHtml,
      replyTo: customerEmail || process.env.EMAIL_USER,
    })

    // Optionally send confirmation to customer if email provided
    if (customerEmail) {
      await transporter.sendMail({
        from: `"Parquet Quotes" <${process.env.EMAIL_USER}>`,
        to: customerEmail,
        subject: language === "en" ? "Quote Request Received - Custom Parquet" : "Demande de Devis Reçue - Parquet Personnalisé",
        html: emailHtml,
      })
    }

    return NextResponse.json({
      success: true,
      requestNumber,
      message: "Quote request submitted successfully",
    })
  } catch (error: any) {
    console.error("Error sending quote request email:", error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to send quote request",
      },
      { status: 500 }
    )
  }
}
