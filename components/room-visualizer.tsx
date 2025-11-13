"use client"

import type React from "react"
import { useState, useRef, Suspense, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Canvas, useThree, useFrame } from "@react-three/fiber"
import { OrbitControls, useGLTF, Environment, Center, Bounds } from "@react-three/drei"
import {
  Camera,
  RotateCw,
  Share2,
  Upload,
  Grid3x3,
  ChevronRight,
  Shuffle,
  List,
  Clipboard,
  X,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Loader2,
  Palette,
  Image as ImageIcon,
  Settings,
  Layers,
  Ruler,
  Package,
} from "lucide-react"
import { useLanguage } from "@/lib/language-context"
import { LanguageSelector } from "@/components/language-selector"
import { ThemeToggle } from "@/components/theme-toggle"
import { ContactModal } from "@/components/contact-modal"
import { ColorPreviewTooltip } from "@/components/color-preview-tooltip"
import FlooringConfigurator from "@/components/flooring-configurator"
import * as THREE from "three"

// Preload models for faster loading
useGLTF.preload("/models/Simple Modern Living Room.glb")
useGLTF.preload("/models/White Modern Living Room.glb")

type FlooringOption = {
  id: string
  nameKey: "oak" | "walnut" | "ash"
  color: string
  code: string
  dimensions: string
  featureKey: "waterResistant" | "scratchResistant" | "matteFinish"
}

const flooringOptions: FlooringOption[] = [
  {
    id: "oak",
    nameKey: "oak",
    color: "#C4B5A0",
    code: "CAPTURE | SIG4763",
    dimensions: "1380 x 212 mm",
    featureKey: "waterResistant",
  },
  {
    id: "walnut",
    nameKey: "walnut",
    color: "#6B5448",
    code: "CAPTURE | SIG4891",
    dimensions: "1380 x 212 mm",
    featureKey: "scratchResistant",
  },
  {
    id: "ash",
    nameKey: "ash",
    color: "#E5DDD1",
    code: "ELITE | SIG5123",
    dimensions: "1380 x 212 mm",
    featureKey: "matteFinish",
  },
]

type MeshInfo = {
  name: string
  type: string
  vertices: number
  materials: string[]
  mesh: THREE.Mesh
}

// CameraController removed - no zoom/bounce on click needed anymore

// Keeps the camera and controls above a minimum Y (floor) to prevent going under the model.
function CameraConstraints({
  minY = 0.5,
  controlsRef,
}: {
  minY?: number
  controlsRef?: React.MutableRefObject<any>
}) {
  const { camera } = useThree()

  useFrame(() => {
    try {
      // Clamp camera height
      if (camera.position.y < minY) camera.position.y = minY

      // Clamp controls target so panning can't move camera under the floor
      if (controlsRef?.current) {
        const ctrl = controlsRef.current
        if (ctrl.target && ctrl.target.y < minY) {
          ctrl.target.y = minY
          ;(ctrl as any).update?.()
        }
        // also clamp polar angle to not look under the horizon
        try {
          ;(ctrl as any).maxPolarAngle = Math.min((ctrl as any).maxPolarAngle ?? Math.PI, Math.PI / 2 - 0.02)
        } catch {}
      }
    } catch (e) {
      // non-fatal
    }
  })

  return null
}

// Animated wrapper that smoothly moves the model up when panel opens
function AnimatedModelWrapper({ isPanelOpen, children }: { isPanelOpen: boolean; children: React.ReactNode }) {
  const groupRef = useRef<THREE.Group>(null)
  const targetY = useRef(0)

  useEffect(() => {
    // When panel opens, move model up more (increased from 0.8 to 1.5)
    targetY.current = isPanelOpen ? 1.5 : 0
  }, [isPanelOpen])

  useFrame(() => {
    if (groupRef.current) {
      // Smooth lerp animation
      groupRef.current.position.y += (targetY.current - groupRef.current.position.y) * 0.1
    }
  })

  return <group ref={groupRef}>{children}</group>
}

// Loading spinner component for 3D model
function LoadingSpinner({ text }: { text: string }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-50">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-12 w-12 text-primary animate-spin" />
        <p className="text-sm font-medium text-muted-foreground">{text}</p>
      </div>
    </div>
  )
}

function Model({
  url,
  onMeshesExtracted,
  selectedMesh,
  onMeshClick,
  hiddenMeshes,
  onLoadComplete,
}: {
  url: string
  onMeshesExtracted: (meshes: MeshInfo[]) => void
  selectedMesh: string | null
  onMeshClick: (name: string) => void
  hiddenMeshes: Set<string>
  onLoadComplete?: () => void
}) {
  const { scene } = useGLTF(url)
  const [meshesExtracted, setMeshesExtracted] = useState(false)

  useEffect(() => {
    const extractedMeshes: MeshInfo[] = []
    scene.traverse((object) => {
      if ((object as THREE.Mesh).isMesh) {
        const mesh = object as THREE.Mesh
        if (mesh.name === "Modern_Living_Room_Backdrop_0") {
          mesh.visible = false
          return
        }
        const materials = Array.isArray(mesh.material)
          ? mesh.material.map((m) => m.name || "Unnamed")
          : [mesh.material?.name || "Unnamed"]

        extractedMeshes.push({
          name: mesh.name || `Mesh_${extractedMeshes.length}`,
          type: mesh.type,
          vertices: (mesh.geometry as THREE.BufferGeometry).attributes.position?.count || 0,
          materials,
          mesh,
        })
      }
    })

    if (extractedMeshes.length > 0 && !meshesExtracted) {
      onMeshesExtracted(extractedMeshes)
      setMeshesExtracted(true)
      console.log("[v0] Extracted meshes:", extractedMeshes.length)
      // Notify parent that loading is complete
      onLoadComplete?.()
    }
  }, [scene, onMeshesExtracted, meshesExtracted, onLoadComplete])

  useEffect(() => {
    scene.traverse((object) => {
      if ((object as THREE.Mesh).isMesh) {
        const mesh = object as THREE.Mesh
        if (mesh.name === "Modern_Living_Room_Backdrop_0") {
          mesh.visible = false
        } else {
          mesh.visible = !hiddenMeshes.has(mesh.name)
        }
      }
    })
  }, [scene, hiddenMeshes])

  return (
    <primitive
      object={scene}
      onClick={(e: any) => {
        e.stopPropagation()
        const meshName = e.object.name || `Mesh_${e.object.id}`
        console.log("[v0] Clicked mesh:", meshName)
        onMeshClick(meshName)
      }}
    />
  )
}

// Small animated banner that counts days from 0 to targetDays
function ReadyInDaysBanner({ targetDays = 42 }: { targetDays?: number }) {
  const [display, setDisplay] = useState(0)
  const rafRef = useRef<number | null>(null)
  const bannerRef = useRef<HTMLDivElement | null>(null)
  const [shouldRun, setShouldRun] = useState(false)

  // Start animation only when banner becomes visible in viewport
  useEffect(() => {
    const el = bannerRef.current
    if (!el) return
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setShouldRun(true)
            obs.disconnect()
          }
        })
      },
      { threshold: 0.2 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    if (!shouldRun) return
    let start: number | null = null
    const duration = 2000 // animate over 2 seconds
    const step = (timestamp: number) => {
      if (!start) start = timestamp
      const elapsed = timestamp - start
      const progress = Math.min(1, elapsed / duration)
      setDisplay(Math.round(progress * targetDays))
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step)
      }
    }
    rafRef.current = requestAnimationFrame(step)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [shouldRun, targetDays])

  return (
    <div ref={bannerRef} className="bg-gradient-to-r from-amber-400 to-amber-500 text-black px-4 py-3 rounded-lg text-center mb-4">
      <div className="text-sm font-semibold mb-1">Your order is going to be ready in</div>
      <div className="text-2xl font-bold">{display} days</div>
      <div className="mt-3 h-2 bg-white/30 rounded-full overflow-hidden">
        <div
          className="h-full bg-white transition-all"
          style={{ width: `${Math.round((display / targetDays) * 100)}%` }}
        />
      </div>
    </div>
  )
}

