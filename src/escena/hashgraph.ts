// Hashgraph (el algoritmo de consenso de Hedera) en 3D: columnas = miembros, puntos = eventos.
// Cada evento tiene dos padres: el anterior de su columna (self-parent) y el último del miembro que le contó el
// gossip (other-parent, la diagonal). Las rondas, los testigos, la fama (votación virtual simplificada: un testigo es
// famoso si lo ven >2/3 de los testigos de la ronda siguiente) y la ronda recibida se calculan de verdad sobre el grafo.
import * as THREE from 'three'
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js'
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js'
import { LineMaterial } from 'three/addons/lines/LineMaterial.js'

export interface Evento {
  id: number
  m: number
  sp: number
  op: number
  ronda: number
  testigo: boolean
  decidido: boolean
  famoso: boolean
  recibida: number
}

function aleatorio(s: number): () => number {
  let a = s >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function generarHashgraph(M: number, N: number, semilla: number): Evento[] {
  const r = aleatorio(semilla)
  const ev: Evento[] = []
  const ult: number[] = []
  const nuevo = (m: number, sp: number, op: number) => {
    ev.push({ id: ev.length, m, sp, op, ronda: 1, testigo: false, decidido: false, famoso: false, recibida: 0 })
    ult[m] = ev.length - 1
  }
  for (let m = 0; m < M; m++) nuevo(m, -1, -1)
  let prev = -1
  for (let k = 0; k < N; k++) {
    let m: number
    do m = Math.floor(r() * M)
    while (m === prev)
    prev = m
    let n: number
    do n = Math.floor(r() * M)
    while (n === m)
    nuevo(m, ult[m], ult[n])
  }
  const anc = ev.map(() => new Set<number>())
  for (const e of ev) {
    anc[e.id].add(e.id)
    for (const p of [e.sp, e.op]) if (p >= 0) for (const a of anc[p]) anc[e.id].add(a)
  }
  const sup = Math.floor((2 * M) / 3) + 1
  const fuerte = (x: number, y: number) => {
    if (!anc[x].has(y)) return false
    const miem = new Set<number>()
    for (const z of anc[x]) if (anc[z].has(y)) miem.add(ev[z].m)
    return miem.size >= sup
  }
  const testigos: Record<number, number[]> = {}
  for (const e of ev) {
    const r0 = e.sp < 0 ? 1 : Math.max(ev[e.sp].ronda, ev[e.op].ronda)
    const vistos = (testigos[r0] ?? []).filter((w) => fuerte(e.id, w))
    e.ronda = vistos.length >= sup ? r0 + 1 : r0
    e.testigo = e.sp < 0 || ev[e.sp].ronda < e.ronda
    if (e.testigo) (testigos[e.ronda] ??= []).push(e.id)
  }
  for (const e of ev) {
    if (!e.testigo) continue
    const sig = testigos[e.ronda + 1] ?? []
    e.decidido = sig.length >= sup
    e.famoso = e.decidido && sig.filter((w) => anc[w].has(e.id)).length >= sup
  }
  for (const e of ev) {
    for (let rr = e.ronda; testigos[rr]; rr++) {
      if (!testigos[rr].every((i) => ev[i].decidido)) break
      const fam = testigos[rr].map((i) => ev[i]).filter((w) => w.famoso)
      if (fam.length && fam.every((w) => anc[w.id].has(e.id))) {
        e.recibida = rr
        break
      }
    }
  }
  return ev
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const suave = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export interface Hashgraph {
  grupo: THREE.Group
  /** Posición (relativa al grupo) de la base de cada columna, donde aterriza una pieza. */
  bases: THREE.Vector3[]
  /** w: progreso del tramo 0..1; vis: visibilidad global; tiempo: segundos (pulso suave). */
  actualizar(w: number, vis: number, camara: THREE.Camera, tiempo: number): void
  /** Anclas (mundo) de las etiquetas y su opacidad. */
  anclas: { gossip: THREE.Vector3; voto: THREE.Vector3; consenso: THREE.Vector3; o: { gossip: number; voto: number; consenso: number } }
  /** Marca de tiempo de consenso y cuántos eventos lleva ordenados. */
  sello(): { hora: string; eventos: number }
  resolucion(v: THREE.Vector2): void
}

export function crearHashgraph(PR: number): Hashgraph {
  const M = 4
  const ev = generarHashgraph(M, 20, 113)
  const N = ev.length
  const grupo = new THREE.Group()
  const SEP = 0.072
  const X = (m: number) => (m - (M - 1) / 2) * SEP
  const Y0 = 0.045
  const Y1 = 0.185
  // altura: orden de creación, con un pequeño escalonado para los eventos iniciales
  const yDe = ev.map((e, i) => (e.sp < 0 ? Y0 + 0.006 * e.m : Y0 + 0.03 + ((i - M) / (N - M - 1)) * (Y1 - Y0 - 0.035)))
  const pos = ev.map((e, i) => new THREE.Vector3(X(e.m), yDe[i], 0))
  const bases = Array.from({ length: M }, (_, m) => new THREE.Vector3(X(m), 0.012, 0))
  // momento de aparición de cada evento (w)
  const W0 = 0.1
  const W1 = 0.58
  const tEv = ev.map((e, i) => (e.sp < 0 ? W0 : W0 + 0.02 + ((i - M) / (N - M - 1)) * (W1 - W0 - 0.02)))

  const ALU = new THREE.Color('#d7dce4')
  const A1 = new THREE.Color('#ff7a45')
  const A2 = new THREE.Color('#ff3d7f')
  const CREMA = new THREE.Color('#fff1e4')

  // Columnas
  const matCol = new LineMaterial({ color: 0x8d96a6, linewidth: 1.1 * PR, transparent: true, opacity: 0, worldUnits: false, depthWrite: false })
  const geoCol = new LineSegmentsGeometry()
  const colPts: number[] = []
  for (let m = 0; m < M; m++) colPts.push(X(m), 0.03, 0, X(m), Y1 + 0.012, 0)
  geoCol.setPositions(colPts)
  const columnas = new LineSegments2(geoCol, matCol)
  grupo.add(columnas)

  // Aristas (self-parent = vertical, other-parent = diagonal)
  const aristas: { a: number; b: number; diag: boolean; t: number }[] = []
  for (const e of ev) {
    if (e.sp >= 0) aristas.push({ a: e.sp, b: e.id, diag: false, t: tEv[e.id] })
    if (e.op >= 0) aristas.push({ a: e.op, b: e.id, diag: true, t: tEv[e.id] })
  }
  const matV = new LineMaterial({ color: ALU.getHex(), linewidth: 1.8 * PR, transparent: true, opacity: 0, worldUnits: false, depthWrite: false })
  const matD = new LineMaterial({ color: ALU.getHex(), linewidth: 1.2 * PR, transparent: true, opacity: 0, worldUnits: false, depthWrite: false, vertexColors: true })
  const geoV = new LineSegmentsGeometry()
  const geoD = new LineSegmentsGeometry()
  const vs = aristas.filter((x) => !x.diag)
  const ds = aristas.filter((x) => x.diag)
  geoV.setPositions(vs.flatMap((x) => [...pos[x.a].toArray(), ...pos[x.b].toArray()]))
  geoD.setPositions(ds.flatMap((x) => [...pos[x.a].toArray(), ...pos[x.b].toArray()]))
  // diagonales con degradado del emisor (aluminio) al receptor (acento suave)
  const colD: number[] = []
  for (let i = 0; i < ds.length; i++) colD.push(0.62, 0.66, 0.72, 1, 0.62, 0.45)
  geoD.setColors(colD)
  const lineasV = new LineSegments2(geoV, matV)
  const lineasD = new LineSegments2(geoD, matD)
  grupo.add(lineasV, lineasD)
  // Arista que está creciendo (la del evento más nuevo)
  const geoG = new LineSegmentsGeometry()
  geoG.setPositions([0, 0, 0, 0, 0, 0])
  const matG = new LineMaterial({ color: A1.getHex(), linewidth: 2 * PR, transparent: true, opacity: 0, worldUnits: false, depthWrite: false })
  const creciendo = new LineSegments2(geoG, matG)
  grupo.add(creciendo)

  // Eventos
  const geoEv = new THREE.SphereGeometry(0.0046, 18, 14)
  const eventos = ev.map((_, i) => {
    const mat = new THREE.MeshBasicMaterial({ color: ALU, transparent: true, opacity: 0, toneMapped: false })
    const m = new THREE.Mesh(geoEv, mat)
    m.position.copy(pos[i])
    grupo.add(m)
    return { m, mat }
  })
  // Anillos: solo los testigos famosos (acento); aparecen por rondas, nunca más de 4 a la vez
  const geoAn = new THREE.RingGeometry(0.0078, 0.0094, 40)
  const anillos = ev.map((e, i) => {
    if (!(e.testigo && e.famoso)) return null
    const mat = new THREE.MeshBasicMaterial({ color: ALU, transparent: true, opacity: 0, toneMapped: false, side: THREE.DoubleSide, depthWrite: false })
    const m = new THREE.Mesh(geoAn, mat)
    m.position.copy(pos[i])
    grupo.add(m)
    return { m, mat }
  })
  // Línea de consenso
  const geoC = new LineSegmentsGeometry()
  const ancho = (M - 1) * SEP / 2 + 0.03
  geoC.setPositions([-ancho, 0, 0, ancho, 0, 0])
  geoC.setColors([1, 0.478, 0.271, 1, 0.239, 0.498])
  const matC = new LineMaterial({ linewidth: 2.2 * PR, transparent: true, opacity: 0, worldUnits: false, depthWrite: false, vertexColors: true })
  const lineaC = new LineSegments2(geoC, matC)
  grupo.add(lineaC)
  // Altura final del consenso: justo debajo del primer evento sin ronda recibida
  const sinOrden = ev.filter((e) => !e.recibida).map((e) => yDe[e.id])
  const yCons = (sinOrden.length ? Math.min(...sinOrden) : Y1) - 0.007
  const ordenados = ev.filter((e) => e.recibida)

  // Anclas para etiquetas
  const primeraDiag = ds[Math.min(3, ds.length - 1)]
  const anclas = {
    gossip: pos[primeraDiag.a].clone().lerp(pos[primeraDiag.b], 0.5),
    voto: (() => {
      const f = ev.filter((e) => e.famoso && e.ronda === 2)
      const e = f.length ? f[f.length - 1] : ev.find((x) => x.famoso)!
      return pos[e.id].clone()
    })(),
    consenso: new THREE.Vector3(ancho, yCons, 0),
    o: { gossip: 0, voto: 0, consenso: 0 },
  }
  const anclasLocal = { gossip: anclas.gossip.clone(), voto: anclas.voto.clone(), consenso: anclas.consenso.clone() }
  const sello = { hora: '', eventos: 0 }

  const tmp = new THREE.Color()
  const q = new THREE.Quaternion()
  return {
    grupo,
    bases,
    anclas,
    sello: () => sello,
    resolucion(v) {
      for (const m of [matCol, matV, matD, matG, matC]) m.resolution.copy(v)
    },
    actualizar(w, vis, camara, tiempo) {
      grupo.visible = vis > 0.01
      if (!grupo.visible) {
        anclas.o.gossip = anclas.o.voto = anclas.o.consenso = 0
        return
      }
      matCol.opacity = 0.55 * vis * suave(0.02, 0.12, w)
      // cuántos eventos y aristas ya existen
      let n = 0
      while (n < N && w >= tEv[n]) n++
      const nV = vs.filter((x) => x.t <= w && x.b < n).length
      const nD = ds.filter((x) => x.t <= w && x.b < n).length
      ;(geoV as unknown as { instanceCount: number }).instanceCount = nV
      ;(geoD as unknown as { instanceCount: number }).instanceCount = nD
      matV.opacity = 0.75 * vis
      matD.opacity = 0.85 * vis
      // el evento más nuevo: su diagonal crece desde el emisor
      const ultimo = n - 1
      const e = ultimo >= 0 ? ev[ultimo] : null
      const paso = (W1 - W0) / (N - M)
      const k = e ? clamp((w - tEv[ultimo]) / (paso * 0.9)) : 1
      if (e && e.op >= 0 && k < 1 && w < W1 + 0.02) {
        const a = pos[e.op]
        const b = pos[e.id]
        geoG.setPositions([a.x, a.y, a.z, a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, a.z])
        matG.opacity = vis
        creciendo.visible = true
      } else creciendo.visible = false
      // fases
      // secuencia: 1) testigos de cada ronda (punto resaltado) 2) solo los famosos, ronda por ronda, con anillo 3) consenso
      const fCons = suave(0.9, 0.99, w)
      const relaja = suave(0.74, 0.78, w)
      const yLinea = Y0 - 0.01 + (yCons - Y0 + 0.01) * fCons
      camara.getWorldQuaternion(q)
      for (let i = 0; i < N; i++) {
        const { m, mat } = eventos[i]
        const vivo = i < n
        m.visible = vivo
        if (!vivo) continue
        const edad = (w - tEv[i]) / 0.06
        const nuevo = Math.max(0, 1 - edad)
        const ord = ev[i].recibida && yDe[i] <= yLinea + 0.001 && fCons > 0
        tmp.copy(ALU)
        if (ord) tmp.copy(CREMA)
        tmp.lerp(A1.clone().lerp(A2, ev[i].m / (M - 1)), nuevo)
        // testigo: punto resaltado con el color de su ronda; al decidirse la fama, los demás vuelven a ser puntos normales
        let resalte = 0
        if (ev[i].testigo) {
          const hi = suave(0.6 + 0.022 * (ev[i].ronda - 1), 0.62 + 0.022 * (ev[i].ronda - 1), w)
          resalte = hi * (ev[i].famoso ? 1 - 0.55 * relaja : 1 - relaja)
          tmp.lerp(A1.clone().lerp(A2, clamp((ev[i].ronda - 1) / 3)), resalte * (ord ? 0.5 : 1))
        }
        mat.color.copy(tmp)
        mat.opacity = vis
        const s = 1 + nuevo * 0.9 + (ord ? 0.15 : 0) + resalte * 0.85
        m.scale.setScalar(s)
        const an = anillos[i]
        if (an) {
          // ventana de la ronda: r1 0.76–0.805, r2 0.805–0.85, r3 0.85–0.895 (una ronda cada vez)
          const a0 = 0.76 + 0.045 * (ev[i].ronda - 1)
          const a1 = a0 + 0.045
          const f = suave(a0, a0 + 0.012, w) * (1 - suave(a1 - 0.012, a1, w))
          an.m.visible = f > 0.01
          an.m.quaternion.copy(q)
          an.m.scale.setScalar((1.35 + 0.08 * Math.sin(tiempo * 3 + i)) * (0.8 + 0.2 * f))
          an.mat.color.copy(A1.clone().lerp(A2, clamp((ev[i].ronda - 1) / 3)))
          an.mat.opacity = vis * f
        }
      }
      lineaC.visible = fCons > 0
      lineaC.position.y = yLinea
      matC.opacity = vis * Math.min(1, fCons * 3)
      // reloj de consenso: avanza con la línea
      const ms = Math.round(7381 + fCons * 4210)
      sello.hora = `14:02:${String(Math.floor(ms / 1000)).padStart(2, '0')}.${String(ms % 1000).padStart(3, '0')}`
      sello.eventos = Math.round(fCons * ordenados.length)
      anclas.consenso.set(anclasLocal.consenso.x, yLinea, 0)
      anclas.gossip.copy(anclasLocal.gossip)
      anclas.voto.copy(anclasLocal.voto)
      anclas.o.gossip = vis * suave(0.16, 0.22, w) * (1 - suave(0.58, 0.64, w))
      anclas.o.voto = vis * suave(0.62, 0.66, w) * (1 - suave(0.88, 0.91, w))
      anclas.o.consenso = vis * suave(0.9, 0.94, w)
    },
  }
}
