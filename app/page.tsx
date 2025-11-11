"use client"

import RoomVisualizer from "@/components/room-visualizer"
import { LanguageProvider } from "@/lib/language-context"

export default function Page() {
  return (
    <LanguageProvider>
      <RoomVisualizer />
    </LanguageProvider>
  )
}
