import { createFileRoute } from '@tanstack/react-router'

import MockupEditorPage from '#/features/editor/MockupEditorPage'

export const Route = createFileRoute('/editor')({
  ssr: false,
  pendingComponent: EditorPending,
  component: EditorRoute,
})

function EditorPending() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-2 bg-[var(--obs-surface-lowest)] text-[var(--obs-on-surface)]">
      <p className="text-sm uppercase tracking-[0.3em] text-[var(--obs-on-surface-variant)]">
        inicializando
      </p>
      <p className="text-base text-[var(--obs-on-surface)]">
        Motor WebGL cargando…
      </p>
    </div>
  )
}

function EditorRoute() {
  return <MockupEditorPage />
}
