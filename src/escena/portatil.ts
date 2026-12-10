// Carga del portátil (laptop.glb) y entorno de luz. Los desplazamientos de despiece son los de blender/explode.json.
// Cada pieza cuelga de un pivote en su centro para poder moverla, girarla y escalarla como un bloque.
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

// Desplazamientos de despiece (three, Y arriba, metros)
const DESPIECE: Record<string, [number, number, number]> = {
  antena: [0, 0.05, -0.07],
  bateria: [0, -0.07, 0.1],
  chasis: [0, 0, 0],
  cpu: [0, 0.1, 0.26],
  disco: [-0.2, 0.07, -0.04],
  pantalla: [0, 0.52052, -0.07362],
  placa: [0, 0.07, -0.05],
  tapa: [0, 0.5, -0.13],
  teclado: [0, 0.4, 0.02],
}

export interface Pieza {
  nombre: string
  pivote: THREE.Group
  /** Centro de la pieza con el portátil armado (coordenadas de la raíz). */
  centro: THREE.Vector3
  offset: THREE.Vector3
  /** Mayor dimensión de la caja de la pieza (m). */
  tam: number
}

/** El disco (SSD): materiales claros de aluminio cepillado, etiqueta y barra de acento para que se lea como disco. */
function vestirDisco(pivote: THREE.Group, nodo: THREE.Object3D, tam: THREE.Vector3) {
  const alu = new THREE.MeshStandardMaterial({ color: 0xcfd5de, metalness: 0.85, roughness: 0.32 })
  const placa = new THREE.MeshStandardMaterial({ color: 0x8f98a6, metalness: 0.7, roughness: 0.42 })
  const conector = new THREE.MeshStandardMaterial({ color: 0xe3c46a, metalness: 0.9, roughness: 0.3 })
  nodo.traverse((x) => {
    const m = x as THREE.Mesh
    if (!m.isMesh) return
    const orig = m.material as THREE.MeshStandardMaterial
    m.material = orig.name === 'aluminio' ? alu : orig.name === 'interno' ? placa : conector
  })
  const etiqueta = new THREE.Mesh(new THREE.BoxGeometry(tam.x * 0.52, tam.y * 0.3, tam.z * 0.62), new THREE.MeshStandardMaterial({ color: 0xf1f3f7, metalness: 0.1, roughness: 0.6 }))
  etiqueta.position.set(-tam.x * 0.06, tam.y / 2, 0)
  const acento = new THREE.Mesh(new THREE.BoxGeometry(tam.x * 0.46, tam.y * 0.36, tam.z * 0.12), new THREE.MeshStandardMaterial({ color: 0xff6a3a, emissive: 0xff5a2a, emissiveIntensity: 0.55, roughness: 0.5 }))
  acento.position.set(-tam.x * 0.06, tam.y / 2 + tam.y * 0.03, tam.z * 0.16)
  pivote.add(etiqueta, acento)
}

export async function cargarPortatil(url: string): Promise<{ raiz: THREE.Group; piezas: Pieza[]; matPantalla: THREE.MeshStandardMaterial | null }> {
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url)
  const raiz = gltf.scene
  raiz.updateMatrixWorld(true)
  const piezas: Pieza[] = []
  let matPantalla: THREE.MeshStandardMaterial | null = null
  const clones = new Map<THREE.Material, THREE.MeshStandardMaterial>()
  for (const nodo of [...raiz.children]) {
    nodo.traverse((x) => {
      const mesh = x as THREE.Mesh
      if (!mesh.isMesh) return
      mesh.castShadow = false
      const orig = mesh.material as THREE.MeshStandardMaterial
      let m = clones.get(orig)
      if (!m) {
        m = orig.clone()
        if (orig.name === 'aluminio') {
          const g = (m.color.r + m.color.g + m.color.b) / 3
          m.color.setRGB(g, g, g)
          m.metalness = 0.92
          m.roughness = 0.34
        } else if (orig.name === 'grafito') {
          m.roughness = 0.38
        }
        if (orig.name === 'pantalla') matPantalla = m
        clones.set(orig, m)
      }
      mesh.material = m
    })
    const caja = new THREE.Box3().expandByObject(nodo)
    const centro = caja.getCenter(new THREE.Vector3())
    const tam = caja.getSize(new THREE.Vector3())
    const pivote = new THREE.Group()
    pivote.name = 'pivote-' + nodo.name
    pivote.position.copy(centro)
    raiz.add(pivote)
    pivote.updateMatrixWorld(true)
    pivote.attach(nodo)
    if (nodo.name === 'disco') vestirDisco(pivote, nodo, tam)
    const o = DESPIECE[nodo.name] ?? [0, 0, 0]
    piezas.push({ nombre: nodo.name, pivote, centro, offset: new THREE.Vector3(...o), tam: Math.max(tam.x, tam.y, tam.z) })
  }
  return { raiz, piezas, matPantalla }
}

/** Entorno de estudio (softboxes + contraluz cálido) horneado con PMREM — copia de src/three/entorno.ts. */
export function crearEntorno(renderer: THREE.WebGLRenderer): THREE.Texture {
  const s = new THREE.Scene()
  s.add(new THREE.Mesh(new THREE.BoxGeometry(14, 9, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x3a4150), side: THREE.BackSide })))
  const panel = (w: number, h: number, x: number, y: number, z: number, color: number, k: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    s.add(m)
  }
  panel(6, 3, 0.5, 4.2, 0.5, 0xffffff, 2.6)
  panel(3.5, 3, -5, 2.2, 4, 0xfff4e8, 4.2)
  panel(1.2, 5, 6, 1.5, 1.5, 0xaac4ff, 2.8)
  panel(9, 3, 0, 3.2, -6.2, 0xf2f5fa, 2.4)
  panel(1.2, 4, 7, 1.4, -2.5, 0xff7a45, 0.3)
  panel(1.2, 4, -6, 1.5, -3, 0xffffff, 2)
  panel(9, 9, 0, -3.6, 0, 0x8a93a3, 0.7)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const tex = pmrem.fromScene(s, 0.035).texture
  pmrem.dispose()
  s.traverse((o) => {
    const m = o as THREE.Mesh
    if (m.isMesh) {
      m.geometry.dispose()
      ;(m.material as THREE.Material).dispose()
    }
  })
  return tex
}

/** Mancha de sombra suave (rectángulo difuminado) — basada en src/three/sombra.ts. */
export function texturaSombra(tam: number, margen: number, difuminado: number): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = c.height = tam
  const x = c.getContext('2d')!
  const img = x.createImageData(tam, tam)
  const mitad = tam / 2 - margen
  const r = Math.max(4, difuminado * 0.5)
  for (let j = 0; j < tam; j++) {
    for (let i = 0; i < tam; i++) {
      const qx = Math.abs(i + 0.5 - tam / 2) - (mitad - r)
      const qy = Math.abs(j + 0.5 - tam / 2) - (mitad - r)
      const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r
      const t = Math.min(1, Math.max(0, (d + difuminado) / (2 * difuminado)))
      const a = 1 - t * t * (3 - 2 * t)
      img.data[(j * tam + i) * 4 + 3] = Math.round(255 * Math.pow(a, 1.5))
    }
  }
  x.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
