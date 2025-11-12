// Cleaned single-file implementation
"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"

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

	const solidPatterns = ["Straight Plank", "Herringbone", "Chevron"]
	const engineeringPatterns = ["Straight Plank", "Herringbone", "Chevron"]

	const straightPlankDimensionsSolid = [
		{ w: "100 mm", len: "400–2000 mm" },
		{ w: "120 mm", len: "600–2000 mm" },
		{ w: "150 mm", len: "600–2000 mm" },
		{ w: "180 mm", len: "800–2600 mm" },
	]

	const engineeringStraight = [
		{ w: 120, lens: [1200] },
		{ w: 150, lens: [1330, 1800] },
		{ w: 190, lens: [1800, 2000] },
	]

	const finishesSolid = [
		{ id: "raw", label: "Raw (16 mm)" },
		{ id: "varnished", label: "Varnished (15 mm)", variants: ["Natural Varnish Mat", "Atacama", "Alabaster", "Karamel"] },
		{ id: "oiled", label: "Oiled (15 mm)", variants: ["Natural Oil Mat", "Atacama", "Alabaster", "Karamel"] },
	]

	const finishesEngineering = [
		{ id: "raw", label: "Raw (Brut)" },
		{ id: "varnished", label: "Varnished (UV Verni)", variants: ["White", "Crema", "Nugat Dark", "Nugat", "Honey", "Honey Dark", "Avanti", "Vulcano"] },
		{ id: "oiled", label: "Oiled (UV Huilé)", variants: ["White", "Crema", "Nugat Dark", "Nugat", "Honey", "Honey Dark", "Avanti", "Vulcano"] },
	]

	const knotOptions = [
		{ id: "without", label: "Without Knots" },
		{ id: "some", label: "Some Knots" },
		{ id: "with", label: "With Knots" },
	]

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
					<div className="flex gap-2">
						<button
							onClick={() => { setMode("solid"); resetSteps() }}
							className={`px-3 py-2.5 rounded-full border-2 transition-all duration-200 text-xs font-medium ${
								mode === "solid"
									? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
									: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
							}`}
						>
							Solid
						</button>
						<button
							onClick={() => { setMode("engineering"); resetSteps() }}
							className={`px-3 py-2.5 rounded-full border-2 transition-all duration-200 text-xs font-medium ${
								mode === "engineering"
									? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
									: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
							}`}
						>
							Engineering
						</button>
					</div>
				</div>

				{mode && (
					<>
						{/* Pattern */}
						<div className="space-y-2">
							<p className="text-xs text-muted-foreground">Pattern</p>
							<div className="flex gap-2 flex-wrap">
								{(mode === "solid" ? solidPatterns : engineeringPatterns).map((p) => (
									<button
										key={p}
										onClick={() => setPattern(p)}
										className={`px-3 py-2.5 rounded-full border-2 transition-all duration-200 text-xs font-medium ${
											pattern === p
												? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
												: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
										}`}
									>
										{p}
									</button>
								))}
							</div>
						</div>

						{/* Dimensions */}
						{pattern && (
							<div className="space-y-2">
								<p className="text-xs text-muted-foreground">Dimensions</p>
								<div className="grid grid-cols-2 gap-2">
									{mode === "solid" && pattern === "Straight Plank" && (
										straightPlankDimensionsSolid.map((d) => (
											<button
												key={d.w}
												onClick={() => setDimensions(d.len)}
												className={`px-3 py-2.5 rounded-full border-2 transition-all duration-200 text-xs font-medium h-auto ${
													dimensions === d.len
														? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
														: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
												}`}
											>
												<div className="font-medium">{d.w}</div>
												<div className="text-[10px] text-muted-foreground">{d.len}</div>
											</button>
										))
									)}

									{mode === "engineering" && pattern === "Straight Plank" && (
										engineeringStraight.map((r) => (
											<div key={r.w} className="col-span-2 border rounded p-2 space-y-2">
												<div className="font-medium text-xs">{r.w} mm</div>
												<div className="flex flex-wrap gap-1">
													{r.lens.map((L) => (
														<button
															key={L}
															onClick={() => setDimensions(`${r.w} × ${L} mm`)}
															className={`px-3 py-2.5 rounded-full border-2 transition-all duration-200 text-xs font-medium ${
																dimensions === `${r.w} × ${L} mm`
																	? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
																	: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
															}`}
														>
															{L}
														</button>
													))}
												</div>
												<div className="text-[10px] text-muted-foreground">(2-ply oak, pine support, T&G)</div>
											</div>
										))
									)}
								</div>
							</div>
						)}

						{/* Knot Category */}
						{pattern && (
							<div className="space-y-2">
								<p className="text-xs text-muted-foreground">Knots</p>
								<div className="flex gap-2 flex-wrap">
									{knotOptions.map((k) => (
										<button
											key={k.id}
											onClick={() => setKnotCategory(k.id)}
											className={`px-3 py-2.5 rounded-full border-2 transition-all duration-200 text-xs font-medium ${
												knotCategory === k.id
													? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
													: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
											}`}
										>
											{k.label}
										</button>
									))}
								</div>
							</div>
						)}

						{/* Finish */}
						{pattern && (
							<div className="space-y-2">
								<p className="text-xs text-muted-foreground">Finish</p>
								<div className="flex gap-2 flex-wrap">
									{(mode === "solid" ? finishesSolid : finishesEngineering).map((f) => (
										<div key={f.id} className="flex flex-col gap-1">
											<button
												onClick={() => { setFinish(f.id); setFinishVariant(null) }}
												className={`px-3 py-2.5 rounded-full border-2 transition-all duration-200 text-xs font-medium ${
													finish === f.id
														? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
														: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
												}`}
											>
												{f.label}
											</button>
											{f.variants && finish === f.id && (
												<div className="flex gap-1 flex-wrap ml-2">
													{f.variants.map((v: string) => (
														<button
															key={v}
															onClick={() => setFinishVariant(v)}
															className={`px-2 py-1 rounded-full border-2 transition-all duration-200 text-[10px] font-medium h-6 ${
																finishVariant === v
																	? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
																	: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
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

						{/* Bevel & Brushing */}
						{pattern && (
							<div className="space-y-2">
								<p className="text-xs text-muted-foreground">Bevel & Brushing</p>
								<div className="flex gap-2 flex-wrap">
									<button
										onClick={() => setBevel("4V")}
										className={`px-3 py-2.5 rounded-full border-2 transition-all duration-200 text-xs font-medium ${
											bevel === "4V"
												? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
												: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
										}`}
									>
										4V Bevel
									</button>
									<button
										onClick={() => setBevel("none")}
										className={`px-3 py-2.5 rounded-full border-2 transition-all duration-200 text-xs font-medium ${
											bevel === "none"
												? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
												: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
										}`}
									>
										No Bevel
									</button>
									<button
										onClick={() => setBrushing("brushed")}
										className={`px-3 py-2.5 rounded-full border-2 transition-all duration-200 text-xs font-medium ${
											brushing === "brushed"
												? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
												: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
										}`}
									>
										Brushed
									</button>
									<button
										onClick={() => setBrushing("none")}
										className={`px-3 py-2.5 rounded-full border-2 transition-all duration-200 text-xs font-medium ${
											brushing === "none"
												? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
												: "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
										}`}
									>
										No Brushing
									</button>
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
													<Button key={d.w} onClick={() => setDimensions(d.len)} variant={dimensions === d.len ? "default" : "outline"} size="sm">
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
										<div className="flex gap-2">
											{knotOptions.map((k) => (
												<Button key={k.id} onClick={() => setKnotCategory(k.id)} variant={knotCategory === k.id ? "default" : "ghost"} size="sm">☑ {k.label}</Button>
											))}
										</div>
									</div>
								)}

								{pattern && (
									<div className="mb-4">
										<p className="text-sm font-medium mb-2">Step 5 — Finish</p>
										<div className="flex gap-2 flex-wrap">
											{(mode === "solid" ? finishesSolid : finishesEngineering).map((f) => (
												<div key={f.id} className="border rounded p-2">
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
										<p className="text-sm font-medium mb-2">Step 6 — Bevel & Brushing</p>
										<div className="flex gap-2">
											<Button onClick={() => setBevel("4V")} variant={bevel === "4V" ? "default" : "ghost"} size="sm">☑ 4V Bevel</Button>
											<Button onClick={() => setBevel("none")} variant={bevel === "none" ? "default" : "ghost"} size="sm">☑ Without Bevel</Button>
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