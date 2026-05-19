import type * as THREE from 'three'

export const PREVIEW_TEXTURE_SIZE = 1024

/** Imperative callbacks registered from `@react-three/fiber` subtree. */
export type RuntimeApi = {
  composeAtSize: (px: number) => void
  invalidatePreview: () => void
  capturePNG: (
    exportSize: number,
  ) => Promise<Blob>
}

export type RuntimeCaptureRefs = {
  gl: THREE.WebGLRenderer
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
}
