"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { X, User, Mail, Phone, Loader2, Package, Clipboard } from "lucide-react"
import { useLanguage } from "@/lib/language-context"

interface ContactModalProps {
  onClose: () => void
  onSubmit: (data: { name: string; email: string; phone: string }) => Promise<void>
  type: "order" | "quote"
  isSubmitting: boolean
}

export function ContactModal({ onClose, onSubmit, type, isSubmitting }: ContactModalProps) {
  const { t } = useLanguage()
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  })
  const [errors, setErrors] = useState({
    email: "",
    phone: "",
    general: "",
  })

  const validateForm = () => {
    const newErrors = { email: "", phone: "", general: "" }
    let isValid = true

    // At least email or phone is required
    if (!formData.email.trim() && !formData.phone.trim()) {
      newErrors.general = t.requiredField
      isValid = false
    }

    // Validate email format if provided
    if (formData.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = language === "en" ? "Invalid email format" : "Format d'email invalide"
      isValid = false
    }

    // Validate phone format if provided (basic validation)
    if (formData.phone.trim() && !/^[\d\s\+\-\(\)]+$/.test(formData.phone)) {
      newErrors.phone = language === "en" ? "Invalid phone format" : "Format de téléphone invalide"
      isValid = false
    }

    setErrors(newErrors)
    return isValid
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    try {
      await onSubmit(formData)
      onClose()
    } catch (error) {
      setErrors({
        ...errors,
        general: language === "en" ? "Failed to submit. Please try again." : "Échec de l'envoi. Veuillez réessayer.",
      })
    }
  }

  const { language } = useLanguage()
  const isOrder = type === "order"

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <Card className="w-full max-w-md bg-card border-2 border-border shadow-2xl animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className={`relative px-6 py-5 border-b border-border ${
          isOrder 
            ? "bg-gradient-to-r from-teal-500/10 to-teal-600/10" 
            : "bg-gradient-to-r from-amber-500/10 to-amber-600/10"
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isOrder ? (
                <div className="p-2 bg-teal-500/20 rounded-lg">
                  <Package className="h-6 w-6 text-teal-600 dark:text-teal-400" />
                </div>
              ) : (
                <div className="p-2 bg-amber-500/20 rounded-lg">
                  <Clipboard className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                </div>
              )}
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  {isOrder ? t.orderNow : t.submitRequest}
                </h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {t.contactDesc}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-full hover:bg-muted"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Name Field */}
          <div className="space-y-2">
            <Label htmlFor="name" className="flex items-center gap-2 text-sm font-semibold">
              <User className="h-4 w-4 text-muted-foreground" />
              {t.yourName}
              <span className="text-xs text-muted-foreground font-normal">({t.optional})</span>
            </Label>
            <Input
              id="name"
              type="text"
              placeholder={t.namePlaceholder}
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              disabled={isSubmitting}
              className="h-11 text-base"
            />
          </div>

          {/* Email Field */}
          <div className="space-y-2">
            <Label htmlFor="email" className="flex items-center gap-2 text-sm font-semibold">
              <Mail className="h-4 w-4 text-muted-foreground" />
              {t.yourEmail}
              <span className="text-destructive text-xs">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              placeholder={t.emailPlaceholder}
              value={formData.email}
              onChange={(e) => {
                setFormData({ ...formData, email: e.target.value })
                setErrors({ ...errors, email: "", general: "" })
              }}
              disabled={isSubmitting}
              className={`h-11 text-base ${errors.email ? "border-destructive" : ""}`}
            />
            {errors.email && (
              <p className="text-xs text-destructive flex items-center gap-1">
                <span>⚠</span> {errors.email}
              </p>
            )}
          </div>

          {/* Phone Field */}
          <div className="space-y-2">
            <Label htmlFor="phone" className="flex items-center gap-2 text-sm font-semibold">
              <Phone className="h-4 w-4 text-muted-foreground" />
              {t.yourPhone}
              <span className="text-destructive text-xs">*</span>
            </Label>
            <Input
              id="phone"
              type="tel"
              placeholder={t.phonePlaceholder}
              value={formData.phone}
              onChange={(e) => {
                setFormData({ ...formData, phone: e.target.value })
                setErrors({ ...errors, phone: "", general: "" })
              }}
              disabled={isSubmitting}
              className={`h-11 text-base ${errors.phone ? "border-destructive" : ""}`}
            />
            {errors.phone && (
              <p className="text-xs text-destructive flex items-center gap-1">
                <span>⚠</span> {errors.phone}
              </p>
            )}
          </div>

          {/* General Error */}
          {errors.general && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3">
              <p className="text-sm text-destructive flex items-center gap-2">
                <span className="text-base">⚠</span>
                {errors.general}
              </p>
            </div>
          )}

          {/* Info Box */}
          <div className="bg-muted/50 border border-border rounded-lg p-3">
            <p className="text-xs text-muted-foreground leading-relaxed">
              <span className="text-destructive font-semibold">*</span> {t.requiredField}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 h-11 text-base font-semibold"
            >
              {t.close}
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className={`flex-1 h-11 text-base font-semibold ${
                isOrder
                  ? "bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white shadow-lg"
                  : "bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-lg"
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  {t.sending}
                </>
              ) : (
                <>
                  {isOrder ? (
                    <>
                      <Package className="h-5 w-5 mr-2" />
                      {t.orderNow}
                    </>
                  ) : (
                    <>
                      <Clipboard className="h-5 w-5 mr-2" />
                      {t.submitRequest}
                    </>
                  )}
                </>
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
