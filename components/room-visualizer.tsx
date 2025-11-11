"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Camera, RotateCcw, Share2, ZoomIn, Grid3x3, Code2, ChevronRight, Shuffle } from "lucide-react"
import { useLanguage } from "@/lib/language-context"
import { LanguageSelector } from "@/components/language-selector"

type FlooringOption = {
  id: string
  nameKey: "oak" | "walnut" | "ash"
  color: string
  code: string
  dimensions: string
  featureKey: "waterResistant" | "scratchResistant" | "matteFinish"
}

const flooringOptions: FlooringOption[] = [
  {
    id: "oak",
    nameKey: "oak",
    color: "#C4B5A0",
    code: "CAPTURE | SIG4763",
    dimensions: "1380 x 212 mm",
    featureKey: "waterResistant",
  },
  {
    id: "walnut",
    nameKey: "walnut",
    color: "#6B5448",
    code: "CAPTURE | SIG4891",
    dimensions: "1380 x 212 mm",
    featureKey: "scratchResistant",
  },
  {
    id: "ash",
    nameKey: "ash",
    color: "#E5DDD1",
    code: "ELITE | SIG5123",
    dimensions: "1380 x 212 mm",
    featureKey: "matteFinish",
  },
]

export default function RoomVisualizer() {
  const { t } = useLanguage()
  const [selectedFlooring, setSelectedFlooring] = useState<FlooringOption>(flooringOptions[0])
  const [selectedRoom, setSelectedRoom] = useState<"livingRoom" | "bedroom" | "kitchen" | "bathroom">("livingRoom")

  return (
  <div className="flex h-screen bg-background relative">
  {/* Left Sidebar (overlay) */}
  <div className="absolute top-6 left-6 z-30 w-64 bg-card border border-border rounded-lg shadow-lg flex flex-col overflow-hidden">
        {/* Upload Section */}
        <Button className="h-14 rounded-none border-0 bg-primary text-primary-foreground hover:bg-primary/90 justify-start px-4 text-sm">
          <Camera className="mr-2 h-4 w-4" />
          {t.uploadRoom}
          <ChevronRight className="ml-auto h-4 w-4" />
        </Button>

        {/* Floor Selection */}
        <button
          className="h-14 border-b border-border hover:bg-accent transition-colors flex items-center px-4 text-left"
          onClick={() => {
            const currentIndex = flooringOptions.findIndex((f) => f.id === selectedFlooring.id)
            const nextIndex = (currentIndex + 1) % flooringOptions.length
            setSelectedFlooring(flooringOptions[nextIndex])
          }}
        >
          <Shuffle className="mr-2 h-4 w-4 text-primary" />
          <div className="flex-1">
            <div className="text-sm font-medium">{t.chooseFloor}</div>
            <div className="text-xs text-muted-foreground">{t.floorings[selectedFlooring.nameKey]}</div>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>

        {/* Room Selection */}
        <button className="h-14 border-b border-border hover:bg-accent transition-colors flex items-center px-4 text-left">
          <Grid3x3 className="mr-2 h-4 w-4 text-primary" />
          <div className="flex-1">
            <div className="text-sm font-medium">{t.chooseRoom}</div>
            <div className="text-xs text-muted-foreground">{t[selectedRoom]}</div>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>

  {/* Main Viewer */}
  <div className="flex-1 relative min-h-0 flex flex-col">
        {/* Toolbar */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10 flex gap-2 bg-card rounded-lg shadow-lg p-2 border border-border">
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <Share2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <Grid3x3 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <Code2 className="h-4 w-4" />
          </Button>
          <div className="h-6 w-px bg-border" />
          <LanguageSelector />
        </div>

        {/* Room Image with Floor Color Overlay */}
        <div
          className="flex-1 relative overflow-hidden"
          style={{
            backgroundImage: "url(/room.jpeg)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {/* Floor color overlay simulation */}
          <div
            className="absolute inset-0 pointer-events-none mix-blend-multiply opacity-20"
            style={{ backgroundColor: selectedFlooring.color }}
          />

          {/* Floating Action Button */}
          <button className="absolute bottom-8 left-1/2 -translate-x-1/2 h-16 w-16 bg-card rounded-full shadow-xl flex items-center justify-center hover:scale-105 transition-transform border-2 border-primary">
            <Shuffle className="h-6 w-6 text-primary" />
          </button>
        </div>
      </div>

  {/* Right Sidebar - Product Details (overlay) */}
  <div className="absolute top-6 right-6 z-30 w-72 bg-card border border-border p-4 flex flex-col gap-4 rounded-lg shadow-lg overflow-hidden max-h-[calc(100vh-48px)]">
        {/* Color Swatch */}
        <div className="flex flex-col items-center gap-2">
          <div
            className="w-24 h-24 rounded-full shadow-lg border-4 border-border"
            style={{ backgroundColor: selectedFlooring.color }}
          />
          <h2 className="text-base font-medium text-center">{t.floorings[selectedFlooring.nameKey]}</h2>
        </div>

        {/* Product Details */}
        <Card className="p-3 space-y-2 bg-muted/50">
          <div className="text-xs font-medium text-muted-foreground">
            {t.laminate} - {selectedFlooring.code}
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Grid3x3 className="h-4 w-4 text-muted-foreground" />
            <span>{selectedFlooring.dimensions}</span>
          </div>

          <div className="flex items-start gap-2 text-sm">
            <svg
              className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            <span className="text-xs leading-relaxed">{t[selectedFlooring.featureKey]}</span>
          </div>
        </Card>

        {/* CTA Button */}
        <Button
          variant="outline"
          className="w-full border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground font-medium bg-transparent"
        >
          {t.moreInfo}
        </Button>

  {/* Floor Options */}
  <div className="flex-1 overflow-auto">
          <h3 className="text-sm font-medium mb-3">{t.otherOptions}</h3>
          <div className="space-y-2">
            {flooringOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => setSelectedFlooring(option)}
                className={`w-full p-3 rounded-lg border-2 transition-all text-left ${
                  selectedFlooring.id === option.id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full border-2 border-border flex-shrink-0"
                    style={{ backgroundColor: option.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{t.floorings[option.nameKey]}</div>
                    <div className="text-xs text-muted-foreground truncate">{option.code.split("|")[1]?.trim()}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Bottom nav (dots/arrows) */}
        <div className="mt-2 border-t border-border pt-3 flex items-center justify-center gap-6">
          <button className="p-2 text-muted-foreground">
            <ChevronRight className="h-5 w-5 transform -rotate-180" />
          </button>
          <div className="h-6 w-px bg-border" />
          <button className="p-2 text-muted-foreground">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  )
}
