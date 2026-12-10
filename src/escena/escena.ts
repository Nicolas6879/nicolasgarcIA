// Escena 3D única: la hoja, el portátil y el hashgraph. Todo depende de un número T (línea de tiempo del scroll, ver main.ts):
//   0..1    Inicio: la hoja se escanea (0.08–0.50), vuela a la pantalla y el portátil se arma (0.48–0.84)
//   1..3    Trabajo: el portátil recorre la página (arriba a la derecha, al lado del comparador, al centro grande,
//           abajo a la izquierda detrás de las tarjetas) y una pieza aterriza sobre una tarjeta
//   3..3.5  paso a Web3: el portátil se arma de frente y cuatro piezas bajan a ser los miembros del hashgraph
//   3.5..4.5 hashgraph: gossip, votación virtual y consenso
//   4.5..4.8 el portátil se cierra y se aparta a una esquina; 4.8..5 sale de cuadro (Discografía: 5..5.5 sin portátil)
//   5.5..5.75 Sobre mí (sin portátil); 5.75..6 vuelve para el cierre
// Dos lienzos: el de fondo (detrás del texto) y el de frente (encima del texto); cada objeto elige capa según T.
import * as THREE from 'three'
import { cargarPortatil, crearEntorno, texturaSombra, type Pieza } from './portatil'
import { cargarHoja, crearLienzos, dibujarApp, dibujarFondoHG, dibujarNicos, dibujarPantalla, dibujarPapel, fuentesListas, SH, SW, TARJETA, type TextosLienzo } from './lienzos'
import { crearHashgraph } from './hashgraph'
import { clamp, lin, suave } from '../util'

const FOV = 30
const RAD = Math.PI / 180
const HOJA_W = 0.21
const HOJA_H = 0.297
const FONDO = 0
const FRENTE = 1

const enOut = (t: number) => 1 - Math.pow(1 - t, 3)
const enInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const mezcla = (a: number, b: number, t: number) => a + (b - a) * t

/** Zona de la ventana (fracciones x0, x1, y0, y1) donde se encuadra el objeto. */
type Zona = [number, number, number, number]
type Mira = 'hoja' | 'portatil' | 'abierto' | 'hg'
interface Toma {
  T: number
  zona: Zona
  mira: Mira
  /** Semiextensión a encuadrar [horizontal, vertical] (m). */
  R: [number, number]
  az: number
  el: number
}

