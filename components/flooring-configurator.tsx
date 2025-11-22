// Cleaned single-file implementation
"use client"

import React, { useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import blurDataMap from '@/lib/blur-data.json'
import { blurFor } from '@/lib/blur-utils'
import PriceBadge from "@/components/price-badge"
import { FlooringConfig } from "@/lib/price-calculator"

type Mode = "solid" | "engineering"

export default function FlooringConfigurator({ onClose, onApply, inline = false }: { onClose?: () => void; onApply?: (result: any) => void; inline?: boolean }) {
	const [mode, setMode] = useState<Mode | null>(null)
	const [pattern, setPattern] = useState<string | null>(null)
	const [dimensions, setDimensions] = useState<string | null>(null)
	const [knotCategory, setKnotCategory] = useState<string | null>(null)
	const [finish, setFinish] = useState<string | null>(null)
	const [finishVariant, setFinishVariant] = useState<string | null>(null)
	const [bevel, setBevel] = useState<string | null>(null)
	const [brushing, setBrushing] = useState<string | null>(null)
	const [rulerPosition, setRulerPosition] = useState<number>(120) // Default position at 120mm
	
	// Refs for auto-scrolling
	const patternRef = React.useRef<HTMLDivElement>(null)
	const dimensionsRef = React.useRef<HTMLDivElement>(null)
	const knotsRef = React.useRef<HTMLDivElement>(null)
	const finishRef = React.useRef<HTMLDivElement>(null)
	const bevelRef = React.useRef<HTMLDivElement>(null)
	const brushingRef = React.useRef<HTMLDivElement>(null)
	
	// Auto-scroll when sections appear
	React.useEffect(() => {
		if (mode && patternRef.current) {
			setTimeout(() => patternRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 100)
		}
	}, [mode])
	
	React.useEffect(() => {
		if (pattern && dimensionsRef.current) {
			setTimeout(() => dimensionsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 100)
		}
	}, [pattern])
	
	React.useEffect(() => {
		if (dimensions && knotsRef.current) {
			setTimeout(() => knotsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 100)
		}
	}, [dimensions])
	
	React.useEffect(() => {
		if (knotCategory && finishRef.current) {
			setTimeout(() => finishRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 100)
		}
	}, [knotCategory])
	
	React.useEffect(() => {
		if (finish && bevelRef.current) {
			setTimeout(() => bevelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 100)
		}
	}, [finish])
	
	React.useEffect(() => {
		if (bevel && brushingRef.current) {
			setTimeout(() => brushingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 100)
		}
	}, [bevel])

	// If inline and onApply is provided, propagate changes immediately so the 3D view updates
	React.useEffect(() => {
		if (inline && onApply && mode) {
			const result = {
				mode,
				pattern,
				dimensions: dimensions ?? (rulerPosition ? `${rulerPosition} mm` : null),
				knotCategory,
				finish,
				finishVariant,
				bevel,
				brushing,
				rulerPosition,
			}
			onApply(result)
		}
	// Intentionally include all related state so changes propagate immediately
	}, [inline, onApply, mode, pattern, dimensions, knotCategory, finish, finishVariant, bevel, brushing, rulerPosition])

	const solidPatterns = ["Straight Plank", "Herringbone", "Chevron"]
	const engineeringPatterns = ["Straight Plank", "Herringbone", "Chevron"]

	const straightPlankDimensionsSolid = [
		{ w: "100 mm", len: "400–2000 mm" },
		{ w: "120 mm", len: "600–2000 mm" },
		{ w: "150 mm", len: "600–2000 mm" },
		{ w: "180 mm", len: "800–2600 mm" },
	]

	const solidHerringbone = [
		{ w: 70, lens: [300, 350, 420, 500, 600, 800, 1000, 1200] },
		{ w: 100, lens: [400, 500, 600, 800, 1000] },
		{ w: 120, lens: [400, 500, 600, 800, 1000] },
		{ w: 150, lens: [500, 600, 800, 1000] },
	]

	const solidChevron = [
		{ w: 70, lens: [430, 530, 730] },
		{ w: 100, lens: [500, 600, 700, 900] },
		{ w: 120, lens: [480, 580, 680, 880] },
		{ w: 150, lens: [650, 850] },
	]

	const engineeringStraight = [
		{ w: 120, lens: [1200] },
		{ w: 150, lens: [1330, 1800] },
		{ w: 190, lens: [1800, 2000] },
	]

	const engineeringHerringbone = [
		{ w: 70, lens: [490] },
		{ w: 100, lens: [600] },
		{ w: 120, lens: [600] },
	]

	const engineeringChevron = [
		{ w: 70, lens: [410] },
		{ w: 100, lens: [480] },
		{ w: 120, lens: [600] },
	]

	const finishesSolid = [
		{ id: "raw", label: "Raw (16 mm)", imageUrl: "/images/materials/brut.png" },
		{ id: "varnished", label: "Varnished (15 mm)", variants: ["Natural Varnish Mat", "Atacama", "Alabaster", "Karamel"], imageUrl: "/images/materials/vernis.png" },
		{ id: "oiled", label: "Oiled (15 mm)", variants: ["Natural Oil Mat", "Atacama", "Alabaster", "Karamel"], imageUrl: "/images/materials/huile.png" },
	]

	const finishesEngineering = [
		{ id: "raw", label: "Raw (Brut)", imageUrl: "/images/materials/brut.png" },
		{ id: "varnished", label: "Varnished (UV Verni)", variants: ["White", "Crema", "Nugat Dark", "Nugat", "Honey", "Honey Dark", "Avanti", "Vulcano"], imageUrl: "/images/materials/vernis.png" },
		{ id: "oiled", label: "Oiled (UV Huilé)", variants: ["White", "Crema", "Nugat Dark", "Nugat", "Honey", "Honey Dark", "Avanti", "Vulcano"], imageUrl: "/images/materials/huile.png" },
	]

	const knotOptions = [
		{ id: "without", label: "Without Knots", description: "Exclusive nœuds ≤ 2 mm", imageUrl: "/images/materials/withoutknots.jpg" },
		{ id: "some", label: "Some Knots", description: "Elegance nœuds ≤ 12–15 mm", imageUrl: "/images/materials/some knots.jpg" },
		{ id: "with", label: "With Knots", description: "Rustic nœuds ≤ 20–25 mm", imageUrl: "/images/materials/with knots.jpg" },
	]

	const bevelOptions = [
		{ id: "4v", label: "4V Bevel" },
		{ id: "without", label: "Without Bevel" },
	]

	const brushingOptions = [
		{ id: "brushed", label: "Brushed" },
		{ id: "without", label: "Without brushed" },
	]

	// Ruler constants for display
	const RULER_VALUES = [100, 120, 150, 180] as const
	const RULER_POS_PERCENTS: Record<number, number> = {
		100: 0,
		120: 25,
		150: 62.5,
		180: 100,
	}

	function resetSteps() {
		setPattern(null)
		setDimensions(null)
		setKnotCategory(null)
		setFinish(null)
		setFinishVariant(null)
		setBevel(null)
		setBrushing(null)
	}

	// Helper: return blurData for a public image path if available
	const getBlur = (src?: string) => blurFor(src)

	function apply() {
		const result = { mode, pattern, dimensions, knotCategory, finish, finishVariant, bevel, brushing }
		onApply?.(result)
		onClose?.()
	}

	// For inline mode, render compact UI like Materials/Colors sections
	if (inline) {
		return (
			<div className="space-y-2.5">
				{/* Construction Type */}
				<div className="space-y-1.5">
					<p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
						<span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">1</span>
						Construction Type
					</p>
					<div className="grid grid-cols-2 gap-2">
						<button
							onClick={() => { setMode("solid"); resetSteps() }}
							className={`p-2 rounded-lg border-2 transition-all duration-300 active:scale-95 ${
								mode === "solid"
									? "bg-amber-500/10 border-amber-500 shadow-md"
									: "bg-background border-border hover:border-amber-500/50"
							}`}
						>
							<div className="aspect-[4/3] mb-1.5 rounded overflow-hidden">
								<Image src="/images/materials/parquet-massif.jpg" alt="Solid" width={160} height={120} className="w-full h-full object-cover" priority placeholder={blurDataMap['/images/materials/parquet-massif.jpg'] ? 'blur' : undefined} blurDataURL={blurDataMap['/images/materials/parquet-massif.jpg']} />
							</div>
							<div className="text-center">
								<div className={`text-xs font-semibold ${
									mode === "solid"
										? "text-amber-700 dark:text-amber-400"
										: "text-foreground"
								}`}>
									Solid
								</div>
							</div>
						</button>
						<button
							onClick={() => { setMode("engineering"); resetSteps() }}
							className={`p-2 rounded-lg border-2 transition-all duration-300 active:scale-95 ${
								mode === "engineering"
									? "bg-amber-500/10 border-amber-500 shadow-md"
									: "bg-background border-border hover:border-amber-500/50"
							}`}
						>
							<div className="aspect-[4/3] mb-1.5 rounded overflow-hidden">
								<Image src="/images/materials/contrecolles.jpg" alt="Engineering" width={160} height={120} className="w-full h-full object-cover" priority placeholder={blurDataMap['/images/materials/contrecolles.jpg'] ? 'blur' : undefined} blurDataURL={blurDataMap['/images/materials/contrecolles.jpg']} />
							</div>
							<div className="text-center">
								<div className={`text-xs font-semibold ${
									mode === "engineering"
										? "text-amber-700 dark:text-amber-400"
										: "text-foreground"
								}`}>
									Engineering
								</div>
							</div>
						</button>
					</div>
				</div>

				{mode && (
					<>
						{/* Pattern */}
						<div ref={patternRef} className="space-y-1.5 animate-in fade-in slide-in-from-top-4 duration-500">
							<p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
								<span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">2</span>
								Pattern
							</p>
							<div className="grid grid-cols-3 gap-2">
								{(mode === "solid" ? solidPatterns : engineeringPatterns).map((p) => {
									const getPatternImage = (pattern: string) => {
										switch (pattern) {
											case "Chevron":
												return "/images/materials/222-DSC06838.jpg";
											case "Herringbone":
												return "/images/materials/238-DSC06805.jpg";
											case "Straight Plank":
												return "/images/materials/125-DSC07025.jpg";
											default:
												return null;
										}
									};

									const patternImage = getPatternImage(p);

									return (
										<button
											key={p}
											onClick={() => setPattern(p)}
											className={`p-1.5 rounded-lg border-2 transition-all duration-300 relative active:scale-95 ${
												pattern === p
													? "bg-amber-500/10 border-amber-500 shadow-md"
													: "bg-background border-border hover:border-amber-500/50"
											}`}
										>
											{patternImage && (
												<div className="aspect-square mb-1 rounded overflow-hidden">
													<Image
														src={patternImage}
														alt={p}
														width={120}
														height={120}
														className="w-full h-full object-cover"
														placeholder={getBlur(patternImage) ? 'blur' : undefined}
														blurDataURL={getBlur(patternImage)}
														loading="lazy"
													/>
												</div>
											)}
											<div className="text-center">
												<div className={`text-[10px] font-semibold leading-tight ${
													pattern === p
														? "text-amber-700 dark:text-amber-400"
														: "text-foreground"
												}`}>
													{p.replace(' Plank', '')}
												</div>
											</div>
										</button>
									);
								})}
							</div>
						</div>

						{/* Dimensions */}
						{pattern && (
							<div ref={dimensionsRef} className="space-y-1.5 animate-in fade-in slide-in-from-top-4 duration-500">
								<p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
									<span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">3</span>
									Width
								</p>
								
								{/* Compact Ruler Display */}
								<div className="bg-gradient-to-br from-amber-50/50 to-amber-100/30 dark:from-amber-950/20 dark:to-amber-900/10 rounded-lg p-2 border border-amber-200/50 dark:border-amber-800/30">
									<div className="flex items-center justify-center mb-1.5">
										<span className="text-base font-bold text-amber-700 dark:text-amber-400">{rulerPosition} mm</span>
									</div>
									
									<div className="relative" style={{ height: '20px' }}>
										{/* Main ruler line with gradient */}
										<div className="h-1 bg-gradient-to-r from-amber-400/30 via-amber-600 to-amber-400/30 rounded-full absolute top-3 left-0 right-0 shadow-sm"></div>
										
										{/* Measurement marks */}
										<div className="absolute top-0 left-0 right-0">
											{RULER_VALUES.map((v) => (
												<div
													key={v}
													className="absolute"
													style={{
														left: `${RULER_POS_PERCENTS[v]}%`,
														transform: 'translateX(-50%)',
													}}
												>
													<span className={`block text-[9px] font-medium mb-0.5 ${
														v === rulerPosition 
															? 'text-amber-700 dark:text-amber-400' 
															: 'text-muted-foreground/60'
													}`}>
														{v}
													</span>
													<div className={`w-0.5 h-3 rounded-full mx-auto ${
														v === rulerPosition 
															? 'bg-amber-600 shadow-md' 
															: 'bg-amber-600/40'
													}`}></div>
												</div>
											))}
										</div>
										
										{/* Highlighted position indicator (circle on the line) */}
										<div
											className="absolute top-2.5"
											style={{
												left: `${RULER_POS_PERCENTS[rulerPosition] ?? 25}%`,
												transform: 'translateX(-50%)'
											}}
										>
											<div className="w-2.5 h-2.5 bg-amber-500 rounded-full shadow-lg border-2 border-white dark:border-gray-900"></div>
										</div>
									</div>
								</div>
								
								<div className="space-y-3">
									{mode === "solid" && pattern && (
										<div className="space-y-3">
											{pattern === "Straight Plank" && (
												<>
													<div className="text-center text-sm font-medium text-muted-foreground mb-3">
														Straight Plank
													</div>
													<div className="grid grid-cols-2 gap-2">
														{straightPlankDimensionsSolid.map((d) => (
															<button
																key={d.w}
																onClick={() => setDimensions(d.w)}
																className={`px-3 py-2.5 rounded-full border-2 transition-all duration-300 text-xs font-medium h-auto relative hover:scale-105 active:scale-95 ${
																	dimensions === d.w
																		? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md scale-105"
																		: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50 hover:shadow-lg"
																}`}
															>
																<PriceBadge 
																	optionType="dimensions" 
																	optionValue={d.w} 
																	baseConfig={{ mode, pattern, dimensions: d.w, knotCategory, finish, finishVariant, bevel, brushing }} 
																/>
																<div className="font-medium">{d.w}</div>
																<div className="text-xs text-muted-foreground">{d.len}</div>
															</button>
														))}
													</div>
												</>
											)}

											{pattern === "Herringbone" && (
												<>
													<div className="text-center text-sm font-medium text-muted-foreground mb-3">
														Herringbone
													</div>
													{solidHerringbone.map((r) => (
														<div key={r.w} className="text-center border rounded-lg p-3 bg-muted/20">
															<div className="font-medium text-sm mb-2">{r.w} mm</div>
															<div className="flex justify-center flex-wrap gap-2 mb-2">
																{r.lens.map((L) => (
																	<button
																		key={L}
																		onClick={() => setDimensions(`${r.w} × ${L} mm`)}
																		className={`px-4 py-2 rounded-full border-2 transition-all duration-300 text-sm font-medium relative hover:scale-105 active:scale-95 ${
																			dimensions === `${r.w} × ${L} mm`
																				? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md scale-105"
																				: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50 hover:shadow-lg"
																		}`}
																	>
																		<PriceBadge 
																			optionType="dimensions" 
																			optionValue={`${r.w} × ${L} mm`} 
																			baseConfig={{ mode, pattern, dimensions: `${r.w} × ${L} mm`, knotCategory, finish, finishVariant, bevel, brushing }} 
																		/>
																		{L} mm
																	</button>
																))}
															</div>
														</div>
													))}
												</>
											)}

											{pattern === "Chevron" && (
												<>
													<div className="text-center text-sm font-medium text-muted-foreground mb-3">
														Chevron
													</div>
													{solidChevron.map((r) => (
														<div key={r.w} className="text-center border rounded-lg p-3 bg-muted/20">
															<div className="font-medium text-sm mb-2">{r.w} mm</div>
															<div className="flex justify-center flex-wrap gap-2 mb-2">
																{r.lens.map((L) => (
																	<button
																		key={L}
																		onClick={() => setDimensions(`${r.w} × ${L} mm`)}
																		className={`px-4 py-2 rounded-full border-2 transition-all duration-200 text-sm font-medium relative ${
																			dimensions === `${r.w} × ${L} mm`
																				? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
																				: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
																		}`}
																	>
																		<PriceBadge 
																			optionType="dimensions" 
																			optionValue={`${r.w} × ${L} mm`} 
																			baseConfig={{ mode, pattern, dimensions: `${r.w} × ${L} mm`, knotCategory, finish, finishVariant, bevel, brushing }} 
																		/>
																		{L} mm
																	</button>
																))}
															</div>
														</div>
													))}
												</>
											)}
										</div>
									)}

									{mode === "engineering" && pattern && (
										<div className="space-y-3">
											{pattern === "Straight Plank" && (
												<>
													<div className="text-center text-sm font-medium text-muted-foreground mb-3">
														Straight Plank (Rainure & Languette)
													</div>
													{engineeringStraight.map((r) => (
														<div key={r.w} className="text-center border rounded-lg p-3 bg-muted/20">
															<div className="font-medium text-sm mb-2">{r.w} mm</div>
															<div className="flex justify-center flex-wrap gap-2 mb-2">
																{r.lens.map((L) => (
																	<button
																		key={L}
																		onClick={() => setDimensions(`${r.w} × ${L} mm`)}
																		className={`px-4 py-2 rounded-full border-2 transition-all duration-200 text-sm font-medium relative ${
																			dimensions === `${r.w} × ${L} mm`
																				? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
																				: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
																		}`}
																	>
																		<PriceBadge 
																			optionType="dimensions" 
																			optionValue={`${r.w} × ${L} mm`} 
																			baseConfig={{ mode, pattern, dimensions: `${r.w} × ${L} mm`, knotCategory, finish, finishVariant, bevel, brushing }} 
																		/>
																		{L} mm
																	</button>
																))}
															</div>
														</div>
													))}
													<div className="text-xs text-muted-foreground text-center mt-2">
														(Toutes les lames sont en chêne 2 plis, support pin, profil rainure & languette standard.)
													</div>
												</>
											)}

											{pattern === "Herringbone" && (
												<>
													<div className="text-center text-sm font-medium text-muted-foreground mb-3">
														Herringbone
													</div>
													{engineeringHerringbone.map((r) => (
														<div key={r.w} className="text-center border rounded-lg p-3 bg-muted/20">
															<div className="font-medium text-sm mb-2">{r.w} mm</div>
															<div className="flex justify-center flex-wrap gap-2 mb-2">
																{r.lens.map((L) => (
																	<button
																		key={L}
																		onClick={() => setDimensions(`${r.w} × ${L} mm`)}
																		className={`px-4 py-2 rounded-full border-2 transition-all duration-200 text-sm font-medium relative ${
																			dimensions === `${r.w} × ${L} mm`
																				? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
																				: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
																		}`}
																	>
																		<PriceBadge 
																			optionType="dimensions" 
																			optionValue={`${r.w} × ${L} mm`} 
																			baseConfig={{ mode, pattern, dimensions: `${r.w} × ${L} mm`, knotCategory, finish, finishVariant, bevel, brushing }} 
																		/>
																		{L} mm
																	</button>
																))}
															</div>
														</div>
													))}
												</>
											)}

											{pattern === "Chevron" && (
												<>
													<div className="text-center text-sm font-medium text-muted-foreground mb-3">
														Chevron
													</div>
													{engineeringChevron.map((r) => (
														<div key={r.w} className="text-center border rounded-lg p-3 bg-muted/20">
															<div className="font-medium text-sm mb-2">{r.w} mm</div>
															<div className="flex justify-center flex-wrap gap-2 mb-2">
																{r.lens.map((L) => (
																	<button
																		key={L}
																		onClick={() => setDimensions(`${r.w} × ${L} mm`)}
																		className={`px-4 py-2 rounded-full border-2 transition-all duration-200 text-sm font-medium relative ${
																			dimensions === `${r.w} × ${L} mm`
																				? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
																				: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
																		}`}
																	>
																		<PriceBadge 
																			optionType="dimensions" 
																			optionValue={`${r.w} × ${L} mm`} 
																			baseConfig={{ mode, pattern, dimensions: `${r.w} × ${L} mm`, knotCategory, finish, finishVariant, bevel, brushing }} 
																		/>
																		{L} mm
																	</button>
																))}
															</div>
														</div>
													))}
												</>
											)}
										</div>
									)}
								</div>
							</div>
						)}

						{/* Knot Category */}
						{pattern && dimensions && (
							<div ref={knotsRef} className="space-y-1.5 animate-in fade-in slide-in-from-top-4 duration-500">
								<p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
									<span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">4</span>
									Knots
								</p>
								<div className="grid grid-cols-3 gap-2">
									{knotOptions.map((k) => (
										<button
											key={k.id}
											onClick={() => setKnotCategory(k.id)}
											className={`flex flex-col items-center gap-1 p-1.5 rounded-lg transition-all duration-300 text-xs font-medium relative active:scale-95 border-2 ${
												knotCategory === k.id
													? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
													: "bg-background border-border hover:border-amber-500/50"
											}`}
										>
											{k.imageUrl && (
												<div className="w-full aspect-[3/4] rounded overflow-hidden bg-muted/20"> 
													<Image src={encodeURI(k.imageUrl)} alt={k.label} width={160} height={200} className="w-full h-full object-cover" placeholder={getBlur(k.imageUrl) ? 'blur' : undefined} blurDataURL={getBlur(k.imageUrl)} loading="lazy" />
												</div>
											)}
											<div className="text-[9px] font-semibold truncate text-center w-full">{k.label.replace(' Knots', '')}</div>
										</button>
									))}
								</div>
							</div>
						)}

						{/* Finish */}
						{pattern && dimensions && knotCategory && (
							<div ref={finishRef} className="space-y-1.5 animate-in fade-in slide-in-from-top-4 duration-500">
								<p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
									<span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">5</span>
									Finish
								</p>
								<div className="grid grid-cols-3 gap-2">
									{(mode === "solid" ? finishesSolid : finishesEngineering).map((f) => (
										<div key={f.id} className="flex flex-col items-center">
											<button
												onClick={() => { setFinish(f.id); setFinishVariant(null) }}
												className={`flex flex-col items-center gap-1 p-1.5 rounded-lg transition-all duration-300 text-xs font-medium w-full relative active:scale-95 border-2 ${
													finish === f.id
														? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
														: "bg-background border-border hover:border-amber-500/50"
												}`}
											>
												{f.imageUrl && (
													<div className="w-full aspect-[3/4] rounded overflow-hidden bg-muted/20">
														<Image src={encodeURI(f.imageUrl)} alt={f.label} width={160} height={200} className="w-full h-full object-cover" placeholder={getBlur(f.imageUrl) ? 'blur' : undefined} blurDataURL={getBlur(f.imageUrl)} loading="lazy" />
													</div>
												)}
												<div className="text-[9px] font-semibold truncate text-center w-full">{f.label.split(' ')[0]}</div>
											</button>

											{f.variants && finish === f.id && (
												<div className="flex gap-1 mt-1.5 flex-wrap justify-center w-full col-span-3">
													{f.variants.map((v: string) => (
														<button
															key={v}
															onClick={() => setFinishVariant(v)}
															className={`px-2 py-0.5 rounded-full text-[9px] border transition-all duration-300 relative active:scale-95 ${
																finishVariant === v
																	? "bg-amber-500 border-amber-500 text-white"
																	: "bg-background border-border hover:border-amber-500/50"
															}`}
														>
															{v}
														</button>
													))}
												</div>
											)}
										</div>
									))}
								</div>
							</div>
						)}

						{/* Bevel */}
						{pattern && dimensions && knotCategory && finish && (
							<div ref={bevelRef} className="space-y-1.5 animate-in fade-in slide-in-from-top-4 duration-500">
								<p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
									<span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">6</span>
									Bevel
								</p>
								<div className="grid grid-cols-2 gap-2">
									{bevelOptions.map((b) => (
										<button
											key={b.id}
											onClick={() => setBevel(b.id)}
											className={`flex flex-col items-center gap-2 p-3 rounded-xl transition-all duration-300 text-xs font-medium w-full relative hover:scale-105 active:scale-95 ${
												bevel === b.id
													? 'bg-amber-500/10 border-2 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md scale-105'
													: 'bg-background border-border hover:border-amber-500/50 hover:bg-muted/50 hover:shadow-lg'
											}`}>
											<PriceBadge 
												optionType="bevel" 
												optionValue={b.id} 
												baseConfig={{ mode, pattern, dimensions, knotCategory, finish, finishVariant, bevel: b.id, brushing }} 
												showExtra={true}
											/>
											<div className={`w-16 h-24 sm:w-20 sm:h-28 rounded-md overflow-hidden bg-muted/20`}>
												<Image src={encodeURI(`/images/materials/${b.id === '4v' ? 'Capture d’écran 2025-11-13 à 00.50.42.png' : 'Capture d’écran 2025-11-13 à 00.50.34 (1).png'}`)} alt={b.label} width={80} height={112} className="w-full h-full object-cover" placeholder={getBlur(`/images/materials/${b.id === '4v' ? 'Capture d’écran 2025-11-13 à 00.50.42.png' : 'Capture d’écran 2025-11-13 à 00.50.34 (1).png'}`) ? 'blur' : undefined} blurDataURL={getBlur(`/images/materials/${b.id === '4v' ? 'Capture d’écran 2025-11-13 à 00.50.42.png' : 'Capture d’écran 2025-11-13 à 00.50.34 (1).png'}`)} loading={bevel === b.id ? undefined : 'lazy'} priority={bevel === b.id} />
											</div>
											<div className="text-[11px] truncate text-center">{b.label}</div>
										</button>
									))}
								</div>
							</div>
						)}
						{/* Brushing */}
						{pattern && dimensions && knotCategory && finish && bevel && (
							<div ref={brushingRef} className="space-y-1.5 animate-in fade-in slide-in-from-top-4 duration-500">
								<p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
									<span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">7</span>
									Brushing
								</p>
								<div className="grid grid-cols-2 gap-2">
									{brushingOptions.map((b) => (
										<button
											key={b.id}
											onClick={() => setBrushing(b.id)}
											className={`flex flex-col items-center gap-2 p-3 rounded-xl transition-all duration-300 text-xs font-medium w-full relative hover:scale-105 active:scale-95 ${
												brushing === b.id
													? 'bg-amber-500/10 border-2 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md scale-105'
													: 'bg-background border-border hover:border-amber-500/50 hover:bg-muted/50 hover:shadow-lg'
											}`}>
											<PriceBadge 
												optionType="brushing" 
												optionValue={b.id} 
												baseConfig={{ mode, pattern, dimensions, knotCategory, finish, finishVariant, bevel, brushing: b.id }} 
												showExtra={true}
											/>
											<div className={`w-16 h-24 sm:w-20 sm:h-28 rounded-md overflow-hidden bg-muted/20`}>
												<Image src={encodeURI(`/images/materials/${b.id === 'brushed' ? 'brushed.png' : 'no-brushing.png'}`)} alt={b.label} width={80} height={112} className="w-full h-full object-cover" placeholder={getBlur(`/images/materials/${b.id === 'brushed' ? 'brushed.png' : 'no-brushing.png'}`) ? 'blur' : undefined} blurDataURL={getBlur(`/images/materials/${b.id === 'brushed' ? 'brushed.png' : 'no-brushing.png'}`)} loading={brushing === b.id ? undefined : 'lazy'} priority={brushing === b.id} />
											</div>
											<div className="text-[11px] truncate text-center">{b.label}</div>
										</button>
									))}
								</div>
							</div>
						)}
							

						{/* Apply Button */}
						<div className="pt-2">
							<button
								onClick={apply}
								className="w-full px-3 py-2.5 rounded-full border-2 transition-all duration-200 text-xs font-medium bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white border-amber-500 shadow-md"
							>
								Apply Configuration
							</button>
						</div>
					</>
				)}
			</div>
		)
	}

	// Original modal implementation for non-inline mode
	return (
		<div className={inline ? "w-full" : "fixed inset-0 z-50 flex items-center justify-center p-4"}>
			{!inline && <div className="absolute inset-0 bg-black/40" onClick={onClose} />}

			<div className={inline ? "w-full p-0" : "relative z-10 w-full max-w-3xl max-h-[90vh] overflow-auto p-0"}>
				<div className="bg-card border border-border rounded-xl p-4">
					<div className="flex items-center justify-between mb-4">
						<h3 className="text-lg font-bold">Flooring Configurator</h3>
						<Button variant="ghost" size="icon" onClick={onClose}>
							×
						</Button>
					</div>

					<div className="space-y-4">
						{/* Construction Type */}
						<div>
							<p className="text-sm font-medium mb-2">Step 1 — Choose construction</p>
							<div className="flex gap-3">
								<Button onClick={() => { setMode("solid"); resetSteps() }} variant={mode === "solid" ? "default" : "ghost"} size="sm">☑ Solid</Button>
								<Button onClick={() => { setMode("engineering"); resetSteps() }} variant={mode === "engineering" ? "default" : "ghost"} size="sm">☑ Engineering</Button>
							</div>
						</div>

						{mode && (
							<div>
								<div className="mb-4">
									<p className="text-sm font-medium mb-2">Step 2 — Pattern Type</p>
									<div className="flex justify-center gap-3">
										{(mode === "solid" ? solidPatterns : engineeringPatterns).map((p) => (
											<Button key={p} onClick={() => setPattern(p)} variant={pattern === p ? "default" : "ghost"} size="sm">☑ {p}</Button>
										))}
									</div>
								</div>

								{pattern && (
									<div className="mb-4">
										<p className="text-sm font-medium mb-2">Step 3 — Dimensions</p>
										<div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
											{mode === "solid" && pattern === "Straight Plank" && (
												straightPlankDimensionsSolid.map((d) => (
													<Button key={d.w} onClick={() => setDimensions(d.w)} variant={dimensions === d.w ? "default" : "outline"} size="sm">
														<div className="font-medium">{d.w}</div>
														<div className="text-xs text-muted-foreground">{d.len}</div>
													</Button>
												))
											)}

											{mode === "engineering" && pattern === "Straight Plank" && (
												engineeringStraight.map((r) => (
													<div key={r.w} className="border rounded p-2">
														<div className="font-medium">{r.w} mm</div>
														<div className="flex flex-wrap gap-2 mt-2">
															{r.lens.map((L) => (
																<Button key={L} onClick={() => setDimensions(`${r.w} × ${L} mm`)} variant={dimensions === `${r.w} × ${L} mm` ? "default" : "outline"} size="sm">
																	{L}
																</Button>
															))}
														</div>
														<div className="text-xs text-muted-foreground mt-1">(2-ply oak, pine support, T&G)</div>
													</div>
												))
											)}
										</div>
									</div>
								)}

								{pattern && (
									<div className="mb-4">
										<p className="text-sm font-medium mb-2">Step 4 — Knot Category</p>
										<div className="grid grid-cols-3 gap-3">
											{knotOptions.map((k) => (
												<Button key={k.id} onClick={() => setKnotCategory(k.id)} variant={knotCategory === k.id ? "default" : "ghost"} size="sm">☑ {k.label}</Button>
											))}
										</div>
									</div>
								)}

								{pattern && (
									<div className="mb-4">
										<p className="text-sm font-medium mb-2">Step 5 — Finish</p>
										<div className="grid grid-cols-3 gap-3">
											{(mode === "solid" ? finishesSolid : finishesEngineering).map((f) => (
												<div key={f.id}>
													<Button onClick={() => { setFinish(f.id); setFinishVariant(null) }} variant={finish === f.id ? "default" : "ghost"} size="sm">☑ {f.label}</Button>
													{f.variants && finish === f.id && (
														<div className="flex gap-2 mt-2 flex-wrap">
															{f.variants.map((v: string) => (
																<Button key={v} onClick={() => setFinishVariant(v)} variant={finishVariant === v ? "default" : "outline"} size="sm">{v}</Button>
															))}
														</div>
													)}
												</div>
											))}
										</div>
									</div>
								)}

								{pattern && (
									<div className="mb-4">
										<p className="text-sm font-medium mb-2">Step 6 — Bevel</p>
										<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
											{[
												{ id: '4V', label: '4V Bevel', src: '/images/materials/Capture d’écran 2025-11-13 à 00.50.34 (1).png' },
												{ id: 'none', label: 'Without Bevel', src: '/images/materials/Capture d’écran 2025-11-13 à 00.50.42.png' },
											].map((b) => (
												<div key={b.id}>
													<Button onClick={() => setBevel(b.id)} variant={bevel === b.id ? 'default' : 'ghost'} size="sm" className="flex flex-col items-center gap-2 p-3 rounded-xl w-full">
														<div className={`w-16 h-24 sm:w-20 sm:h-28 rounded-md overflow-hidden bg-muted/20`}>
															<Image src={encodeURI(b.src)} alt={b.label} width={80} height={112} className="w-full h-full object-cover" placeholder={getBlur(b.src) ? 'blur' : undefined} blurDataURL={getBlur(b.src)} loading="lazy" />
														</div>
														<div className="text-[11px] truncate text-center mt-1">{b.label}</div>
													</Button>
												</div>
											))}
										</div>
									</div>
								)}

								{pattern && (
									<div className="mb-4">
										<p className="text-sm font-medium mb-2">Step 7 — Brushing</p>
										<div className="flex gap-2">
											<Button onClick={() => setBrushing("brushed")} variant={brushing === "brushed" ? "default" : "ghost"} size="sm">☑ Brushed</Button>
											<Button onClick={() => setBrushing("none")} variant={brushing === "none" ? "default" : "ghost"} size="sm">☑ Without Brushed</Button>
										</div>
									</div>
								)}

								<div className="flex justify-end gap-2 mt-4">
									<Button onClick={onClose} variant="outline">Cancel</Button>
									<Button onClick={apply}>Apply</Button>
								</div>
							</div>
						)}
					</div>
				</div>
			</div>
		</div>
	)
}