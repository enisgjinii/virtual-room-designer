"use client"

import { useState, useCallback } from "react"

export type SegmentationType = {
  data: Uint8Array
  width: number
  height: number
  confidence: Float32Array
}

export function useImageSegmentation() {
  const [isLoading, setIsLoading] = useState(false)
  const [segments, setSegments] = useState<SegmentationType | null>(null)
  const [error, setError] = useState<string | null>(null)

  const segmentImage = useCallback(async (image: HTMLImageElement) => {
    setIsLoading(true)
    setError(null)

    try {
      console.log("[v0] Starting advanced segmentation...")

      const canvas = document.createElement("canvas")
      const ctx = canvas.getContext("2d", { willReadFrequently: true })!

      canvas.width = image.width
      canvas.height = image.height
      ctx.drawImage(image, 0, 0)

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const segments = performAdvancedSegmentation(imageData, canvas.width, canvas.height)

      console.log("[v0] Segmentation complete")
      setSegments(segments)
    } catch (error) {
      console.error("[v0] Segmentation error:", error)
      setError("Failed to segment image")

      // Fallback to basic segmentation
      const fallbackSegments = performBasicSegmentation(image)
      setSegments(fallbackSegments)
    } finally {
      setIsLoading(false)
    }
  }, [])

  return { segmentImage, isLoading, segments, error }
}

function performAdvancedSegmentation(imageData: ImageData, width: number, height: number): SegmentationType {
  const data = imageData.data
  const segments = new Uint8Array(width * height)
  const confidence = new Float32Array(width * height)

  // Pass 1: Color and brightness analysis
  const colorMap = analyzeColors(data, width, height)

  // Pass 2: Edge detection
  const edges = detectEdges(data, width, height)

  // Pass 3: Region growing from seed points
  const regions = growRegions(data, width, height, edges)

  // Pass 4: Combine all analysis with confidence scores
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x
      const i = idx * 4

      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const brightness = (r + g + b) / 3

      // Analyze position
      const verticalPosition = y / height
      const horizontalPosition = x / width

      // Floor detection heuristics
      let floorScore = 0
      let wallScore = 0
      let confidenceScore = 0

      // 1. Position-based scoring (floors are typically in lower half)
      if (verticalPosition > 0.4) {
        floorScore += 30 * (verticalPosition - 0.4)
      } else {
        wallScore += 20 * (0.6 - verticalPosition)
      }

      // 2. Color-based scoring (floors tend to be warmer, more saturated)
      const isWarmColor = r > g && r > b
      const isCoolColor = b > r && b > g
      const saturation = Math.max(r, g, b) - Math.min(r, g, b)

      if (isWarmColor && verticalPosition > 0.3) {
        floorScore += 15
      }
      if (isCoolColor || saturation < 30) {
        wallScore += 10
      }

      // 3. Brightness analysis
      if (brightness > 150 && brightness < 220 && verticalPosition > 0.5) {
        floorScore += 20
      }
      if (brightness > 200 || brightness < 100) {
        wallScore += 15
      }

      // 4. Texture analysis (use edge map)
      const edgeStrength = edges[idx]
      if (edgeStrength > 50 && verticalPosition < 0.6) {
        wallScore += 10
      }

      // 5. Use region growing results
      if (regions[idx] === 1) {
        floorScore += 25
      } else if (regions[idx] === 2) {
        wallScore += 25
      }

      // Determine final label
      if (floorScore > wallScore) {
        segments[idx] = 0 // floor
        confidenceScore = Math.min(100, floorScore) / 100
      } else {
        segments[idx] = 2 // wall
        confidenceScore = Math.min(100, wallScore) / 100
      }

      confidence[idx] = confidenceScore
    }
  }

  // Pass 5: Post-processing - fill small gaps and smooth boundaries
  smoothSegmentation(segments, width, height, confidence)

  console.log("[v0] Advanced segmentation stats:", {
    totalPixels: width * height,
    floorPixels: segments.filter((s) => s === 0).length,
    wallPixels: segments.filter((s) => s === 2).length,
    avgConfidence: confidence.reduce((a, b) => a + b, 0) / confidence.length,
  })

  return { data: segments, width, height, confidence }
}

function analyzeColors(data: Uint8ClampedArray, width: number, height: number): Uint8Array {
  const colorMap = new Uint8Array(width * height)

  for (let i = 0; i < data.length; i += 4) {
    const idx = i / 4
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]

    // Classify color temperature
    const isWarm = r > b + 20
    const isCool = b > r + 20

    colorMap[idx] = isWarm ? 1 : isCool ? 2 : 0
  }

  return colorMap
}

