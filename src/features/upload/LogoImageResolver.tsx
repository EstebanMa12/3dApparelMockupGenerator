import { useEffect } from 'react'

/**
 * Rasterizes/decodes PNG object URLs down to DOM `HTMLImageElement`.
 * Applies PRD Annex §17.2 decode cap (~4098 px longest side scaled down).
 */
export async function constrainLogoImageSize(
  source: HTMLImageElement,
): Promise<HTMLImageElement> {
  const maxSide = 4096
  const w = source.naturalWidth
  const h = source.naturalHeight
  if (Math.max(w, h) <= maxSide) return source

  const scale = maxSide / Math.max(w, h)
  const dw = Math.max(1, Math.floor(w * scale))
  const dh = Math.max(1, Math.floor(h * scale))

  const canvas = document.createElement('canvas')
  canvas.width = dw
  canvas.height = dh
  const ctx = canvas.getContext('2d')
  if (!ctx) return source

  ctx.drawImage(source, 0, 0, dw, dh)
  const blob = await new Promise<Blob | null>((r) =>
    canvas.toBlob((b) => r(b), 'image/png'),
  )
  if (!blob) return source

  return await blobToImage(blob)
}

function blobToImage(blob: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(blob)
  const img = new Image()
  return new Promise((resolve, reject) => {
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('No se pudo decodificar el logo'))
    }
    img.src = url
  })
}

export function LogoImageResolver(props: {
  objectUrl: string | null
  onReady: (img: HTMLImageElement | null) => void
}) {
  const { objectUrl, onReady } = props

  useEffect(() => {
    let cancelled = false

    async function decode() {
      if (!objectUrl) {
        onReady(null)
        return
      }
      const preload = new Image()
      preload.crossOrigin = 'anonymous'
      try {
        await new Promise<void>((resolve, reject) => {
          preload.onload = () => resolve()
          preload.onerror = () => reject(new Error('PNG inválido o dañado'))
          preload.src = objectUrl
        })
      } catch {
        if (!cancelled) onReady(null)
        return
      }

      try {
        const normalized = await constrainLogoImageSize(preload)
        if (!cancelled) onReady(normalized)
      } catch {
        if (!cancelled) onReady(null)
      }
    }

    void decode()
    return () => {
      cancelled = true
    }
  }, [objectUrl, onReady])

  return null
}
