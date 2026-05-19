import * as THREE from 'three'

/** PRD Annex §17.3 */
export const EXPORT_SIZE = 2048

async function canvasBlobFromRGBA(
  flippedTopDownRgbA: Uint8Array,
  width: number,
  height: number,
): Promise<Blob> {
  const clamped = new Uint8ClampedArray(flippedTopDownRgbA)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D no disponible')
  ctx.putImageData(new ImageData(clamped, width, height), 0, 0)
  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b)
        else reject(new Error('Fallo codificando PNG'))
      },
      'image/png',
      1,
    )
  })
}

function flipRowsWebGL(
  width: number,
  height: number,
  src: Uint8Array,
): Uint8Array {
  const row = width * 4
  const out = new Uint8Array(height * row)
  for (let y = 0; y < height; y++) {
    const srcOff = y * row
    const dstOff = (height - 1 - y) * row
    out.set(src.subarray(srcOff, srcOff + row), dstOff)
  }
  return out
}

/** Renders scene into a disposable square target and downloads pixels as PNG. Caller must repaint texture at desired resolutions before calling. */
export async function captureSquareScenePNG(args: {
  gl: THREE.WebGLRenderer
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  exportSize: number
}): Promise<Blob> {
  const { gl, scene, camera } = args
  const exportSize = args.exportSize

  const bakTarget = gl.getRenderTarget()
  const bakViewport = new THREE.Vector4()
  gl.getViewport(bakViewport)
  const prevAspect = camera.aspect

  camera.aspect = 1
  camera.updateProjectionMatrix()

  const rt = new THREE.WebGLRenderTarget(exportSize, exportSize, {
    depthBuffer: true,
    stencilBuffer: false,
    generateMipmaps: false,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    colorSpace: THREE.SRGBColorSpace,
    type: THREE.UnsignedByteType,
  })

  try {
    gl.setRenderTarget(rt)
    gl.setViewport(0, 0, exportSize, exportSize)
    gl.clear(true, true, true)
    gl.render(scene, camera)

    const w = rt.width
    const h = rt.height
    const buffer = new Uint8Array(w * h * 4)
    gl.readRenderTargetPixels(rt, 0, 0, w, h, buffer)
    const topDown = flipRowsWebGL(w, h, buffer)
    return await canvasBlobFromRGBA(topDown, w, h)
  } finally {
    rt.dispose()
    gl.setRenderTarget(bakTarget)
    camera.aspect = prevAspect
    camera.updateProjectionMatrix()
    gl.setViewport(bakViewport.x, bakViewport.y, bakViewport.z, bakViewport.w)
  }
}
