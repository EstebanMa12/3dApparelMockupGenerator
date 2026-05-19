import type { Placement } from '#/store/mockupEditorStore'

/** Matches PRD Annex §17.1 `PRINT_MARGIN`. */
export const PRINT_MARGIN = 0.02

const BASE_SCALE_INNER_FRAC = 0.42

/** Draw centered logo onto a square `[0,s]²` respecting normalized printable inset. */
export function drawPlacementOnSquareCanvas(args: {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  placement: Placement
  logo: HTMLImageElement | null
  /** Subtle dashed guide rectangle for authoring (off in production). */
  showPrintMarginGuide?: boolean
}): void {
  const { canvas, ctx, placement, logo, showPrintMarginGuide = false } = args
  const s = canvas.width

  ctx.clearRect(0, 0, s, s)

  const inner = Math.max(0, (1 - 2 * PRINT_MARGIN) * s)
  const ox = PRINT_MARGIN * s
  const oy = PRINT_MARGIN * s

  if (showPrintMarginGuide) {
    ctx.save()
    ctx.strokeStyle = 'rgba(148,163,184,0.55)'
    ctx.setLineDash([6, 4])
    ctx.lineWidth = Math.max(1, s / 512)
    ctx.strokeRect(
      ox + ctx.lineWidth,
      oy + ctx.lineWidth,
      inner - 2 * ctx.lineWidth,
      inner - 2 * ctx.lineWidth,
    )
    ctx.restore()
  }

  if (!logo || logo.naturalWidth === 0) return

  const lw = logo.naturalWidth
  const lh = logo.naturalHeight
  const cx = ox + placement.u * inner
  const cy = oy + placement.v * inner

  /** Width along local X inside inner square before rotation. */
  const drawW = inner * BASE_SCALE_INNER_FRAC * placement.scale
  const drawH = drawW * (lh / lw)

  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(placement.rotation)
  ctx.drawImage(logo, -drawW / 2, -drawH / 2, drawW, drawH)
  ctx.restore()
}
