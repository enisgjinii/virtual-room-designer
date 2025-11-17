// Professional email templates for parquet orders and quote requests

interface OrderTranslations {
  title: string
  subtitle: string
  actionRequired: string
  newOrder: string
  orderNumber: string
  timestamp: string
  language: string
  configTitle: string
  flooringTitle: string
  materialsTitle: string
  appearanceTitle: string
  type: string
  pattern: string
  size: string
  knots: string
  finish: string
  finishVariant: string
  bevel: string
  brushing: string
  material: string
  color: string
  thickness: string
  texture: string
  nextStepsTitle: string
  action1: string
  action2: string
  action3: string
  action4: string
  systemInfo: string
  source: string
  webConfigurator: string
  orderType: string
  customParquet: string
  status: string
  pending: string
  footerText: string
  companyName: string
}

interface QuoteTranslations {
  title: string
  subtitle: string
  actionRequired: string
  newRequest: string
  requestNumber: string
  timestamp: string
  language: string
  contactInfo: string
  customerName: string
  email: string
  phone: string
  configTitle: string
  flooringTitle: string
  materialsTitle: string
  appearanceTitle: string
  type: string
  pattern: string
  size: string
  knots: string
  finish: string
  finishVariant: string
  bevel: string
  brushing: string
  material: string
  color: string
  thickness: string
  texture: string
  nextStepsTitle: string
  action1: string
  action2: string
  action3: string
  systemInfo: string
  source: string
  webConfigurator: string
  requestType: string
  customParquet: string
  status: string
  pending: string
  footerText: string
  companyName: string
}

const orderTranslations: Record<"en" | "fr", OrderTranslations> = {
  en: {
    title: "New Custom Parquet Order",
    subtitle: "Action Required - Customer Order Received",
    actionRequired: "Action Required",
    newOrder: "A new custom parquet order has been submitted through the online configurator. Please review and process this order.",
    orderNumber: "Order Number",
    timestamp: "Received",
    language: "Customer Language",
    configTitle: "Complete Configuration",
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
    nextStepsTitle: "Required Actions",
    action1: "Review order specifications and verify feasibility",
    action2: "Calculate pricing and prepare detailed quote",
    action3: "Contact customer within 24-48 hours to confirm details",
    action4: "Update order status in the system once processed",
    systemInfo: "System Information",
    source: "Source",
    webConfigurator: "Online Parquet Configurator",
    orderType: "Order Type",
    customParquet: "Custom Parquet Flooring",
    status: "Status",
    pending: "Pending Review",
    footerText: "This is an automated notification from your parquet configurator system.",
    companyName: "Custom Parquet Solutions"
  },
  fr: {
    title: "Nouvelle Commande de Parquet Personnalisé",
    subtitle: "Action Requise - Commande Client Reçue",
    actionRequired: "Action Requise",
    newOrder: "Une nouvelle commande de parquet personnalisé a été soumise via le configurateur en ligne. Veuillez examiner et traiter cette commande.",
    orderNumber: "Numéro de Commande",
    timestamp: "Reçu le",
    language: "Langue du Client",
    configTitle: "Configuration Complète",
    flooringTitle: "Spécifications du Plancher",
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
    nextStepsTitle: "Actions Requises",
    action1: "Examiner les spécifications et vérifier la faisabilité",
    action2: "Calculer le prix et préparer un devis détaillé",
    action3: "Contacter le client dans les 24-48 heures pour confirmer les détails",
    action4: "Mettre à jour le statut de la commande une fois traitée",
    systemInfo: "Informations Système",
    source: "Source",
    webConfigurator: "Configurateur de Parquet en Ligne",
    orderType: "Type de Commande",
    customParquet: "Parquet Personnalisé",
    status: "Statut",
    pending: "En Attente d'Examen",
    footerText: "Ceci est une notification automatique de votre système de configurateur de parquet.",
    companyName: "Solutions de Parquet Personnalisé"
  }
}

