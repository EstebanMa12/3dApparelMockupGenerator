/**
 * Genera `public/models/shirt-v1.glb`: cuerpo redondeado + plano frontal
 * alineado con la escena previa (`ShirtPreviewCanvas`) para UV de impresión 0–1.
 */
import * as fs from 'node:fs'
import * as path from 'node:path'
import { fileURLToPath } from 'node:url'

import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import * as THREE from 'three'

/** Three GLTFExporter usa FileReader; Node 22 no lo expone globalmente. */
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class FileReader {
    /** @type {ArrayBuffer | string | null} */
    result = null

    /** @type {(() => void) | null} */
    onloadend = null

    /** @param {Blob} blob */
    readAsArrayBuffer(blob) {
      blob
        .arrayBuffer()
        .then((buf) => {
          this.result = buf
          queueMicrotask(() => this.onloadend?.())
        })
        .catch((err) => {
          console.error(err)
          process.exit(1)
        })
    }

    /** @param {Blob} blob */
    readAsDataURL(blob) {
      blob
        .arrayBuffer()
        .then((buf) => {
          const b64 = Buffer.from(buf).toString('base64')
          this.result = `data:application/octet-stream;base64,${b64}`
          queueMicrotask(() => this.onloadend?.())
        })
        .catch((err) => {
          console.error(err)
          process.exit(1)
        })
    }
  }
}

const { GLTFExporter } = await import(
  'three/examples/jsm/exporters/GLTFExporter.js'
)

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outPath = path.join(__dirname, '../public/models/shirt-v1.glb')

const group = new THREE.Group()
group.name = 'MockupShirt'
group.rotation.y = -Math.PI / 6

const bodyGeom = new RoundedBoxGeometry(1.65, 2.05, 0.55, 4, 0.07)
const bodyMat = new THREE.MeshStandardMaterial({
  color: 0x374151,
  roughness: 0.78,
  metalness: 0.05,
})
const body = new THREE.Mesh(bodyGeom, bodyMat)
body.name = 'GarmentBody'
group.add(body)

const printGeom = new THREE.PlaneGeometry(1.08, 1.32)
const printMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  roughness: 0.45,
  metalness: 0.02,
  polygonOffset: true,
  polygonOffsetFactor: -1,
  polygonOffsetUnits: 1,
})
const printMesh = new THREE.Mesh(printGeom, printMat)
printMesh.name = 'PrintSurface'
printMesh.castShadow = false
printMesh.position.set(0, 0.06, 0.281)
group.add(printMesh)

const exporter = new GLTFExporter()

exporter.parse(
  group,
  (result) => {
    if (result instanceof ArrayBuffer) {
      fs.mkdirSync(path.dirname(outPath), { recursive: true })
      fs.writeFileSync(outPath, Buffer.from(result))
      const kb = (result.byteLength / 1024).toFixed(1)
      console.info(`Wrote ${outPath} (${kb} KiB)`)
    } else {
      console.error('GLTFExporter did not return binary:', result)
      process.exit(1)
    }
  },
  (err) => {
    console.error(err)
    process.exit(1)
  },
  { binary: true },
)
