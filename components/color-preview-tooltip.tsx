"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"

interface ColorPreviewTooltipProps {
  colorName: string
  imageUrl: string
  children: React.ReactNode
}

export function ColorPreviewTooltip({ colorName, imageUrl, children }: ColorPreviewTooltipProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [imageError, setImageError] = useState(false)

  return (
    <div
      className="relative z-auto"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {children}
      
      {/* Tooltip - Opens to the LEFT */}
      {isHovered && (
        <div className="fixed md:absolute right-full mr-3 top-1/2 -translate-y-1/2 z-[9999] pointer-events-none animate-in fade-in slide-in-from-right-2 duration-200">
          <Card className="w-72 sm:w-80 bg-card border-2 border-primary/20 shadow-2xl overflow-hidden backdrop-blur-sm">
            {/* Header */}
            <div className="bg-gradient-to-r from-amber-500/10 to-amber-600/10 px-4 py-3 border-b border-border">
              <h3 className="text-base sm:text-lg font-bold text-foreground truncate">{colorName}</h3>
            </div>
            
            {/* Image */}
            <div className="relative w-full aspect-[4/3] bg-muted">
              {!imageError ? (
                <img
                  src={imageUrl}
                  alt={colorName}
                  className="w-full h-full object-cover"
                  onError={() => setImageError(true)}
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  <div className="text-center p-4">
                    <div className="text-4xl mb-2">🎨</div>
                    <p className="text-sm">Preview not available</p>
                  </div>
                </div>
              )}
            </div>
            
            {/* Footer */}
            <div className="px-4 py-2.5 bg-muted/30 text-center">
              <p className="text-xs text-muted-foreground">
                Material preview
              </p>
            </div>
          </Card>
          
          {/* Arrow pointing RIGHT */}
          <div className="absolute left-full top-1/2 -translate-y-1/2 ml-[-1px]">
            <div className="w-0 h-0 border-t-8 border-t-transparent border-b-8 border-b-transparent border-l-8 border-l-border"></div>
            <div className="absolute top-1/2 -translate-y-1/2 left-0 ml-[-1px] w-0 h-0 border-t-[7px] border-t-transparent border-b-[7px] border-b-transparent border-l-[7px] border-l-card"></div>
          </div>
        </div>
      )}
    </div>
  )
}
