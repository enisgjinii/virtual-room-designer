import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Visualisateur de Sol | Room Visualizer",
  description: "Visualisez différents options de revêtements de sol dans votre espace",
  generator: "v0.app",
  icons: {
    icon: [
      {
        url: "/new-favicon-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/new-favicon-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/new-favicon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr">
      <body className={`font-sans antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
