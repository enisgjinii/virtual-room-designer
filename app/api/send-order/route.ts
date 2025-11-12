import { NextRequest, NextResponse } from "next/server"
import nodemailer from "nodemailer"
import { generateOrderEmail } from "@/lib/email-templates"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { configuration, language = "en", customerName, customerEmail } = body

    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`

    // Generate email HTML
    const emailHtml = generateOrderEmail(
      orderNumber,
      configuration,
      language,
      customerEmail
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
      from: `"Parquet Orders" <${process.env.EMAIL_USER}>`,
      to: "egjini17@gmail.com",
      subject: `🎉 New Custom Parquet Order - ${orderNumber}`,
      html: emailHtml,
      replyTo: customerEmail || process.env.EMAIL_USER,
    })

    // Optionally send confirmation to customer if email provided
    if (customerEmail) {
      await transporter.sendMail({
        from: `"Parquet Orders" <${process.env.EMAIL_USER}>`,
        to: customerEmail,
        subject: language === "en" ? "Order Confirmation - Custom Parquet" : "Confirmation de Commande - Parquet Personnalisé",
        html: emailHtml,
      })
    }

    return NextResponse.json({
      success: true,
      orderNumber,
      message: "Order submitted successfully",
    })
  } catch (error: any) {
    console.error("Error sending order email:", error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to send order",
      },
      { status: 500 }
    )
  }
}
