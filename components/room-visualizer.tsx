"use client"

import type React from "react"
import { useState, useRef, Suspense, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Canvas, useThree, useFrame } from "@react-three/fiber"
import { OrbitControls, useGLTF, Environment, Center, Bounds } from "@react-three/drei"
import {
  Camera,
  RotateCcw,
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
} from "lucide-react"
import { useLanguage } from "@/lib/language-context"
import { LanguageSelector } from "@/components/language-selector"
import * as THREE from "three"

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

function Model({
  url,
  onMeshesExtracted,
  selectedMesh,
  onMeshClick,
  hiddenMeshes,
}: {
  url: string
  onMeshesExtracted: (meshes: MeshInfo[]) => void
  selectedMesh: string | null
  onMeshClick: (name: string) => void
  hiddenMeshes: Set<string>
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
    }
  }, [scene, onMeshesExtracted, meshesExtracted])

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
  const { t } = useLanguage()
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
  // removed debug toggles: FlipY and DoubleSide (keep behavior deterministic)
  const [exposure, setExposure] = useState<number>(0.25)
  const [randomTextureSet, setRandomTextureSet] = useState<string[]>([])
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  // mobile UI: which bottom tab is active (null means none)
  const [mobileTab, setMobileTab] = useState<string | null>(null)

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

  // Apply a texture (image URL) to the currently selected mesh
  const applyTextureToSelectedMesh = (textureFilename: string) => {
    const targetName = "Modern_Living_Room_Planks_0"
    const meshInfo = meshes.find((m) => m.name === targetName) || (selectedMesh ? meshes.find((m) => m.name === selectedMesh) : undefined)
    if (!meshInfo) {
      console.warn("[v0] applyTexture: target mesh not found:", targetName)
      return
    }

    const textureUrl = "/textures/" + encodeURIComponent(textureFilename)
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

          tex.repeat.set(repeatX, repeatY)
        } catch (e) {
          tex.repeat.set(1, 1)
        }

        // attempt to improve filtering
        try {
          ;(tex as any).anisotropy = (tex as any).anisotropy ?? 4
        } catch {}

        const hasUV = (meshInfo.mesh.geometry as any)?.attributes?.uv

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
      <div className="absolute top-6 left-6 z-30 w-64 bg-card border border-border rounded-lg shadow-lg flex flex-col overflow-hidden">

        <button
          className="h-14 border-b border-border hover:bg-accent transition-colors flex items-center px-4 text-left"
          onClick={() => randomizeFloorAppearance()}
          title="Randomize flooring (color-only or color + textures)"
        >
          <Shuffle className="mr-2 h-4 w-4 text-primary" />
          <div className="flex-1">
            <div className="text-sm font-medium">{t.chooseFloor}</div>
            <div className="text-xs text-muted-foreground">{t.floorings[selectedFlooring.nameKey]}</div>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>

        <button className="h-14 border-b border-border hover:bg-accent transition-colors flex items-center px-4 text-left" title="Choose a room preset">
          <Grid3x3 className="mr-2 h-4 w-4 text-primary" />
          <div className="flex-1">
            <div className="text-sm font-medium">{t.chooseRoom}</div>
            <div className="text-xs text-muted-foreground">{t[selectedRoom]}</div>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>
      {/* Mobile bottom navigation (only visible on small screens) */}
      <div className="md:hidden fixed bottom-4 left-4 right-4 z-40 flex items-center justify-between bg-card border border-border rounded-lg p-2 shadow-lg">
        <Button
          variant={mobileTab === "editor" ? "default" : "ghost"}
          size="icon"
          className="h-10 w-10"
          onClick={() => setMobileTab(mobileTab === "editor" ? null : "editor")}
          title="Open editor"
          aria-label="Editor"
        >
          <List className="h-4 w-4" />
          <span className="sr-only">Editor</span>
        </Button>

        <Button
          variant={autoRotate ? "default" : "ghost"}
          size="icon"
          className="h-10 w-10"
          onClick={() => {
            setAutoRotate(!autoRotate)
            setMobileTab("camera")
          }}
          title={autoRotate ? "Disable auto-rotate" : "Enable auto-rotate"}
          aria-label="Auto-rotate"
        >
          <RotateCcw className="h-4 w-4" />
          <span className="sr-only">Auto-rotate</span>
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10"
          onClick={() => {
            randomizeFloorAppearance()
            setMobileTab("randomize")
          }}
          title="Randomize floor"
          aria-label="Randomize"
        >
          <Shuffle className="h-4 w-4" />
          <span className="sr-only">Randomize</span>
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10"
          onClick={() => saveCurrentTexture()}
          title="Save current texture"
          aria-label="Save texture"
        >
          <Clipboard className="h-4 w-4" />
          <span className="sr-only">Save</span>
        </Button>
      </div>

      {/* overlay when mobile sheet is open to allow tapping outside to close */}
      {mobileTab === "editor" && <div className="md:hidden fixed inset-0 z-30 bg-black/40" onClick={() => setMobileTab(null)} />}

      {/* Mobile editor sheet - appears above the bottom nav when Editor tab is active */}
      <div
        className={`md:hidden fixed bottom-20 left-4 right-4 z-40 bg-card border border-border p-3 rounded-lg shadow-lg max-h-[50vh] overflow-auto transform transition-transform duration-300 ease-out ${
          mobileTab === "editor" ? "translate-y-0 opacity-100" : "translate-y-full opacity-0 pointer-events-none"
        }`}
        aria-hidden={mobileTab !== "editor"}
      >
        <Card className="p-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium mb-2">Editing Planks Texture</div>
              <div className="text-xs font-mono bg-background/50 p-2 rounded truncate">Modern_Living_Room_Planks_0</div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setMobileTab(null)} title="Close editor" aria-label="Close editor">
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="mt-3">
            <div className="text-xs font-medium mb-2">Colors</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {COLOR_PALETTE.map((c) => (
                <button
                  key={c}
                  onClick={() => applyColorToSelectedMesh(c)}
                  title={c}
                  aria-label={`Choose color ${c}`}
                  className={`h-7 w-7 rounded border transition-shadow flex-shrink-0 ${
                    selectedColor === c ? "ring-2 ring-offset-1 ring-primary" : ""
                  }`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>

          <div className="mt-3">
            <div className="text-xs font-medium mb-2">Textures</div>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-auto">
              {TEXTURE_FILENAMES.map((fn) => {
                const isSelected = selectedTexture === fn
                const displayName = TEXTURE_NAMES[fn] || `Texture ${fn.split('_').pop()?.split('.')[0] || fn}`
                return (
                  <div
                    key={fn}
                    title={displayName}
                    className={`flex flex-col items-center gap-1 truncate cursor-pointer hover:bg-muted/50 p-2 rounded ${
                      isSelected ? "bg-primary/10 border-2 border-primary" : "border border-border"
                    }`}
                    onClick={() => applyTextureToSelectedMesh(fn)}
                  >
                    <img
                      src={`/textures/${encodeURIComponent(fn)}`}
                      alt={displayName}
                      loading="lazy"
                      decoding="async"
                      className="h-16 w-16 object-cover rounded flex-shrink-0"
                      onError={(e) => {
                        ;(e.currentTarget as HTMLImageElement).style.opacity = "0.35"
                      }}
                    />
                    <div className="text-xs text-center truncate w-full">{displayName}</div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="flex gap-2 mt-3">
          </div>
        </Card>
      </div>

      <div className="flex-1 relative min-h-0 flex flex-col">
  <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10 flex gap-2 bg-card rounded-lg shadow-lg p-2 border border-border">
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setShowDebugPanel(!showDebugPanel)} title="Toggle meshes debug panel">
            <List className="h-4 w-4" />
          </Button>
          {/* grid button removed */}
          <Button variant="ghost" size="icon" className="h-9 w-9" title="Reset camera">
            <Camera className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9" title="Share scene">
            <Share2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9" title="Recenter / rotate camera">
            <RotateCcw className="h-4 w-4" />
          </Button>
          {/* Auto-rotate control (desktop only) */}
          <Button
            variant={autoRotate ? "default" : "ghost"}
            size="icon"
            className="hidden md:inline-flex h-9 w-9"
            onClick={() => setAutoRotate(!autoRotate)}
            title={autoRotate ? "Disable auto-rotate" : "Enable auto-rotate"}
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
          <div className="h-6 w-px bg-border" />
          <LanguageSelector />
          {/* exposure UI removed as requested; renderer exposure remains set to default 0.25 in state */}
        </div>

        <div className="flex-1 relative overflow-hidden bg-muted">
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
                  <Center>
                    <Model
                      url={modelUrl}
                      onMeshesExtracted={handleMeshesExtracted}
                      selectedMesh={selectedMesh}
                      onMeshClick={handleMeshClick}
                      hiddenMeshes={hiddenMeshes}
                    />
                  </Center>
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

      {showDebugPanel && meshes.length > 0 && (
        <div className="absolute bottom-6 left-6 z-30 w-80 bg-card border border-border rounded-lg shadow-lg overflow-hidden max-h-96">
          <div className="bg-primary text-primary-foreground px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <List className="h-4 w-4" />
              <span className="font-medium text-sm">{t.meshesAndNodes}</span>
              <span className="text-xs opacity-75">({meshes.length})</span>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 hover:bg-primary-foreground/20"
                onClick={() => copyVisibilityState()}
              >
                <Clipboard className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 hover:bg-primary-foreground/20"
                onClick={() => setMeshListExpanded(!meshListExpanded)}
              >
                {meshListExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 hover:bg-primary-foreground/20"
                onClick={() => setShowDebugPanel(false)}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </div>

          {meshListExpanded && (
            <div className="overflow-y-auto max-h-80">
              {meshes.map((mesh, index) => (
                <div
                  key={index}
                  className={`px-4 py-3 border-b border-border cursor-pointer transition-colors ${
                    selectedMesh === mesh.name
                      ? "bg-green-500/20 border-l-4 border-l-green-500"
                      : "hover:bg-accent"
                  } ${hiddenMeshes.has(mesh.name) ? "opacity-50" : ""}`}
                  onClick={() => handleMeshClick(mesh.name)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate">{mesh.name}</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {mesh.type} • {mesh.vertices.toLocaleString()} vertices
                      </div>
                      <div className="text-xs text-muted-foreground truncate">{mesh.materials.join(", ")}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 hover:bg-accent"
                        onClick={(e) => toggleMeshVisibility(mesh.name, e)}
                      >
                        {hiddenMeshes.has(mesh.name) ? (
                          <EyeOff className="h-3 w-3 text-muted-foreground" />
                        ) : (
                          <Eye className="h-3 w-3 text-muted-foreground" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 hover:bg-accent"
                        onClick={(e) => {
                          e.stopPropagation()
                          exportMeshUVs(mesh.mesh)
                        }}
                        title="Export UVs (copy & download)"
                      >
                        <Clipboard className="h-3 w-3 text-muted-foreground" />
                      </Button>
                      <div className="text-xs text-muted-foreground">#{index + 1}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Right sidebar hidden on small screens; mobile editor appears as a bottom sheet */}
      <div className="absolute top-6 right-6 z-30 w-72 bg-card border border-border p-4 flex flex-col gap-4 rounded-lg shadow-lg overflow-hidden max-h-[calc(100vh-48px)] hidden md:block">
        <Card className="p-3">
          <div className="text-sm font-medium mb-2">Editing Planks Texture</div>
          <div className="text-xs font-mono bg-background/50 p-2 rounded truncate">Modern_Living_Room_Planks_0</div>
            {/* Camera auto-rotate moved to top toolbar for desktop; mobile controls live in bottom nav */}

          <div className="mt-3">
            <div className="text-xs font-medium mb-2">Colors</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {COLOR_PALETTE.map((c) => (
                <button
                  key={c}
                  onClick={() => applyColorToSelectedMesh(c)}
                  title={c}
                  aria-label={`Choose color ${c}`}
                  className={`h-7 w-7 rounded border transition-shadow flex-shrink-0 ${
                    selectedColor === c ? "ring-2 ring-offset-1 ring-primary" : ""
                  }`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>

          <div className="mt-3">
            <div className="text-xs font-medium mb-2">Textures</div>
            <div className="grid grid-cols-2 gap-2 max-h-64 overflow-auto">
              {TEXTURE_FILENAMES.map((fn) => {
                const isSelected = selectedTexture === fn
                const displayName = TEXTURE_NAMES[fn] || `Texture ${fn.split('_').pop()?.split('.')[0] || fn}`
                return (
                  <div
                    key={fn}
                    title={displayName}
                    className={`flex flex-col items-center gap-1 truncate cursor-pointer hover:bg-muted/50 p-2 rounded ${
                      isSelected ? "bg-primary/10 border-2 border-primary" : "border border-border"
                    }`}
                    onClick={() => applyTextureToSelectedMesh(fn)}
                  >
                    <img
                      src={`/textures/${encodeURIComponent(fn)}`}
                      alt={displayName}
                      className="h-16 w-16 object-cover rounded flex-shrink-0"
                      onError={(e) => {
                        // if the image fails to load, dim it slightly so the user still sees the filename
                        ;(e.currentTarget as HTMLImageElement).style.opacity = "0.35"
                      }}
                    />
                    <div className="text-xs text-center truncate w-full">{displayName}</div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="flex gap-2 mt-3">
          </div>
        </Card>
      </div>
    </div>
  )
}
