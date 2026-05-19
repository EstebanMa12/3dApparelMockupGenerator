import { createFileRoute } from '@tanstack/react-router'

import MockupEditorPage from '#/features/editor/MockupEditorPage'

export const Route = createFileRoute('/')({
  ssr: false,
  pendingComponent: EditorPending,
  component: RouteComponent,
})

function EditorPending() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-2 bg-neutral-950 text-neutral-200">
      <p className="text-sm uppercase tracking-[0.3em] text-neutral-500">
        inicializando
      </p>
      <p className="text-base text-neutral-300">Motor WebGL cargando…</p>
    </div>
  )
}

function RouteComponent() {
  return <MockupEditorPage />
}
