"use client"

import { useState } from "react"
import Image from 'next/image'
import { blurFor } from '@/lib/blur-utils'
import { Card } from "@/components/ui/card"
import { useLanguage } from "@/lib/language-context"

interface ColorPreviewTooltipProps {
  colorName: string
  imageUrl: string
  children: React.ReactNode
}

export function ColorPreviewTooltip({ colorName, imageUrl, children }: ColorPreviewTooltipProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [imageError, setImageError] = useState(false)
  const { t } = useLanguage()

  return (
    <div
      className="relative z-auto"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {children}
      
      {/* Tooltip - Opens ABOVE */}
      {isHovered && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-[9999] pointer-events-none animate-in fade-in slide-in-from-bottom-2 duration-150">
          <div className="bg-card border border-border shadow-xl rounded-lg overflow-hidden">
            {/* Image */}
            <div className="relative w-40 aspect-square bg-muted">
              {!imageError ? (
                <Image
                  src={imageUrl}
                  alt={colorName}
                  className="w-full h-full object-cover"
                  onError={() => setImageError(true)}
                  width={160}
                  height={160}
                  placeholder={blurFor(imageUrl) ? 'blur' : undefined}
                  blurDataURL={blurFor(imageUrl)}
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  <div className="text-center p-2">
                    <div className="text-3xl mb-1">🎨</div>
                    <p className="text-xs">{t.noPreview}</p>
                  </div>
                </div>
              )}
            </div>
            
            {/* Text below image */}
            <div className="px-3 py-2 bg-card">
              <p className="text-xs italic text-center text-muted-foreground truncate">{colorName}</p>
            </div>
          </div>
          
          {/* Arrow pointing DOWN */}
          <div className="absolute top-full left-1/2 -translate-x-1/2 mt-[-1px]">
            <div className="w-0 h-0 border-l-6 border-l-transparent border-r-6 border-r-transparent border-t-6 border-t-border"></div>
            <div className="absolute left-1/2 -translate-x-1/2 top-0 mt-[-1px] w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[5px] border-t-card"></div>
          </div>
        </div>
      )}
    </div>
  )
}