function detectEdges(data: Uint8ClampedArray, width: number, height: number): Uint8Array {
  const edges = new Uint8Array(width * height)

  // Sobel edge detection
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x

      // Get surrounding pixels
      const gx =
        -1 * getGrayscale(data, x - 1, y - 1, width) +
        1 * getGrayscale(data, x + 1, y - 1, width) +
        -2 * getGrayscale(data, x - 1, y, width) +
        2 * getGrayscale(data, x + 1, y, width) +
        -1 * getGrayscale(data, x - 1, y + 1, width) +
        1 * getGrayscale(data, x + 1, y + 1, width)

      const gy =
        -1 * getGrayscale(data, x - 1, y - 1, width) +
        -2 * getGrayscale(data, x, y - 1, width) +
        -1 * getGrayscale(data, x + 1, y - 1, width) +
        1 * getGrayscale(data, x - 1, y + 1, width) +
        2 * getGrayscale(data, x, y + 1, width) +
        1 * getGrayscale(data, x + 1, y + 1, width)

      edges[idx] = Math.min(255, Math.sqrt(gx * gx + gy * gy))
    }
  }

  return edges
}

function getGrayscale(data: Uint8ClampedArray, x: number, y: number, width: number): number {
  const i = (y * width + x) * 4
  return (data[i] + data[i + 1] + data[i + 2]) / 3
}

function growRegions(data: Uint8ClampedArray, width: number, height: number, edges: Uint8Array): Uint8Array {
  const regions = new Uint8Array(width * height)
  const visited = new Set<number>()

  // Seed points for floor (bottom center)
  const floorSeeds: [number, number][] = [
    [Math.floor(width * 0.5), Math.floor(height * 0.8)],
    [Math.floor(width * 0.3), Math.floor(height * 0.75)],
    [Math.floor(width * 0.7), Math.floor(height * 0.75)],
  ]

  // Seed points for walls (top and sides)
  const wallSeeds: [number, number][] = [
    [Math.floor(width * 0.5), Math.floor(height * 0.2)],
    [Math.floor(width * 0.1), Math.floor(height * 0.4)],
    [Math.floor(width * 0.9), Math.floor(height * 0.4)],
  ]

  // Grow floor regions
  for (const seed of floorSeeds) {
    regionGrow(seed[0], seed[1], 1, data, width, height, regions, visited, edges)
  }

  // Grow wall regions
  for (const seed of wallSeeds) {
    regionGrow(seed[0], seed[1], 2, data, width, height, regions, visited, edges)
  }

  return regions
}

function regionGrow(
  startX: number,
  startY: number,
  label: number,
  data: Uint8ClampedArray,
  width: number,
  height: number,
  regions: Uint8Array,
  visited: Set<number>,
  edges: Uint8Array,
  maxPixels = 50000,
): void {
  const queue: [number, number][] = [[startX, startY]]
  const startIdx = startY * width + startX
  const startI = startIdx * 4
  const seedColor = {
    r: data[startI],
    g: data[startI + 1],
    b: data[startI + 2],
  }

  let processedPixels = 0

  while (queue.length > 0 && processedPixels < maxPixels) {
    const [x, y] = queue.shift()!
    const idx = y * width + x

    if (visited.has(idx)) continue
    if (x < 0 || x >= width || y < 0 || y >= height) continue
    if (edges[idx] > 100) continue // Don't cross strong edges

    const i = idx * 4
    const colorDiff =
      Math.abs(data[i] - seedColor.r) + Math.abs(data[i + 1] - seedColor.g) + Math.abs(data[i + 2] - seedColor.b)

    if (colorDiff > 80) continue

    visited.add(idx)
    regions[idx] = label
    processedPixels++

    // Add neighbors
    queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1])
  }
}

function smoothSegmentation(segments: Uint8Array, width: number, height: number, confidence: Float32Array): void {
  const smoothed = new Uint8Array(segments)

  // Median filter to remove noise
  for (let y = 2; y < height - 2; y++) {
    for (let x = 2; x < width - 2; x++) {
      const idx = y * width + x

      // Get 5x5 neighborhood
      const neighbors: number[] = []
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          neighbors.push(segments[(y + dy) * width + (x + dx)])
        }
      }

      // Use median value
      neighbors.sort((a, b) => a - b)
      smoothed[idx] = neighbors[Math.floor(neighbors.length / 2)]
    }
  }

  // Copy smoothed result back
  for (let i = 0; i < segments.length; i++) {
    segments[i] = smoothed[i]
  }
}

function performBasicSegmentation(image: HTMLImageElement): SegmentationType {
  const canvas = document.createElement("canvas")
  const ctx = canvas.getContext("2d")!

  canvas.width = image.width
  canvas.height = image.height
  ctx.drawImage(image, 0, 0)

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const data = imageData.data
  const segments = new Uint8Array(canvas.width * canvas.height)
  const confidence = new Float32Array(canvas.width * canvas.height)

  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const idx = y * canvas.width + x
      const verticalPosition = y / canvas.height

      if (verticalPosition > 0.5) {
        segments[idx] = 0 // floor
        confidence[idx] = 0.6
      } else {
        segments[idx] = 2 // wall
        confidence[idx] = 0.6
      }
    }
  }

  return { data: segments, width: canvas.width, height: canvas.height, confidence }
}
