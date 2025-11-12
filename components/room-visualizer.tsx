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
  const [modelUrl, setModelUrl] = useState<string | null>("/assets/3d/duck.glb")
  const [meshes, setMeshes] = useState<MeshInfo[]>([])
  const [hoveredMesh, setHoveredMesh] = useState<string | null>(null)
  const [selectedMesh, setSelectedMesh] = useState<string | null>(null)
  const [showDebugPanel, setShowDebugPanel] = useState(true)
  const [showGrid, setShowGrid] = useState(false)
  const [meshListExpanded, setMeshListExpanded] = useState(true)
  const [zoomToMesh, setZoomToMesh] = useState<THREE.Mesh | null>(null)
  const [hiddenMeshes, setHiddenMeshes] = useState<Set<string>>(new Set())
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

    if (!isDeselecting) {
      const meshInfo = meshes.find((m) => m.name === name)
      if (meshInfo) {
        setZoomToMesh(meshInfo.mesh)
        console.log("[v0] Zoom requested for mesh:", name)
      }
    }
  }

  const handleMeshesExtracted = (extractedMeshes: MeshInfo[]) => {
    setMeshes(extractedMeshes)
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
            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
            <spotLight position={[-10, 10, -5]} intensity={0.5} />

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
              <Environment preset="studio" />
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
            <Button variant="ghost" size="sm" className="mt-3 w-full" onClick={() => setSelectedMesh(null)}>
              {t.deselect}
            </Button>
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
