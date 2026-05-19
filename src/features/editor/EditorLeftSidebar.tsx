'use client'

import type { RefObject } from 'react'

import { PlacementSurface } from '#/features/editor/PlacementSurface'

export function EditorLeftSidebar(props: {
  fileInputRef: RefObject<HTMLInputElement | null>
  inputId: string
  logoFileName: string | null
  clearLogo: () => void
  onLogoInputChange: (list: FileList | null) => void
  decodedLabel: string
  decodedGraphic: HTMLImageElement | null
}) {
  const {
    clearLogo,
    decodedGraphic,
    decodedLabel,
    fileInputRef,
    inputId,
    logoFileName,
    onLogoInputChange,
  } = props

  const uploadsId = 'editor-panel-uploads'

  return (
    <aside className="flex w-[var(--obs-panel-width)] shrink-0 flex-col border-r border-[var(--obs-outline-variant)]/20 bg-[var(--obs-surface-container-low)]/90 backdrop-blur-md">
      <nav
        aria-label="Secciones del editor"
        className="flex border-b border-[var(--obs-outline-variant)]/10"
      >
        <TabButton active label="Uploads" />
        <TabButton disabled label="Assets" title="Post-MVP" />
        <TabButton disabled label="Layers" title="Post-MVP" />
        <TabButton disabled label="Scenes" title="Post-MVP" />
      </nav>

      <div className="thin-scrollbar flex flex-1 flex-col gap-[var(--obs-space-lg)] overflow-y-auto p-[var(--obs-space-md)]">
        <section aria-labelledby={uploadsId} className="space-y-[var(--obs-space-md)]">
          <h2 className="sr-only" id={uploadsId}>
            Uploads
          </h2>
          <LogoControls
            clearLogo={clearLogo}
            fileInputRef={fileInputRef}
            inputId={inputId}
            logoFileName={logoFileName}
            onChange={onLogoInputChange}
          />
          <PlacementSurface logo={decodedGraphic} showReadout={false} />
          <p className="text-[11px] text-[var(--obs-on-surface-variant)]">
            Raster: {decodedLabel}
          </p>
        </section>
      </div>
    </aside>
  )
}

function TabButton(props: {
  label: string
  active?: boolean
  disabled?: boolean
  title?: string
}) {
  const { active, disabled, label, title } = props

  return (
    <button
      className={[
        'flex-1 py-[var(--obs-space-md)] text-center text-[10px] font-semibold uppercase tracking-wider transition',
        active
          ? 'border-b-2 border-[var(--obs-primary-container)] bg-[var(--obs-primary-container)]/15 text-[var(--obs-primary)]'
          : 'border-b-2 border-transparent text-[var(--obs-on-surface-variant)]',
        disabled ? 'cursor-not-allowed opacity-45' : '',
        !active && !disabled ? 'hover:bg-[var(--obs-surface-variant)]/40' : '',
      ].join(' ')}
      disabled={disabled}
      title={title}
      type="button"
    >
      {label}
    </button>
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
      <p className="text-sm font-semibold text-[var(--obs-on-surface)]">
        Logo (PNG)
      </p>
      <p className="text-xs text-[var(--obs-on-surface-variant)]">
        Hasta 10&nbsp;MB. Transparencia recomendada.
      </p>
      <div className="flex flex-wrap gap-3 text-sm">
        <label
          className="inline-flex cursor-pointer items-center rounded-lg bg-[var(--obs-primary-container)] px-3 py-1.5 font-semibold text-[var(--obs-on-primary-container)] hover:opacity-95"
          htmlFor={inputId}
        >
          Elegir PNG
          <input
            accept="image/png"
            aria-label="Cargador de logo PNG"
            className="sr-only"
            id={inputId}
            ref={fileInputRef}
            tabIndex={-1}
            type="file"
            onChange={(event) => onChange(event.target.files)}
          />
        </label>
        {logoFileName ? (
          <button
            className="rounded-lg border border-[var(--obs-error)]/50 px-3 py-1.5 text-[var(--obs-error)] hover:border-[var(--obs-error)]"
            type="button"
            onClick={clearLogo}
          >
            Quitar
          </button>
        ) : null}
      </div>
      <p className="text-[11px] text-[var(--obs-on-surface-variant)]">
        Archivo:{' '}
        <span className="truncate text-[var(--obs-on-surface)]">
          {logoFileName ?? '—'}
        </span>
      </p>
    </div>
  )
}
