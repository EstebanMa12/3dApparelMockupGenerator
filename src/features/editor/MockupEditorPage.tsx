'use client'

import { useCallback, useId, useRef, useState, type RefObject } from 'react'

import { PlacementSurface } from '#/features/editor/PlacementSurface'
import { ShirtPreviewCanvas } from '#/features/rendering/ShirtPreviewCanvas'
import { LogoImageResolver } from '#/features/upload/LogoImageResolver'
import { useMockupEditorStore } from '#/store/mockupEditorStore'

export default function MockupEditorPage() {
  const scope = useId()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const inputId = `${scope}-png`

  const logoObjectUrl = useMockupEditorStore((s) => s.logoObjectUrl)

  const logoFileName = useMockupEditorStore((s) => s.logoFileName)

  const clearLogo = useMockupEditorStore((s) => s.clearLogo)
  const placement = useMockupEditorStore((s) => s.placement)
  const setPlacement = useMockupEditorStore((s) => s.setPlacement)
  const exportPNG = useMockupEditorStore((s) => s.exportPNG)
  const exportBusy = useMockupEditorStore((s) => s.exportBusy)
  const setLogoFromFile = useMockupEditorStore((s) => s.setLogoFromFile)
  const bumpLogoReady = useMockupEditorStore((s) => s.bumpLogoReady)

  const graphicRef = useRef<HTMLImageElement | null>(null)
  const [decodedGraphic, setDecodedGraphic] = useState<HTMLImageElement | null>(
    null,
  )

  const handleDecodedGraphic = useCallback(
    (img: HTMLImageElement | null) => {
      graphicRef.current = img
      setDecodedGraphic(img)
      if (img) bumpLogoReady()
    },

    [bumpLogoReady],
  )

  const onLogoInputChange = (list: FileList | null) => {
    const file = list?.[0]
    if (!file) return
    try {
      setLogoFromFile(file)
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Archivo rechazado')
    }
    const inputEl = fileInputRef.current

    if (inputEl) inputEl.value = ''
  }

  const onExport = async () => {
    try {
      const blob = await exportPNG()
      const link = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = link
      anchor.download = 'mockup-2048.png'
      document.body.appendChild(anchor)

      anchor.click()

      anchor.remove()

      URL.revokeObjectURL(link)
    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : 'Fallo durante export PNG',
      )
    }
  }

  const decodeLabel = !logoObjectUrl
    ? 'sin archivo'
    : decodedGraphic
      ? 'listo'
      : 'decodificando…'

  return (
    <main className="mx-auto flex min-h-dvh max-w-[1280px] flex-col gap-8 px-4 py-10 text-neutral-100">
      <LogoImageResolver
        objectUrl={logoObjectUrl}
        onReady={handleDecodedGraphic}
      />

      <header className="space-y-2">
        <p className="text-xs uppercase tracking-[0.2em] text-neutral-400">
          MVP técnico
        </p>
        <h1 className="text-3xl font-semibold">
          Generador mockup apparel (v1)
        </h1>
        <p className="max-w-[700px] text-sm text-neutral-400">
          Lienzos 2D → `CanvasTexture` → malla provisional (RoundedBox).
          Sustituir por GLB UV-curado según Annex PRD cuando el asset exista en
          `/public/models`.
        </p>
      </header>

      <div className="grid flex-1 gap-10 lg:grid-cols-[minmax(280px,360px)_minmax(0,1fr)]">
        <section className="space-y-8 rounded-2xl border border-neutral-800 bg-neutral-900/70 p-6 shadow-xl shadow-neutral-950/40 backdrop-blur">
          <LogoControls
            clearLogo={clearLogo}
            fileInputRef={fileInputRef}
            inputId={inputId}
            logoFileName={logoFileName}
            onChange={onLogoInputChange}
          />

          <div className="space-y-4">
            <p className="text-sm font-medium text-neutral-100">
              Escalado y rotación
            </p>
            <SliderRow
              disabled={!logoObjectUrl}
              formatter={(scale) => scale.toFixed(2)}
              label="Escala"
              max={2.85}
              min={0.35}
              value={placement.scale}
              step={0.01}
              onChange={(scale) => setPlacement({ scale })}
            />

            <SliderRow
              disabled={!logoObjectUrl}
              formatter={(deg) => deg.toFixed(0)}
              label="Rotación °"
              max={85}
              min={-85}
              value={(placement.rotation * 180) / Math.PI}
              step={1}
              onChange={(deg) =>
                setPlacement({
                  rotation: (deg * Math.PI) / 180,
                })
              }
            />
          </div>

          <div className="space-y-2">
            <PlacementSurface logo={decodedGraphic} />

            <p className="text-[11px] text-neutral-500">
              Raster decodificado: {decodeLabel}
            </p>
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-neutral-100">
                Escena preview
              </p>
              <p className="text-xs text-neutral-500">
                Órbita liviana • sin shadow maps MVP.
              </p>
            </div>
            <button
              className="rounded-md border border-neutral-600 px-3 py-1.5 text-sm text-neutral-50 transition hover:border-white disabled:pointer-events-none disabled:border-neutral-800 disabled:text-neutral-600"
              disabled={exportBusy}
              type="button"
              onClick={onExport}
            >
              {exportBusy ? 'Exportando…' : 'PNG 2048²'}
            </button>
          </div>
          <ShirtPreviewCanvas logoRef={graphicRef} />
          <p className="text-xs text-neutral-500">
            Snapshot offscreen mediante `captureSquareScenePNG` después de
            recomponer textura alta resolución.
          </p>
        </section>
      </div>
    </main>
  )
}