const quoteTranslations: Record<"en" | "fr", QuoteTranslations> = {
  en: {
    title: "New Quote Request",
    subtitle: "Action Required - Quote Request Received",
    actionRequired: "Action Required",
    newRequest: "A new quote request has been submitted through the online configurator. Please prepare and send a detailed proposal.",
    requestNumber: "Request Number",
    timestamp: "Received",
    language: "Customer Language",
    contactInfo: "Customer Contact Information",
    customerName: "Name",
    email: "Email Address",
    phone: "Phone Number",
    configTitle: "Requested Specifications",
    flooringTitle: "Flooring Specifications",
    materialsTitle: "Material & Construction",
    appearanceTitle: "Appearance & Finish",
    type: "Parquet Type",
    pattern: "Pattern Layout",
    size: "Plank Size",
    knots: "Knot Grade",
    finish: "Surface Finish",
    finishVariant: "Finish Variant",
    bevel: "Edge Bevel",
    brushing: "Brushing Treatment",
    material: "Material",
    color: "Color",
    thickness: "Thickness",
    texture: "Texture",
    nextStepsTitle: "Required Actions",
    action1: "Review specifications and calculate pricing",
    action2: "Prepare detailed quote with material costs and timeline",
    action3: "Contact customer within 24-48 hours with proposal",
    systemInfo: "System Information",
    source: "Source",
    webConfigurator: "Online Parquet Configurator",
    requestType: "Request Type",
    customParquet: "Custom Parquet Quote",
    status: "Status",
    pending: "Pending Response",
    footerText: "This is an automated notification from your parquet configurator system.",
    companyName: "Custom Parquet Solutions"
  },
  fr: {
    title: "Nouvelle Demande de Devis",
    subtitle: "Action Requise - Demande de Devis Reçue",
    actionRequired: "Action Requise",
    newRequest: "Une nouvelle demande de devis a été soumise via le configurateur en ligne. Veuillez préparer et envoyer une proposition détaillée.",
    requestNumber: "Numéro de Demande",
    timestamp: "Reçu le",
    language: "Langue du Client",
    contactInfo: "Coordonnées du Client",
    customerName: "Nom",
    email: "Adresse Email",
    phone: "Numéro de Téléphone",
    configTitle: "Spécifications Demandées",
    flooringTitle: "Spécifications de Revêtement",
    materialsTitle: "Matériau & Construction",
    appearanceTitle: "Apparence & Finition",
    type: "Type de Parquet",
    pattern: "Disposition",
    size: "Taille des Lames",
    knots: "Grade de Nœuds",
    finish: "Finition de Surface",
    finishVariant: "Variante de Finition",
    bevel: "Chanfrein",
    brushing: "Traitement de Brossage",
    material: "Matériau",
    color: "Couleur",
    thickness: "Épaisseur",
    texture: "Texture",
    nextStepsTitle: "Actions Requises",
    action1: "Examiner les spécifications et calculer le prix",
    action2: "Préparer un devis détaillé avec coûts et délais",
    action3: "Contacter le client dans les 24-48 heures avec la proposition",
    systemInfo: "Informations Système",
    source: "Source",
    webConfigurator: "Configurateur de Parquet en Ligne",
    requestType: "Type de Demande",
    customParquet: "Devis de Parquet Personnalisé",
    status: "Statut",
    pending: "En Attente de Réponse",
    footerText: "Ceci est une notification automatique de votre système de configurateur de parquet.",
    companyName: "Solutions de Parquet Personnalisé"
  }
}

// Helper function to generate configuration rows
function generateConfigRow(label: string, value: string | undefined, isFirst: boolean = false, isLast: boolean = false): string {
  const displayValue = value || '<span style="color: #9e9e9e; font-style: italic;">Not specified</span>'
  const borderTop = isFirst ? '' : 'border-top: 1px solid #e0e0e0;'
  
  return `
    <tr>
      <td style="padding: 14px 20px; ${borderTop}">
        <table role="presentation" style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="width: 45%; font-size: 14px; font-weight: 600; color: #424242;">
              ${label}
            </td>
            <td style="width: 55%; font-size: 14px; color: #212121; text-align: right; font-weight: 500;">
              ${displayValue}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  `
}