// Coreografía: dónde está el objeto en cada momento (escritorio y celular)
const TOMAS_ESC: Toma[] = [
  { T: 0, zona: [0.36, 0.64, 0.1, 0.84], mira: 'hoja', R: [0.15, 0.165], az: -6, el: 3 },
  { T: 0.5, zona: [0.36, 0.64, 0.1, 0.84], mira: 'hoja', R: [0.15, 0.165], az: -6, el: 3 },
  { T: 0.8, zona: [0.4, 0.92, 0.66, 1.04], mira: 'portatil', R: [0.2, 0.2], az: -30, el: 14 },
  { T: 1.0, zona: [0.4, 0.92, 0.66, 1.04], mira: 'portatil', R: [0.2, 0.2], az: -32, el: 15 },
  { T: 1.5, zona: [0.7, 0.98, 0.07, 0.42], mira: 'portatil', R: [0.2, 0.2], az: -40, el: 22 },
  { T: 2.0, zona: [0.63, 0.97, 0.16, 0.84], mira: 'portatil', R: [0.22, 0.22], az: -30, el: 18 },
  { T: 2.5, zona: [0.22, 0.78, 0.1, 0.9], mira: 'abierto', R: [0.3, 0.3], az: -42, el: 28 },
  { T: 2.75, zona: [0.5, 1.0, 0.38, 0.96], mira: 'abierto', R: [0.28, 0.28], az: -30, el: 29 },
  { T: 3.0, zona: [0.5, 1.0, 0.56, 1.1], mira: 'abierto', R: [0.28, 0.28], az: -18, el: 30 },
  { T: 3.5, zona: [0.45, 0.98, 0.08, 0.94], mira: 'hg', R: [0.2, 0.17], az: 0, el: 6 },
  { T: 4.5, zona: [0.45, 0.98, 0.08, 0.94], mira: 'hg', R: [0.2, 0.17], az: -9, el: 8 },
  { T: 4.8, zona: [0.74, 0.99, 0.03, 0.33], mira: 'portatil', R: [0.2, 0.2], az: -30, el: 18 },
  // discografía: el portátil sale de cuadro por la derecha y no tapa las carátulas
  { T: 5.0, zona: [1.12, 1.42, 0.03, 0.33], mira: 'portatil', R: [0.2, 0.2], az: -30, el: 18 },
  { T: 5.5, zona: [1.12, 1.42, 0.03, 0.33], mira: 'portatil', R: [0.2, 0.2], az: -30, el: 18 },
  { T: 5.75, zona: [1.12, 1.42, 0.03, 0.33], mira: 'portatil', R: [0.2, 0.2], az: -30, el: 18 },
  { T: 6.0, zona: [0.44, 0.96, 0.12, 0.9], mira: 'portatil', R: [0.21, 0.21], az: -28, el: 15 },
]
/** Tramo de T en el que la cámara deja el portátil fuera de cuadro (zona x > 1 en ambas tomas). */
const FUERA = [5.03, 5.72]
const TOMAS_MOV: Toma[] = [
  { T: 0, zona: [-0.02, 0.36, 0.13, 0.5], mira: 'hoja', R: [0.13, 0.155], az: -6, el: 3 },
  { T: 0.5, zona: [-0.02, 0.36, 0.13, 0.5], mira: 'hoja', R: [0.13, 0.155], az: -6, el: 3 },
  { T: 0.8, zona: [0.3, 1.02, 0.27, 0.5], mira: 'portatil', R: [0.2, 0.2], az: -30, el: 14 },
  { T: 1.0, zona: [0.3, 1.02, 0.27, 0.5], mira: 'portatil', R: [0.2, 0.2], az: -32, el: 15 },
  { T: 1.12, zona: [0.56, 0.99, 0.05, 0.24], mira: 'portatil', R: [0.2, 0.2], az: -36, el: 18 },
  { T: 1.5, zona: [0.56, 0.99, 0.06, 0.25], mira: 'portatil', R: [0.2, 0.2], az: -40, el: 22 },
  { T: 2.0, zona: [0.34, 0.92, 0.78, 1.02], mira: 'portatil', R: [0.2, 0.2], az: -30, el: 18 },
  { T: 2.25, zona: [0.12, 0.92, 0.6, 1.0], mira: 'abierto', R: [0.3, 0.3], az: -36, el: 25 },
  { T: 2.5, zona: [0.05, 0.95, 0.2, 0.8], mira: 'abierto', R: [0.3, 0.3], az: -42, el: 28 },
  { T: 2.75, zona: [0.05, 0.95, 0.4, 0.96], mira: 'abierto', R: [0.3, 0.3], az: -30, el: 29 },
  { T: 3.0, zona: [0.08, 0.98, 0.66, 1.14], mira: 'abierto', R: [0.3, 0.3], az: -18, el: 30 },
  { T: 3.5, zona: [0.02, 0.98, 0.09, 0.56], mira: 'hg', R: [0.19, 0.17], az: 0, el: 6 },
  { T: 4.5, zona: [0.02, 0.98, 0.09, 0.56], mira: 'hg', R: [0.19, 0.17], az: -9, el: 8 },
  { T: 4.8, zona: [0.52, 1.0, 0.03, 0.2], mira: 'portatil', R: [0.2, 0.2], az: -30, el: 18 },
  { T: 5.0, zona: [1.1, 1.6, 0.03, 0.2], mira: 'portatil', R: [0.2, 0.2], az: -30, el: 18 },
  { T: 5.5, zona: [1.1, 1.6, 0.03, 0.2], mira: 'portatil', R: [0.2, 0.2], az: -30, el: 18 },
  { T: 5.75, zona: [1.1, 1.6, 0.03, 0.2], mira: 'portatil', R: [0.2, 0.2], az: -30, el: 18 },
  { T: 6.0, zona: [0.08, 0.92, 0.08, 0.44], mira: 'portatil', R: [0.2, 0.2], az: -28, el: 15 },
]
/** Celular girado (ancho y bajo): el texto ocupa la izquierda y abajo; la hoja queda a la derecha del retrato y el portátil final a la derecha del titular. */
const TOMAS_HORIZ: Toma[] = TOMAS_MOV.map((m) =>
  m.T <= 0.5 ? { ...m, zona: [0.66, 0.92, 0.1, 0.62] } : m.T === 6 ? { ...m, zona: [0.62, 0.98, 0.1, 0.84] } : m,
)

// Despiece por pieza (fracción de los desplazamientos de explode.json) y cuánto se abre en cada momento de Trabajo
const DESP: Record<string, number> = { tapa: 0.16, pantalla: 0.2, teclado: 0.32, placa: 0.75, cpu: 0.55, bateria: 0.7, disco: 0.6, antena: 0.9, chasis: 0 }
const APERTURA: [number, number][] = [
  [1.5, 0],
  [2.0, 0.25],
  [2.5, 1],
  [3.0, 0.75],
  [3.42, 0],
]
const MIEMBROS = ['cpu', 'disco', 'bateria', 'placa']

export interface Etiquetas {
  gossip: { x: number; y: number; o: number }
  voto: { x: number; y: number; o: number }
  consenso: { x: number; y: number; o: number; hora: string; eventos: number }
}

export interface Escena {
  fijarT(t: number): void
}

