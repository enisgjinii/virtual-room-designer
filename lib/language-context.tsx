"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { type Language, translations } from "./translations"

type LanguageContextType = {
  language: Language
  setLanguage: (lang: Language) => void
  t: typeof translations.en
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

// Detect user's preferred language based on browser settings and location
function detectUserLanguage(): Language {
  if (typeof window === "undefined") return "fr"
  
  // Check localStorage first
  const stored = localStorage.getItem("preferred-language")
  if (stored === "en" || stored === "fr") return stored
  
  // Check browser language
  const browserLang = navigator.language.toLowerCase()
  
  // English-speaking regions
  if (
    browserLang.startsWith("en") || // English
    browserLang === "en-us" || // United States
    browserLang === "en-gb" || // United Kingdom
    browserLang === "en-ca" || // Canada (English)
    browserLang === "en-au" // Australia
  ) {
    return "en"
  }
  
  // Default to French for all other regions
  return "fr"
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("fr")
  const [isInitialized, setIsInitialized] = useState(false)

  useEffect(() => {
    // Detect language on mount
    const detectedLang = detectUserLanguage()
    setLanguage(detectedLang)
    setIsInitialized(true)
  }, [])

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang)
    if (typeof window !== "undefined") {
      localStorage.setItem("preferred-language", lang)
    }
  }

  // Don't render until language is detected to avoid flash
  if (!isInitialized) {
    return null
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t: translations[language] }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
