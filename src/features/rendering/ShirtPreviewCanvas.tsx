'use client'

import { Html, OrbitControls, useGLTF } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import type { MutableRefObject } from 'react'
import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react'
import * as THREE from 'three'

import { captureSquareScenePNG } from '#/features/export/captureSquareScenePNG'
import {
  PRINT_MARGIN,
  drawPlacementOnSquareCanvas,
} from '#/features/rendering/composeDesignCanvas'
import type { RuntimeApi } from '#/features/rendering/runtimeTypes'
import { PREVIEW_TEXTURE_SIZE } from '#/features/rendering/runtimeTypes'
import { useMockupEditorStore } from '#/store/mockupEditorStore'

/** Debe coincidir con `PrintSurface` en el GLB generado por `scripts/build-shirt-v1-glb.mjs`. */
export const SHIRT_GLB_PRINT_SURFACE_NAME = 'PrintSurface'

const SHIRT_GLB_URL = '/models/shirt-v1.glb'

useGLTF.preload(SHIRT_GLB_URL)

function GarmentLoading() {
  return (
    <Html center>
      <p className="rounded-md border border-neutral-600 bg-neutral-950/90 px-3 py-2 text-xs text-neutral-300">
        Cargando modelo…
      </p>
    </Html>
  )
}

function ShirtModel({ texture }: { texture: THREE.CanvasTexture }) {
  const { scene } = useGLTF(SHIRT_GLB_URL) as { scene: THREE.Group }

  const root = useMemo(() => scene.clone(true), [scene])

  useLayoutEffect(() => {
    root.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return
      if (obj.name !== SHIRT_GLB_PRINT_SURFACE_NAME) return
      const mat = obj.material
      if (mat instanceof THREE.MeshStandardMaterial) {
        mat.map = texture
        mat.needsUpdate = true
      }
    })
  }, [root, texture])

  return <primitive object={root} />
}

function RuntimeBinding(props: {
  compositeCanvas: HTMLCanvasElement
  texture: THREE.CanvasTexture
  logoRef: MutableRefObject<HTMLImageElement | null>
}) {
  const { compositeCanvas, texture, logoRef } = props

  const invalidate = useThree((s) => s.invalidate)
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const registerRuntime = useMockupEditorStore((s) => s.registerRuntime)

  const rafRedraw = useRef(0)

  const redrawCompositeRef = useRef<(px: number) => void>(() => {})

  const redrawComposite = useCallback(
    (px: number) => {
      const ctx = compositeCanvas.getContext('2d')
      if (!ctx) return

      compositeCanvas.width = px
      compositeCanvas.height = px

      drawPlacementOnSquareCanvas({
        canvas: compositeCanvas,
        ctx,
        placement: useMockupEditorStore.getState().placement,
        logo: logoRef.current,
        showPrintMarginGuide: import.meta.env.DEV,
      })
      texture.needsUpdate = true
    },
    [compositeCanvas, texture, logoRef],
  )

  redrawCompositeRef.current = redrawComposite

  const schedulePreviewRedraw = useCallback(() => {
    cancelAnimationFrame(rafRedraw.current)
    rafRedraw.current = requestAnimationFrame(() => {
      redrawCompositeRef.current(PREVIEW_TEXTURE_SIZE)
      invalidate()
    })
  }, [invalidate])

  useEffect(() => {
    schedulePreviewRedraw()
    const unsub = useMockupEditorStore.subscribe((next, prev) => {
      if (
        prev.placement === next.placement &&
        prev.logoObjectUrl === next.logoObjectUrl &&
        prev.logoReadyTick === next.logoReadyTick
      ) {
        return
      }
      schedulePreviewRedraw()
    })
    return () => {
      unsub()
      cancelAnimationFrame(rafRedraw.current)
    }
  }, [schedulePreviewRedraw])

  useEffect(() => {
    gl.outputColorSpace = THREE.SRGBColorSpace
    gl.toneMapping = THREE.NoToneMapping
  }, [gl])

  useEffect(() => {
    const api: RuntimeApi = {
      composeAtSize: (px) => {
        redrawCompositeRef.current(px)
      },
      invalidatePreview: () => {
        invalidate()
      },
      capturePNG: async (sz) =>
        captureSquareScenePNG({
          gl,
          scene,
          camera,
          exportSize: sz,
        }),
    }
    registerRuntime(api)
    return () => registerRuntime(null)
  }, [camera, gl, invalidate, registerRuntime, scene])

  return null
}

export function ShirtPreviewCanvas(props: {
  logoRef: MutableRefObject<HTMLImageElement | null>
}) {
  const { logoRef } = props

  const compositeCanvas = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = PREVIEW_TEXTURE_SIZE
    canvas.height = PREVIEW_TEXTURE_SIZE
    return canvas
  }, [])

  const texture = useMemo(() => {
    const tex = new THREE.CanvasTexture(compositeCanvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    tex.minFilter = THREE.LinearMipmapLinearFilter
    tex.magFilter = THREE.LinearFilter
    tex.generateMipmaps = true
    tex.needsUpdate = true
    return tex
  }, [compositeCanvas])

  useEffect(() => {
    return () => {
      texture.dispose()
    }
  }, [texture])

  return (
    <div className="h-full min-h-[340px] w-full overflow-hidden rounded-lg border border-[var(--obs-outline-variant)]/40 bg-[var(--obs-surface-lowest)] md:min-h-[420px]">
      <Canvas
        className="h-full min-h-[320px] w-full"
        camera={{
          position: [0.15, 0.25, 3.95],
          fov: 40,
          near: 0.08,
          far: 100,
        }}
        shadows={false}
        gl={{
          preserveDrawingBuffer: false,
          antialias: true,
          alpha: false,
        }}
      >
        <color attach="background" args={[new THREE.Color('#0e0e0e')]} />
        <ambientLight intensity={0.55} />
        <directionalLight position={[3.5, 5.8, 3.9]} intensity={1.05} />

        <RuntimeBinding
          compositeCanvas={compositeCanvas}
          texture={texture}
          logoRef={logoRef}
        />

        <Suspense fallback={<GarmentLoading />}>
          <ShirtModel texture={texture} />
        </Suspense>

        <OrbitPivot />
      </Canvas>

      <p className="sr-only">{`Márgenes imprimibles (normalizado): ${PRINT_MARGIN}`}</p>
    </div>
  )
}

function OrbitPivot() {
  const invalidate = useThree((s) => s.invalidate)

  return (
    <OrbitControls
      makeDefault
      enablePan={false}
      minPolarAngle={0.35}
      maxPolarAngle={Math.PI / 1.92}
      minDistance={2.05}
      maxDistance={8}
      onChange={() => invalidate()}
    />
  )
}
