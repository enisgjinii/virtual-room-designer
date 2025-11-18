"use client"

import type React from "react"
import { useState, useRef, Suspense, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Canvas, useThree, useFrame } from "@react-three/fiber"
import { OrbitControls, Center, Bounds } from "@react-three/drei"
import priceList from "@/price-list.json"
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
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"

// Preload models for faster loading (commented out since using custom loader)
// useGLTF.preload("/models/Simple Modern Living Room.glb")
// useGLTF.preload("/models/White Modern Living Room.glb")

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
  const [scene, setScene] = useState<THREE.Group | null>(null)
  const [meshesExtracted, setMeshesExtracted] = useState(false)

  useEffect(() => {
    const loader = new GLTFLoader()
    
    // Custom texture loading with error handling
    loader.load(
      url,
      (gltf) => {
        // Traverse and handle materials with failed textures
        gltf.scene.traverse((object) => {
          if ((object as THREE.Mesh).isMesh) {
            const mesh = object as THREE.Mesh
            const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
            
            materials.forEach((material) => {
              if (material) {
                // Ensure all materials have proper lighting properties
                if ('color' in material && !material.color) {
                  material.color = new THREE.Color(0x8B4513) // Brown color for wood
                }
                
                // Set default material properties for proper lighting
                if ('metalness' in material) {
                  material.metalness = material.metalness ?? 0.0
                }
                if ('roughness' in material) {
                  material.roughness = material.roughness ?? 0.8
                }
                
                // Only handle failed textures (blob URLs)
                if ('map' in material && material.map) {
                  // Check if texture failed to load (blob URL that doesn't exist)
                  if (material.map.image && material.map.image.src && material.map.image.src.startsWith('blob:')) {
                    // Replace with a default material
                    material.map = null
                    material.color = new THREE.Color(0x8B4513) // Brown color for wood
                  }
                }
                
                // Ensure material updates
                material.needsUpdate = true
              }
            })
          }
        })
        
        setScene(gltf.scene)
      },
      (progress) => {
        console.log('Loading progress:', (progress.loaded / progress.total) * 100 + '%')
      },
      (error) => {
        console.error('Error loading GLTF:', error)
        // Create a fallback scene
        const fallbackScene = new THREE.Group()
        setScene(fallbackScene)
      }
    )
  }, [url])

  useEffect(() => {
    if (!scene) return
    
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
    if (!scene) return
    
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

  if (!scene) return null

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
function ReadyInDaysBanner({ targetDays = 42, t }: { targetDays?: number; t: any }) {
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
      <div className="text-sm font-semibold mb-1">{t.orderReadyIn}</div>
      <div className="text-2xl font-bold">{display} {t.days}</div>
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
  const [selectedMaterial, setSelectedMaterial] = useState<string>("melamine-premium")
  const [selectedTexture, setSelectedTexture] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  // Flooring configuration state
  const [flooringConfig, setFlooringConfig] = useState<any>(null)
  // Square meters input
  const [squareMeters, setSquareMeters] = useState<string>("")
  // removed debug toggles: FlipY and DoubleSide (keep behavior deterministic)
  const [exposure, setExposure] = useState<number>(0.25)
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
  const showMaterials = true
  const showAppearance = true
  // Loading state for 3D model
  const [isModelLoading, setIsModelLoading] = useState(true)
  const [showContactModal, setShowContactModal] = useState(false)
  const [modalType, setModalType] = useState<"order" | "quote">("quote")
  // Price change animation state
  const [priceChanged, setPriceChanged] = useState(false)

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

  // Color options with labels and preview images (only valid images)
  const COLOR_OPTIONS = [
    { id: "#FFFFFF", nameKey: "white", bestseller: false, imageUrl: "/images/materials/egger-weiss.jpg" },
    { id: "#F5F5DC", nameKey: "alpineWhite", bestseller: false, imageUrl: "/images/materials/egger-alpinweiss.jpg" },
    { id: "#5A5A5A", nameKey: "multiplexGrey", bestseller: false, imageUrl: "/images/materials/multiplex-dekorgrau.jpg" },
    { id: "#2F4F4F", nameKey: "basaltGrey", bestseller: false, imageUrl: "/images/materials/egger-anthrazit.jpg" },
    { id: "#F5DEB3", nameKey: "sandBeige", bestseller: false, imageUrl: "/images/materials/egger-sandbeige.jpg" },
    { id: "#800020", nameKey: "burgundyRed", bestseller: false, imageUrl: "/images/materials/egger-burgundrot.jpg" },
    { id: "#DEB887", nameKey: "oak", bestseller: false, imageUrl: "/images/materials/egger-eiche.jpg" },
    { id: "#654321", nameKey: "walnut", bestseller: false, imageUrl: "/images/materials/egger-nussbaum.jpg" },
  ]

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

    // apply color only
    applyColorToSelectedMesh(color)
    console.log("[v0] Randomize: color-only", color)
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
    console.log("[v0] Applied color to mesh:", meshInfo.name, colorHex)
  }

  // Apply a texture (image URL or filename) to the currently selected mesh
  // options: rotation (radians), repeat: [x,y]
  // Map pattern names to texture files
  const getPatternTexture = (pattern: string | null): string | null => {
    if (!pattern) return null
    
    // Map patterns to available texture files
    const patternTextureMap: Record<string, string> = {
      "Straight Plank": "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB.jpeg",
      "Herringbone": "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_1.jpeg", 
      "Chevron": "texture;jsessionid=3704EBDB97A7B261731752C6C54F3ACB_2.jpeg"
    }
    
    return patternTextureMap[pattern] || null
  }

  // Apply a pattern texture to a mesh
  const applyPatternTexture = (meshInfo: MeshInfo, textureFile: string) => {
    if (!meshInfo || !meshInfo.mesh.material) return

    const material = meshInfo.mesh.material
    const textureUrl = `/textures/${encodeURIComponent(textureFile)}`
    
    console.log("[v0] Loading texture from:", textureUrl)
    
    // Load texture using Three.js TextureLoader
    const textureLoader = new THREE.TextureLoader()
    textureLoader.load(
      textureUrl,
      (texture) => {
        // Configure texture for flooring
        texture.wrapS = THREE.RepeatWrapping
        texture.wrapT = THREE.RepeatWrapping
        texture.repeat.set(4, 4) // Adjust repeat pattern as needed
        
        // Apply texture to material
        if (Array.isArray(material)) {
          material.forEach((mat) => {
            if (mat && 'map' in mat) {
              mat.map = texture
              mat.needsUpdate = true
            }
          })
        } else if (material && 'map' in material) {
          material.map = texture
          material.needsUpdate = true
        }
        
        console.log("[v0] Texture applied successfully:", textureFile)
      },
      (progress) => {
        console.log("[v0] Texture loading progress:", (progress.loaded / progress.total) * 100, '%')
      },
      (error) => {
        console.error("[v0] Failed to load texture:", error)
      }
    )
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

    // Handle pattern texture application
    if (config.pattern) {
      const textureFile = getPatternTexture(config.pattern)
      if (textureFile) {
        applyPatternTexture(meshInfo, textureFile)
        setSelectedTexture(textureFile)
        console.log("[v0] Applied pattern texture:", config.pattern, "->", textureFile)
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

    // Apply color (this will blend with the texture)
    applyColorToSelectedMesh(colorHex)

    console.log("[v0] Applied flooring config - Pattern:", config.pattern, "Color:", colorHex)
  }

  // Calculate price based on selections
  const calculatePrice = () => {
    // If no flooring configuration, return 0 (will display as .00)
    if (!flooringConfig) {
      return 0
    }

    const { mode, dimensions, knotCategory, finish, finishVariant } = flooringConfig

    // Determine product type based on mode
    const productType = mode === "solid" ? "oak_floorboard" : "oak_floorboard_prestige"

    // Map dimensions to price list format
    let dimensionKey = ""
    if (dimensions) {
      // Handle different dimension formats: "100 mm", "70 × 300 mm", etc.
      const dimStr = dimensions.toString().trim()
      let width = 0

      if (dimStr.includes("×")) {
        // Format: "70 × 300 mm" - extract first number
        width = parseInt(dimStr.split("×")[0].trim())
      } else {
        // Format: "100 mm" - extract first number
        width = parseInt(dimStr.split(" ")[0])
      }

      if (productType === "oak_floorboard") {
        if (width === 100) dimensionKey = "100 x 400-2000"
        else if (width === 120) dimensionKey = "120 x 400-2000"
        else if (width === 150) dimensionKey = "150 x 600-2000"
        // Note: 180mm is only available for engineering, not solid
      } else { // oak_floorboard_prestige
        if (width === 120) dimensionKey = "120 x 800-2600"
        else if (width === 150) dimensionKey = "150 x 800-2600"
        else if (width === 180) dimensionKey = "180 x 800-2600"
      }
    }

    // Map knot category from configurator IDs to price-list grade names
    // In the configurator we use ids: 'without', 'some', 'with'
    let gradeKey = ""
    if (knotCategory === "without") gradeKey = "Without knots"
    else if (knotCategory === "some") gradeKey = "Some knots"
    else if (knotCategory === "with") gradeKey = "With knots"

    // Map finish to price list format
    // Configurator uses ids: 'raw', 'unfinished', 'varnished', 'oiled'
    let finishKey = ""
    const fv = (finishVariant || "").toString().toLowerCase()
    if (finish === "raw" || finish === "unfinished") {
      finishKey = "brut_16mm"
    } else if (finish === "varnished") {
      // Map variant names to varnish types
      if (fv.includes("natural") || fv.includes("mat") || fv.includes("white") || fv.includes("crema")) {
        finishKey = "varnish_transparent"
      } else if (fv.includes("topaz") || fv.includes("karamel") || fv.includes("carmel")) {
        finishKey = "varnish_topaz"
      } else {
        // Atacama, Alabaster, Nugat, Honey, etc. are colored
        finishKey = "varnish_colored"
      }
    } else if (finish === "oiled") {
      // Map variant names to oil types
      if (fv.includes("natural") || fv.includes("mat") || fv.includes("white") || fv.includes("crema")) {
        finishKey = "oil_transparent"
      } else {
        // All other variants are colored
        finishKey = "oil_colored"
      }
    }

    // Get price from price list
    try {
      const product = priceList.price_list.products[productType]
      const dimensionEntry = product.find((d: any) => d.dimensions === dimensionKey)
      if (dimensionEntry) {
        const gradeEntry = dimensionEntry.grades.find((g: any) => g.grade === gradeKey)
        if (gradeEntry) {
          // Fall back to brut if finish mapping fails (brut_16mm is always present in JSON)
          const mappedPrice = (gradeEntry as any)[finishKey as keyof typeof gradeEntry] ?? (gradeEntry as any)["brut_16mm"]
          if (typeof mappedPrice === "number") {
            return mappedPrice
          }
        }
      }
      console.warn("Price lookup did not find a match:", {
        productType,
        dimensionKey,
        gradeKey,
        finishKey,
        originalConfig: { mode, dimensions, knotCategory, finish, finishVariant }
      })
    } catch (error) {
      console.warn("Price calculation error:", error)
    }

    // Fallback to 0 if no match found (will display as .00)
    return 0
  }

  // Returns detailed price breakdown: base price, extra brushing charge (if any), bevel charge (if any), and final price per m²
  const getPriceBreakdown = () => {
    const base = calculatePrice()
    // default charges
    let brushingExtra = 0
    let bevelExtra = 0

    try {
      const fv = (flooringConfig?.finishVariant || "").toString().toLowerCase()
      // 'Topaz' and 'Karamel' included brushing; other variants require +2 €/m² if brushing selected
      const brushingIncluded = fv.includes("topaz") || fv.includes("karamel") || fv.includes("carmel")
      if (flooringConfig?.brushing === "brushed" && !brushingIncluded) {
        brushingExtra = 2
      }

      // Add 2€ for bevel if selected
      if (flooringConfig?.bevel === "4v") {
        bevelExtra = 2
      }
    } catch (e) {
      // ignore
    }

    const finalPricePerM2 = Math.round((base + brushingExtra + bevelExtra) * 100) / 100

    // Calculate VAT-inclusive price (divide by 1.2 for 20% VAT)
    const vatInclusivePricePerM2 = Math.round((finalPricePerM2 / 1.2) * 100) / 100
    const totalPrice = Math.round(vatInclusivePricePerM2 * (squareMeters ? parseFloat(squareMeters) : 0) * 100) / 100

    return {
      base,
      brushingExtra,
      bevelExtra,
      finalPricePerM2, // This is now the price before VAT
      vatInclusivePricePerM2, // New: price with VAT included
      finalPrice: vatInclusivePricePerM2, // Keep for backward compatibility
      totalPrice,
    }
  }

  // Handle quote request - opens modal
  const handleQuoteRequest = () => {
    setModalType("quote")
    setShowContactModal(true)
  }

  // Track price changes for animation
  const currentPrice = calculatePrice()
  useEffect(() => {
    setPriceChanged(true)
    const timer = setTimeout(() => setPriceChanged(false), 1000)
    return () => clearTimeout(timer)
  }, [currentPrice])

  // Submit quote request with contact info
  const submitQuoteRequest = async (contactData: { name: string; email: string; phone: string }) => {
    setIsSubmitting(true)
    try {
      const materialObj = MATERIALS.find(m => m.id === selectedMaterial)
      const colorObj = COLOR_OPTIONS.find(c => c.id === selectedColor)
      
      const breakdown = getPriceBreakdown()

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
        // finalPrice is price per m² including VAT
        estimatedPrice: `${breakdown.finalPrice} €`,
        estimatedTotalPrice: `${breakdown.totalPrice} €`,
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
      
      const breakdown = getPriceBreakdown()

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
        estimatedPrice: `${breakdown.finalPrice} €`,
        estimatedTotalPrice: `${breakdown.totalPrice} €`,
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

      {/* Bottom navigation bar - mobile and tablet only - Compact & Friendly */}
      <div className="lg:hidden fixed bottom-3 left-3 right-3 z-40">
        <div className="bg-card/98 backdrop-blur-xl border border-border shadow-2xl rounded-2xl overflow-hidden">
          {/* Compact Price Display */}
          <div className="bg-gradient-to-r from-amber-500 to-amber-600 px-3 py-2">
            <div className="flex items-center justify-between text-white">
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold">
                  {(() => { const bd = getPriceBreakdown(); return bd.finalPrice === 0 ? '0' : bd.finalPrice.toLocaleString() })()}
                </span>
                <span className="text-sm opacity-90">€/m²</span>
              </div>
              <input
                type="number"
                value={squareMeters}
                onChange={(e) => setSquareMeters(e.target.value)}
                placeholder="0"
                className="w-16 px-2 py-1 text-sm text-center bg-white/20 backdrop-blur-sm border border-white/30 rounded-lg text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
                min="0"
                step="0.1"
              />
            </div>
          </div>

          {/* Step Navigation */}
          <div className="flex bg-card p-1.5">
            <button
              className={`relative flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg transition-all duration-300 active:scale-95 ${
                mobileTab === "design" 
                  ? "bg-amber-500 text-white shadow-md" 
                  : "text-muted-foreground hover:bg-muted/50"
              }`}
              onClick={() => setMobileTab(mobileTab === "design" ? null : "design")}
            >
              <div className={`flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold ${
                mobileTab === "design" ? "bg-white text-amber-500" : "bg-muted text-muted-foreground"
              }`}>1</div>
              <span className="text-xs font-semibold">{t.design}</span>
            </button>

            <button
              className={`relative flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg transition-all duration-300 active:scale-95 ${
                mobileTab === "appearance" 
                  ? "bg-amber-500 text-white shadow-md" 
                  : "text-muted-foreground hover:bg-muted/50"
              }`}
              onClick={() => setMobileTab(mobileTab === "appearance" ? null : "appearance")}
            >
              <div className={`flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold ${
                mobileTab === "appearance" ? "bg-white text-amber-500" : "bg-muted text-muted-foreground"
              }`}>2</div>
              <span className="text-xs font-semibold">{t.style}</span>
            </button>

            <button
              className={`relative flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg transition-all duration-300 active:scale-95 ${
                mobileTab === "checkout" 
                  ? "bg-gradient-to-r from-teal-500 to-teal-600 text-white shadow-md" 
                  : "text-muted-foreground hover:bg-muted/50"
              }`}
              onClick={() => setMobileTab(mobileTab === "checkout" ? null : "checkout")}
            >
              <div className={`flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold ${
                mobileTab === "checkout" ? "bg-white text-teal-600" : "bg-muted text-muted-foreground"
              }`}>3</div>
              <span className="text-xs font-semibold">{t.order}</span>
            </button>
          </div>
        </div>
      </div>



      {/* Design Panel - Step 1: Choose Your Flooring - mobile/tablet only */}
      {mobileTab === "design" && (
        <div className="lg:hidden fixed inset-0 z-[9998] bg-black/30 backdrop-blur-sm" onClick={() => setMobileTab(null)} />
      )}
      <div
        className={`lg:hidden fixed bottom-0 left-0 right-0 z-[9999] pointer-events-auto bg-card/98 backdrop-blur-xl border-t-2 border-amber-500 shadow-2xl max-h-[75vh] overflow-auto transform transition-all duration-300 ease-out rounded-t-3xl ${
          mobileTab === "design" ? "translate-y-0" : "translate-y-full"
        }`}
      >
        {/* Drag Handle */}
        <div className="flex justify-center pt-2 pb-1">
          <div className="w-12 h-1 bg-muted-foreground/30 rounded-full"></div>
        </div>
        
        <div className="px-4 pt-2 pb-36">
          {/* Step Header */}
          <div className="flex items-center gap-3 mb-4 pb-3 border-b border-border">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-amber-500 text-white font-bold text-sm">1</div>
            <div className="flex-1">
              <h3 className="text-base font-bold text-foreground">Choose Your Flooring</h3>
              <p className="text-xs text-muted-foreground">Select type, pattern & dimensions</p>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setMobileTab(null)}
              className="hover:bg-muted/50 rounded-full h-7 w-7"
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>

          {/* Flooring Configurator for Mobile */}
          <FlooringConfigurator
            inline
            onApply={handleConfiguratorApply}
          />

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
        </div>
      </div>

  {/* Appearance/Checkout Panel - mobile/tablet only */}
      {(mobileTab === "appearance" || mobileTab === "checkout") && (
        <div className="lg:hidden fixed inset-0 z-[9998] bg-black/30 backdrop-blur-sm" onClick={() => setMobileTab(null)} />
      )}
      <div
        className={`lg:hidden fixed bottom-0 left-0 right-0 z-[9999] pointer-events-auto bg-card/98 backdrop-blur-xl shadow-2xl max-h-[75vh] overflow-auto transform transition-all duration-300 ease-out rounded-t-3xl ${
          (mobileTab === "appearance" || mobileTab === "checkout") ? "translate-y-0" : "translate-y-full"
        } ${mobileTab === "appearance" ? "border-t-2 border-amber-500" : "border-t-2 border-teal-500"}`}
      >
        {/* Drag Handle */}
        <div className="flex justify-center pt-2 pb-1">
          <div className="w-12 h-1 bg-muted-foreground/30 rounded-full"></div>
        </div>
        
        <div className="px-4 pt-2 pb-36">
          {/* Step Header */}
          <div className="flex items-center gap-3 mb-4 pb-3 border-b border-border">
            <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm text-white ${
              mobileTab === "checkout" ? "bg-teal-500" : "bg-amber-500"
            }`}>
              {mobileTab === "checkout" ? "3" : "2"}
            </div>
            <div className="flex-1">
              <h3 className="text-base font-bold text-foreground">
                {mobileTab === "checkout" ? "Complete Your Order" : "Customize Style"}
              </h3>
              <p className="text-xs text-muted-foreground">
                {mobileTab === "checkout" ? "Review & place your order" : "Pick colors & materials"}
              </p>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setMobileTab(null)}
              className="hover:bg-muted/50 rounded-full h-7 w-7"
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>

          {/* Show colors/materials for appearance tab */}
          {mobileTab === "appearance" && showMaterials && (
            <>
              <div className="space-y-2 mb-3">
                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4 text-amber-500" />
                  <h4 className="text-sm font-semibold text-foreground">{t.colors}</h4>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {COLOR_OPTIONS.slice(0, 8).map((color) => {
                    const isSelected = selectedColor === color.id
                    return (
                      <button
                        key={color.id}
                        onClick={() => setSelectedColor(color.id)}
                        className={`relative aspect-square rounded-xl border-2 transition-all duration-200 overflow-hidden ${
                          isSelected
                            ? "border-amber-500 ring-2 ring-amber-500/50 scale-105 shadow-lg"
                            : "border-border hover:border-amber-500/50 hover:scale-105"
                        }`}
                        style={{ backgroundColor: color.id }}
                      >
                        {isSelected && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-5 h-5 rounded-full bg-white shadow-md flex items-center justify-center">
                              <div className="w-2.5 h-2.5 rounded-full bg-amber-500"></div>
                            </div>
                          </div>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-amber-500" />
                  <h4 className="text-sm font-semibold text-foreground">{t.materials}</h4>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {MATERIALS.map((material) => {
                    const isSelected = selectedMaterial === material.id
                    const Icon = material.icon
                    return (
                      <button
                        key={material.id}
                        onClick={() => setSelectedMaterial(material.id)}
                        className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border-2 transition-all text-xs font-medium ${
                          isSelected
                            ? "bg-amber-500/10 border-amber-500 text-amber-700 dark:text-amber-400 shadow-md scale-105"
                            : "bg-background border-border hover:border-amber-500/50 hover:bg-muted/50 hover:scale-105"
                        }`}
                      >
                        <Icon className="h-4 w-4 flex-shrink-0" />
                        <span className="truncate">{String(t[material.nameKey as keyof typeof t])}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </>
          )}

          {/* Checkout content */}
          {mobileTab === "checkout" && (
            <>
              {/* Quick Summary */}
              <div className="bg-gradient-to-br from-teal-50 to-teal-100 dark:from-teal-950 dark:to-teal-900 rounded-2xl p-4 mb-3 border border-teal-200 dark:border-teal-800">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center">
                      <Package className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <div className="text-xs text-teal-700 dark:text-teal-300 font-medium">Total Price</div>
                      <div className="text-2xl font-bold text-teal-900 dark:text-teal-100">
                        {getPriceBreakdown().finalPrice.toLocaleString()} €
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-teal-700 dark:text-teal-300">Area</div>
                    <div className="text-lg font-bold text-teal-900 dark:text-teal-100">{squareMeters || "0"} m²</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 text-xs text-teal-700 dark:text-teal-300">
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-teal-500"></div>
                    <span>{t.freeDelivery}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-teal-500"></div>
                    <span>Ready in 42 days</span>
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
                  className="w-full h-11 text-sm font-semibold border-2 hover:bg-muted/50"
                >
                  <Clipboard className="h-4 w-4 mr-2" />
                  Get Free Quote
                </Button>
                
                <Button
                  onClick={() => {
                    handleOrder()
                    setMobileTab(null)
                  }}
                  className="w-full h-12 text-base font-bold bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white shadow-lg hover:shadow-xl transition-all"
                >
                  <Package className="h-5 w-5 mr-2" />
                  Order Now
                </Button>
              </div>

              {/* Trust Indicators */}
              <div className="mt-4 pt-4 border-t border-border">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                      <span className="text-lg">✓</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground">Quality Guaranteed</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                      <span className="text-lg">🚚</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground">Free Delivery</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                      <span className="text-lg">💬</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground">24/7 Support</span>
                  </div>
                </div>
              </div>
            </>
          )}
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
                <Bounds fit clip margin={4.0}>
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
              {/* Use Environment without external dependencies to avoid CORS issues */}
              {/* <Environment preset="studio" background={false} /> */}
              
              {/* Add basic lighting since Environment is disabled */}
              <ambientLight intensity={0.4} />
              <directionalLight 
                position={[10, 10, 5]} 
                intensity={1.0} 
                castShadow 
                shadow-mapSize-width={2048}
                shadow-mapSize-height={2048}
              />
              <directionalLight 
                position={[-10, 10, -5]} 
                intensity={0.5} 
              />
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
          


          {/* Flooring Configurator Section */}
          <FlooringConfigurator
            inline
            onApply={handleConfiguratorApply}
          />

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

          {/* Quick Actions */}
          <div className="space-y-2 pt-4 border-t border-border">
            <Button
              variant="outline"
              size="sm"
              onClick={() => randomizeFloorAppearance()}
              className="w-full justify-start gap-2 rounded-full"
            >
              <Shuffle className="h-4 w-4" />
              {t.random}
            </Button>
          </div>

          {/* Pricing Section */}
          <div className="space-y-4 pt-4 border-t-2 border-border">
            {/* Ready-in-days animated banner (replaces countdown) */}
            <ReadyInDaysBanner targetDays={42} t={t} />

            {/* Price Display */}
            <div className="bg-black dark:bg-white text-white dark:text-black px-4 py-4 rounded-lg">
              <div className="flex items-baseline justify-between">
                <div>
                  <div className="text-3xl font-bold">{getPriceBreakdown().finalPrice.toLocaleString()} €</div>
                  <div className="text-xs opacity-80 mt-1">
                    {t.freeDelivery}<br />
                    {t.deliveryTime}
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



      {/* Floating Price Table - Hidden on mobile */}
      <div className="hidden lg:block fixed top-4 right-4 lg:left-4 lg:right-auto z-[10000] bg-card/95 backdrop-blur-md border border-border rounded-lg shadow-xl p-4 min-w-[280px] max-w-[320px] transition-all duration-200">
            <div className="space-y-3">
          {/* Square Meters Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              {t.squareMeters || "Square Meters"}
            </label>
            <input
              type="number"
              value={squareMeters}
              onChange={(e) => setSquareMeters(e.target.value)}
              placeholder="Enter m²"
              className="w-full px-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
              min="0"
              step="0.1"
            />
          </div>



          {/* Current Price */}
          <div className={`bg-gradient-to-r from-amber-500/10 to-amber-600/10 border border-amber-500/20 rounded-lg p-3 transition-all duration-300 ${
            priceChanged ? 'ring-2 ring-amber-400 shadow-lg scale-105' : ''
          }`}>
            <div className="text-center">
              <div className={`text-2xl font-bold text-amber-600 dark:text-amber-400 transition-all duration-300 ${
                priceChanged ? 'text-amber-500 scale-110' : ''
              }`}>
                {(() => { const bd = getPriceBreakdown(); return bd.finalPrice === 0 ? '0.00 €' : `${bd.finalPrice.toLocaleString()} €` })()}
              </div>
              <div className="text-xs text-muted-foreground mt-1">{t.perSquareMeter}</div>
            </div>
          </div>

          {/* Configuration Details */}
          {flooringConfig && (
            <div className="space-y-2">
              <div className="text-xs font-medium text-foreground border-b border-border pb-1">
                {t.currentConfiguration}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="space-y-1">
                  <div className="text-muted-foreground">{t.mode}:</div>
                  <div className="font-medium capitalize">
                    {flooringConfig.mode === "solid" ? t.solid : t.engineering}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-muted-foreground">{t.dimensions}:</div>
                  <div className="font-medium">
                    {flooringConfig.dimensions ? `${flooringConfig.dimensions} mm` : t.notSelected}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-muted-foreground">{t.knots}:</div>
                  <div className="font-medium">
                    {flooringConfig.knotCategory || t.notSelected}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-muted-foreground">{t.finish}:</div>
                  <div className="font-medium capitalize">
                    {flooringConfig.finish && flooringConfig.finishVariant
                      ? `${flooringConfig.finish} (${flooringConfig.finishVariant})`
                      : flooringConfig.finish || t.notSelected}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Price Change Indicator */}
          <div className="text-xs text-center text-muted-foreground bg-muted/50 rounded px-2 py-1">
            {t.priceUpdatesRealTime}
          </div>

          {/* Price Breakdown Details */}
          <div className="mt-2 text-sm">
            {(() => {
              const breakdown = getPriceBreakdown()
              return (
                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="text-muted-foreground">{t.basePrice}</div>
                    <div className="font-medium">{breakdown.base === 0 ? '0.00 €' : `${breakdown.base?.toLocaleString()} €`}</div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-muted-foreground">{t.brushingCharge}</div>
                    <div className="font-medium">{breakdown.brushingExtra > 0 ? `+${breakdown.brushingExtra.toFixed(2)} €` : `—`}</div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-muted-foreground">{t.bevelCharge || "Bevel Charge"}</div>
                    <div className="font-medium">{breakdown.bevelExtra > 0 ? `+${breakdown.bevelExtra.toFixed(2)} €` : `—`}</div>
                  </div>
                  {/* Price before VAT */}
                  <div className="flex items-center justify-between border-t border-border pt-1">
                    <div className="text-muted-foreground">{t.priceBeforeVat}</div>
                    <div className="font-medium">{breakdown.finalPricePerM2 === 0 ? '0.00 €' : `${breakdown.finalPricePerM2.toLocaleString()} €`}</div>
                  </div>
                  {/* VAT calculation */}
                  <div className="flex items-center justify-between">
                    <div className="text-muted-foreground">{t.vatCalculation}</div>
                    <div className="font-medium text-sm">
                      {breakdown.finalPricePerM2 === 0 ? '—' : `${breakdown.finalPricePerM2.toFixed(2)} ÷ 1.2 = ${breakdown.vatInclusivePricePerM2.toFixed(2)} €`}
                    </div>
                  </div>
                  {/* Price with VAT */}
                  <div className="flex items-center justify-between border-t border-border pt-1">
                    <div className="text-muted-foreground">{t.priceWithVat}</div>
                    <div className="text-lg font-semibold text-amber-600 dark:text-amber-400">{breakdown.vatInclusivePricePerM2 === 0 ? '0.00 €' : `${breakdown.vatInclusivePricePerM2.toLocaleString()} €`}</div>
                  </div>
                  {/* If square meters provided, show total cost */}
                  {squareMeters && parseFloat(squareMeters) > 0 && (
                    <>
                      <div className="flex items-center justify-between border-t border-border pt-1">
                        <div className="text-muted-foreground">{t.totalPrice}</div>
                        <div className="text-lg font-semibold">{(Math.round((breakdown.totalPrice) * 100) / 100).toLocaleString()} €</div>
                      </div>
                    </>
                  )}
                </div>
              )
            })()}
          </div>
        </div>
      </div>
    </div>
  )
}
