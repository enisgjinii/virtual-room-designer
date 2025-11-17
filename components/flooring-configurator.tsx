// Cleaned single-file implementation
"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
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
	const [rulerPosition] = useState<number>(120) // Default position at 120mm

	// If inline and onApply is provided, propagate changes immediately so the 3D view updates
	React.useEffect(() => {
		if (inline && onApply) {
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
		{ id: "unfinished", label: "Unfinished (16 mm)", imageUrl: "/images/materials/brut.png" },
		{ id: "varnished", label: "Varnished (15 mm)", variants: ["Natural Varnish Mat", "Atacama", "Alabaster", "Karamel"], imageUrl: "/images/materials/vernis.png" },
		{ id: "oiled", label: "Oiled (15 mm)", variants: ["Natural Oil Mat", "Atacama", "Alabaster", "Karamel"], imageUrl: "/images/materials/huile.png" },
	]

	const finishesEngineering = [
		{ id: "raw", label: "Raw (Brut)", imageUrl: "/images/materials/brut.png" },
		{ id: "unfinished", label: "Unfinished (Brut)", imageUrl: "/images/materials/brut.png" },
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

	function apply() {
		const result = { mode, pattern, dimensions, knotCategory, finish, finishVariant, bevel, brushing }
		onApply?.(result)
		onClose?.()
	}

	// For inline mode, render compact UI like Materials/Colors sections
	if (inline) {
		return (
			<div className="space-y-3">
				<h3 className="text-sm font-bold text-foreground">Flooring Configurator</h3>

				{/* Construction Type */}
				<div className="space-y-2">
					<p className="text-xs text-muted-foreground">Construction</p>
					<div className="grid grid-cols-2 gap-4">
						<button
							onClick={() => { setMode("solid"); resetSteps() }}
							className={`p-4 rounded-lg border-2 transition-all duration-200 ${
								mode === "solid"
									? "bg-amber-500/10 border-amber-500 shadow-md"
									: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
							}`}
						>
							<div className="aspect-[4/3] mb-3 rounded overflow-hidden">
								<img
									src="/images/materials/parquet-massif.jpg"
									alt="Solid Wood Flooring"
									className="w-full h-full object-cover"
									width={320}
									height={240}
									loading="eager"
									decoding="async"
									fetchPriority="high"
								/>
							</div>
							<div className="text-center">
								<div className={`text-sm font-medium ${
									mode === "solid"
										? "text-amber-700 dark:text-amber-400"
										: "text-foreground"
								}`}>
									Solid
								</div>
								<div className="text-xs text-muted-foreground mt-1">
									100% Solid Wood
								</div>
							</div>
						</button>
						<button
							onClick={() => { setMode("engineering"); resetSteps() }}
							className={`p-4 rounded-lg border-2 transition-all duration-200 ${
								mode === "engineering"
									? "bg-amber-500/10 border-amber-500 shadow-md"
									: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
							}`}
						>
							<div className="aspect-[4/3] mb-3 rounded overflow-hidden">
								<img
									src="/images/materials/contrecolles.jpg"
									alt="Engineered Wood Flooring"
									className="w-full h-full object-cover"
									width={320}
									height={240}
									loading="eager"
									decoding="async"
									fetchPriority="high"
								/>
							</div>
							<div className="text-center">
								<div className={`text-sm font-medium ${
									mode === "engineering"
										? "text-amber-700 dark:text-amber-400"
										: "text-foreground"
								}`}>
									Engineering
								</div>
								<div className="text-xs text-muted-foreground mt-1">
									Multi-layer Construction
								</div>
							</div>
						</button>
					</div>
				</div>

				{mode && (
					<>
						{/* Pattern */}
						<div className="space-y-2">
							<p className="text-xs text-muted-foreground">Pattern</p>
							<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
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
											className={`p-3 rounded-lg border-2 transition-all duration-200 relative ${
												pattern === p
													? "bg-amber-500/10 border-amber-500 shadow-md"
													: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
											}`}
										>
											<PriceBadge 
												optionType="pattern" 
												optionValue={p} 
												baseConfig={{ mode, dimensions, knotCategory, finish, finishVariant, bevel, brushing }} 
											/>
											{patternImage && (
												<div className="aspect-square mb-2 rounded overflow-hidden">
													<img
														src={patternImage}
														alt={`${p} Pattern`}
														className="w-full h-full object-cover"
														loading="lazy"
													/>
												</div>
											)}
											<div className="text-center">
												<div className={`text-xs font-medium ${
													pattern === p
														? "text-amber-700 dark:text-amber-400"
														: "text-foreground"
												}`}>
													{p}
												</div>
											</div>
										</button>
									);
								})}
							</div>
						</div>

						{/* Dimensions */}
						{pattern && (
							<div className="space-y-2">
								<p className="text-xs text-muted-foreground">Selected Dimensions</p>
								
								{/* Static Ruler Visualization */}
								<div className="bg-muted/30 rounded-lg p-2 border">
									<div className="text-center mb-1">
										<span className="text-xs font-medium text-muted-foreground">Largeur du parquet</span>
									</div>
									<div className="relative">
										{/* Ruler container */}
										<div
											className="relative"
											style={{ height: '40px' }}
										>
											{/* Main ruler line */}
											<div className="h-0.5 bg-amber-600 rounded-full mb-1 absolute top-6 left-0 right-0"></div>

											{/* Measurement marks (positioned using same percent mapping as the marker) */}
											<div className="absolute top-0 left-0 right-0">
												{RULER_VALUES.map((v) => (
													<span
														key={v}
														className="text-[7px] text-muted-foreground"
														style={{
															position: 'absolute',
															left: `${RULER_POS_PERCENTS[v]}%`,
															transform: 'translateX(-50%)',
														}}
													>
														{v}
													</span>
												))}
											</div>

											{/* Tick marks (vertical lines) */}
											<div className="absolute top-6 left-0 right-0">
												{RULER_VALUES.map((v) => (
													<div
														key={v}
														className="flex flex-col items-center"
														style={{
															position: 'absolute',
															left: `${RULER_POS_PERCENTS[v]}%`,
															transform: 'translateX(-50%)',
														}}
													>
														<div className="w-px h-2 bg-amber-600"></div>
													</div>
												))}
											</div>

											{/* Static marker */}
											<div
												className="absolute top-1 w-0.5 h-6 bg-amber-500 rounded-full shadow-sm"
												style={{
													left: `${RULER_POS_PERCENTS[rulerPosition] ?? 0}%`,
													transform: 'translateX(-50%)'
												}}
											>
												{/* Marker pointer */}
												<div className="absolute -top-0.5 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-1 border-r-1 border-b-2 border-transparent border-b-amber-500"></div>
											</div>
										</div>

										{/* Current measurement display */}
										<div className="mt-6 text-center">
											<div className="text-sm font-medium text-amber-700 dark:text-amber-400">
												{rulerPosition} mm
											</div>
											<div className="text-xs text-muted-foreground">
												Available sizes: 100, 120, 150, 180mm
											</div>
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
																className={`px-3 py-2.5 rounded-full border-2 transition-all duration-200 text-xs font-medium h-auto relative ${
																	dimensions === d.w
																		? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
																		: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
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
						{pattern && (
							<div className="space-y-2">
								<p className="text-xs text-muted-foreground">Knots</p>
								<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
									{knotOptions.map((k) => (
										<button
											key={k.id}
											onClick={() => setKnotCategory(k.id)}
											className={`flex flex-col items-center gap-2 p-3 rounded-xl transition-all duration-200 text-xs font-medium relative ${
												knotCategory === k.id
													? "bg-amber-500/10 border-2 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
													: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
											}`}
										>
											<PriceBadge 
												optionType="knotCategory" 
												optionValue={k.id} 
												baseConfig={{ mode, pattern, dimensions, knotCategory: k.id, finish, finishVariant, bevel, brushing }} 
											/>
											{k.imageUrl && (
												<div className={`w-16 h-24 sm:w-20 sm:h-28 rounded-md overflow-hidden bg-muted/20`}> 
													<img src={encodeURI(k.imageUrl)} alt={k.label} className="w-full h-full object-cover" loading="lazy" decoding="async" width={80} height={112} />
												</div>
											)}
											<div className="text-[11px] truncate text-center">{k.label}</div>
											{mode === "engineering" && k.description && (
												<div className="text-[9px] text-muted-foreground text-center leading-tight">{k.description}</div>
											)}
										</button>
									))}
								</div>
							</div>
						)}

						{/* Finish */}
						{pattern && (
							<div className="space-y-2">
								<p className="text-xs text-muted-foreground">Finish</p>
								<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
									{(mode === "solid" ? finishesSolid : finishesEngineering).map((f) => (
										<div key={f.id} className="flex flex-col items-center">
											<button
												onClick={() => { setFinish(f.id); setFinishVariant(null) }}
												className={`flex flex-col items-center gap-2 p-3 rounded-xl transition-all duration-200 text-xs font-medium w-full relative ${
													finish === f.id
														? "bg-amber-500/10 border-2 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
														: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
												}`}
											>
												<PriceBadge 
													optionType="finish" 
													optionValue={f.id} 
													baseConfig={{ mode, pattern, dimensions, knotCategory, finish: f.id, finishVariant, bevel, brushing }} 
												/>
												{f.imageUrl && (
													<div className={`w-16 h-24 sm:w-20 sm:h-28 rounded-md overflow-hidden bg-muted/20`}>
														<img src={encodeURI(f.imageUrl)} alt={f.label} className="w-full h-full object-cover" loading="lazy" decoding="async" width={80} height={112} />
													</div>
												)}
												<div className="text-[11px] truncate text-center">{f.label}</div>
											</button>

											{f.variants && finish === f.id && (
												<div className="flex gap-2 mt-2 flex-wrap justify-center w-full">
													{f.variants.map((v: string) => (
														<button
															key={v}
															onClick={() => setFinishVariant(v)}
															className={`px-2 py-1 rounded-full text-[11px] border-2 transition-all duration-150 relative ${
																finishVariant === v
																	? "bg-amber-500/10 border-amber-500 text-amber-700"
																	: "bg-background border-border hover:border-amber-500/50"
															}`}
														>
															<PriceBadge 
																optionType="finish" 
																optionValue={f.id} 
																baseConfig={{ mode, pattern, dimensions, knotCategory, finish: f.id, finishVariant: v, bevel, brushing }} 
															/>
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
						{pattern && (
							<div className="space-y-2">
								<p className="text-xs text-muted-foreground">Bevel Type</p>
								<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
									{bevelOptions.map((b) => (
										<button
											key={b.id}
											onClick={() => setBevel(b.id)}
											className={`flex flex-col items-center gap-2 p-3 rounded-xl transition-all duration-200 text-xs font-medium w-full relative ${
												bevel === b.id
													? 'bg-amber-500/10 border-2 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md'
													: 'bg-background border-border hover:border-amber-500/50 hover:bg-muted/50'
											}`}>
											<PriceBadge 
												optionType="bevel" 
												optionValue={b.id} 
												baseConfig={{ mode, pattern, dimensions, knotCategory, finish, finishVariant, bevel: b.id, brushing }} 
												showExtra={true}
											/>
											<div className={`w-16 h-24 sm:w-20 sm:h-28 rounded-md overflow-hidden bg-muted/20`}>
												<img src={encodeURI(`/images/materials/${b.id === '4v' ? 'Capture d’écran 2025-11-13 à 00.50.42.png' : 'Capture d’écran 2025-11-13 à 00.50.34 (1).png'}`)} alt={b.label} className="w-full h-full object-cover" loading="lazy" decoding="async" width={80} height={112} />
											</div>
											<div className="text-[11px] truncate text-center">{b.label}</div>
										</button>
									))}
								</div>
							</div>
						)}
						{/* Brushing */}
						{pattern && (
							<div className="space-y-2">
								<p className="text-xs text-muted-foreground">Brushing</p>
								<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
									{brushingOptions.map((b) => (
										<button
											key={b.id}
											onClick={() => setBrushing(b.id)}
											className={`flex flex-col items-center gap-2 p-3 rounded-xl transition-all duration-200 text-xs font-medium w-full relative ${
												brushing === b.id
													? 'bg-amber-500/10 border-2 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md'
													: 'bg-background border-border hover:border-amber-500/50 hover:bg-muted/50'
											}`}>
											<PriceBadge 
												optionType="brushing" 
												optionValue={b.id} 
												baseConfig={{ mode, pattern, dimensions, knotCategory, finish, finishVariant, bevel, brushing: b.id }} 
												showExtra={true}
											/>
											<div className={`w-16 h-24 sm:w-20 sm:h-28 rounded-md overflow-hidden bg-muted/20`}>
												<img src={encodeURI(`/images/materials/${b.id === 'brushed' ? 'brushed.png' : 'no-brushing.png'}`)} alt={b.label} className="w-full h-full object-cover" loading="lazy" decoding="async" width={80} height={112} />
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
															<img src={encodeURI(b.src)} alt={b.label} className="w-full h-full object-cover" loading="lazy" decoding="async" width={80} height={112} />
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