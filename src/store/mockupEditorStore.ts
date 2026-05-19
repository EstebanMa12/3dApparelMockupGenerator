import { create } from 'zustand'

import { EXPORT_SIZE } from '#/features/export/captureSquareScenePNG'
import { PREVIEW_TEXTURE_SIZE } from '#/features/rendering/runtimeTypes'
import type { RuntimeApi } from '#/features/rendering/runtimeTypes'

/** Normalized centroid inside printable square (excluding margin). */
export type Placement = {
  u: number
  v: number
  scale: number
  rotation: number
}

type MockupEditorState = {
  logoObjectUrl: string | null
  logoFileName: string | null
  /** Incremented whenever a decoded `HTMLImageElement` replaces the raster used by WebGL composite. */
  logoReadyTick: number
  placement: Placement

  runtime: RuntimeApi | null
  exportBusy: boolean

  bumpLogoReady: () => void

  setLogoFromFile: (file: File) => void
  clearLogo: () => void
  setPlacement: (patch: Partial<Placement>) => void

  /** Wired from ShirtPreview subtree (texture + exporter). */
  registerRuntime: (api: RuntimeApi | null) => void

  setExportBusy: (busy: boolean) => void
  exportPNG: () => Promise<Blob>
}

const defaultPlacement = (): Placement => ({
  u: 0.5,
  v: 0.5,
  scale: 1,
  rotation: 0,
})

export const useMockupEditorStore = create<MockupEditorState>((set, get) => ({
  logoObjectUrl: null,
  logoFileName: null,
  logoReadyTick: 0,
  placement: defaultPlacement(),
  runtime: null,
  exportBusy: false,

  setLogoFromFile: (file: File) => {
    const prevUrl = get().logoObjectUrl
    if (!file.type.includes('png')) {
      throw new Error('Solo PNG en el MVP.')
    }
    if (file.size > 10 * 1024 * 1024) {
      throw new Error('El archivo supera el límite de 10 MB.')
    }

    const nextUrl = URL.createObjectURL(file)
    if (prevUrl) URL.revokeObjectURL(prevUrl)
    set({
      logoObjectUrl: nextUrl,
      logoFileName: file.name,
      logoReadyTick: 0,
    })
  },

  clearLogo: () => {
    const prevUrl = get().logoObjectUrl
    if (prevUrl) URL.revokeObjectURL(prevUrl)
    set({
      logoObjectUrl: null,
      logoFileName: null,
      placement: defaultPlacement(),
      logoReadyTick: 0,
    })
  },

  setPlacement: (patch) =>
    set((s) => {
      const merged = { ...s.placement, ...patch }
      return { placement: merged }
    }),

  bumpLogoReady: () => set((s) => ({ logoReadyTick: s.logoReadyTick + 1 })),

  registerRuntime: (api) => set({ runtime: api }),

  setExportBusy: (busy) => set({ exportBusy: busy }),

  exportPNG: async () => {
    const { runtime } = get()
    if (!runtime) throw new Error('Motor 3D aún no listo.')
    set({ exportBusy: true })
    try {
      runtime.composeAtSize(EXPORT_SIZE)
      runtime.invalidatePreview()
      await new Promise<void>((r) =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            r()
          }),
        ),
      )
      const blob = await runtime.capturePNG(EXPORT_SIZE)
      runtime.composeAtSize(PREVIEW_TEXTURE_SIZE)
      runtime.invalidatePreview()
      return blob
    } finally {
      set({ exportBusy: false })
    }
  },
}))
