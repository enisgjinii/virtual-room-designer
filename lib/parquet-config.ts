export type ParquetType = "solid" | "engineering"
export type PatternType = "straight" | "herringbone" | "chevron"
export type KnotCategory = "without" | "some" | "with"
export type FinishType = "raw" | "varnished" | "oiled"
export type FinishColor = string
export type BevelType = "4v" | "without"
export type BrushingType = "brushed" | "without"

export interface DimensionOption {
  width: number
  lengths: number[]
}

export interface ParquetConfiguration {
  type: ParquetType | null
  pattern: PatternType | null
  width: number | null
  length: number | null
  knotCategory: KnotCategory | null
  finish: FinishType | null
  finishColor: FinishColor | null
  bevel: BevelType | null
  brushing: BrushingType | null
}

// Solid Flooring Dimensions
export const SOLID_STRAIGHT_DIMENSIONS: DimensionOption[] = [
  { width: 100, lengths: [400, 500, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000] },
  { width: 120, lengths: [600, 800, 1000, 1200, 1400, 1600, 1800, 2000] },
  { width: 150, lengths: [600, 800, 1000, 1200, 1400, 1600, 1800, 2000] },
  { width: 180, lengths: [800, 1000, 1200, 1400, 1600, 1800, 2000, 2200, 2400, 2600] },
]

export const SOLID_HERRINGBONE_DIMENSIONS: DimensionOption[] = [
  { width: 70, lengths: [300, 350, 420, 500, 600, 800, 1000, 1200] },
  { width: 100, lengths: [400, 500, 600, 800, 1000] },
  { width: 120, lengths: [400, 500, 600, 800, 1000] },
  { width: 150, lengths: [500, 600, 800, 1000] },
]

export const SOLID_CHEVRON_DIMENSIONS: DimensionOption[] = [
  { width: 70, lengths: [430, 530, 730] },
  { width: 100, lengths: [500, 600, 700, 900] },
  { width: 120, lengths: [480, 580, 680, 880] },
  { width: 150, lengths: [650, 850] },
]

// Engineering Flooring Dimensions
export const ENGINEERING_STRAIGHT_DIMENSIONS: DimensionOption[] = [
  { width: 120, lengths: [1200] },
  { width: 150, lengths: [1330, 1800] },
  { width: 190, lengths: [1800, 2000] },
]

export const ENGINEERING_HERRINGBONE_DIMENSIONS: DimensionOption[] = [
  { width: 70, lengths: [490] },
  { width: 100, lengths: [600] },
  { width: 120, lengths: [600] },
]

export const ENGINEERING_CHEVRON_DIMENSIONS: DimensionOption[] = [
  { width: 70, lengths: [410] },
  { width: 100, lengths: [480] },
  { width: 120, lengths: [600] },
]

// Finish Colors
export const SOLID_FINISH_COLORS = {
  raw: [],
  varnished: ["Natural Varnish Mat", "Atacama", "Alabaster", "Karamel"],
  oiled: ["Natural Oil Mat", "Atacama", "Alabaster", "Karamel"],
}

export const ENGINEERING_FINISH_COLORS = {
  raw: [],
  varnished: ["White", "Crema", "Nugat Dark", "Nugat", "Honey", "Honey Dark", "Avanti", "Vulcano"],
  oiled: ["White", "Crema", "Nugat Dark", "Nugat", "Honey", "Honey Dark", "Avanti", "Vulcano"],
}

export const CONFIGURATOR_STEPS = [
  "type",
  "pattern",
  "dimensions",
  "knots",
  "finish",
  "bevel",
  "brushing",
  "contact",
  "summary",
] as const

export type ConfiguratorStep = (typeof CONFIGURATOR_STEPS)[number]
