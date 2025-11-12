"use client"

import type React from "react"
import { useState, useRef, Suspense, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Canvas, useThree } from "@react-three/fiber"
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

function CameraController({ targetMesh }: { targetMesh: THREE.Mesh | null }) {
  const { camera, controls } = useThree()

  useEffect(() => {
    if (targetMesh && controls) {
      // Calculate bounding box of the mesh
      const box = new THREE.Box3().setFromObject(targetMesh)
      const center = box.getCenter(new THREE.Vector3())
      const size = box.getSize(new THREE.Vector3())

      // Calculate the maximum dimension
      const maxDim = Math.max(size.x, size.y, size.z)
      const fov = (camera as THREE.PerspectiveCamera).fov * (Math.PI / 180)
      let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2))
      cameraZ *= 2.5 // Zoom out a bit for better view

      // Animate camera position
      const startPosition = camera.position.clone()
      const endPosition = new THREE.Vector3(center.x, center.y, center.z + cameraZ)
      const duration = 1000 // ms
      const startTime = Date.now()

      const animate = () => {
        const elapsed = Date.now() - startTime
        const progress = Math.min(elapsed / duration, 1)

        // Smooth easing
        const eased = 1 - Math.pow(1 - progress, 3)

        camera.position.lerpVectors(startPosition, endPosition, eased)

        // Update controls target
        if (controls && "target" in controls) {
          ;(controls as any).target.copy(center)
          ;(controls as any).update()
        }

        if (progress < 1) {
          requestAnimationFrame(animate)
        }
      }

      animate()
      console.log("[v0] Zooming to mesh:", targetMesh.name)
    }
  }, [targetMesh, camera, controls])

  return null
}