function LogoControls(props: {
  inputId: string
  logoFileName: string | null
  fileInputRef: RefObject<HTMLInputElement | null>
  clearLogo: () => void
  onChange: (files: FileList | null) => void
}) {
  const { clearLogo, fileInputRef, inputId, logoFileName, onChange } = props

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-neutral-100">Logo (PNG MVP)</p>
      <p className="text-xs text-neutral-500">
        Tamaño máximo 10&nbsp;MB. Alpha permitido.
      </p>
      <div className="flex flex-wrap gap-3 text-sm">
        <label
          htmlFor={inputId}
          className="inline-flex cursor-pointer items-center rounded-md bg-white px-3 py-1.5 font-semibold text-neutral-900 hover:bg-neutral-100"
        >
          Elegir PNG
          <input
            id={inputId}
            ref={fileInputRef}
            aria-label="Cargador de logo PNG"
            className="sr-only"
            tabIndex={-1}
            accept="image/png"
            type="file"
            onChange={(event) => onChange(event.target.files)}
          />
        </label>
        {logoFileName ? (
          <button
            type="button"
            className="rounded-md border border-red-500/40 px-3 py-1.5 text-red-100 hover:border-red-300"
            onClick={clearLogo}
          >
            Quitar archivo
          </button>
        ) : null}
      </div>
      <p className="text-[11px] text-neutral-500">
        Seleccionado:{' '}
        <span className="truncate text-neutral-200">{logoFileName ?? '—'}</span>
      </p>
    </div>
  )
}
function SliderRow(props: {
  label: string
  min: number
  max: number
  step: number

  disabled?: boolean

  value: number

  formatter: (next: number) => string

  onChange: (next: number) => void
}) {
  const {
    disabled,

    formatter,

    label,

    max,

    min,

    step,

    value,

    onChange,
  } = props

  const fieldId = useId()

  const inputId = `${fieldId}-${label.replace(/\s+/g, '-')}`

  return (
    <label
      htmlFor={inputId}
      className="flex flex-col gap-2 text-[11px] uppercase tracking-[0.18em] text-neutral-500"
    >
      <div className="flex items-center justify-between text-neutral-300">
        <span>{label}</span>
        <span className="tabular-nums">{formatter(value)}</span>
      </div>
      <input
        disabled={disabled}
        id={inputId}
        max={max}
        min={min}
        step={step}
        type="range"
        value={value}
        className="w-full accent-white"
        onChange={(event) => onChange(Number.parseFloat(event.target.value))}
      />
    </label>
  )
}
