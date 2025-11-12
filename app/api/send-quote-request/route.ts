import { NextRequest, NextResponse } from "next/server"
import nodemailer from "nodemailer"
import jsPDF from "jspdf"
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

    // Generate timestamp for PDF
    const timestamp = new Date().toLocaleString(language === "fr" ? "fr-FR" : "en-US")

    // Generate PDF attachment
    const pdf = new jsPDF()
    const t = language === "fr" ? 
      { 
        title: "Demande de Devis", 
        requestNumber: "Numéro de Demande",
        customer: "Client",
        phone: "Téléphone",
        date: "Date",
        flooringTitle: "Spécifications de Revêtement",
        materialsTitle: "Matériau & Construction", 
        appearanceTitle: "Apparence & Finition",
        type: "Type de Construction",
        pattern: "Motif",
        size: "Dimensions",
        knots: "Catégorie de Nœuds",
        finish: "Finition",
        finishVariant: "Variante de Finition",
        bevel: "Chanfrein",
        brushing: "Brossage",
        material: "Matériau",
        color: "Couleur",
        thickness: "Épaisseur",
        texture: "Texture",
        price: "Prix Estimé"
      } : 
      {
        title: "Quote Request",
        requestNumber: "Request Number", 
        customer: "Customer",
        phone: "Phone",
        date: "Date",
        flooringTitle: "Flooring Specifications",
        materialsTitle: "Material & Construction",
        appearanceTitle: "Appearance & Finish", 
        type: "Construction Type",
        pattern: "Pattern",
        size: "Dimensions", 
        knots: "Knot Category",
        finish: "Finish",
        finishVariant: "Finish Variant",
        bevel: "Bevel",
        brushing: "Brushing",
        material: "Material",
        color: "Color",
        thickness: "Thickness",
        texture: "Texture",
        price: "Estimated Price"
      }

    // PDF Header
    pdf.setFontSize(20)
    pdf.text(t.title, 20, 30)
    
    pdf.setFontSize(12)
    pdf.text(`${t.requestNumber}: ${requestNumber}`, 20, 50)
    pdf.text(`${t.customer}: ${customerName || 'N/A'}`, 20, 60)
    pdf.text(`${t.phone}: ${customerPhone || 'N/A'}`, 20, 70)
    pdf.text(`${t.date}: ${timestamp}`, 20, 80)

    let yPos = 100

    // Flooring Specifications
    pdf.setFontSize(14)
    pdf.setFont("helvetica", "bold")
    pdf.text(`${t.flooringTitle}:`, 20, yPos)
    yPos += 10
    
    pdf.setFont("helvetica", "normal")
    pdf.setFontSize(10)
    const flooringFields = [
      { label: t.type, value: configuration.type },
      { label: t.pattern, value: configuration.pattern },
      { label: t.size, value: configuration.size },
      { label: t.knots, value: configuration.knots },
      { label: t.finish, value: configuration.finish },
      { label: t.finishVariant, value: configuration.finishVariant },
      { label: t.bevel, value: configuration.bevel },
      { label: t.brushing, value: configuration.brushing }
    ]

    flooringFields.forEach(field => {
      if (field.value && field.value !== "Not specified") {
        pdf.text(`${field.label}: ${field.value}`, 30, yPos)
        yPos += 8
      }
    })

    yPos += 10

    // Material & Construction
    pdf.setFontSize(14)
    pdf.setFont("helvetica", "bold")
    pdf.text(`${t.materialsTitle}:`, 20, yPos)
    yPos += 10
    
    pdf.setFont("helvetica", "normal")
    pdf.setFontSize(10)
    if (configuration.material && configuration.material !== "Not selected") {
      pdf.text(`${t.material}: ${configuration.material}`, 30, yPos)
      yPos += 8
    }

    yPos += 10

    // Appearance & Finish
    pdf.setFontSize(14)
    pdf.setFont("helvetica", "bold")
    pdf.text(`${t.appearanceTitle}:`, 20, yPos)
    yPos += 10
    
    pdf.setFont("helvetica", "normal")
    pdf.setFontSize(10)
    const appearanceFields = [
      { label: t.color, value: configuration.color },
      { label: t.thickness, value: configuration.thickness },
      { label: t.texture, value: configuration.texture }
    ]

    appearanceFields.forEach(field => {
      if (field.value && field.value !== "Not selected") {
        pdf.text(`${field.label}: ${field.value}`, 30, yPos)
        yPos += 8
      }
    })

    // Price
    yPos += 20
    pdf.setFontSize(12)
    pdf.setFont("helvetica", "bold")
    pdf.text(`${t.price}: ${configuration.estimatedPrice}`, 20, yPos)

    const pdfBuffer = Buffer.from(pdf.output('arraybuffer'))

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
      attachments: [
        {
          filename: `quote-request-${requestNumber}.pdf`,
          content: pdfBuffer,
          contentType: 'application/pdf'
        }
      ],
      replyTo: customerEmail || process.env.EMAIL_USER,
    })

    // Optionally send confirmation to customer if email provided
    if (customerEmail) {
      await transporter.sendMail({
        from: `"Parquet Quotes" <${process.env.EMAIL_USER}>`,
        to: customerEmail,
        subject: language === "en" ? "Quote Request Received - Custom Parquet" : "Demande de Devis Reçue - Parquet Personnalisé",
        html: emailHtml,
        attachments: [
          {
            filename: `quote-request-${requestNumber}.pdf`,
            content: pdfBuffer,
            contentType: 'application/pdf'
          }
        ],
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
