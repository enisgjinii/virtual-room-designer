// Shadcn-inspired black and white email template styles

export const shadcnEmailStyles = {
  body: "margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #fafafa;",
  container: "max-width: 650px; width: 100%; border-collapse: collapse; background-color: #ffffff; box-shadow: 0 1px 3px rgba(0,0,0,0.1); border-radius: 8px; overflow: hidden; border: 1px solid #e5e7eb;",
  header: "background: #000000; padding: 32px 30px; text-align: center; border-bottom: 1px solid #e5e7eb;",
  headerTitle: "margin: 0; color: #ffffff; font-size: 24px; font-weight: 600; letter-spacing: -0.025em;",
  headerSubtitle: "margin: 8px 0 0 0; color: #a1a1aa; font-size: 14px; font-weight: 400;",
  alertBox: "width: 100%; border-collapse: collapse; background-color: #fafafa; border: 1px solid #e5e7eb; border-radius: 6px;",
  alertTitle: "margin: 0 0 6px 0; font-size: 14px; font-weight: 600; color: #000000;",
  alertText: "margin: 0; font-size: 14px; line-height: 1.5; color: #52525b;",
  infoBox: "width: 100%; border-collapse: collapse; background-color: #ffffff; border-radius: 6px; border: 1px solid #e5e7eb;",
  infoLabel: "font-size: 13px; color: #71717a;",
  infoValue: "font-family: 'Courier New', monospace; font-size: 14px; font-weight: 600; color: #000000;",
  sectionTitle: "margin: 0 0 16px 0; font-size: 16px; font-weight: 600; color: #000000; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px;",
  subsectionTitle: "margin: 16px 0 8px 0; font-size: 13px; font-weight: 600; color: #000000;",
  configCard: "display: inline-block; background: #000000; color: white; padding: 6px 12px; border-radius: 6px; font-size: 13px; font-weight: 500; margin: 4px 6px 4px 0; border: 1px solid #000000;",
  configLabel: "color: #a1a1aa; font-size: 11px; margin-right: 6px;",
  configValue: "color: #ffffff;",
  footer: "background-color: #fafafa; padding: 20px 24px; text-align: center; border-top: 1px solid #e5e7eb;",
  footerText: "margin: 0; font-size: 12px; color: #71717a; line-height: 1.5;",
  footerCompany: "margin: 8px 0 0 0; font-size: 13px; color: #000000; font-weight: 600;"
}

export function generateShadcnConfigCard(label: string, value: string | undefined): string {
  if (!value) return ''
  
  return `
    <div style="${shadcnEmailStyles.configCard}">
      <span style="${shadcnEmailStyles.configLabel}">${label}:</span>
      <span style="${shadcnEmailStyles.configValue}">${value}</span>
    </div>
  `
}