// Helper function to generate styled configuration cards (shadcn-inspired)
function generateStyledConfigCard(label: string, value: string | undefined): string {
  if (!value) return ''
  
  return `
    <div style="display: inline-block; background: #000000; color: white; padding: 6px 12px; border-radius: 6px; font-size: 13px; font-weight: 500; margin: 4px 6px 4px 0; border: 1px solid #000000;">
      <span style="color: #a1a1aa; font-size: 11px; margin-right: 6px;">${label}:</span>
      <span style="color: #ffffff;">${value}</span>
    </div>
  `
}

// PDF Generation function
export async function generateConfigurationPDF(
  configuration: any,
  language: "en" | "fr",
  orderNumber?: string,
  customerName?: string,
  timestamp?: string
): Promise<Buffer> {
  // This will be implemented on the client side since jsPDF needs DOM access
  // For now, return a placeholder - the actual implementation will be in the API route
  return Buffer.from('PDF generation placeholder')
}

export function generateOrderEmail(
  orderNumber: string,
  configuration: any,
  language: "en" | "fr",
  customerEmail?: string,
  timestamp: string = new Date().toLocaleString(language === "fr" ? "fr-FR" : "en-US", {
    dateStyle: "full",
    timeStyle: "short"
  })
) {
  const t = orderTranslations[language]

  return `
<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${t.title}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #fafafa;">
  <table role="presentation" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 650px; width: 100%; border-collapse: collapse; background-color: #ffffff; box-shadow: 0 1px 3px rgba(0,0,0,0.1); border-radius: 8px; overflow: hidden; border: 1px solid #e5e7eb;">
          
          <!-- Header -->
          <tr>
            <td style="background: #000000; padding: 32px 30px; text-align: center; border-bottom: 1px solid #e5e7eb;">
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 600; letter-spacing: -0.025em;">
                ${t.title}
              </h1>
              <p style="margin: 8px 0 0 0; color: #a1a1aa; font-size: 14px; font-weight: 400;">
                ${t.subtitle}
              </p>
            </td>
          </tr>

          <!-- Alert Box -->
          <tr>
            <td style="padding: 24px;">
              <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #fafafa; border: 1px solid #e5e7eb; border-radius: 6px;">
                <tr>
                  <td style="padding: 16px;">
                    <p style="margin: 0 0 6px 0; font-size: 14px; font-weight: 600; color: #000000;">
                      ${t.actionRequired}
                    </p>
                    <p style="margin: 0; font-size: 14px; line-height: 1.5; color: #52525b;">
                      ${t.newOrder}
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Order Info -->
          <tr>
            <td style="padding: 0 24px 24px 24px;">
              <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #ffffff; border-radius: 6px; border: 1px solid #e5e7eb;">
                <tr>
                  <td style="padding: 16px;">
                    <p style="margin: 0 0 8px 0; font-size: 13px; color: #71717a;">
                      <strong style="color: #000000;">${t.orderNumber}:</strong>
                      <span style="font-family: 'Courier New', monospace; font-size: 14px; font-weight: 600; color: #000000; margin-left: 8px;">${orderNumber}</span>
                    </p>
                    <p style="margin: 0 0 8px 0; font-size: 13px; color: #71717a;">
                      <strong style="color: #000000;">${t.timestamp}:</strong>
                      <span style="margin-left: 8px;">${timestamp}</span>
                    </p>
                    <p style="margin: 0; font-size: 13px; color: #71717a;">
                      <strong style="color: #000000;">${t.language}:</strong>
                      <span style="margin-left: 8px;">${language === "en" ? "English" : "Français"}</span>
                    </p>
                    ${customerEmail ? `
                    <p style="margin: 8px 0 0 0; font-size: 13px; color: #71717a;">
                      <strong style="color: #000000;">Customer Email:</strong>
                      <a href="mailto:${customerEmail}" style="margin-left: 8px; color: #000000; text-decoration: underline;">${customerEmail}</a>
                    </p>
                    ` : ''}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Configuration Details -->
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <h2 style="margin: 0 0 20px 0; font-size: 20px; font-weight: 700; color: #2c3e50; border-bottom: 3px solid #3498db; padding-bottom: 12px;">
                📋 ${t.configTitle}
              </h2>
              
              <!-- Flooring Specifications -->
              <h3 style="margin: 20px 0 12px 0; font-size: 14px; font-weight: 600; color: #f39c12; background-color: #fff8e1; padding: 8px 12px; border-radius: 6px; border-left: 3px solid #f39c12;">
                🏠 ${t.flooringTitle}
              </h3>
              <div style="background-color: #fafafa; border-radius: 6px; padding: 12px; margin-bottom: 15px; border: 1px solid #e0e0e0;">
                <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                  ${generateStyledConfigCard(t.type, configuration.type)}
                  ${generateStyledConfigCard(t.pattern, configuration.pattern)}
                  ${generateStyledConfigCard(t.size, configuration.size)}
                  ${generateStyledConfigCard(t.knots, configuration.knots)}
                  ${generateStyledConfigCard(t.finish, configuration.finish)}
                  ${generateStyledConfigCard(t.finishVariant, configuration.finishVariant)}
                  ${generateStyledConfigCard(t.bevel, configuration.bevel)}
                  ${generateStyledConfigCard(t.brushing, configuration.brushing)}
                </div>
              </div>

              <!-- Material & Construction -->
              <h3 style="margin: 20px 0 12px 0; font-size: 14px; font-weight: 600; color: #f39c12; background-color: #fff8e1; padding: 8px 12px; border-radius: 6px; border-left: 3px solid #f39c12;">
                🏗️ ${t.materialsTitle}
              </h3>
              <div style="background-color: #fafafa; border-radius: 6px; padding: 12px; margin-bottom: 15px; border: 1px solid #e0e0e0;">
                <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                  ${generateStyledConfigCard(t.material, configuration.material)}
                </div>
              </div>

              <!-- Appearance & Finish -->
              <h3 style="margin: 20px 0 12px 0; font-size: 14px; font-weight: 600; color: #f39c12; background-color: #fff8e1; padding: 8px 12px; border-radius: 6px; border-left: 3px solid #f39c12;">
                🎨 ${t.appearanceTitle}
              </h3>
              <div style="background-color: #fafafa; border-radius: 6px; padding: 12px; margin-bottom: 15px; border: 1px solid #e0e0e0;">
                <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                  ${generateStyledConfigCard(t.color, configuration.color)}
                  ${generateStyledConfigCard(t.thickness, configuration.thickness)}
                  ${generateStyledConfigCard(t.texture, configuration.texture)}
                </div>
              </div>
            </td>
          </tr>

          <!-- Action Items -->
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #e8f5e9; border-left: 5px solid #4caf50; border-radius: 6px;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="margin: 0 0 15px 0; font-size: 18px; font-weight: 700; color: #2e7d32;">
                      ✅ ${t.nextStepsTitle}
                    </h3>
                    <ul style="margin: 0; padding-left: 20px; color: #1b5e20;">
                      <li style="margin-bottom: 10px; font-size: 14px; line-height: 1.6;">${t.action1}</li>
                      <li style="margin-bottom: 10px; font-size: 14px; line-height: 1.6;">${t.action2}</li>
                      <li style="margin-bottom: 10px; font-size: 14px; line-height: 1.6;">${t.action3}</li>
                      <li style="margin-bottom: 0; font-size: 14px; line-height: 1.6;">${t.action4}</li>
                    </ul>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- System Info -->
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f5f5f5; border-radius: 6px;">
                <tr>
                  <td style="padding: 15px; font-size: 13px; color: #757575; line-height: 1.6;">
                    <strong style="color: #424242;">${t.systemInfo}</strong><br>
                    ${t.source}: ${t.webConfigurator}<br>
                    ${t.orderType}: ${t.customParquet}<br>
                    ${t.status}: <span style="color: #ff6f00; font-weight: 600;">${t.pending}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #263238; padding: 25px 30px; text-align: center;">
              <p style="margin: 0; font-size: 13px; color: #b0bec5; line-height: 1.6;">
                ${t.footerText}
              </p>
              <p style="margin: 10px 0 0 0; font-size: 14px; color: #eceff1; font-weight: 600;">
                ${t.companyName}
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim()
}

export function generateQuoteRequestEmail(
  requestNumber: string,
  configuration: any,
  language: "en" | "fr",
  customerName?: string,
  customerEmail?: string,
  customerPhone?: string,
  timestamp: string = new Date().toLocaleString(language === "fr" ? "fr-FR" : "en-US", {
    dateStyle: "full",
    timeStyle: "short"
  })
) {
  const t = quoteTranslations[language]

  return `
<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${t.title}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
  <table role="presentation" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 650px; width: 100%; border-collapse: collapse; background-color: #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.08); border-radius: 12px; overflow: hidden;">
          
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #1565c0 0%, #1976d2 100%); padding: 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;">
                ${t.title}
              </h1>
              <p style="margin: 12px 0 0 0; color: #e3f2fd; font-size: 15px; font-weight: 500;">
                ${t.subtitle}
              </p>
            </td>
          </tr>

          <!-- Alert Box -->
          <tr>
            <td style="padding: 30px;">
              <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #fff3e0; border-left: 5px solid #ff9800; border-radius: 6px;">
                <tr>
                  <td style="padding: 20px;">
                    <p style="margin: 0 0 8px 0; font-size: 17px; font-weight: 700; color: #e65100;">
                      ⚡ ${t.actionRequired}
                    </p>
                    <p style="margin: 0; font-size: 15px; line-height: 1.6; color: #5d4037;">
                      ${t.newRequest}
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Request Info -->
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #e8eaf6; border-radius: 6px; border: 1px solid #9fa8da;">
                <tr>
                  <td style="padding: 20px;">
                    <p style="margin: 0 0 10px 0; font-size: 14px; color: #283593;">
                      <strong>${t.requestNumber}:</strong>
                      <span style="font-family: 'Courier New', monospace; font-size: 16px; font-weight: 700; color: #1a237e; margin-left: 8px;">${requestNumber}</span>
                    </p>
                    <p style="margin: 0 0 10px 0; font-size: 14px; color: #283593;">
                      <strong>${t.timestamp}:</strong>
                      <span style="margin-left: 8px;">${timestamp}</span>
                    </p>
                    <p style="margin: 0; font-size: 14px; color: #283593;">
                      <strong>${t.language}:</strong>
                      <span style="margin-left: 8px;">${language === "en" ? "English 🇬🇧" : "Français 🇫🇷"}</span>
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Customer Contact Info -->
          ${(customerName || customerEmail || customerPhone) ? `
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <h2 style="margin: 0 0 20px 0; font-size: 20px; font-weight: 700; color: #2c3e50; border-bottom: 3px solid #9c27b0; padding-bottom: 12px;">
                👤 ${t.contactInfo}
              </h2>
              <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f3e5f5; border-radius: 6px; overflow: hidden;">
                ${customerName ? generateConfigRow(t.customerName, customerName, true) : ''}
                ${customerEmail ? generateConfigRow(t.email, `<a href="mailto:${customerEmail}" style="color: #6a1b9a; text-decoration: none;">${customerEmail}</a>`) : ''}
                ${customerPhone ? generateConfigRow(t.phone, customerPhone, false, true) : ''}
              </table>
            </td>
          </tr>
          ` : ''}

          <!-- Configuration Details -->
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <h2 style="margin: 0 0 20px 0; font-size: 20px; font-weight: 700; color: #2c3e50; border-bottom: 3px solid #3498db; padding-bottom: 12px;">
                📋 ${t.configTitle}
              </h2>
              
              <!-- Flooring Specifications -->
              <h3 style="margin: 20px 0 12px 0; font-size: 14px; font-weight: 600; color: #f39c12; background-color: #fff8e1; padding: 8px 12px; border-radius: 6px; border-left: 3px solid #f39c12;">
                🏠 ${t.flooringTitle}
              </h3>
              <div style="background-color: #fafafa; border-radius: 6px; padding: 12px; margin-bottom: 15px; border: 1px solid #e0e0e0;">
                <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                  ${generateStyledConfigCard(t.type, configuration.type)}
                  ${generateStyledConfigCard(t.pattern, configuration.pattern)}
                  ${generateStyledConfigCard(t.size, configuration.size)}
                  ${generateStyledConfigCard(t.knots, configuration.knots)}
                  ${generateStyledConfigCard(t.finish, configuration.finish)}
                  ${generateStyledConfigCard(t.finishVariant, configuration.finishVariant)}
                  ${generateStyledConfigCard(t.bevel, configuration.bevel)}
                  ${generateStyledConfigCard(t.brushing, configuration.brushing)}
                </div>
              </div>

              <!-- Material & Construction -->
              <h3 style="margin: 20px 0 12px 0; font-size: 14px; font-weight: 600; color: #f39c12; background-color: #fff8e1; padding: 8px 12px; border-radius: 6px; border-left: 3px solid #f39c12;">
                🏗️ ${t.materialsTitle}
              </h3>
              <div style="background-color: #fafafa; border-radius: 6px; padding: 12px; margin-bottom: 15px; border: 1px solid #e0e0e0;">
                <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                  ${generateStyledConfigCard(t.material, configuration.material)}
                </div>
              </div>

              <!-- Appearance & Finish -->
              <h3 style="margin: 20px 0 12px 0; font-size: 14px; font-weight: 600; color: #f39c12; background-color: #fff8e1; padding: 8px 12px; border-radius: 6px; border-left: 3px solid #f39c12;">
                🎨 ${t.appearanceTitle}
              </h3>
              <div style="background-color: #fafafa; border-radius: 6px; padding: 12px; margin-bottom: 15px; border: 1px solid #e0e0e0;">
                <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                  ${generateStyledConfigCard(t.color, configuration.color)}
                  ${generateStyledConfigCard(t.thickness, configuration.thickness)}
                  ${generateStyledConfigCard(t.texture, configuration.texture)}
                </div>
              </div>
            </td>
          </tr>

          <!-- Action Items -->
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #e0f2f1; border-left: 5px solid #00897b; border-radius: 6px;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="margin: 0 0 15px 0; font-size: 18px; font-weight: 700; color: #00695c;">
                      ✅ ${t.nextStepsTitle}
                    </h3>
                    <ul style="margin: 0; padding-left: 20px; color: #004d40;">
                      <li style="margin-bottom: 10px; font-size: 14px; line-height: 1.6;">${t.action1}</li>
                      <li style="margin-bottom: 10px; font-size: 14px; line-height: 1.6;">${t.action2}</li>
                      <li style="margin-bottom: 0; font-size: 14px; line-height: 1.6;">${t.action3}</li>
                    </ul>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- System Info -->
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f5f5f5; border-radius: 6px;">
                <tr>
                  <td style="padding: 15px; font-size: 13px; color: #757575; line-height: 1.6;">
                    <strong style="color: #424242;">${t.systemInfo}</strong><br>
                    ${t.source}: ${t.webConfigurator}<br>
                    ${t.requestType}: ${t.customParquet}<br>
                    ${t.status}: <span style="color: #ff6f00; font-weight: 600;">${t.pending}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #263238; padding: 25px 30px; text-align: center;">
              <p style="margin: 0; font-size: 13px; color: #b0bec5; line-height: 1.6;">
                ${t.footerText}
              </p>
              <p style="margin: 10px 0 0 0; font-size: 14px; color: #eceff1; font-weight: 600;">
                ${t.companyName}
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim()
}