function Model({
  url,
  onMeshesExtracted,
  hoveredMesh,
  selectedMesh,
  onMeshClick,
  hiddenMeshes,
}: {
  url: string
  onMeshesExtracted: (meshes: MeshInfo[]) => void
  hoveredMesh: string | null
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
  hoveredMesh,
  selectedMesh,
}: { meshes: MeshInfo[]; hoveredMesh: string | null; selectedMesh: string | null }) {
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
        } else if (mesh.name === hoveredMesh) {
          if (Array.isArray(material)) {
            material.forEach((m) => setEmissive(m, new THREE.Color(0xec008c), 0.3))
          } else if (material) {
            setEmissive(material, new THREE.Color(0xec008c), 0.3)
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
  }, [scene, hoveredMesh, selectedMesh])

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
  const [hoveredMesh, setHoveredMesh] = useState<string | null>(null)
  const [selectedMesh, setSelectedMesh] = useState<string | null>(null)
  const [showDebugPanel, setShowDebugPanel] = useState(true)
  const [showGrid, setShowGrid] = useState(false)
  const [meshListExpanded, setMeshListExpanded] = useState(true)
  // removed automatic zoom-on-click behavior: keep the state for compatibility but we won't set it
  const [zoomToMesh, setZoomToMesh] = useState<THREE.Mesh | null>(null)
  const [hiddenMeshes, setHiddenMeshes] = useState<Set<string>>(new Set())
  const [selectedColor, setSelectedColor] = useState<string | null>(null)
  const [selectedTexture, setSelectedTexture] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const url = URL.createObjectURL(file)
      setModelUrl(url)
      setMeshes([])
      setSelectedMesh(null)
      setHoveredMesh(null)
      console.log("[v0] Loaded 3D model:", file.name)
    }
  }

  const handleMeshClick = (name: string) => {
    const isDeselecting = name === selectedMesh
    setSelectedMesh(isDeselecting ? null : name)
    // removed zoom behavior: do not set camera zoom on click
    if (!isDeselecting) {
      console.log("[v0] Selected mesh:", name)
    }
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

  // Apply a flat color to the currently selected mesh
  const applyColorToSelectedMesh = (colorHex: string) => {
    if (!selectedMesh) return
    const meshInfo = meshes.find((m) => m.name === selectedMesh)
    if (!meshInfo) return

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
    console.log("[v0] Applied color to mesh:", selectedMesh, colorHex)
  }

  // Apply a texture (image URL) to the currently selected mesh
  const applyTextureToSelectedMesh = (textureFilename: string) => {
    if (!selectedMesh) return
    const meshInfo = meshes.find((m) => m.name === selectedMesh)
    if (!meshInfo) return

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
        tex.wrapS = THREE.RepeatWrapping
        tex.wrapT = THREE.RepeatWrapping

        // Try to proportionally scale the texture based on the mesh bounding box
        try {
          const box = new THREE.Box3().setFromObject(meshInfo.mesh)
          const size = box.getSize(new THREE.Vector3())
          // If the mesh has a meaningful size, use X and Z as UV scale (common for floor/planks)
          const repeatX = Math.max(1, Math.round(size.x))
          const repeatY = Math.max(1, Math.round(size.z || size.y))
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

          // apply the texture map
          if ("map" in mat) mat.map = tex
          else (mat as any).map = tex

          // ensure base color is white so texture isn't tinted
          if ("color" in mat) mat.color = new THREE.Color(0xffffff)
          else (mat as any).color = new THREE.Color(0xffffff)

          // set common PBR defaults that make the texture visible
          if ("roughness" in mat) mat.roughness = mat.roughness ?? 0.8
          if ("metalness" in mat) mat.metalness = mat.metalness ?? 0
          mat.needsUpdate = true
        }

        if (Array.isArray(meshInfo.mesh.material)) {
          meshInfo.mesh.material.forEach((m) => applyMap(m))
        } else {
          applyMap(meshInfo.mesh.material)
        }

        setSelectedTexture(textureFilename)
        setSelectedColor(null)
        console.log("[v0] Applied texture to mesh:", selectedMesh, textureUrl)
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
      <input ref={fileInputRef} type="file" accept=".glb,.gltf" className="hidden" onChange={handleFileUpload} />

      <div className="absolute top-6 left-6 z-30 w-64 bg-card border border-border rounded-lg shadow-lg flex flex-col overflow-hidden">
        <Button
          className="h-14 rounded-none border-0 bg-primary text-primary-foreground hover:bg-primary/90 justify-start px-4 text-sm"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="mr-2 h-4 w-4" />
          {t.upload3DModel}
          <ChevronRight className="ml-auto h-4 w-4" />
        </Button>

        <button
          className="h-14 border-b border-border hover:bg-accent transition-colors flex items-center px-4 text-left"
          onClick={() => {
            const currentIndex = flooringOptions.findIndex((f) => f.id === selectedFlooring.id)
            const nextIndex = (currentIndex + 1) % flooringOptions.length
            setSelectedFlooring(flooringOptions[nextIndex])
          }}
        >
          <Shuffle className="mr-2 h-4 w-4 text-primary" />
          <div className="flex-1">
            <div className="text-sm font-medium">{t.chooseFloor}</div>
            <div className="text-xs text-muted-foreground">{t.floorings[selectedFlooring.nameKey]}</div>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>

        <button className="h-14 border-b border-border hover:bg-accent transition-colors flex items-center px-4 text-left">
          <Grid3x3 className="mr-2 h-4 w-4 text-primary" />
          <div className="flex-1">
            <div className="text-sm font-medium">{t.chooseRoom}</div>
            <div className="text-xs text-muted-foreground">{t[selectedRoom]}</div>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>

      <div className="flex-1 relative min-h-0 flex flex-col">
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10 flex gap-2 bg-card rounded-lg shadow-lg p-2 border border-border">
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setShowDebugPanel(!showDebugPanel)}>
            <List className="h-4 w-4" />
          </Button>
          <Button
            variant={showGrid ? "default" : "ghost"}
            size="icon"
            className="h-9 w-9"
            onClick={() => setShowGrid(!showGrid)}
          >
            <Grid3x3 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <Camera className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <Share2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <RotateCcw className="h-4 w-4" />
          </Button>
          <div className="h-6 w-px bg-border" />
          <LanguageSelector />
        </div>

        <div className="flex-1 relative overflow-hidden bg-muted">
          <Canvas camera={{ position: [0, 2, 5], fov: 50 }} shadows>
            {/* Reduced lighting: lower intensities to avoid over-bright scene */}
            <ambientLight intensity={0.25} />
            {/* Directional light softened and shadows disabled to reduce harsh contrast */}
            <directionalLight position={[10, 10, 5]} intensity={0.6} castShadow={false} />
            {/* Softer fill/spot light */}
            <spotLight position={[-10, 8, -5]} intensity={0.15} />

            <Suspense fallback={null}>
              {modelUrl && (
                <Bounds fit clip observe margin={1.2}>
                  <Center>
                    <Model
                      url={modelUrl}
                      onMeshesExtracted={handleMeshesExtracted}
                      hoveredMesh={hoveredMesh}
                      selectedMesh={selectedMesh}
                      onMeshClick={handleMeshClick}
                      hiddenMeshes={hiddenMeshes}
                    />
                    <MeshHighlighter meshes={meshes} hoveredMesh={hoveredMesh} selectedMesh={selectedMesh} />
                  </Center>
                </Bounds>
              )}
              {/* Use Environment without forcing a bright background; this keeps subtle IBL */}
              <Environment preset="studio" background={false} />
            </Suspense>

            <OrbitControls enableDamping dampingFactor={0.05} />
            <CameraController targetMesh={zoomToMesh} />
            {showGrid && <gridHelper args={[20, 20, 0x888888, 0x444444]} />}
          </Canvas>

          {!modelUrl && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/90 backdrop-blur-sm">
              <div className="flex flex-col items-center gap-4">
                <Upload className="h-16 w-16 text-muted-foreground" />
                <p className="text-lg font-medium">{t.noModelLoaded}</p>
                <Button onClick={() => fileInputRef.current?.click()}>
                  <Upload className="mr-2 h-4 w-4" />
                  {t.upload3DModel}
                </Button>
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
                      : hoveredMesh === mesh.name
                        ? "bg-primary/10 border-l-4 border-l-primary"
                        : "hover:bg-accent"
                  } ${hiddenMeshes.has(mesh.name) ? "opacity-50" : ""}`}
                  onMouseEnter={() => setHoveredMesh(mesh.name)}
                  onMouseLeave={() => setHoveredMesh(null)}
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

      <div className="absolute top-6 right-6 z-30 w-72 bg-card border border-border p-4 flex flex-col gap-4 rounded-lg shadow-lg overflow-hidden max-h-[calc(100vh-48px)]">
        {selectedMesh && (
          <Card className="p-3 bg-primary/10 border-primary">
            <div className="text-sm font-medium mb-2">{t.selectedMesh}</div>
            <div className="text-xs font-mono bg-background/50 p-2 rounded">{selectedMesh}</div>

            {/* Color palette */}
            <div className="mt-3">
              <div className="text-xs font-medium mb-2">Colors</div>
              <div className="flex gap-2 flex-wrap">
                {[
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
                ].map((c) => (
                  <button
                    key={c}
                    onClick={() => applyColorToSelectedMesh(c)}
                    className={`w-8 h-8 rounded-full border-2 ${selectedColor === c ? "ring-2 ring-primary" : "border-border"}`}
                    style={{ backgroundColor: c }}
                    aria-label={`color-${c}`}
                  />
                ))}
              </div>
            </div>

            {/* Textures gallery */}
            <div className="mt-3">
              <div className="text-xs font-medium mb-2">Textures</div>
              <div className="grid grid-cols-4 gap-2 max-h-36 overflow-auto">
                {[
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
                ].map((fn) => {
                  const url = "/textures/" + encodeURIComponent(fn)
                  return (
                    <button key={fn} onClick={() => applyTextureToSelectedMesh(fn)} className="w-full">
                      <img src={url} alt={fn} className={`w-full h-12 object-cover rounded ${selectedTexture === fn ? "ring-2 ring-primary" : "border border-border"}`} />
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex gap-2 mt-3">
              <Button variant="default" size="sm" onClick={() => saveCurrentTexture()} className="flex-1">
                Save texture
              </Button>
              <Button variant="ghost" size="sm" className="w-28" onClick={() => setSelectedMesh(null)}>
                {t.deselect}
              </Button>
            </div>
          </Card>
        )}

        <div className="flex flex-col items-center gap-2">
          <div
            className="w-24 h-24 rounded-full shadow-lg border-4 border-border"
            style={{ backgroundColor: selectedFlooring.color }}
          />
          <h2 className="text-base font-medium text-center">{t.floorings[selectedFlooring.nameKey]}</h2>
        </div>

        <Card className="p-3 space-y-2 bg-muted/50">
          <div className="text-xs font-medium text-muted-foreground">
            {t.laminate} - {selectedFlooring.code}
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Grid3x3 className="h-4 w-4 text-muted-foreground" />
            <span>{selectedFlooring.dimensions}</span>
          </div>

          <div className="flex items-start gap-2 text-sm">
            <svg
              className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            <span className="text-xs leading-relaxed">{t[selectedFlooring.featureKey]}</span>
          </div>
        </Card>

        <Button
          variant="outline"
          className="w-full border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground font-medium bg-transparent"
        >
          {t.moreInfo}
        </Button>

        <div className="flex-1 overflow-auto">
          <h3 className="text-sm font-medium mb-3">{t.otherOptions}</h3>

          {/* Model selector - only the two provided models are exposed */}
          <div className="mb-4">
            <div className="text-xs font-medium text-muted-foreground mb-2">Models</div>
            <div className="space-y-2">
              {availableModels.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    setModelUrl(m.path)
                    setMeshes([])
                    setSelectedMesh(null)
                    setHoveredMesh(null)
                    console.log("[v0] switched model to:", m.name)
                  }}
                  className={`w-full p-3 rounded-lg border-2 transition-all text-left ${
                    modelUrl === m.path ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{m.name}</div>
                      <div className="text-xs text-muted-foreground truncate">{m.path}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {flooringOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => setSelectedFlooring(option)}
                className={`w-full p-3 rounded-lg border-2 transition-all text-left ${
                  selectedFlooring.id === option.id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full border-2 border-border flex-shrink-0"
                    style={{ backgroundColor: option.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{t.floorings[option.nameKey]}</div>
                    <div className="text-xs text-muted-foreground truncate">{option.code.split("|")[1]?.trim()}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
