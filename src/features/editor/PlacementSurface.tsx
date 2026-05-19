'use client'

import {
  useCallback,
  useEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from 'react'

import {
  PRINT_MARGIN,
  drawPlacementOnSquareCanvas,
} from '#/features/rendering/composeDesignCanvas'
import { useMockupEditorStore } from '#/store/mockupEditorStore'

const HANDLE_INSET = 0.035

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value))
}

function pointerToUv(
  clientX: number,
  clientY: number,
  canvas: HTMLCanvasElement,
): { u: number; v: number } {
  const rect = canvas.getBoundingClientRect()
  const side = Math.min(rect.width, rect.height)
  const offsetX = (rect.width - side) / 2
  const offsetY = (rect.height - side) / 2

  const x = clientX - rect.left - offsetX
  const y = clientY - rect.top - offsetY

  const nx = clamp01(x / side)
  const ny = clamp01(y / side)

  const innerFrac = Math.max(1e-6, 1 - 2 * PRINT_MARGIN - 2 * HANDLE_INSET)
  const uNumerator = nx - PRINT_MARGIN - HANDLE_INSET
  const vNumerator = ny - PRINT_MARGIN - HANDLE_INSET

  return {
    u: clamp01(uNumerator / innerFrac),
    v: clamp01(vNumerator / innerFrac),
  }
}

const BACKING_PX = 512

/** Mini 2D print-plane editor mirrored to Annex §17 rules used by CanvasTexture. */

export function PlacementSurface(props: { logo: HTMLImageElement | null }) {
  const { logo } = props
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const dragging = useRef(false)

  const placement = useMockupEditorStore((s) => s.placement)
  const setPlacement = useMockupEditorStore((s) => s.setPlacement)

  const redrawHud = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.width = BACKING_PX
    canvas.height = BACKING_PX
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const livePlacement = useMockupEditorStore.getState().placement

    ctx.fillStyle = '#09090f'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    drawPlacementOnSquareCanvas({
      canvas,
      ctx,
      placement: livePlacement,
      logo,
      showPrintMarginGuide: true,
    })
  }, [logo])

  useEffect(() => {
    redrawHud()
    const unsub = useMockupEditorStore.subscribe((next, prev) => {
      if (
        prev &&
        next.placement === prev.placement &&
        next.logoObjectUrl === prev.logoObjectUrl &&
        next.logoReadyTick === prev.logoReadyTick
      ) {
        return
      }
      redrawHud()
    })
    return unsub
  }, [redrawHud])

  function applyCanvasPointer(ev: ReactPointerEvent<HTMLCanvasElement>) {
    const target = canvasRef.current
    if (!target || !dragging.current) return
    const { u, v } = pointerToUv(ev.clientX, ev.clientY, target)
    setPlacement({ u, v })
  }

  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-medium text-neutral-100">
          Lienzo de colocación 2D
        </p>
        <p className="mt-1 text-xs text-neutral-500">
          Arrastra dentro del margen discontinuo para situar el centro del logo
          en el área imprimible lógica.
        </p>
      </div>
      <canvas
        ref={canvasRef}
        className="aspect-square w-full max-w-[360px] cursor-grab rounded-md border border-neutral-700 bg-neutral-950 touch-none active:cursor-grabbing"
        onPointerDown={(ev) => {
          ev.currentTarget.setPointerCapture(ev.pointerId)
          dragging.current = true
          const target = canvasRef.current
          if (!target) return
          const { u, v } = pointerToUv(ev.clientX, ev.clientY, target)
          setPlacement({ u, v })
          redrawHud()
        }}
        onPointerMove={(ev) => {
          applyCanvasPointer(ev)
        }}
        onPointerUp={(ev) => {
          dragging.current = false
          ev.currentTarget.releasePointerCapture(ev.pointerId)
          redrawHud()
        }}
        onPointerCancel={(ev) => {
          dragging.current = false
          ev.currentTarget.releasePointerCapture(ev.pointerId)
          redrawHud()
        }}
      />
      <dl className="grid grid-cols-2 gap-2 text-[11px] text-neutral-500">
        <div>
          <dt className="font-semibold uppercase tracking-wide text-neutral-400">
            u / v centr.
          </dt>
          <dd>
            {placement.u.toFixed(2)} · {placement.v.toFixed(2)}
          </dd>
        </div>
        <div>
          <dt className="font-semibold uppercase tracking-wide text-neutral-400">
            Escalado / θ
          </dt>
          <dd>
            {placement.scale.toFixed(2)} ·{' '}
            {(placement.rotation * (180 / Math.PI)).toFixed(0)}°
          </dd>
        </div>
      </dl>
    </div>
  )
}
