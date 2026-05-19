'use client'

import { OrbitControls, RoundedBox } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import type { MutableRefObject } from 'react'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

import { captureSquareScenePNG } from '#/features/export/captureSquareScenePNG'
import {
  PRINT_MARGIN,
  drawPlacementOnSquareCanvas,
} from '#/features/rendering/composeDesignCanvas'
import type { RuntimeApi } from '#/features/rendering/runtimeTypes'
import { PREVIEW_TEXTURE_SIZE } from '#/features/rendering/runtimeTypes'
import { useMockupEditorStore } from '#/store/mockupEditorStore'

function ShirtMeshes({ texture }: { texture: THREE.CanvasTexture }) {
  return (
    <group rotation={[0, -Math.PI / 6, 0]}>
      <RoundedBox args={[1.65, 2.05, 0.55]} radius={0.07} smoothness={4}>
        <meshStandardMaterial
          color="#374151"
          roughness={0.78}
          metalness={0.05}
        />
      </RoundedBox>
      <mesh castShadow={false} position={[0, 0.06, 0.281]}>
        <planeGeometry args={[1.08, 1.32]} />
        <meshStandardMaterial
          roughness={0.45}
          metalness={0.02}
          map={texture}
          polygonOffset
          polygonOffsetFactor={-1}
          polygonOffsetUnits={1}
          depthWrite
        />
      </mesh>
    </group>
  )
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
      if (!prev) return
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
    <div className="h-full min-h-[340px] w-full overflow-hidden rounded-lg border border-neutral-800 bg-neutral-950 md:min-h-[420px]">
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
        <color attach="background" args={[new THREE.Color('#09090b')]} />
        <ambientLight intensity={0.55} />
        <directionalLight position={[3.5, 5.8, 3.9]} intensity={1.05} />

        <RuntimeBinding
          compositeCanvas={compositeCanvas}
          texture={texture}
          logoRef={logoRef}
        />

        <ShirtMeshes texture={texture} />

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