function MeshHighlighter({
  meshes,
  selectedMesh,
}: { meshes: MeshInfo[]; selectedMesh: string | null }) {
  const { scene } = useThree()

  useEffect(() => {
    scene.traverse((object) => {
      if ((object as THREE.Mesh).isMesh) {
        const mesh = object as THREE.Mesh
        const material = mesh.material

        const setEmissive = (mat: THREE.Material, color: THREE.Color, intensity: number) => {
          if ("emissive" in mat) {
            ;(mat as any).emissive = color
            ;(mat as any).emissiveIntensity = intensity
          }
        }

        if (mesh.name === selectedMesh) {
          if (Array.isArray(material)) {
            material.forEach((m) => setEmissive(m, new THREE.Color(0x00ff00), 0.5))
          } else if (material) {
            setEmissive(material, new THREE.Color(0x00ff00), 0.5)
          }
        } else {
          if (Array.isArray(material)) {
            material.forEach((m) => setEmissive(m, new THREE.Color(0x000000), 0))
          } else if (material) {
            setEmissive(material, new THREE.Color(0x000000), 0)
          }
        }
      }
    })
  }, [scene, selectedMesh])

  return null
}

export default function RoomVisualizer() {
  const { t, language } = useLanguage()
  const [selectedFlooring, setSelectedFlooring] = useState<FlooringOption>(flooringOptions[0])
  const [selectedRoom, setSelectedRoom] = useState<"livingRoom" | "bedroom" | "kitchen" | "bathroom">("livingRoom")
  // Available models (only these two will be used)
  const availableModels = [
    { id: "simple", name: "Simple Modern Living Room", path: "/models/Simple Modern Living Room.glb" },
    { id: "white", name: "White Modern Living Room", path: "/models/White Modern Living Room.glb" },
  ]

  const [modelUrl, setModelUrl] = useState<string | null>(availableModels[0].path)
  const [meshes, setMeshes] = useState<MeshInfo[]>([])
  // Auto-lock to Modern_Living_Room_Planks_0 for all texture/color changes
  const [selectedMesh, setSelectedMesh] = useState<string | null>("Modern_Living_Room_Planks_0")
  const [showDebugPanel, setShowDebugPanel] = useState(false)
  // grid option removed per user request (deterministic UI)
  const [autoRotate, setAutoRotate] = useState(false)
  const [meshListExpanded, setMeshListExpanded] = useState(true)
  const [hiddenMeshes, setHiddenMeshes] = useState<Set<string>>(new Set())
  const [selectedColor, setSelectedColor] = useState<string | null>(null)
  const [selectedTexture, setSelectedTexture] = useState<string | null>(null)
  const [selectedMaterial, setSelectedMaterial] = useState<string>("melamine-premium")
  const [selectedThickness, setSelectedThickness] = useState<string>("2cm")
  const [isSubmitting, setIsSubmitting] = useState(false)
  // Flooring configuration state
  const [flooringConfig, setFlooringConfig] = useState<any>(null)
  // removed debug toggles: FlipY and DoubleSide (keep behavior deterministic)
  const [exposure, setExposure] = useState<number>(0.25)
  const [randomTextureSet, setRandomTextureSet] = useState<string[]>([])
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)

  // Stable handler for configurator updates (prevents re-created inline arrow causing effect loops)
  const handleConfiguratorApply = useCallback((result: any) => {
    console.log("Configurator result:", result)
    setFlooringConfig(result)
  }, [])
  // mobile UI: which bottom tab is active (null means none)
  const [mobileTab, setMobileTab] = useState<"design" | "appearance" | "checkout" | null>(null)
  // nested tab for appearance panel (colors or textures)
  const [appearanceTab, setAppearanceTab] = useState<"colors" | "textures">("colors")
  // feature flags to hide materials/appearance UI when not needed
  const showMaterials = false
  const showAppearance = false
  // Loading state for 3D model
  const [isModelLoading, setIsModelLoading] = useState(true)
  const [showContactModal, setShowContactModal] = useState(false)
  const [modalType, setModalType] = useState<"order" | "quote">("quote")

  useEffect(() => {
    try {
      if (rendererRef.current) {
        ;(rendererRef.current as any).toneMappingExposure = exposure
      }
    } catch (e) {
      console.warn("Failed to set renderer exposure", e)
    }
  }, [exposure])

  const orbitControlsRef = useRef<any>(null)

  // No-op: user clicks on 3D model won't change anything, we're locked to Modern_Living_Room_Planks_0
  const handleMeshClick = (name: string) => {
    // do nothing - no selection or zoom on click
  }

  const handleMeshesExtracted = (extractedMeshes: MeshInfo[]) => {
    setMeshes(extractedMeshes)

    // If this is the Simple model, apply the provided default visibility lists
    const simpleModelPath = availableModels[0].path
    const providedSimpleVisibilityHidden = [
      "Modern_Living_Room_Walls_0",
      "Modern_Living_Room_Lights_0",
      "Modern_Living_Room_Window_0",
      "Modern_Living_Room_Frame_0",
      "Modern_Living_Room_TVScreen_0",
      "Modern_Living_Room_Painting_0",
      "Modern_Living_Room_Door_0",
    ]

    if (modelUrl === simpleModelPath) {
      // Only hide meshes that actually exist in the extracted mesh list
      const existingNames = new Set(extractedMeshes.map((m) => m.name))
      const toHide = providedSimpleVisibilityHidden.filter((n) => existingNames.has(n))
      setHiddenMeshes(new Set(toHide))
      console.log("[v0] Applied default visibility for Simple model. Hidden:", toHide)
    }
  }

  const handleModelLoadComplete = () => {
    setIsModelLoading(false)
  }

  // Reset loading state when model changes
  useEffect(() => {
    setIsModelLoading(true)
  }, [modelUrl])

  // Apply flooring configuration when it changes
  useEffect(() => {
    if (flooringConfig && meshes.length > 0) {
      applyFlooringConfiguration(flooringConfig)
    }
  }, [flooringConfig, meshes])

  // Randomize floor appearance: either color-only, or 1 color + N textures (N = 3 or 4)
  const TEXTURE_FILENAMES = [
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB.jpeg",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_1.jpeg",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_2.jpeg",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_3.jpeg",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_4.jpeg",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_5.jpeg",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_6.jpeg",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_7.jpeg",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_8.jpeg",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_9.jpeg",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_10.jpeg",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_11.jpeg",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_12.jpeg",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_13.jpeg",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_14.jpeg",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_15.jpeg",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_16.jpeg",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_17.jpeg",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_18.jpeg",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_19.jpeg",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_20.jpeg",
  ]

  // Small color palette used for manual selection and for randomize fallback
  const COLOR_PALETTE = [
    "#ffffff",
    "#f5f5f5",
    "#e5ddd1",
    "#c4b5a0",
    "#a78b6e",
    "#6b5448",
    "#333333",
    "#000000",
    "#ec008c",
    "#00aaff",
  ]

  // Material options
  const MATERIALS = [
    { id: "melamine-premium", nameKey: "melaminePremium", icon: Layers },
    { id: "mdf-melamine", nameKey: "mdfMelamine", icon: Layers },
    { id: "mdf-paint", nameKey: "mdfPaint", icon: Package },
    { id: "wood-veneer", nameKey: "woodVeneer", icon: Layers },
    { id: "solid-wood", nameKey: "solidWood", icon: Package },
    { id: "laminate", nameKey: "laminated", icon: Layers },
  ]

  // Thickness options
  const THICKNESSES = [
    { id: "2cm", nameKey: "thickness2cm", icon: Ruler },
    { id: "3cm", nameKey: "thickness3cm", icon: Ruler },
    { id: "3cm-shelves", nameKey: "thickness3cmShelves", icon: Ruler },
  ]

  // Color options with labels and preview images (only valid images)
  const COLOR_OPTIONS = [
    { id: "#FFFFFF", nameKey: "white", bestseller: true, imageUrl: "/images/materials/egger-weiss.jpg" },
    { id: "#F5F5DC", nameKey: "alpineWhite", bestseller: false, imageUrl: "/images/materials/egger-alpinweiss.jpg" },
    { id: "#5A5A5A", nameKey: "multiplexGrey", bestseller: false, imageUrl: "/images/materials/multiplex-dekorgrau.jpg" },
    { id: "#2F4F4F", nameKey: "basaltGrey", bestseller: false, imageUrl: "/images/materials/egger-anthrazit.jpg" },
    { id: "#F5DEB3", nameKey: "sandBeige", bestseller: false, imageUrl: "/images/materials/egger-sandbeige.jpg" },
    { id: "#800020", nameKey: "burgundyRed", bestseller: false, imageUrl: "/images/materials/egger-burgundrot.jpg" },
    { id: "#DEB887", nameKey: "oak", bestseller: true, imageUrl: "/images/materials/egger-eiche.jpg" },
    { id: "#654321", nameKey: "walnut", bestseller: true, imageUrl: "/images/materials/egger-nussbaum.jpg" },
  ]

  // User-friendly names for textures
  const TEXTURE_NAMES: Record<string, string> = {
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB.jpeg": "Wood Grain 1",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_1.jpeg": "Wood Grain 2",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_2.jpeg": "Wood Grain 3",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_3.jpeg": "Wood Grain 4",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_4.jpeg": "Wood Grain 5",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_5.jpeg": "Wood Grain 6",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_6.jpeg": "Wood Grain 7",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_7.jpeg": "Wood Grain 8",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_8.jpeg": "Wood Grain 9",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_9.jpeg": "Wood Grain 10",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_10.jpeg": "Wood Grain 11",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_11.jpeg": "Wood Grain 12",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_12.jpeg": "Wood Grain 13",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_13.jpeg": "Wood Grain 14",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_14.jpeg": "Wood Grain 15",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_15.jpeg": "Wood Grain 16",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_16.jpeg": "Wood Grain 17",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_17.jpeg": "Wood Grain 18",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_18.jpeg": "Wood Grain 19",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_19.jpeg": "Wood Grain 20",
    "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_20.jpeg": "Wood Grain 21",
  }

  const randomizeFloorAppearance = () => {
    // pick a random flooring option color from the palette in the right panel
    const palette = [
      "#ffffff",
      "#f5f5f5",
      "#e5ddd1",
      "#c4b5a0",
      "#a78b6e",
      "#6b5448",
      "#333333",
      "#000000",
      "#ec008c",
      "#00aaff",
    ]
    const color = palette[Math.floor(Math.random() * palette.length)]

    // decide pattern: either color-only, or 1 color + 3 textures, or 1 color + 4 textures
    const modePick = Math.random()
    if (modePick < 0.33) {
      // color only
      applyColorToSelectedMesh(color)
      setRandomTextureSet([])
      console.log("[v0] Randomize: color-only", color)
      return
    }

    // otherwise pick 3 or 4 textures
    const count = Math.random() < 0.5 ? 3 : 4
    // shuffle and pick `count` textures
    const shuffled = [...TEXTURE_FILENAMES].sort(() => 0.5 - Math.random())
    const chosen = shuffled.slice(0, count)

    // apply the color and the first texture as the current applied texture
    applyColorToSelectedMesh(color)
    // slight delay helps ensure color application completes before texture override
    setTimeout(() => {
      applyTextureToSelectedMesh(chosen[0])
    }, 50)

    setRandomTextureSet(chosen)
    console.log("[v0] Randomize: color + textures", color, chosen)
  }

  // Apply a flat color to the planks mesh (Modern_Living_Room_Planks_0)
  const applyColorToSelectedMesh = (colorHex: string) => {
    const targetName = "Modern_Living_Room_Planks_0"
    // prefer explicit planks mesh, fallback to selectedMesh if present
    const meshInfo = meshes.find((m) => m.name === targetName) || (selectedMesh ? meshes.find((m) => m.name === selectedMesh) : undefined)
    if (!meshInfo) {
      console.warn("[v0] applyColor: target mesh not found:", targetName)
      return
    }

    const clearTextureMaps = (mat: any) => {
      if (!mat) return
      // clear common texture slots
      const textureKeys = [
        "map",
        "alphaMap",
        "aoMap",
        "bumpMap",
        "displacementMap",
        "emissiveMap",
        "envMap",
        "lightMap",
        "metalnessMap",
        "normalMap",
        "roughnessMap",
      ]
      textureKeys.forEach((k) => {
        if (k in mat && mat[k]) mat[k] = null
      })
      // disable vertex colors if any
      if ("vertexColors" in mat) mat.vertexColors = false
    }

    const applyColor = (mat: any) => {
      if (!mat) return
      clearTextureMaps(mat)
      try {
        if ("color" in mat) {
          mat.color = new THREE.Color(colorHex)
        } else {
          // create color property if missing
          ;(mat as any).color = new THREE.Color(colorHex)
        }
        // set sensible PBR defaults so color renders consistently
        if ("roughness" in mat) mat.roughness = 0.7
        if ("metalness" in mat) mat.metalness = 0
      } catch (err) {
        console.warn("[v0] applyColor: failed to set color on material", err)
      }
      mat.needsUpdate = true
    }

    if (Array.isArray(meshInfo.mesh.material)) {
      meshInfo.mesh.material.forEach((m) => applyColor(m))
    } else {
      applyColor(meshInfo.mesh.material)
    }

    setSelectedColor(colorHex)
    setSelectedTexture(null)
    console.log("[v0] Applied color to mesh:", meshInfo.name, colorHex)
  }

  // Apply a texture (image URL or filename) to the currently selected mesh
  // options: rotation (radians), repeat: [x,y]
  const applyTextureToSelectedMesh = (textureFilename: string, options?: { rotation?: number; repeat?: [number, number] }) => {
    const targetName = "Modern_Living_Room_Planks_0"
    const meshInfo = meshes.find((m) => m.name === targetName) || (selectedMesh ? meshes.find((m) => m.name === selectedMesh) : undefined)
    if (!meshInfo) {
      console.warn("[v0] applyTexture: target mesh not found:", targetName)
      return
    }

    // Allow passing absolute paths (starting with /) or texture filenames located in /textures
    const textureUrl = textureFilename.startsWith("/")
      ? textureFilename
      : "/textures/" + encodeURIComponent(textureFilename)
    const loader = new THREE.TextureLoader()
    loader.load(
      textureUrl,
      (tex) => {
        // ensure correct encoding for colors
        try {
          ;(tex as any).encoding = (THREE as any).sRGBEncoding ?? (tex as any).encoding
        } catch (e) {
          // ignore if sRGBEncoding is not available
        }
        // leave tex.flipY at default; removed FlipY toggle for deterministic behavior
        tex.needsUpdate = true
        tex.wrapS = THREE.RepeatWrapping
        tex.wrapT = THREE.RepeatWrapping

        // Try to proportionally scale the texture based on the mesh bounding box.
        // Heuristic: if the mesh is flat in Y (small height) treat it as a floor -> use X/Z.
        // Otherwise treat it as a vertical surface -> use X/Y.
        try {
          const box = new THREE.Box3().setFromObject(meshInfo.mesh)
          const size = box.getSize(new THREE.Vector3())

          const eps = 1e-3
          const isFlatHorizontal = size.y <= Math.max(eps, Math.min(size.x, size.z) * 0.25)

          let repeatX = Math.max(1, Math.round(size.x || 1))
          let repeatY: number
          if (isFlatHorizontal) {
            // floor / plank: X across, Z depth
            repeatY = Math.max(1, Math.round(size.z || 1))
          } else {
            // wall / vertical: X across, Y up
            repeatY = Math.max(1, Math.round(size.y || 1))
          }

          // limit extremes so textures don't explode
          repeatX = Math.min(repeatX, 100)
          repeatY = Math.min(repeatY, 100)

          // Allow caller to override repeat for pattern control
          if (options?.repeat) {
            tex.repeat.set(options.repeat[0], options.repeat[1])
          } else {
            tex.repeat.set(repeatX, repeatY)
          }
        } catch (e) {
          tex.repeat.set(1, 1)
        }

        // attempt to improve filtering
        try {
          ;(tex as any).anisotropy = (tex as any).anisotropy ?? 4
        } catch {}

        const hasUV = (meshInfo.mesh.geometry as any)?.attributes?.uv

        // Apply optional rotation (useful for pattern alignment like herringbone/chevron)
        try {
          if (options?.rotation) {
            tex.center.set(0.5, 0.5)
            tex.rotation = options.rotation
          }
        } catch (err) {
          console.warn('[v0] Failed to apply texture rotation', err)
        }

        const applyMap = (mat: any) => {
          if (!mat) return
          // If the material uses vertex colors and no UVs, texture won't show correctly
          if (!hasUV) {
            console.warn(
              `[v0] Applying texture to mesh '${meshInfo.name}' but geometry has no UVs; texture may not display correctly.`
            )
          }


          // apply the texture map and side based on toggles
          if ("map" in mat) mat.map = tex
          else (mat as any).map = tex
          try {
            // keep material double-sided by default so textures remain visible
            mat.side = THREE.DoubleSide
          } catch {}

          // log the material type for debugging
          try {
            console.log(`[v0] applyTexture: applying to material ${mat.type || mat.constructor?.name} on mesh '${meshInfo.name}'`)
          } catch {}

          // If material side is not set or is back-facing, make it double-sided so
          // textures remain visible even if normals are inverted in the source mesh.
          try {
            mat.side = mat.side ?? THREE.DoubleSide
          } catch {}

          // ensure base color is white so texture isn't tinted
          if ("color" in mat) mat.color = new THREE.Color(0xffffff)
          else (mat as any).color = new THREE.Color(0xffffff)

          // set common PBR defaults that make the texture visible
          if ("roughness" in mat) mat.roughness = mat.roughness ?? 0.8
          if ("metalness" in mat) mat.metalness = mat.metalness ?? 0
          mat.needsUpdate = true
        }

        // Ensure the geometry has reasonable normals; if the source model has inverted
        // normals the texture will appear on the underside — recomputing vertex normals
        // often fixes that (this is non-destructive for most meshes).
        try {
          const geom = meshInfo.mesh.geometry as THREE.BufferGeometry
          if (geom && !(geom as any).attributes?.normal) {
            ;(geom as any).computeVertexNormals?.()
          } else if (geom) {
            // compute anyway to ensure normals orientation is consistent
            ;(geom as any).computeVertexNormals?.()
          }
        } catch (err) {
          // non-fatal
          console.warn("[v0] computeVertexNormals failed", err)
        }

        if (Array.isArray(meshInfo.mesh.material)) {
          meshInfo.mesh.material.forEach((m) => applyMap(m))
        } else {
          applyMap(meshInfo.mesh.material)
        }

        setSelectedTexture(textureFilename)
        setSelectedColor(null)
        console.log("[v0] Applied texture to mesh:", meshInfo.name, textureUrl, "hasUV:", !!hasUV)
      },
      undefined,
      (err) => {
        console.error("[v0] Failed to load texture:", textureUrl, err)
      }
    )
  }

  // Apply a random texture from the available options
  const applyRandomTexture = () => {
    if (TEXTURE_FILENAMES.length === 0) return
    const randomIndex = Math.floor(Math.random() * TEXTURE_FILENAMES.length)
    const randomTexture = TEXTURE_FILENAMES[randomIndex]
    applyTextureToSelectedMesh(randomTexture)
  }

  // Apply flooring configuration to the 3D model
  const applyFlooringConfiguration = (config: any) => {
    if (!config) return

    const targetName = "Modern_Living_Room_Planks_0"
    const meshInfo = meshes.find((m) => m.name === targetName)
    if (!meshInfo) {
      console.warn("[v0] applyFlooringConfiguration: target mesh not found:", targetName)
      return
    }

    console.log("[v0] Applying flooring configuration:", config)

    // Map pattern to texture (prefer pattern images for visible tiling)
    let textureFilename: string | null = null
    let textureOptions: { rotation?: number; repeat?: [number, number] } | undefined = undefined
    if (config.pattern) {
      switch (config.pattern) {
        case "Straight Plank":
          // Use the straight-plank preview image which shows plank layout
          textureFilename = "/images/materials/125-DSC07025.jpg"
          // keep default repeat so the loader heuristics size it; allow moderate repeat for clarity
          textureOptions = { repeat: [2, 2] }
          break
        case "Herringbone":
          // Use the herringbone pattern preview image
          textureFilename = "/images/materials/238-DSC06805.jpg"
          // Herringbone often benefits from a higher tile count to avoid huge visible tiles
          textureOptions = { rotation: 0, repeat: [3, 3] }
          break
        case "Chevron":
          // Use the chevron pattern preview image
          textureFilename = "/images/materials/222-DSC06838.jpg"
          textureOptions = { rotation: 0, repeat: [3, 3] }
          break
      }
    }

    // Map finish and finishVariant to color
    let colorHex = "#DEB887" // Default oak color
    if (config.finish && config.finishVariant) {
      switch (config.finishVariant.toLowerCase()) {
        case "natural varnish mat":
        case "natural oil mat":
          colorHex = "#DEB887" // Natural oak
          break
        case "white":
          colorHex = "#F5F5DC" // White
          break
        case "crema":
          colorHex = "#F5DEB3" // Cream
          break
        case "nugat":
          colorHex = "#D2B48C" // Tan
          break
        case "nugat dark":
          colorHex = "#BC8F5E" // Dark tan
          break
        case "honey":
          colorHex = "#DAA520" // Golden
          break
        case "honey dark":
          colorHex = "#B8860B" // Dark golden
          break
        case "atacama":
          colorHex = "#F4E4BC" // Light beige
          break
        case "alabaster":
          colorHex = "#E8DCC0" // Alabaster
          break
        case "karamel":
          colorHex = "#C68E17" // Caramel
          break
        case "avanti":
          colorHex = "#8B4513" // Saddle brown
          break
        case "vulcano":
          colorHex = "#2F1B14" // Dark brown
          break
      }
    }

    // Apply color first
    applyColorToSelectedMesh(colorHex)

    // Apply texture if available
    if (textureFilename) {
      // Slight delay to ensure color application completes
      setTimeout(() => {
        applyTextureToSelectedMesh(textureFilename!, textureOptions)
      }, 100)
    }

    console.log("[v0] Applied flooring config - Pattern:", config.pattern, "Color:", colorHex, "Texture:", textureFilename)
  }

  // Calculate price based on selections
  const calculatePrice = () => {
    let basePrice = 1500 // Base price in euros
    
    // Material pricing
    const materialPrices: Record<string, number> = {
      "melamine-premium": 0,
      "mdf-melamine": -200,
      "mdf-paint": 100,
      "wood-veneer": 300,
      "solid-wood": 500,
      "laminate": -100,
    }
    
    // Thickness pricing
    const thicknessPrices: Record<string, number> = {
      "2cm": 0,
      "3cm": 200,
      "3cm-shelves": 150,
    }
    
    basePrice += materialPrices[selectedMaterial] || 0
    basePrice += thicknessPrices[selectedThickness] || 0
    
    return basePrice
  }

  // Handle quote request - opens modal
  const handleQuoteRequest = () => {
    setModalType("quote")
    setShowContactModal(true)
  }

  // Submit quote request with contact info
  const submitQuoteRequest = async (contactData: { name: string; email: string; phone: string }) => {
    setIsSubmitting(true)
    try {
      const materialObj = MATERIALS.find(m => m.id === selectedMaterial)
      const colorObj = COLOR_OPTIONS.find(c => c.id === selectedColor)
      const thicknessObj = THICKNESSES.find(t => t.id === selectedThickness)
      
      const configuration = {
        // Flooring specifications
        type: flooringConfig?.mode || "Not specified",
        pattern: flooringConfig?.pattern || "Not specified", 
        size: flooringConfig?.dimensions || "Not specified",
        knots: flooringConfig?.knotCategory || "Not specified",
        finish: flooringConfig?.finish || "Not specified",
        finishVariant: flooringConfig?.finishVariant || "Not specified",
        bevel: flooringConfig?.bevel || "Not specified",
        brushing: flooringConfig?.brushing || "Not specified",
        // Material & construction
        material: materialObj ? t[materialObj.nameKey as keyof typeof t] : "Not selected",
        // Appearance & finish
        color: colorObj ? t[colorObj.nameKey as keyof typeof t] : "Not selected",
        texture: selectedTexture ? TEXTURE_NAMES[selectedTexture] || selectedTexture : "Not selected",
        thickness: thicknessObj ? t[thicknessObj.nameKey as keyof typeof t] : "Not selected",
        estimatedPrice: `${calculatePrice()} €`,
      }

      const response = await fetch("/api/send-quote-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          configuration,
          language: language,
          customerName: contactData.name || "Customer",
          customerEmail: contactData.email,
          customerPhone: contactData.phone,
        }),
      })

      const data = await response.json()
      if (data.success) {
        alert(`✅ ${t.submitRequest} - ${data.requestNumber}\n\n${t.requestSent}`)
      } else {
        throw new Error(data.error)
      }
    } catch (error) {
      console.error("Error submitting quote request:", error)
      throw error
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handle order - opens modal
  const handleOrder = () => {
    setModalType("order")
    setShowContactModal(true)
  }

  // Submit order with contact info
  const submitOrder = async (contactData: { name: string; email: string; phone: string }) => {
    setIsSubmitting(true)
    try {
      const materialObj = MATERIALS.find(m => m.id === selectedMaterial)
      const colorObj = COLOR_OPTIONS.find(c => c.id === selectedColor)
      const thicknessObj = THICKNESSES.find(t => t.id === selectedThickness)
      
      const configuration = {
        // Flooring specifications
        type: flooringConfig?.mode || "Not specified",
        pattern: flooringConfig?.pattern || "Not specified", 
        size: flooringConfig?.dimensions || "Not specified",
        knots: flooringConfig?.knotCategory || "Not specified",
        finish: flooringConfig?.finish || "Not specified",
        finishVariant: flooringConfig?.finishVariant || "Not specified",
        bevel: flooringConfig?.bevel || "Not specified",
        brushing: flooringConfig?.brushing || "Not specified",
        // Material & construction
        material: materialObj ? t[materialObj.nameKey as keyof typeof t] : "Not selected",
        // Appearance & finish
        color: colorObj ? t[colorObj.nameKey as keyof typeof t] : "Not selected",
        texture: selectedTexture ? TEXTURE_NAMES[selectedTexture] || selectedTexture : "Not selected",
        thickness: thicknessObj ? t[thicknessObj.nameKey as keyof typeof t] : "Not selected",
        estimatedPrice: `${calculatePrice()} €`,
      }

      const response = await fetch("/api/send-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          configuration,
          language: language,
          customerName: contactData.name || "Customer",
          customerEmail: contactData.email,
        }),
      })

      const data = await response.json()
      if (data.success) {
        alert(`✅ ${t.orderNow} - ${data.orderNumber}\n\n${t.orderSent}`)
      } else {
        throw new Error(data.error)
      }
    } catch (error) {
      console.error("Error submitting order:", error)
      throw error
    } finally {
      setIsSubmitting(false)
    }
  }

  const toggleMeshVisibility = (meshName: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setHiddenMeshes((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(meshName)) {
        newSet.delete(meshName)
      } else {
        newSet.add(meshName)
      }
      return newSet
    })
    console.log("[v0] Toggled visibility for mesh:", meshName)
  }

  // Export UVs and indices for a mesh as JSON (copy to clipboard and trigger download)
  const exportMeshUVs = async (mesh: THREE.Mesh | undefined) => {
    if (!mesh) return
    const geom = mesh.geometry as THREE.BufferGeometry
    if (!geom) {
      alert("No geometry found on mesh")
      return
    }

    const uvAttr = (geom.attributes as any)?.uv
    const posAttr = (geom.attributes as any)?.position
    const index = geom.index

    if (!uvAttr) {
      alert("This mesh has no UV attribute")
      return
    }

    // uv array is flat [u0,v0,u1,v1,...]
    const uvArray: number[] = Array.from((uvAttr.array as ArrayLike<number>) || [])
    const posArray: number[] = Array.from((posAttr?.array as ArrayLike<number>) || [])
    const indexArray: number[] | null = index ? Array.from(index.array as ArrayLike<number>) : null

    // Build faces (triangles) from index if present, otherwise infer sequential triangles from positions
    let faces: number[][] = []
    if (indexArray) {
      for (let i = 0; i < indexArray.length; i += 3) {
        faces.push([indexArray[i], indexArray[i + 1], indexArray[i + 2]])
      }
    } else if (posArray && posArray.length >= 9) {
      const vertCount = posArray.length / 3
      for (let i = 0; i < vertCount; i += 3) {
        if (i + 2 < vertCount) faces.push([i, i + 1, i + 2])
      }
    }

    const payload = {
      name: mesh.name || "unnamed",
      vertexCount: posAttr?.count ?? 0,
      uvs: uvArray,
      indices: indexArray,
      faces,
    }

    const text = JSON.stringify(payload, null, 2)

    // Try copy to clipboard
    try {
      if (navigator?.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text)
        console.log("[v0] UVs copied to clipboard for mesh", payload.name)
      }
    } catch (err) {
      console.warn("clipboard copy failed", err)
    }

    // Trigger download
    try {
      const blob = new Blob([text], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${(mesh.name || "mesh").replace(/\s+/g, "_")}_uvs.json`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
      console.log("[v0] UVs downloaded for mesh", payload.name)
    } catch (err) {
      console.error("Failed to download UVs", err)
    }
  }

  // Save currently applied texture (from selectedTexture filename or from material.map) to user's machine
  const saveCurrentTexture = async () => {
    if (selectedTexture) {
      const url = "/textures/" + encodeURIComponent(selectedTexture)
      try {
        const res = await fetch(url)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const blob = await res.blob()
        const a = document.createElement("a")
        a.href = URL.createObjectURL(blob)
        a.download = selectedTexture.replace(/\s+/g, "_")
        document.body.appendChild(a)
        a.click()
        a.remove()
        URL.revokeObjectURL(a.href)
        console.log("[v0] Texture downloaded:", url)
        return
      } catch (err) {
        console.error("Failed to fetch texture by filename:", err)
      }
    }

    // Fallback: try to read from selected mesh material map
    if (selectedMesh) {
      const meshInfo = meshes.find((m) => m.name === selectedMesh)
      const mat = meshInfo?.mesh?.material
      const map = Array.isArray(mat) ? (mat[0] as any).map : (mat as any)?.map
      if (map && (map as any).image) {
        const img: any = (map as any).image
        // If image.src is a data URL or blob URL, fetch it; otherwise, try to draw to canvas
        const src = img.src || img.currentSrc
        try {
          if (src) {
            const res = await fetch(src)
            if (res.ok) {
              const blob = await res.blob()
              const a = document.createElement("a")
              const filename = (selectedTexture || `${selectedMesh}_texture.png`).replace(/\s+/g, "_")
              a.href = URL.createObjectURL(blob)
              a.download = filename
              document.body.appendChild(a)
              a.click()
              a.remove()
              URL.revokeObjectURL(a.href)
              console.log("[v0] Texture downloaded from material.map src")
              return
            }
          }
        } catch (err) {
          console.warn("Failed to fetch map.src, will try canvas capture", err)
        }

        // Canvas fallback: draw image onto canvas and download
        try {
          const canvas = document.createElement("canvas")
          canvas.width = img.width || 1024
          canvas.height = img.height || 1024
          const ctx = canvas.getContext("2d")
          if (ctx) {
            ctx.drawImage(img, 0, 0)
            canvas.toBlob((blob) => {
              if (!blob) return
              const a = document.createElement("a")
              a.href = URL.createObjectURL(blob)
              a.download = (selectedTexture || `${selectedMesh}_texture.png`).replace(/\s+/g, "_")
              document.body.appendChild(a)
              a.click()
              a.remove()
              URL.revokeObjectURL(a.href)
              console.log("[v0] Texture downloaded via canvas fallback")
            })
            return
          }
        } catch (err) {
          console.error("Canvas fallback failed for texture download", err)
        }
      }
    }

    alert("No texture available to save for the selected mesh")
  }

  // Copy visibility state (hidden and visible mesh name arrays) to clipboard
  const copyVisibilityState = async () => {
    const hidden = Array.from(hiddenMeshes)
    const allNames = meshes.map((m) => m.name)
    const visible = allNames.filter((n) => !hiddenMeshes.has(n))
    const payload = { hidden, visible }
    const text = JSON.stringify(payload, null, 2)

    // Try navigator.clipboard first, fallback to textarea copy
    try {
      if (navigator?.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text)
        // small feedback for dev/testing
        console.log("[v0] Copied visibility state to clipboard")
        // lightweight user feedback
        try {
          // prefer subtle feedback; alert used as a safe fallback
          // eslint-disable-next-line no-alert
          alert("Copied visibility (hidden + visible) to clipboard")
        } catch {}
        return
      }
    } catch (err) {
      console.warn("[v0] navigator.clipboard failed", err)
    }

    // Fallback
    try {
      const ta = document.createElement("textarea")
      ta.value = text
      ta.style.position = "fixed"
      ta.style.left = "-9999px"
      document.body.appendChild(ta)
      ta.select()
      document.execCommand("copy")
      document.body.removeChild(ta)
      // eslint-disable-next-line no-alert
      alert("Copied visibility (hidden + visible) to clipboard (fallback)")
    } catch (err) {
      console.error("[v0] copy fallback failed", err)
      // eslint-disable-next-line no-alert
      alert("Copy failed; see console for details")
    }
  }

  return (
    <div className="flex h-screen bg-background relative">

      {/* Bottom navigation bar - mobile and tablet only */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border shadow-lg">
        <div className="grid grid-cols-3 gap-1 p-2 pb-safe">
          <button
            className={`flex flex-col items-center gap-1 px-2 py-2 rounded-lg transition-colors ${
              mobileTab === "design" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => setMobileTab(mobileTab === "design" ? null : "design")}
          >
            <Layers className="h-5 w-5" />
            <span className="text-[10px] font-medium">Design</span>
          </button>

          <button
            className={`flex flex-col items-center gap-1 px-2 py-2 rounded-lg transition-colors ${
              mobileTab === "appearance" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => setMobileTab(mobileTab === "appearance" ? null : "appearance")}
          >
            <Palette className="h-5 w-5" />
            <span className="text-[10px] font-medium">Style</span>
          </button>

          <button
            className={`flex flex-col items-center gap-1 px-2 py-2 rounded-lg transition-colors ${
              mobileTab === "checkout" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => setMobileTab(mobileTab === "checkout" ? null : "checkout")}
          >
            <Package className="h-5 w-5" />
            <span className="text-[10px] font-medium">Order</span>
          </button>
        </div>
      </div>



      {/* Design Panel - Materials & Thickness - mobile/tablet only */}
      <div
        className={`lg:hidden fixed bottom-16 left-0 right-0 z-35 bg-card border-t border-border shadow-lg max-h-[60vh] overflow-auto transform transition-transform duration-300 ease-out ${
          mobileTab === "design" ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="p-4 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Design Options</h3>
            <Button variant="ghost" size="icon" onClick={() => setMobileTab(null)}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Materials Section (removed) */}
          {showMaterials && (
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-foreground">{t.materials}</h4>
              <div className="grid grid-cols-2 gap-2">
                {MATERIALS.map((material) => {
                  const isSelected = selectedMaterial === material.id
                  const Icon = material.icon
                  return (
                    <button
                      key={material.id}
                      onClick={() => setSelectedMaterial(material.id)}
                      className={`flex items-center gap-2 px-3 py-3 rounded-lg border-2 transition-all text-sm font-medium ${
                        isSelected
                          ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
                          : "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
                      }`}
                    >
                      <Icon className="h-5 w-5 flex-shrink-0" />
                      <span className="truncate">{String(t[material.nameKey as keyof typeof t])}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Thickness Section */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-foreground">{t.materialThickness}</h4>
            <div className="grid grid-cols-1 gap-2">
              {THICKNESSES.map((thickness) => {
                const isSelected = selectedThickness === thickness.id
                const Icon = thickness.icon
                return (
                  <button
                    key={thickness.id}
                    onClick={() => setSelectedThickness(thickness.id)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 transition-all text-sm font-medium ${
                      isSelected
                        ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
                        : "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
                    }`}
                  >
                    <Icon className="h-5 w-5 flex-shrink-0" />
                    <span className="text-left">{String(t[thickness.nameKey as keyof typeof t])}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>

  {/* Appearance Panel - Colors & Textures - mobile/tablet only */}
  {showAppearance && (
  <div
        className={`lg:hidden fixed bottom-16 left-0 right-0 z-35 bg-card border-t border-border shadow-lg max-h-[60vh] overflow-auto transform transition-transform duration-300 ease-out ${
          mobileTab === "appearance" ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Style & Appearance</h3>
            <Button variant="ghost" size="icon" onClick={() => setMobileTab(null)}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Nested Tabs */}
          <div className="flex gap-2 bg-muted p-1 rounded-lg">
            <button
              onClick={() => setAppearanceTab("colors")}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-md transition-all font-medium text-sm ${
                appearanceTab === "colors"
                  ? "bg-background shadow-sm text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Palette className="h-4 w-4" />
              {t.colors}
            </button>
            <button
              onClick={() => setAppearanceTab("textures")}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-md transition-all font-medium text-sm ${
                appearanceTab === "textures"
                  ? "bg-background shadow-sm text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <ImageIcon className="h-4 w-4" />
              {t.textures}
            </button>
          </div>

          {/* Quick Actions */}
          <div className="flex gap-2">
            <Button
              onClick={() => randomizeFloorAppearance()}
              size="sm"
              className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
            >
              <Shuffle className="h-4 w-4 mr-1" />
              Randomize
            </Button>
            <Button
              onClick={() => applyRandomTexture()}
              size="sm"
              variant="outline"
              className="flex-1"
            >
              <ImageIcon className="h-4 w-4 mr-1" />
              Random
            </Button>
          </div>

          {/* Colors Tab Content */}
          {appearanceTab === "colors" && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                {COLOR_OPTIONS.map((color) => {
                  const isSelected = selectedColor === color.id
                  const colorName = String(t[color.nameKey as keyof typeof t])
                  return (
                    <button
                      key={color.id}
                      onClick={() => applyColorToSelectedMesh(color.id)}
                      className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg border-2 transition-all ${
                        isSelected
                          ? "border-primary bg-primary/10 shadow-md"
                          : "border-border hover:border-primary/50 hover:bg-muted/50"
                      }`}
                    >
                      {color.bestseller && (
                        <div className="absolute -top-1.5 -right-1.5 bg-amber-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full shadow-sm z-10">
                          ★
                        </div>
                      )}
                      <div
                        className="h-8 w-8 rounded-lg border-2 border-border flex-shrink-0"
                        style={{ backgroundColor: color.id }}
                      />
                      <div className="flex-1 text-left">
                        <div className="text-xs font-semibold truncate">{colorName}</div>
                      </div>
                      {isSelected && (
                        <div className="h-2.5 w-2.5 rounded-full bg-primary flex-shrink-0" />
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Textures Tab Content */}
          {appearanceTab === "textures" && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {TEXTURE_FILENAMES.map((fn) => {
                  const isSelected = selectedTexture === fn
                  return (
                    <button
                      key={fn}
                      className={`relative aspect-square rounded-lg border-2 overflow-hidden transition-all ${
                        isSelected ? "border-primary ring-2 ring-primary" : "border-border hover:border-primary/50"
                      }`}
                      onClick={() => applyTextureToSelectedMesh(fn)}
                    >
                      <img
                        src={`/textures/${encodeURIComponent(fn)}`}
                        alt="Texture"
                        loading="lazy"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          ;(e.currentTarget as HTMLImageElement).style.opacity = "0.35"
                        }}
                      />
                      {isSelected && (
                        <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                          <div className="h-3 w-3 rounded-full bg-primary" />
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
      )}

      {/* Checkout Panel - Order & Quote - mobile/tablet only */}


      <div
        className={`lg:hidden fixed bottom-16 left-0 right-0 z-35 bg-card border-t border-border shadow-lg max-h-[60vh] overflow-auto transform transition-transform duration-300 ease-out ${
          mobileTab === "checkout" ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">{t.orderNow}</h3>
            <Button variant="ghost" size="icon" onClick={() => setMobileTab(null)}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Ready-in-days animated banner (replaces countdown) */}
          <ReadyInDaysBanner targetDays={56} />

          {/* Price Display */}
          <div className="bg-black dark:bg-white text-white dark:text-black px-4 py-4 rounded-lg mb-4">
            <div className="text-center">
              <div className="text-3xl font-bold mb-2">{calculatePrice().toLocaleString()} €</div>
              <div className="text-xs opacity-80">
                {t.freeDelivery}<br />
                {t.deliveryTime}<br />
                {t.taxIncluded}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2">
            <Button
              onClick={() => {
                handleQuoteRequest()
                setMobileTab(null)
              }}
              variant="outline"
              className="w-full h-12 text-base font-semibold"
            >
              <Clipboard className="h-5 w-5 mr-2" />
              {t.submitRequest}
            </Button>
            
            <Button
              onClick={() => {
                handleOrder()
                setMobileTab(null)
              }}
              className="w-full h-12 text-base font-semibold bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white shadow-lg"
            >
              <Package className="h-5 w-5 mr-2" />
              {t.orderNow}
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 relative min-h-0 flex flex-col pb-16 lg:pb-0">
        <div className="absolute top-4 md:top-6 left-1/2 -translate-x-1/2 z-10 flex gap-1 md:gap-2 bg-card rounded-lg shadow-lg p-1 md:p-2 border border-border">
          {/* Auto-rotate control (desktop only) */}
          <Button
            variant={autoRotate ? "default" : "ghost"}
            size="icon"
            className="hidden md:inline-flex h-9 w-9"
            onClick={() => setAutoRotate(!autoRotate)}
            title={autoRotate ? t.autoRotate + " " + t.off : t.autoRotate + " " + t.on}
          >
            <RotateCw className="h-4 w-4" />
          </Button>
          <div className="h-6 w-px bg-border" />

          <ThemeToggle />
          <LanguageSelector />
        </div>

        <div className="flex-1 relative overflow-hidden bg-muted">
          {isModelLoading && <LoadingSpinner text={t.loadingModel} />}
          <div className="absolute inset-0 md:right-[200px]">
            <Canvas
            camera={{ position: [0, 2, 5], fov: 50 }}
            shadows
            onCreated={({ gl }) => {
              try {
                ;(gl as any).physicallyCorrectLights = true
                ;(gl as any).outputEncoding = (THREE as any).sRGBEncoding
                ;(gl as any).toneMapping = (THREE as any).ACESFilmicToneMapping
                ;(gl as any).toneMappingExposure = exposure
                rendererRef.current = gl as any
              } catch (e) {
                console.warn("WebGL init warning:", e)
              }
            }}
          >
            {/* Reduced lighting: lower intensities to avoid over-bright scene */}
            <ambientLight intensity={0.12} />
            {/* Directional light softened and shadows disabled to reduce harsh contrast */}
            <directionalLight position={[10, 10, 5]} intensity={0.6} castShadow={false} />
            {/* Softer fill/spot light */}
            <spotLight position={[-10, 8, -5]} intensity={0.15} />

            <Suspense fallback={null}>
              {modelUrl && (
                <Bounds fit clip margin={1.2}>
                  <AnimatedModelWrapper isPanelOpen={mobileTab !== null}>
                    <Center>
                      <Model
                        url={modelUrl}
                        onMeshesExtracted={handleMeshesExtracted}
                        selectedMesh={selectedMesh}
                        onMeshClick={handleMeshClick}
                        hiddenMeshes={hiddenMeshes}
                        onLoadComplete={handleModelLoadComplete}
                      />
                    </Center>
                  </AnimatedModelWrapper>
                </Bounds>
              )}
              {/* Use Environment without forcing a bright background; this keeps subtle IBL */}
              <Environment preset="studio" background={false} />
            </Suspense>

            <CameraConstraints minY={0.5} controlsRef={orbitControlsRef} />
            <OrbitControls
              ref={orbitControlsRef}
              enableDamping
              dampingFactor={0.05}
              // Prevent rotating under the model (don't allow polar angle > 90deg)
              minPolarAngle={0.1}
              maxPolarAngle={Math.PI / 2 - 0.02}
              // auto-rotate can be toggled from the right-hand editor
              autoRotate={autoRotate}
              autoRotateSpeed={0.8}
            />
          </Canvas>
          </div>

          {!modelUrl && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/90 backdrop-blur-sm">
              <div className="flex flex-col items-center gap-4">
                <Upload className="h-16 w-16 text-muted-foreground" />
                <p className="text-lg font-medium">{t.noModelLoaded}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Debug panel hidden in production - logic kept for development */}
      {/* Right sidebar - Responsive Modern E-commerce Style */}
    <div className="hidden md:block fixed md:absolute top-0 md:top-6 right-0 md:right-6 z-30 w-full md:w-96 lg:w-80 xl:w-96 h-full md:h-auto md:max-h-[calc(100vh-48px)] bg-card border-l md:border border-border md:rounded-xl shadow-2xl overflow-visible">
        <div className="overflow-y-auto overflow-x-visible h-full md:max-h-[calc(100vh-48px)] p-4 md:p-6 space-y-4 md:space-y-6 pb-24 md:pb-6 rounded-xl">
          
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2 flex-1">
              <h2 className="text-lg font-bold text-foreground">{t.editingPlanks}</h2>
              <div className="text-xs font-mono bg-muted/50 px-3 py-2 rounded-lg truncate text-muted-foreground">
                Modern_Living_Room_Planks_0
              </div>
            </div>
          </div>

          {/* Flooring Configurator Section */}
          <FlooringConfigurator
            inline
            onApply={handleConfiguratorApply}
          />

          {/* Thickness Section (removed) */}
          {showMaterials && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-foreground">{t.materialThickness}</h3>
              <div className="grid grid-cols-2 gap-2">
                {THICKNESSES.map((thickness) => {
                  const isSelected = selectedThickness === thickness.id
                  const Icon = thickness.icon
                  return (
                    <button
                      key={thickness.id}
                      onClick={() => setSelectedThickness(thickness.id)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-full border-2 transition-all duration-200 text-xs font-medium ${
                        isSelected
                          ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
                          : "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
                      }`}
                    >
                      <Icon className="h-4 w-4 flex-shrink-0" />
                      <span className="truncate">{String(t[thickness.nameKey as keyof typeof t])}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Colors Section (removed) */}
          {showMaterials && (
            <div className="space-y-3 overflow-visible">
              <h3 className="text-sm font-bold text-foreground">{t.colors}</h3>
              <div className="grid grid-cols-2 gap-2 overflow-visible">
                {COLOR_OPTIONS.map((color) => {
                  const isSelected = selectedColor === color.id
                  const colorName = String(t[color.nameKey as keyof typeof t])
                  return (
                    <ColorPreviewTooltip
                      key={color.id}
                      colorName={colorName}
                      imageUrl={color.imageUrl}
                    >
                      <button
                        onClick={() => applyColorToSelectedMesh(color.id)}
                        className={`group relative flex items-center gap-2 px-3 py-2.5 rounded-full border-2 transition-all duration-200 text-xs font-medium w-full ${
                          isSelected
                            ? "bg-amber-500/10 border-amber-500 shadow-md"
                            : "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
                        }`}
                      >
                        {color.bestseller && (
                          <div className="absolute -top-1.5 -right-1.5 bg-amber-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full shadow-sm z-10">
                            ★ BEST
                          </div>
                        )}
                        <div
                          className="h-5 w-5 rounded-full border-2 border-border flex-shrink-0"
                          style={{ backgroundColor: color.id }}
                        />
                        <span className="truncate">{colorName}</span>
                        {isSelected && (
                          <div className="ml-auto">
                            <div className="h-2 w-2 rounded-full bg-amber-500" />
                          </div>
                        )}
                      </button>
                    </ColorPreviewTooltip>
                  )
                })}
              </div>
            </div>
          )}

          {/* Thickness Section */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-foreground">{t.materialThickness}</h3>
            <div className="grid grid-cols-2 gap-2">
              {THICKNESSES.map((thickness) => {
                const isSelected = selectedThickness === thickness.id
                const Icon = thickness.icon
                return (
                  <button
                    key={thickness.id}
                    onClick={() => setSelectedThickness(thickness.id)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-full border-2 transition-all duration-200 text-xs font-medium ${
                      isSelected
                        ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md"
                        : "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50"
                    }`}
                  >
                    <Icon className="h-4 w-4 flex-shrink-0" />
                    <span className="truncate text-left">{String(t[thickness.nameKey as keyof typeof t])}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Textures Section */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
              <ImageIcon className="h-4 w-4" />
              {t.textures}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {TEXTURE_FILENAMES.map((fn) => {
                const isSelected = selectedTexture === fn
                const displayName = TEXTURE_NAMES[fn] || `Texture ${fn.split('_').pop()?.split('.')[0] || fn}`
                const isBestseller = displayName.includes("Oak") || displayName.includes("Chêne")
                
                return (
                  <button
                    key={fn}
                    title={displayName}
                    onClick={() => applyTextureToSelectedMesh(fn)}
                    className={`group relative flex flex-col items-center gap-2 p-3 rounded-xl transition-all duration-200 ${
                      isSelected 
                        ? "bg-primary/10 border-2 border-primary shadow-lg ring-2 ring-primary/20" 
                        : "bg-muted/30 border-2 border-transparent hover:border-primary/30 hover:bg-muted/50 hover:shadow-md"
                    }`}
                  >
                    {isBestseller && (
                      <div className="absolute -top-2 -right-2 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md z-10 flex items-center gap-1">
                        ★ BEST
                      </div>
                    )}
                    <div className={`relative w-full aspect-square rounded-lg overflow-hidden ${
                      isSelected ? "ring-2 ring-primary" : ""
                    }`}>
                      <img
                        src={`/textures/${encodeURIComponent(fn)}`}
                        alt={displayName}
                        className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-110"
                        onError={(e) => {
                          ;(e.currentTarget as HTMLImageElement).style.opacity = "0.35"
                        }}
                      />
                    </div>
                    <div className="text-xs font-medium text-center w-full truncate">
                      {displayName}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-2 pt-4 border-t border-border">
            <Button
              variant="outline"
              size="sm"
              onClick={() => applyRandomTexture()}
              className="w-full justify-start gap-2 rounded-full"
            >
              <Shuffle className="h-4 w-4" />
              {t.random}
            </Button>
          </div>

          {/* Pricing Section */}
          <div className="space-y-4 pt-4 border-t-2 border-border">
            {/* Ready-in-days animated banner (replaces countdown) */}
            <ReadyInDaysBanner targetDays={56} />

            {/* Price Display */}
            <div className="bg-black dark:bg-white text-white dark:text-black px-4 py-4 rounded-lg">
              <div className="flex items-baseline justify-between">
                <div>
                  <div className="text-3xl font-bold">{calculatePrice().toLocaleString()} €</div>
                  <div className="text-xs opacity-80 mt-1">
                    {t.freeDelivery}<br />
                    {t.deliveryTime}<br />
                    {t.taxIncluded}
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2">
              <Button
                onClick={handleQuoteRequest}
                variant="outline"
                className="w-full h-12 text-base font-semibold rounded-lg border-2 hover:bg-muted transition-all duration-200 hover:scale-[1.02]"
              >
                <Clipboard className="h-5 w-5 mr-2" />
                {t.submitRequest}
              </Button>
              
              <Button
                onClick={handleOrder}
                className="w-full h-12 text-base font-semibold rounded-lg bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:shadow-xl"
              >
                <Package className="h-5 w-5 mr-2" />
                {t.orderNow}
              </Button>
            </div>
          </div>

        </div>
      </div>

      {/* Contact Modal */}
      <ContactModal
        open={showContactModal}
        onClose={() => setShowContactModal(false)}
        onSubmit={modalType === "order" ? submitOrder : submitQuoteRequest}
        type={modalType}
        isSubmitting={isSubmitting}
      />
    </div>
  )
}