export async function crearEscena(
  canvas: HTMLCanvasElement,
  frente: HTMLCanvasElement,
  opc: { reduce: boolean; textos: TextosLienzo; esMovil: () => boolean; tarjeta: () => DOMRect | null; alListo?: () => void; alEtiquetas?: (e: Etiquetas) => void },
): Promise<Escena> {
  const { reduce, textos } = opc
  const PR = Math.min(window.devicePixelRatio || 1, 1.5)
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(PR)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.setClearColor(0x000000, 0)
  const ctxFrente = frente.getContext('2d')!

  const scene = new THREE.Scene()
  scene.environment = crearEntorno(renderer)
  scene.environmentIntensity = 0.85
  const luces: THREE.Light[] = []
  const luz = new THREE.DirectionalLight(0xffffff, 1.2)
  luz.position.set(-0.6, 1, 0.8)
  const contraluz = new THREE.DirectionalLight(0xff7a45, 0.18)
  contraluz.position.set(0.9, 0.4, -1)
  const relleno = new THREE.DirectionalLight(0x9fb8ff, 0.3)
  relleno.position.set(1, 0.2, 0.8)
  const luzEscaner = new THREE.PointLight(0xff6a4a, 0, 0.5, 2)
  luces.push(luz, contraluz, relleno, luzEscaner)
  for (const l of luces) {
    l.layers.enableAll()
    scene.add(l)
  }
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.01, 30)

  // Capa por objeto (solo se recorre el árbol cuando cambia)
  const capas = new Map<THREE.Object3D, number>()
  const capa = (o: THREE.Object3D, c: number) => {
    if (capas.get(o) === c) return
    capas.set(o, c)
    o.traverse((x) => x.layers.set(c))
  }

  // ---------------- Lienzos ----------------
  await fuentesListas()
  const lz = crearLienzos()
  dibujarPapel(lz.papel)
  let sincronizado = false
  dibujarApp(lz.app, textos, { sincronizado })
  const nicos = document.createElement('canvas')
  nicos.width = SW
  nicos.height = SH
  dibujarNicos(nicos, textos)
  const fondoHG = document.createElement('canvas')
  fondoHG.width = SW
  fondoHG.height = SH
  dibujarFondoHG(fondoHG, textos)
  const texCanvas = (c: HTMLCanvasElement, flipY = true) => {
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    t.flipY = flipY
    return t
  }
  // La hoja es la foto generada (recortada al papel); si no carga, la dibujada en canvas
  const hojaFoto = await cargarHoja('/img/hoja.webp')
  const texPapel = texCanvas(hojaFoto ?? lz.papel)
  const texApp = texCanvas(lz.app)

  // ---------------- Hoja ----------------
  const hoja = new THREE.Group()
  scene.add(hoja)
  const geoHoja = new THREE.PlaneGeometry(HOJA_W, HOJA_H, 36, 52)
  const base = (geoHoja.attributes.position.array as Float32Array).slice()
  const U = { scan: { value: -0.05 }, linea: { value: 0 }, dig: { value: 0 } }
  const matHoja = new THREE.MeshStandardMaterial({ map: texPapel, roughness: 0.92, metalness: 0, side: THREE.DoubleSide, alphaTest: 0.5, envMapIntensity: 0.55 })
  matHoja.onBeforeCompile = (sh) => {
    sh.uniforms.uApp = { value: texApp }
    sh.uniforms.uScan = U.scan
    sh.uniforms.uLinea = U.linea
    sh.uniforms.uDig = U.dig
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uApp; uniform float uScan; uniform float uLinea; uniform float uDig;')
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        float yTop = 1.0 - vMapUv.y;
        float dig = max(uDig, 1.0 - smoothstep(uScan - 0.002, uScan + 0.002, yTop));
        vec4 appC = texture2D(uApp, vMapUv);
        diffuseColor.rgb = mix(diffuseColor.rgb, appC.rgb * 0.12, dig);
        diffuseColor.a = mix(diffuseColor.a, 1.0, dig);`,
      )
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.3, dig);')
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        totalEmissiveRadiance += appC.rgb * dig * 0.95;
        float dl = (yTop - uScan) * 150.0;
        vec3 gc = mix(vec3(1.0, 0.478, 0.271), vec3(1.0, 0.239, 0.498), vMapUv.x);
        totalEmissiveRadiance += gc * exp(-dl * dl) * uLinea * 3.0;
        float rastro = (1.0 - smoothstep(0.0, 0.07, uScan - yTop)) * step(yTop, uScan);
        totalEmissiveRadiance += gc * rastro * uLinea * 0.22;`,
      )
  }
  hoja.add(new THREE.Mesh(geoHoja, matHoja))
  const texHaz = (() => {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 64
    const x = c.getContext('2d')!
    const gx = x.createLinearGradient(0, 0, 512, 0)
    gx.addColorStop(0, 'rgba(255,122,69,0)')
    gx.addColorStop(0.12, 'rgba(255,122,69,1)')
    gx.addColorStop(0.88, 'rgba(255,61,127,1)')
    gx.addColorStop(1, 'rgba(255,61,127,0)')
    x.fillStyle = gx
    x.fillRect(0, 0, 512, 64)
    x.globalCompositeOperation = 'destination-in'
    const gy = x.createLinearGradient(0, 0, 0, 64)
    gy.addColorStop(0, 'rgba(0,0,0,0)')
    gy.addColorStop(0.5, 'rgba(0,0,0,1)')
    gy.addColorStop(1, 'rgba(0,0,0,0)')
    x.fillStyle = gy
    x.fillRect(0, 0, 512, 64)
    x.globalCompositeOperation = 'lighter'
    const gc = x.createLinearGradient(0, 28, 0, 36)
    gc.addColorStop(0, 'rgba(255,240,230,0)')
    gc.addColorStop(0.5, 'rgba(255,240,230,0.9)')
    gc.addColorStop(1, 'rgba(255,240,230,0)')
    x.fillStyle = gc
    x.fillRect(60, 28, 392, 8)
    return texCanvas(c)
  })()
  const matHaz = new THREE.MeshBasicMaterial({ map: texHaz, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false, opacity: 0 })
  const haz = new THREE.Mesh(new THREE.PlaneGeometry(HOJA_W * 1.32, 0.02), matHaz)
  haz.renderOrder = 10
  hoja.add(haz)
  const texSuave = texturaSombra(128, 26, 14)
  const matSombraHoja = new THREE.MeshBasicMaterial({ map: texSuave, transparent: true, depthWrite: false, color: 0x000000, opacity: 0.5 })
  const sombraHoja = new THREE.Mesh(new THREE.PlaneGeometry(HOJA_W * 1.25, HOJA_H * 1.18), matSombraHoja)
  sombraHoja.position.set(0.012, -0.016, -0.05)
  sombraHoja.renderOrder = -1
  hoja.add(sombraHoja)
  capa(hoja, FRENTE)

  const pos = geoHoja.attributes.position as THREE.BufferAttribute
  let deformPrev = ''
  const deformar = (scan: number, plano: number) => {
    const clave = `${scan.toFixed(4)}|${plano.toFixed(3)}`
    if (clave === deformPrev) return
    deformPrev = clave
    for (let i = 0; i < pos.count; i++) {
      const bx = base[i * 3]
      const by = base[i * 3 + 1]
      const u = bx / HOJA_W + 0.5
      const yTop = 0.5 - by / HOJA_H
      const papel = suave(scan, scan + 0.08, yTop) * (1 - plano)
      let z = -0.014 * Math.pow(2 * u - 1, 2)
      const esq = Math.max(0, u * 0.55 + yTop * 0.45 - 0.66) / 0.34
      z += 0.045 * esq * esq
      const esq2 = Math.max(0, (1 - u) * 0.6 + (1 - yTop) * 0.4 - 0.8) / 0.2
      z += 0.012 * esq2 * esq2
      for (const f of [1 / 3, 2 / 3]) z += 0.0045 * Math.max(0, 1 - Math.abs(yTop - f) * 24)
      z += 0.0012 * Math.sin(u * 17 + yTop * 9) * Math.sin(yTop * 13 - u * 5)
      pos.setZ(i, z * papel)
    }
    pos.needsUpdate = true
    geoHoja.computeVertexNormals()
  }

  // ---------------- Portátil ----------------
  const { raiz, piezas, matPantalla } = await cargarPortatil('/models/laptop.glb')
  scene.add(raiz)
  const porNombre = new Map<string, Pieza>(piezas.map((p) => [p.nombre, p]))
  const cajaArmado = new THREE.Box3().expandByObject(raiz)
  const centro = cajaArmado.getCenter(new THREE.Vector3())

  const texPantalla = texCanvas(lz.pantalla, false)
  const texNicos = texCanvas(nicos, false)
  const texHG = texCanvas(fondoHG, false)
  if (matPantalla) {
    matPantalla.map = texPantalla
    matPantalla.emissiveMap = texPantalla
    matPantalla.color.set(0xffffff)
    matPantalla.emissive.set(0xffffff)
    matPantalla.emissiveIntensity = 0.85
    matPantalla.roughness = 0.35
    matPantalla.metalness = 0
    matPantalla.needsUpdate = true
  }

  // Ajuste afín uv -> posición en el marco del pivote de la pantalla (dónde cae la tarjeta del formulario)
  const pPant = porNombre.get('pantalla')!
  const afin = { O: new THREE.Vector3(), Uv: new THREE.Vector3(), Vv: new THREE.Vector3() }
  {
    raiz.updateMatrixWorld(true)
    const inv = pPant.pivote.matrixWorld.clone().invert()
    let malla: THREE.Mesh | null = null
    pPant.pivote.traverse((o) => {
      const m = o as THREE.Mesh
      if (m.isMesh && m.geometry.attributes.uv && (m.material as THREE.Material).name === 'pantalla') malla = m
    })
    if (malla) {
      const m = malla as THREE.Mesh
      const ap = m.geometry.attributes.position
      const au = m.geometry.attributes.uv
      const mat = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld)
      let s1 = 0, su = 0, sv = 0, suu = 0, suv = 0, svv = 0
      const b1 = new THREE.Vector3(), bu = new THREE.Vector3(), bv = new THREE.Vector3()
      const p = new THREE.Vector3()
      for (let i = 0; i < ap.count; i++) {
        p.fromBufferAttribute(ap, i).applyMatrix4(mat)
        const u = au.getX(i)
        const v = au.getY(i)
        s1 += 1; su += u; sv += v; suu += u * u; suv += u * v; svv += v * v
        b1.add(p)
        bu.addScaledVector(p, u)
        bv.addScaledVector(p, v)
      }
      const e = new THREE.Matrix3().set(s1, su, sv, su, suu, suv, sv, suv, svv).invert().elements
      const comb = (r: number, out: THREE.Vector3) => out.set(0, 0, 0).addScaledVector(b1, e[r]).addScaledVector(bu, e[3 + r]).addScaledVector(bv, e[6 + r])
      comb(0, afin.O)
      comb(1, afin.Uv)
      comb(2, afin.Vv)
    }
  }
  const tarjetaLocal = (() => {
    const uc = (TARJETA.x + TARJETA.w / 2) / SW
    const vc = (TARJETA.y + TARJETA.h / 2) / SH
    const c = afin.O.clone().addScaledVector(afin.Uv, uc).addScaledVector(afin.Vv, vc)
    const der = afin.Uv.clone().normalize()
    const arr = afin.Vv.clone().normalize().negate()
    const nor = new THREE.Vector3().crossVectors(der, arr).normalize()
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(der, arr, nor))
    return { c: c.addScaledVector(nor, 0.0012), q, escala: (afin.Uv.length() * (TARJETA.w / SW)) / HOJA_W }
  })()

  // Sombra de contacto del portátil
  const texCerrada = texturaSombra(128, 10, 6)
  const matSombra = new THREE.MeshBasicMaterial({ map: texSuave, transparent: true, depthWrite: false, color: 0x000000, opacity: 0 })
  const matContacto = new THREE.MeshBasicMaterial({ map: texCerrada, transparent: true, depthWrite: false, color: 0x000000, opacity: 0 })
  const geoSuelo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
  const sombras = new THREE.Group()
  const sombra = new THREE.Mesh(geoSuelo, matSombra)
  const contacto = new THREE.Mesh(geoSuelo, matContacto)
  const tamArm = cajaArmado.getSize(new THREE.Vector3())
  sombra.scale.set(tamArm.x * 1.5, 1, tamArm.z * 1.5)
  contacto.scale.set(tamArm.x * 1.05, 1, tamArm.z * 0.75)
  sombra.position.set(centro.x, cajaArmado.min.y - 0.0005, centro.z + 0.02)
  contacto.position.set(centro.x, cajaArmado.min.y - 0.0004, centro.z + 0.04)
  sombra.renderOrder = contacto.renderOrder = -2
  sombras.add(sombra, contacto)
  scene.add(sombras)

  // ---------------- Hashgraph ----------------
  const hg = crearHashgraph(PR)
  // El grafo flota sobre el teclado, delante de la pantalla
  hg.grupo.position.set(centro.x, cajaArmado.min.y, centro.z + 0.045)
  scene.add(hg.grupo)
  capa(hg.grupo, FONDO)
  const tamMiembro = 0.05

  // ---------------- Cámara ----------------
  let W = 1
  let H = 1
  let movil = opc.esMovil()
  const resol = new THREE.Vector2(1, 1)
  const ajustar = () => {
    W = Math.max(1, canvas.clientWidth)
    H = Math.max(1, canvas.clientHeight)
    movil = opc.esMovil()
    renderer.setSize(W, H, false)
    frente.width = Math.round(W * PR)
    frente.height = Math.round(H * PR)
    camera.aspect = W / H
    resol.set(W * PR, H * PR)
    hg.resolucion(resol)
    sucio = true
    fueraPintado = false
  }
  new ResizeObserver(ajustar).observe(canvas)

  let T = 0
  let sucio = true
  const tmp = new THREE.Vector3()
  const tmp2 = new THREE.Vector3()
  const mira = new THREE.Vector3()
  const rayo = new THREE.Vector3()
  const enTar = new THREE.Vector3()
  const mA = new THREE.Vector3()
  const mB = new THREE.Vector3()
  const qA = new THREE.Quaternion()
  const qTmp = new THREE.Quaternion()
  const offT = porNombre.get('tapa')!.offset
  const t0 = performance.now()
  let pantallaModo = ''

  const HOJA_POS = new THREE.Vector3(centro.x + 0.02, centro.y + 0.08, centro.z + 0.22)
  const HOJA_ROT = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.08, -0.3, 0.05, 'YXZ'))
  const miraDe = (m: Mira, out: THREE.Vector3): THREE.Vector3 => {
    if (m === 'hoja') return out.copy(HOJA_POS)
    if (m === 'abierto') return out.copy(centro).add(tmp2.set(0, 0.07, 0))
    if (m === 'hg') return out.copy(centro).add(tmp2.set(0, 0.035, 0.03))
    return out.copy(centro).add(tmp2.set(0, 0.005, 0))
  }
  const colocarCamara = (tiempo: number) => {
    const tomas = movil ? (W > H ? TOMAS_HORIZ : TOMAS_MOV) : TOMAS_ESC
    let i = 0
    while (i < tomas.length - 2 && T > tomas[i + 1].T) i++
    const a = tomas[i]
    const b = tomas[i + 1]
    const f = a.mira === 'hoja' && b.mira !== 'hoja' ? enOut(lin(a.T, b.T, T)) : suave(a.T, b.T, T)
    const zona = a.zona.map((v, k) => mezcla(v, b.zona[k], f)) as Zona
    miraDe(a.mira, mA)
    miraDe(b.mira, mB)
    mira.lerpVectors(mA, mB, f)
    const Rx = Math.exp(mezcla(Math.log(a.R[0]), Math.log(b.R[0]), f))
    const Ry = Math.exp(mezcla(Math.log(a.R[1]), Math.log(b.R[1]), f))
    const az = mezcla(a.az, b.az, f) * RAD
    const el = mezcla(a.el, b.el, f) * RAD
    const deriva = reduce ? 0 : Math.sin(tiempo * 0.25) * 1.2 * RAD
    const tv = Math.tan((FOV / 2) * RAD)
    const tV = (tv * (zona[3] - zona[2]) * H) / H
    const tH = (tv * (zona[1] - zona[0]) * W) / H
    const d = Math.max(Rx / Math.sin(Math.atan(tH)), Ry / Math.sin(Math.atan(tV)))
    const dir = tmp.set(Math.sin(az + deriva) * Math.cos(el), Math.sin(el), Math.cos(az + deriva) * Math.cos(el))
    camera.position.copy(mira).addScaledVector(dir, d)
    camera.lookAt(mira)
    const cx = ((zona[0] + zona[1]) / 2) * W
    const cy = ((zona[2] + zona[3]) / 2) * H
    camera.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    return d
  }

  const apertura = (t: number) => {
    if (t <= APERTURA[0][0]) return APERTURA[0][1]
    for (let i = 0; i < APERTURA.length - 1; i++) {
      const [ta, va] = APERTURA[i]
      const [tb, vb] = APERTURA[i + 1]
      if (t <= tb) return mezcla(va, vb, suave(ta, tb, t))
    }
    return APERTURA[APERTURA.length - 1][1]
  }

  /** Pose de la pieza en la tarjeta (mundo): esquina superior derecha de la tarjeta "Expedientes". */
  const enTarjeta = (dist: number, p: Pieza, out: THREE.Vector3): number => {
    const r = opc.tarjeta()
    if (!r) return 0
    const px = r.right - Math.min(70, r.width * 0.2)
    const py = r.top + 6
    rayo.set((px / W) * 2 - 1, -(py / H) * 2 + 1, 0.5).unproject(camera).sub(camera.position).normalize()
    out.copy(camera.position).addScaledVector(rayo, dist * 0.9)
    // tamaño en pantalla ~ 96 px
    const altoMundo = 2 * dist * 0.9 * Math.tan((FOV / 2) * RAD)
    return ((Math.min(130, r.width * 0.36) / H) * altoMundo) / p.tam
  }

  const posePortatil = (tiempo: number, dist: number) => {
    const armado = enOut(lin(0.48, 0.8, T))
    raiz.visible = armado > 0.001
    // en celular las piezas se abren menos y caen menos, para no pasar por encima del título
    const sep = T < 1.2 ? (movil ? 0.45 : 0.6) * (1 - armado) : 0
    const caida = T < 1.2 ? (movil ? -0.06 : -0.22) * Math.pow(1 - armado, 2) : 0
    const ab = apertura(T)
    const hgA = suave(3.14, 3.48, T) * (1 - suave(4.55, 4.85, T))
    const fTar = suave(2.62, 2.92, T) * (1 - suave(3.02, 3.2, T))
    const bob = reduce ? 0 : 0.003 * Math.sin(tiempo * 0.9)
    const tiempoF = reduce ? 0 : tiempo
    raiz.position.y = bob
    for (const p of piezas) {
      const k = sep + ab * (DESP[p.nombre] ?? 0)
      tmp.copy(p.centro)
      if (p.nombre === 'pantalla') {
        const kt = sep + ab * DESP.tapa
        tmp.addScaledVector(offT, kt).addScaledVector(tmp2.copy(p.offset).sub(offT), k)
      } else tmp.addScaledVector(p.offset, k)
      tmp.y += caida
      p.pivote.scale.setScalar(1)
      p.pivote.quaternion.identity()
      // miembros del hashgraph: bajan a la base de su columna
      const mi = MIEMBROS.indexOf(p.nombre)
      if (mi >= 0 && hgA > 0) {
        const fi = enInOut(clamp(hgA * 1.3 - mi * 0.08))
        hg.grupo.updateMatrixWorld()
        const destino = tmp2.copy(hg.bases[mi]).applyMatrix4(hg.grupo.matrixWorld)
        destino.y += tamMiembro * 0.45 + 0.004 * Math.sin(tiempoF * 1.3 + mi)
        tmp.lerp(destino, fi)
        tmp.y += Math.sin(fi * Math.PI) * 0.05
        p.pivote.scale.setScalar(mezcla(1, tamMiembro / p.tam, fi))
        qA.setFromEuler(new THREE.Euler(0.55, 0.25 * Math.sin(tiempoF * 0.5 + mi), 0, 'YXZ'))
        p.pivote.quaternion.slerpQuaternions(p.pivote.quaternion.identity(), qA, fi)
      }
      // una pieza (el disco: donde viven los expedientes) aterriza sobre la tarjeta
      if (p.nombre === 'disco' && fTar > 0) {
        raiz.updateMatrixWorld()
        const esc = enTarjeta(dist, p, enTar)
        if (esc > 0) {
          const f = enInOut(fTar)
          tmp.lerp(enTar, f)
          tmp.y += Math.sin(f * Math.PI) * 0.06
          p.pivote.scale.setScalar(mezcla(1, esc, f))
          qA.copy(camera.quaternion).multiply(qTmp.setFromEuler(new THREE.Euler(0.95, -0.3 + 0.08 * Math.sin(tiempoF), 0.12, 'XYZ')))
          p.pivote.quaternion.slerpQuaternions(p.pivote.quaternion.identity(), qA, f)
        }
        discoFrente = fTar > 0.04
        capa(p.pivote, discoFrente ? FRENTE : capaPortatil)
      } else if (p.nombre === 'disco') {
        discoFrente = false
        capa(p.pivote, capaPortatil)
      }
      p.pivote.position.copy(tmp)
    }
    const enSuelo = armado * (1 - ab * 0.7)
    matSombra.opacity = 0.5 * enSuelo
    matContacto.opacity = 0.8 * enSuelo * (1 - ab)
    sombras.visible = enSuelo > 0.01
    return hgA
  }

  // Capa del portátil: delante de la foto en el inicio; detrás del texto el resto del tiempo
  let capaPortatil = FRENTE
  let discoFrente = false
  const ponerCapas = () => {
    // (entre 2.6 y 2.84 pasa por delante de la pila de cajas, que sube por la misma zona, para que no lo tape)
    capaPortatil = T < (movil ? 1.06 : 1.22) || (!movil && T > 2.6 && T < 2.84) ? FRENTE : FONDO
    for (const p of piezas) if (p.nombre !== 'disco') capa(p.pivote, capaPortatil)
    capa(sombras, capaPortatil)
  }

  const poseHoja = (tiempo: number) => {
    const scan = mezcla(-0.04, 1.04, lin(0.08, 0.5, T))
    const linea = suave(0.05, 0.1, T) * (1 - suave(0.48, 0.53, T))
    const vuelo = enInOut(lin(0.53, 0.84, T))
    const plano = suave(0.5, 0.56, T)
    U.scan.value = scan
    U.linea.value = linea
    U.dig.value = plano
    deformar(scan, plano)
    haz.position.set(0, HOJA_H / 2 - clamp(scan, -0.02, 1.02) * HOJA_H, 0.012)
    haz.visible = linea > 0.01
    matHaz.opacity = linea
    const pv = pPant.pivote
    pv.updateMatrixWorld(true)
    const destino = tmp.copy(tarjetaLocal.c).applyMatrix4(pv.matrixWorld)
    qA.copy(pv.getWorldQuaternion(qTmp)).multiply(tarjetaLocal.q)
    const flot = reduce ? 0 : (1 - vuelo) * 0.004 * Math.sin(tiempo * 0.9)
    const p = mA.copy(HOJA_POS)
    p.y += flot
    p.lerp(destino, vuelo)
    p.y += Math.sin(vuelo * Math.PI) * 0.05
    p.z += Math.sin(vuelo * Math.PI) * 0.015
    hoja.position.copy(p)
    const balanceo = reduce ? 0 : (1 - vuelo) * 0.02 * Math.sin(tiempo * 0.6)
    qTmp.setFromEuler(new THREE.Euler(0, balanceo, 0))
    hoja.quaternion.copy(HOJA_ROT).multiply(qTmp).slerp(qA, vuelo)
    hoja.scale.setScalar(mezcla(1, tarjetaLocal.escala * pv.scale.x, vuelo))
    sombraHoja.visible = vuelo < 0.5
    matSombraHoja.opacity = 0.5 * (1 - vuelo * 2)
    hoja.updateMatrixWorld(true)
    luzEscaner.position.copy(haz.position).applyMatrix4(hoja.matrixWorld)
    luzEscaner.position.z += 0.05
    luzEscaner.intensity = linea * 0.012
    const brillo = suave(0.82, 0.9, T)
    hoja.visible = T < 0.905
    const tarjeta = T >= 0.905
    const sinc = T > 0.76
    if (sinc !== sincronizado) {
      sincronizado = sinc
      dibujarApp(lz.app, textos, { sincronizado })
      texApp.needsUpdate = true
      pantallaModo = ''
    }
    // Pantalla: tablero; hashgraph en Web3; nicOS en el cierre
    const modo = T > 4.85 ? 'nicos' : T > 3.2 && T < 4.75 ? 'hg' : `${brillo.toFixed(2)}|${tarjeta}|${sincronizado}`
    if (modo !== pantallaModo && matPantalla) {
      pantallaModo = modo
      const tex = modo === 'nicos' ? texNicos : modo === 'hg' ? texHG : texPantalla
      if (tex === texPantalla) {
        dibujarPantalla(lz.pantalla, lz.app, brillo, tarjeta, textos)
        texPantalla.needsUpdate = true
      }
      if (matPantalla.map !== tex) {
        matPantalla.map = tex
        matPantalla.emissiveMap = tex
        matPantalla.needsUpdate = true
      }
    }
  }

  const etq: Etiquetas = { gossip: { x: 0, y: 0, o: 0 }, voto: { x: 0, y: 0, o: 0 }, consenso: { x: 0, y: 0, o: 0, hora: '', eventos: 0 } }
  const proyectar = (v: THREE.Vector3, out: { x: number; y: number }) => {
    tmp.copy(v).applyMatrix4(hg.grupo.matrixWorld).project(camera)
    out.x = (tmp.x * 0.5 + 0.5) * W
    out.y = (-tmp.y * 0.5 + 0.5) * H
  }

  let listo = false
  let fueraPintado = false
  let frenteLimpio = true
  const dibujar = () => {
    if (document.hidden) return
    if (!sucio && reduce) return
    // con el portátil fuera de cuadro (discografía y Sobre mí) no hay nada que pintar: se conserva el último cuadro
    if (T > FUERA[0] && T < FUERA[1]) {
      if (fueraPintado) return
      fueraPintado = true
    } else fueraPintado = false
    sucio = false
    const tiempo = (performance.now() - t0) / 1000
    ponerCapas()
    const dist = colocarCamara(tiempo)
    const hgA = posePortatil(tiempo, dist)
    raiz.updateMatrixWorld(true)
    poseHoja(tiempo)
    const w = reduce ? (T >= 4 ? 1 : 0) : clamp(T - 3.5)
    hg.actualizar(w, suave(3.3, 3.5, T) * hgA * (1 - suave(4.5, 4.64, T)), camera, tiempo)
    hg.grupo.updateMatrixWorld(true)
    proyectar(hg.anclas.gossip, etq.gossip)
    proyectar(hg.anclas.voto, etq.voto)
    proyectar(hg.anclas.consenso, etq.consenso)
    etq.gossip.o = hg.anclas.o.gossip
    etq.voto.o = hg.anclas.o.voto
    etq.consenso.o = hg.anclas.o.consenso
    etq.consenso.hora = hg.sello().hora
    etq.consenso.eventos = hg.sello().eventos
    opc.alEtiquetas?.(etq)
    // ¿hay algo en la capa de frente?
    const hayFrente = hoja.visible || (raiz.visible && (capaPortatil === FRENTE || discoFrente))
    if (hayFrente) {
      camera.layers.set(FRENTE)
      renderer.render(scene, camera)
      ctxFrente.clearRect(0, 0, frente.width, frente.height)
      ctxFrente.drawImage(canvas, 0, 0, frente.width, frente.height)
      frenteLimpio = false
    } else if (!frenteLimpio) {
      ctxFrente.clearRect(0, 0, frente.width, frente.height)
      frenteLimpio = true
    }
    camera.layers.set(FONDO)
    renderer.render(scene, camera)
    if (!listo) {
      listo = true
      opc.alListo?.()
    }
  }
  ajustar()
  renderer.setAnimationLoop(dibujar)

  return {
    fijarT(t: number) {
      if (Math.abs(t - T) > 1e-5) {
        T = t
        sucio = true
      }
    },
  }
}
