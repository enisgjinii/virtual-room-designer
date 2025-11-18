import priceList from "@/price-list.json"

export interface FlooringConfig {
  mode?: "solid" | "engineering"
  pattern?: string | null
  dimensions?: string | null
  knotCategory?: string | null
  finish?: string | null
  finishVariant?: string | null
  bevel?: string | null
  brushing?: string | null
}

export interface PriceBreakdown {
  base: number
  brushingExtra: number
  bevelExtra: number
  finalPricePerM2: number
  vatInclusivePricePerM2: number
  finalPrice: number
  totalPrice: number
}

// Calculate base price for a given configuration
export function calculateBasePrice(config: FlooringConfig): number {
  const { mode, dimensions, knotCategory, finish, finishVariant } = config

  if (!mode || !dimensions || !knotCategory || !finish) {
    return 0
  }

  // Determine product type based on mode
  const productType = mode === "solid" ? "oak_floorboard" : "oak_floorboard_prestige"

  // Map dimensions to price list format
  let dimensionKey = ""
  if (dimensions) {
    const dimStr = dimensions.toString().trim()
    let width = 0

    if (dimStr.includes("×")) {
      width = parseInt(dimStr.split("×")[0].trim())
    } else {
      width = parseInt(dimStr.replace(/[^\d]/g, ""))
    }

    if (mode === "solid") {
      if (width === 100) dimensionKey = "100"
      else if (width === 120) dimensionKey = "120"
      else if (width === 140) dimensionKey = "140"
      else if (width === 150) dimensionKey = "150"
      else if (width === 180) dimensionKey = "180"
    } else {
      if (width === 70) dimensionKey = "70 x 2200-4000"
      else if (width === 90) dimensionKey = "90 x 2200-4000" 
      else if (width === 120) dimensionKey = "120 x 2200-4000"
      else if (width === 140) dimensionKey = "140 x 2200-4000"
      else if (width === 150) dimensionKey = "150 x 800-2600"
      else if (width === 180) dimensionKey = "180 x 800-2600"
    }
  }

  // Map knot category
  let gradeKey = ""
  if (knotCategory === "without") gradeKey = "Without knots"
  else if (knotCategory === "some") gradeKey = "Some knots"
  else if (knotCategory === "with") gradeKey = "With knots"

  // Map finish
  let finishKey = ""
  const fv = (finishVariant || "").toString().toLowerCase()
  if (finish === "raw" || finish === "unfinished") {
    finishKey = "brut_16mm"
  } else if (finish === "varnished") {
    if (fv.includes("natural")) finishKey = "varnish_transparent"
    else finishKey = "varnish_colored"
  } else if (finish === "oiled") {
    if (fv.includes("natural")) finishKey = "oil_transparent"
    else finishKey = "oil_colored"
  }

  try {
    const product = priceList.price_list.products[productType]
    const dimensionEntry = product.find((d: any) => d.dimensions === dimensionKey)
    if (dimensionEntry) {
      const gradeEntry = dimensionEntry.grades.find((g: any) => g.grade === gradeKey)
      if (gradeEntry) {
        const mappedPrice = (gradeEntry as any)[finishKey as keyof typeof gradeEntry] ?? (gradeEntry as any)["brut_16mm"]
        if (typeof mappedPrice === "number") {
          return mappedPrice
        }
      }
    }
  } catch (error) {
    console.warn("Price calculation error:", error)
  }

  return 0
}

// Calculate extra charges for bevel and brushing
export function calculateExtraCharges(bevel?: string | null, brushing?: string | null, finishVariant?: string | null): { bevelExtra: number; brushingExtra: number } {
  let bevelExtra = 0
  let brushingExtra = 0

  try {
    // Add 2€ for bevel if selected
    if (bevel === "4v") {
      bevelExtra = 2
    }

    // 'Topaz' and 'Karamel' included brushing; other variants require +2 €/m² if brushing selected
    const fv = (finishVariant || "").toString().toLowerCase()
    const brushingIncluded = fv.includes("topaz") || fv.includes("karamel") || fv.includes("carmel")
    if (brushing === "brushed" && !brushingIncluded) {
      brushingExtra = 2
    }
  } catch (e) {
    // ignore
  }

  return { bevelExtra, brushingExtra }
}

// Get price for a specific option type
export function getOptionPrice(optionType: "pattern" | "dimensions" | "knotCategory" | "finish" | "bevel" | "brushing", 
                                optionValue: string, 
                                baseConfig: FlooringConfig): number {
  const config = { ...baseConfig, [optionType]: optionValue }
  
  if (optionType === "bevel" || optionType === "brushing") {
    const { bevelExtra, brushingExtra } = calculateExtraCharges(
      optionType === "bevel" ? optionValue : baseConfig.bevel,
      optionType === "brushing" ? optionValue : baseConfig.brushing,
      baseConfig.finishVariant
    )
    return optionType === "bevel" ? bevelExtra : brushingExtra
  }
  
  return calculateBasePrice(config)
}

// Format price for display
export function formatPrice(price: number): string {
  return price === 0 ? "0.00 €" : `${price.toLocaleString()} €`
}
