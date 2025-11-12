"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useLanguage } from "@/lib/language-context"
import {
  ChevronRight,
  ChevronLeft,
  Check,
  X,
  Package,
  Grid3x3,
  Ruler,
  Circle,
  Paintbrush,
  Box,
  Waves,
  Mail,
  Phone,
  User,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type {
  ParquetConfiguration,
  ParquetType,
  PatternType,
  KnotCategory,
  FinishType,
  BevelType,
  BrushingType,
  ConfiguratorStep,
} from "@/lib/parquet-config"
import { PARQUET_SIZES, CONFIGURATOR_STEPS } from "@/lib/parquet-config"

interface ParquetConfiguratorProps {
  onClose: () => void
}

export function ParquetConfigurator({ onClose }: ParquetConfiguratorProps) {
  const { t, language } = useLanguage()
  const [currentStep, setCurrentStep] = useState<number>(0)
  const [config, setConfig] = useState<ParquetConfiguration>({
    type: null,
    pattern: null,
    size: null,
    knotCategory: null,
    finish: null,
    bevel: null,
    brushing: null,
  })
  const [contactInfo, setContactInfo] = useState({
    name: "",
    email: "",
    phone: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const step = CONFIGURATOR_STEPS[currentStep]
  const totalSteps = CONFIGURATOR_STEPS.length

  const canGoNext = () => {
    switch (step) {
      case "type":
        return config.type !== null
      case "pattern":
        return config.pattern !== null
      case "size":
        return config.size !== null
      case "knots":
        return config.knotCategory !== null
      case "finish":
        return config.finish !== null
      case "bevel":
        return config.bevel !== null
      case "brushing":
        return config.brushing !== null
      case "contact":
        return contactInfo.email.trim() !== "" || contactInfo.phone.trim() !== ""
      case "summary":
        return true
      default:
        return false
    }
  }

  const handleNext = () => {
    if (currentStep < totalSteps - 1 && canGoNext()) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmitRequest = async () => {
    setIsSubmitting(true)
    try {
      const response = await fetch("/api/send-quote-request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          configuration: config,
          language: language,
          customerName: contactInfo.name || "Customer",
          customerEmail: contactInfo.email,
          customerPhone: contactInfo.phone,
        }),
      })

      const data = await response.json()

      if (data.success) {
        alert(`✅ ${t.submitRequest} - ${data.requestNumber}\n\n${t.requestSent}`)
        onClose()
      } else {
        alert(`❌ Error: ${data.error}`)
      }
    } catch (error) {
      console.error("Error submitting request:", error)
      alert("❌ Failed to submit request. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleOrder = async () => {
    setIsSubmitting(true)
    try {
      const response = await fetch("/api/send-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          configuration: config,
          language: language,
          customerName: contactInfo.name || "Customer",
          customerEmail: contactInfo.email,
        }),
      })

      const data = await response.json()

      if (data.success) {
        alert(`✅ ${t.orderNow} - ${data.orderNumber}\n\n${t.orderSent}`)
        onClose()
      } else {
        alert(`❌ Error: ${data.error}`)
      }
    } catch (error) {
      console.error("Error submitting order:", error)
      alert("❌ Failed to submit order. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-auto bg-card">
        <div className="sticky top-0 bg-card border-b border-border p-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">{t.customParquet}</h2>
            <p className="text-sm text-muted-foreground">
              {t.step} {currentStep + 1} {t.of} {totalSteps}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="p-6">
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              {CONFIGURATOR_STEPS.map((s, index) => (
                <div
                  key={s}
                  className={`flex-1 h-2 rounded-full mx-1 ${
                    index <= currentStep ? "bg-primary" : "bg-muted"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Step Content */}
          <div className="min-h-[400px]">
            {step === "type" && (
              <StepType
                value={config.type}
                onChange={(type) => setConfig({ ...config, type })}
              />
            )}
            {step === "pattern" && (
              <StepPattern
                value={config.pattern}
                onChange={(pattern) => setConfig({ ...config, pattern })}
              />
            )}
            {step === "size" && (
              <StepSize
                value={config.size}
                onChange={(size) => setConfig({ ...config, size })}
              />
            )}
            {step === "knots" && (
              <StepKnots
                value={config.knotCategory}
                onChange={(knotCategory) => setConfig({ ...config, knotCategory })}
              />
            )}
            {step === "finish" && (
              <StepFinish
                value={config.finish}
                onChange={(finish) => setConfig({ ...config, finish })}
              />
            )}
            {step === "bevel" && (
              <StepBevel
                value={config.bevel}
                onChange={(bevel) => setConfig({ ...config, bevel })}
              />
            )}
            {step === "brushing" && (
              <StepBrushing
                value={config.brushing}
                onChange={(brushing) => setConfig({ ...config, brushing })}
              />
            )}
            {step === "contact" && (
              <StepContact
                value={contactInfo}
                onChange={setContactInfo}
              />
            )}
            {step === "summary" && <StepSummary config={config} contactInfo={contactInfo} />}
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 0}
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              {t.previous}
            </Button>

            {currentStep < totalSteps - 1 ? (
              <Button onClick={handleNext} disabled={!canGoNext()}>
                {t.next}
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={handleSubmitRequest}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? t.sending : t.submitRequest}
                </Button>
                <Button 
                  onClick={handleOrder}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? t.sending : t.orderNow}
                </Button>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}

// Step Components
function StepType({
  value,
  onChange,
}: {
  value: ParquetType | null
  onChange: (value: ParquetType) => void
}) {
  const { t } = useLanguage()

  const options: { value: ParquetType; icon: any; label: string; desc: string }[] = [
    { value: "solid", icon: Package, label: t.solid, desc: t.solidDesc },
    { value: "engineering2", icon: Box, label: t.engineering2, desc: t.engineering2Desc },
    { value: "engineering3", icon: Box, label: t.engineering3, desc: t.engineering3Desc },
  ]

  return (
    <div>
      <h3 className="text-xl font-semibold mb-6">{t.chooseParquetType}</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {options.map((option) => {
          const Icon = option.icon
          return (
            <Card
              key={option.value}
              className={`p-6 cursor-pointer transition-all hover:shadow-lg ${
                value === option.value
                  ? "border-primary border-2 bg-primary/5"
                  : "border-border"
              }`}
              onClick={() => onChange(option.value)}
            >
              <div className="flex flex-col items-center text-center">
                <Icon className="h-12 w-12 mb-4 text-primary" />
                <h4 className="font-semibold mb-2">{option.label}</h4>
                <p className="text-sm text-muted-foreground">{option.desc}</p>
                {value === option.value && (
                  <Check className="h-6 w-6 text-primary mt-4" />
                )}
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

function StepPattern({
  value,
  onChange,
}: {
  value: PatternType | null
  onChange: (value: PatternType) => void
}) {
  const { t } = useLanguage()

  const options: { value: PatternType; icon: any; label: string; desc: string }[] = [
    { value: "straight", icon: Grid3x3, label: t.straightPlank, desc: t.straightPlankDesc },
    { value: "herringbone", icon: ChevronRight, label: t.herringbone, desc: t.herringboneDesc },
    { value: "chevron", icon: ChevronRight, label: t.chevron, desc: t.chevronDesc },
  ]

  return (
    <div>
      <h3 className="text-xl font-semibold mb-6">{t.choosePattern}</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {options.map((option) => {
          const Icon = option.icon
          return (
            <Card
              key={option.value}
              className={`p-6 cursor-pointer transition-all hover:shadow-lg ${
                value === option.value
                  ? "border-primary border-2 bg-primary/5"
                  : "border-border"
              }`}
              onClick={() => onChange(option.value)}
            >
              <div className="flex flex-col items-center text-center">
                <Icon className="h-12 w-12 mb-4 text-primary" />
                <h4 className="font-semibold mb-2">{option.label}</h4>
                <p className="text-sm text-muted-foreground">{option.desc}</p>
                {value === option.value && (
                  <Check className="h-6 w-6 text-primary mt-4" />
                )}
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

function StepSize({
  value,
  onChange,
}: {
  value: string | null
  onChange: (value: string) => void
}) {
  const { t } = useLanguage()

  return (
    <div>
      <h3 className="text-xl font-semibold mb-6">{t.chooseSize}</h3>
      <p className="text-muted-foreground mb-6">{t.selectSize}</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PARQUET_SIZES.map((size) => (
          <Card
            key={size.id}
            className={`p-6 cursor-pointer transition-all hover:shadow-lg ${
              value === size.id
                ? "border-primary border-2 bg-primary/5"
                : "border-border"
            }`}
            onClick={() => onChange(size.id)}
          >
            <div className="flex items-center justify-between">
              <div>
                <Ruler className="h-8 w-8 mb-2 text-primary" />
                <h4 className="font-semibold mb-1">{size.label}</h4>
                <p className="text-sm text-muted-foreground">
                  {size.width} x {size.length} x {size.thickness}mm
                </p>
              </div>
              {value === size.id && (
                <Check className="h-6 w-6 text-primary" />
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

function StepKnots({
  value,
  onChange,
}: {
  value: KnotCategory | null
  onChange: (value: KnotCategory) => void
}) {
  const { t } = useLanguage()

  const options: { value: KnotCategory; label: string; desc: string }[] = [
    { value: "without", label: t.withoutKnots, desc: t.withoutKnotsDesc },
    { value: "some", label: t.someKnots, desc: t.someKnotsDesc },
    { value: "with", label: t.withKnots, desc: t.withKnotsDesc },
  ]

  return (
    <div>
      <h3 className="text-xl font-semibold mb-6">{t.chooseKnots}</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {options.map((option) => (
          <Card
            key={option.value}
            className={`p-6 cursor-pointer transition-all hover:shadow-lg ${
              value === option.value
                ? "border-primary border-2 bg-primary/5"
                : "border-border"
            }`}
            onClick={() => onChange(option.value)}
          >
            <div className="flex flex-col items-center text-center">
              <Circle className="h-12 w-12 mb-4 text-primary" />
              <h4 className="font-semibold mb-2">{option.label}</h4>
              <p className="text-sm text-muted-foreground">{option.desc}</p>
              {value === option.value && (
                <Check className="h-6 w-6 text-primary mt-4" />
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

function StepFinish({
  value,
  onChange,
}: {
  value: FinishType | null
  onChange: (value: FinishType) => void
}) {
  const { t } = useLanguage()

  const options: { value: FinishType; label: string; desc: string }[] = [
    { value: "raw", label: t.raw, desc: t.rawDesc },
    { value: "varnished", label: t.varnished, desc: t.varnishedDesc },
    { value: "oiled", label: t.oiled, desc: t.oiledDesc },
  ]

  return (
    <div>
      <h3 className="text-xl font-semibold mb-6">{t.chooseFinish}</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {options.map((option) => (
          <Card
            key={option.value}
            className={`p-6 cursor-pointer transition-all hover:shadow-lg ${
              value === option.value
                ? "border-primary border-2 bg-primary/5"
                : "border-border"
            }`}
            onClick={() => onChange(option.value)}
          >
            <div className="flex flex-col items-center text-center">
              <Paintbrush className="h-12 w-12 mb-4 text-primary" />
              <h4 className="font-semibold mb-2">{option.label}</h4>
              <p className="text-sm text-muted-foreground">{option.desc}</p>
              {value === option.value && (
                <Check className="h-6 w-6 text-primary mt-4" />
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

function StepBevel({
  value,
  onChange,
}: {
  value: BevelType | null
  onChange: (value: BevelType) => void
}) {
  const { t } = useLanguage()

  const options: { value: BevelType; label: string; desc: string }[] = [
    { value: "4v", label: t.bevel4v, desc: t.bevel4vDesc },
    { value: "without", label: t.withoutBevel, desc: t.withoutBevelDesc },
  ]

  return (
    <div>
      <h3 className="text-xl font-semibold mb-6">{t.chooseBevel}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {options.map((option) => (
          <Card
            key={option.value}
            className={`p-6 cursor-pointer transition-all hover:shadow-lg ${
              value === option.value
                ? "border-primary border-2 bg-primary/5"
                : "border-border"
            }`}
            onClick={() => onChange(option.value)}
          >
            <div className="flex flex-col items-center text-center">
              <Box className="h-12 w-12 mb-4 text-primary" />
              <h4 className="font-semibold mb-2">{option.label}</h4>
              <p className="text-sm text-muted-foreground">{option.desc}</p>
              {value === option.value && (
                <Check className="h-6 w-6 text-primary mt-4" />
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

function StepBrushing({
  value,
  onChange,
}: {
  value: BrushingType | null
  onChange: (value: BrushingType) => void
}) {
  const { t } = useLanguage()

  const options: { value: BrushingType; label: string; desc: string }[] = [
    { value: "brushed", label: t.brushed, desc: t.brushedDesc },
    { value: "without", label: t.withoutBrushed, desc: t.withoutBrushedDesc },
  ]

  return (
    <div>
      <h3 className="text-xl font-semibold mb-6">{t.chooseBrushing}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {options.map((option) => (
          <Card
            key={option.value}
            className={`p-6 cursor-pointer transition-all hover:shadow-lg ${
              value === option.value
                ? "border-primary border-2 bg-primary/5"
                : "border-border"
            }`}
            onClick={() => onChange(option.value)}
          >
            <div className="flex flex-col items-center text-center">
              <Waves className="h-12 w-12 mb-4 text-primary" />
              <h4 className="font-semibold mb-2">{option.label}</h4>
              <p className="text-sm text-muted-foreground">{option.desc}</p>
              {value === option.value && (
                <Check className="h-6 w-6 text-primary mt-4" />
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

function StepContact({
  value,
  onChange,
}: {
  value: { name: string; email: string; phone: string }
  onChange: (value: { name: string; email: string; phone: string }) => void
}) {
  const { t } = useLanguage()

  return (
    <div>
      <h3 className="text-xl font-semibold mb-6">{t.contactInformation}</h3>
      <p className="text-muted-foreground mb-6">{t.contactDesc}</p>
      <Card className="p-6">
        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              {t.yourName} ({t.optional})
            </Label>
            <Input
              id="name"
              type="text"
              placeholder={t.namePlaceholder}
              value={value.name}
              onChange={(e) => onChange({ ...value, name: e.target.value })}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              {t.yourEmail} <span className="text-destructive">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              placeholder={t.emailPlaceholder}
              value={value.email}
              onChange={(e) => onChange({ ...value, email: e.target.value })}
              className="w-full"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone" className="flex items-center gap-2">
              <Phone className="h-4 w-4" />
              {t.yourPhone} <span className="text-destructive">*</span>
            </Label>
            <Input
              id="phone"
              type="tel"
              placeholder={t.phonePlaceholder}
              value={value.phone}
              onChange={(e) => onChange({ ...value, phone: e.target.value })}
              className="w-full"
              required
            />
          </div>

          <div className="bg-muted p-4 rounded-lg">
            <p className="text-sm text-muted-foreground">
              <span className="text-destructive">*</span> {t.requiredField}
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}

function StepSummary({ 
  config,
  contactInfo 
}: { 
  config: ParquetConfiguration
  contactInfo: { name: string; email: string; phone: string }
}) {
  const { t } = useLanguage()

  const getTypeLabel = (type: ParquetType | null) => {
    if (!type) return "-"
    return type === "solid" ? t.solid : type === "engineering2" ? t.engineering2 : t.engineering3
  }

  const getPatternLabel = (pattern: PatternType | null) => {
    if (!pattern) return "-"
    return pattern === "straight" ? t.straightPlank : pattern === "herringbone" ? t.herringbone : t.chevron
  }

  const getSizeLabel = (sizeId: string | null) => {
    if (!sizeId) return "-"
    const size = PARQUET_SIZES.find((s) => s.id === sizeId)
    return size ? size.label : "-"
  }

  const getKnotsLabel = (knots: KnotCategory | null) => {
    if (!knots) return "-"
    return knots === "without" ? t.withoutKnots : knots === "some" ? t.someKnots : t.withKnots
  }

  const getFinishLabel = (finish: FinishType | null) => {
    if (!finish) return "-"
    return finish === "raw" ? t.raw : finish === "varnished" ? t.varnished : t.oiled
  }

  const getBevelLabel = (bevel: BevelType | null) => {
    if (!bevel) return "-"
    return bevel === "4v" ? t.bevel4v : t.withoutBevel
  }

  const getBrushingLabel = (brushing: BrushingType | null) => {
    if (!brushing) return "-"
    return brushing === "brushed" ? t.brushed : t.withoutBrushed
  }

  return (
    <div>
      <h3 className="text-xl font-semibold mb-6">{t.configurationSummary}</h3>
      
      <div className="space-y-6">
        <Card className="p-6">
          <h4 className="font-semibold mb-4 text-lg">{t.yourConfiguration}</h4>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">{t.type}:</span>
              <span className="font-medium">{getTypeLabel(config.type)}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">{t.pattern}:</span>
              <span className="font-medium">{getPatternLabel(config.pattern)}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">{t.size}:</span>
              <span className="font-medium">{getSizeLabel(config.size)}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">{t.knots}:</span>
              <span className="font-medium">{getKnotsLabel(config.knotCategory)}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">{t.finish}:</span>
              <span className="font-medium">{getFinishLabel(config.finish)}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">{t.bevel}:</span>
              <span className="font-medium">{getBevelLabel(config.bevel)}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-muted-foreground">{t.brushing}:</span>
              <span className="font-medium">{getBrushingLabel(config.brushing)}</span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h4 className="font-semibold mb-4 text-lg flex items-center gap-2">
            <User className="h-5 w-5" />
            {t.contactInformation}
          </h4>
          <div className="space-y-3">
            {contactInfo.name && (
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">{t.name}:</span>
                <span className="font-medium">{contactInfo.name}</span>
              </div>
            )}
            {contactInfo.email && (
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">{t.email}:</span>
                <span className="font-medium">{contactInfo.email}</span>
              </div>
            )}
            {contactInfo.phone && (
              <div className="flex justify-between py-2">
                <span className="text-muted-foreground">{t.phone}:</span>
                <span className="font-medium">{contactInfo.phone}</span>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
