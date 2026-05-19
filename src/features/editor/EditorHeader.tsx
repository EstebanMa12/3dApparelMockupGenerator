'use client'

export function EditorHeader(props: {
  exportBusy: boolean
  onExport: () => void
}) {
  const { exportBusy, onExport } = props

  return (
    <header className="flex h-[var(--obs-toolbar-height)] shrink-0 items-center justify-between border-b border-[var(--obs-outline-variant)]/30 bg-[var(--obs-surface)]/80 px-[var(--obs-space-md)] backdrop-blur-xl">
      <div className="flex items-center gap-[var(--obs-space-md)]">
        <span className="font-semibold tracking-tight text-[var(--obs-on-surface)]">
          3D Apparel Mockup Generator
        </span>
        <span className="hidden h-4 w-px bg-[var(--obs-outline-variant)]/50 sm:block" />
        <span className="hidden text-sm text-[var(--obs-on-surface-variant)] sm:inline">
          MVP · camiseta curada · logo PNG
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          className="rounded-lg bg-[var(--obs-primary-container)] px-[var(--obs-space-lg)] py-2 text-sm font-medium text-[var(--obs-on-primary-container)] shadow-md shadow-[var(--obs-primary-container)]/25 transition hover:opacity-95 disabled:pointer-events-none disabled:opacity-50"
          disabled={exportBusy}
          type="button"
          onClick={onExport}
        >
          {exportBusy ? 'Exportando…' : 'Exportar PNG 2048²'}
        </button>
      </div>
    </header>
  )
}
