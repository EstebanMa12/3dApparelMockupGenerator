'use client'

import { useCallback, useId, useRef, useState } from 'react'

import { EditorHeader } from '#/features/editor/EditorHeader'
import { EditorLeftSidebar } from '#/features/editor/EditorLeftSidebar'
import { EditorRightInspector } from '#/features/editor/EditorRightInspector'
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
    <div className="flex min-h-dvh flex-col overflow-hidden bg-[var(--obs-surface)] text-[var(--obs-on-surface)]">
      <LogoImageResolver
        objectUrl={logoObjectUrl}
        onReady={handleDecodedGraphic}
      />

      <EditorHeader exportBusy={exportBusy} onExport={onExport} />

      <div className="flex min-h-0 flex-1">
        <EditorLeftSidebar
          clearLogo={clearLogo}
          decodedGraphic={decodedGraphic}
          decodedLabel={decodeLabel}
          fileInputRef={fileInputRef}
          inputId={inputId}
          logoFileName={logoFileName}
          onLogoInputChange={onLogoInputChange}
        />

        <section className="flex min-h-[min(70dvh,920px)] min-w-0 flex-1 flex-col bg-[var(--obs-surface-container-lowest)]">
          <div className="flex flex-1 flex-col gap-2 p-[var(--obs-space-md)]">
            <div>
              <p className="text-sm font-medium text-[var(--obs-on-surface)]">
                Vista previa 3D
              </p>
              <p className="text-xs text-[var(--obs-on-surface-variant)]">
                Órbita · modelo GLB `shirt-v1` · textura compuesta
              </p>
            </div>
            <div className="min-h-0 flex-1">
              <ShirtPreviewCanvas logoRef={graphicRef} />
            </div>
          </div>
        </section>

        <EditorRightInspector />
      </div>
    </div>
  )
}
