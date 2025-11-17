import { FlooringConfig, getOptionPrice, formatPrice } from "@/lib/price-calculator"

interface PriceBadgeProps {
  optionType: "pattern" | "dimensions" | "knotCategory" | "finish" | "bevel" | "brushing"
  optionValue: string
  baseConfig: FlooringConfig
  showExtra?: boolean
}

export default function PriceBadge({ optionType, optionValue, baseConfig, showExtra = false }: PriceBadgeProps) {
  const price = getOptionPrice(optionType, optionValue, baseConfig)
  
  // Don't show badge if price is 0 or invalid
  if (price <= 0) {
    return null
  }

  const isExtraCharge = optionType === "bevel" || optionType === "brushing"
  const displayPrice = isExtraCharge && showExtra ? `+${formatPrice(price)}` : formatPrice(price)

  return (
    <div className="absolute top-1 right-1 bg-amber-500 text-white text-[10px] px-1.5 py-0.5 rounded-md font-semibold shadow-sm z-10">
      {displayPrice}
    </div>
  )
}
