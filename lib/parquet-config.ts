export type ParquetType = "solid" | "engineering2" | "engineering3"
export type PatternType = "straight" | "herringbone" | "chevron"
export type KnotCategory = "without" | "some" | "with"
export type FinishType = "raw" | "varnished" | "oiled"
export type BevelType = "4v" | "without"
export type BrushingType = "brushed" | "without"

export interface ParquetSize {
  id: string
  width: number
  length: number
  thickness: number
  label: string
}

export interface ParquetConfiguration {
  type: ParquetType | null
  pattern: PatternType | null
  size: string | null
  knotCategory: KnotCategory | null
  finish: FinishType | null
  bevel: BevelType | null
  brushing: BrushingType | null
}

export const PARQUET_SIZES: ParquetSize[] = [
  { id: "small", width: 90, length: 600, thickness: 14, label: "90 x 600 x 14mm" },
  { id: "medium", width: 120, length: 800, thickness: 15, label: "120 x 800 x 15mm" },
  { id: "large", width: 140, length: 1000, thickness: 15, label: "140 x 1000 x 15mm" },
  { id: "xlarge", width: 180, length: 1200, thickness: 18, label: "180 x 1200 x 18mm" },
  { id: "xxlarge", width: 220, length: 1500, thickness: 20, label: "220 x 1500 x 20mm" },
]

export const CONFIGURATOR_STEPS = [
  "type",
  "pattern",
  "size",
  "knots",
  "finish",
  "bevel",
  "brushing",
  "contact",
  "summary",
] as const

export type ConfiguratorStep = typeof CONFIGURATOR_STEPS[number]
