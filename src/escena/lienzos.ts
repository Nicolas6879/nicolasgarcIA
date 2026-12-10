// Lienzos 2D: la hoja en papel, el mismo formato como app y el tablero de la pantalla del portátil.
// Papel y app comparten la misma maqueta (mismas filas y columnas) para que el escáner "convierta" campo por campo.
// Todo son datos ilustrativos: ningún nombre de empresa ni persona real. La hoja de papel es el formato original (en español);
// los textos de la app y de la pantalla salen del diccionario del idioma de la página (`Contenido['lienzo']`).
import type { Contenido } from '../contenido/tipos'

export type TextosLienzo = Contenido['lienzo']


export const PW = 724
export const PH = 1024
export const SW = 1024
export const SH = 640
/** Rectángulo (px del lienzo de la pantalla) donde va la tarjeta del formulario; la hoja aterriza justo ahí. */
export const TARJETA = { x: 236, y: 70, w: 376, h: 532 }

const MANO = '"Caveat", "Segoe Print", cursive'
const IMPRESO = 'Arial, "Helvetica Neue", sans-serif'
const SANS = '"Instrument Sans Variable", system-ui, sans-serif'
const MONO = '"JetBrains Mono Variable", ui-monospace, monospace'
const TINTA = '#1d3a8f'

// Maqueta común (px del lienzo de la hoja, 724 x 1024)
const M = 46
const DER = PW - M
const COLS = [494, 556, 618] // centros de las columnas B / M / N.A.
const Y_CAMPOS = 172
const Y_TABLA = 272
const Y_ITEMS = 306
const FILA = 43
const ITEMS = [
  'Frenos de servicio y de parqueo',
  'Luces y estrobo',
  'Pito y alarma de reversa',
  'Llantas y rines',
  'Nivel de aceite hidráulico',
  'Fugas visibles',
  'Cadenas y mástil',
  'Horquillas sin fisuras',
  'Extintor con carga vigente',
  'Cinturón de seguridad',
]
const MARCA = [0, 1, 0, 0, 0, 0, 0, 0, 2, 0] // 0 = B (bien), 1 = M (mal), 2 = N.A.
const Y_OBS = Y_ITEMS + ITEMS.length * FILA + 14
const Y_FIRMA = Y_OBS + 96

function aleatorio(semilla: number): () => number {
  let a = semilla >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function lienzo(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')!]
}

function redondeado(x: CanvasRenderingContext2D, px: number, py: number, w: number, h: number, r: number) {
  x.beginPath()
  x.roundRect(px, py, w, h, r)
}

/** Trazo de firma (puntos normalizados 0..1), compartido por el papel y la app. */
function puntosFirma(): [number, number][] {
  const r = aleatorio(7)
  const p: [number, number][] = []
  let x = 0.02
  // Inicial grande y luego una serie de lazos que avanzan
  p.push([0.02, 0.7], [0.08, 0.1], [0.12, 0.85], [0.05, 0.55], [0.22, 0.45])
  x = 0.22
  for (let i = 0; i < 7; i++) {
    x += 0.07 + r() * 0.03
    p.push([x - 0.03, 0.2 + r() * 0.25], [x, 0.75 + r() * 0.15], [x + 0.02, 0.45])
  }
  p.push([x + 0.1, 0.5], [0.98, 0.35])
  return p
}

function trazarFirma(x: CanvasRenderingContext2D, px: number, py: number, w: number, h: number) {
  const p = puntosFirma()
  x.beginPath()
  x.moveTo(px + p[0][0] * w, py + p[0][1] * h)
  for (let i = 1; i < p.length - 1; i++) {
    const mx = (p[i][0] + p[i + 1][0]) / 2
    const my = (p[i][1] + p[i + 1][1]) / 2
    x.quadraticCurveTo(px + p[i][0] * w, py + p[i][1] * h, px + mx * w, py + my * h)
  }
  x.stroke()
  // Subrayado rápido
  x.beginPath()
  x.moveTo(px + 0.1 * w, py + h * 1.02)
  x.quadraticCurveTo(px + 0.5 * w, py + h * 0.92, px + 0.95 * w, py + h * 1.06)
  x.stroke()
}

function chulo(x: CanvasRenderingContext2D, cx: number, cy: number, r: () => number) {
  const j = () => (r() - 0.5) * 3
  x.beginPath()
  x.moveTo(cx - 9 + j(), cy - 1 + j())
  x.quadraticCurveTo(cx - 4, cy + 4, cx - 1 + j(), cy + 9 + j())
  x.quadraticCurveTo(cx + 4, cy - 4, cx + 13 + j(), cy - 14 + j())
  x.stroke()
}

function equis(x: CanvasRenderingContext2D, cx: number, cy: number) {
  x.beginPath()
  x.moveTo(cx - 9, cy - 10)
  x.quadraticCurveTo(cx, cy - 1, cx + 10, cy + 10)
  x.moveTo(cx + 9, cy - 11)
  x.quadraticCurveTo(cx + 1, cy - 2, cx - 10, cy + 9)
  x.stroke()
}

// ---------------------------------------------------------------------------------------------------------------
// PAPEL
// ---------------------------------------------------------------------------------------------------------------
export function dibujarPapel(c: HTMLCanvasElement): void {
  const x = c.getContext('2d')!
  const r = aleatorio(11)
  x.clearRect(0, 0, PW, PH)
  // Fondo hueso cálido con un degradado muy leve (luz de arriba a la izquierda)
  const g = x.createLinearGradient(0, 0, PW, PH)
  g.addColorStop(0, '#f3eee3')
  g.addColorStop(1, '#e6dfd0')
  x.fillStyle = g
  x.fillRect(0, 0, PW, PH)
  // Fibras y moteado
  for (let i = 0; i < 2600; i++) {
    x.fillStyle = r() < 0.5 ? `rgba(120,100,70,${0.03 + r() * 0.05})` : `rgba(255,255,255,${0.1 + r() * 0.2})`
    const w = 0.6 + r() * 1.8
    x.fillRect(r() * PW, r() * PH, w, w * (0.4 + r()))
  }
  // Pliegues en tres (la hoja estuvo doblada en un bolsillo)
  for (const fy of [PH / 3, (PH * 2) / 3]) {
    const pg = x.createLinearGradient(0, fy - 10, 0, fy + 10)
    pg.addColorStop(0, 'rgba(110,95,70,0)')
    pg.addColorStop(0.48, 'rgba(110,95,70,0.12)')
    pg.addColorStop(0.52, 'rgba(255,255,255,0.35)')
    pg.addColorStop(1, 'rgba(255,255,255,0)')
    x.fillStyle = pg
    x.fillRect(0, fy - 10, PW, 20)
  }
  // Huecos de perforadora (alfa 0: la malla los recorta)
  x.save()
  x.globalCompositeOperation = 'destination-out'
  for (const fy of [PH * 0.3, PH * 0.7]) {
    x.beginPath()
    x.arc(20, fy, 9, 0, Math.PI * 2)
    x.fill()
  }
  x.restore()

  // ---- Encabezado impreso ----
  x.strokeStyle = '#2b2b2b'
  x.fillStyle = '#222'
  x.lineWidth = 1.6
  x.strokeRect(M, 40, DER - M, 110)
  x.beginPath()
  x.moveTo(M + 110, 40)
  x.lineTo(M + 110, 150)
  x.moveTo(DER - 150, 40)
  x.lineTo(DER - 150, 150)
  x.moveTo(DER - 150, 77)
  x.lineTo(DER, 77)
  x.moveTo(DER - 150, 114)
  x.lineTo(DER, 114)
  x.stroke()
  // Logo genérico: engranaje simple
  x.save()
  x.translate(M + 55, 95)
  x.lineWidth = 3
  x.beginPath()
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    x.moveTo(Math.cos(a) * 18, Math.sin(a) * 18)
    x.lineTo(Math.cos(a) * 27, Math.sin(a) * 27)
  }
  x.stroke()
  x.beginPath()
  x.arc(0, 0, 18, 0, Math.PI * 2)
  x.stroke()
  x.beginPath()
  x.arc(0, 0, 7, 0, Math.PI * 2)
  x.stroke()
  x.restore()
  x.textAlign = 'center'
  x.font = `bold 23px ${IMPRESO}`
  x.fillText('LISTA DE CHEQUEO', (M + 110 + DER - 150) / 2, 86)
  x.fillText('PREOPERACIONAL', (M + 110 + DER - 150) / 2, 114)
  x.font = `13px ${IMPRESO}`
  x.fillText('Montacargas y equipos de izaje', (M + 110 + DER - 150) / 2, 138)
  x.textAlign = 'left'
  x.font = `12px ${IMPRESO}`
  x.fillText('Código: F-OP-07', DER - 140, 63)
  x.fillText('Versión: 03', DER - 140, 100)
  x.fillText('Página 1 de 1', DER - 140, 137)

  // ---- Campos ----
  const campo = (etq: string, px: number, py: number, w: number, valor: string) => {
    x.font = `bold 13px ${IMPRESO}`
    x.fillStyle = '#222'
    x.fillText(etq, px, py)
    const ew = x.measureText(etq).width + 8
    x.strokeStyle = '#555'
    x.lineWidth = 1
    x.beginPath()
    x.moveTo(px + ew, py + 3)
    x.lineTo(px + w, py + 3)
    x.stroke()
    x.font = `30px ${MANO}`
    x.fillStyle = TINTA
    x.save()
    x.translate(px + ew + 10, py - 1)
    x.rotate(-0.02 + r() * 0.03)
    x.fillText(valor, 0, 0)
    x.restore()
  }
  const mitad = (M + DER) / 2
  campo('Fecha:', M, Y_CAMPOS + 14, mitad - M - 20, '14 / 03 / 26')
  campo('Turno:', mitad + 10, Y_CAMPOS + 14, DER - mitad - 10, 'Mañana  6:40')
  campo('Equipo:', M, Y_CAMPOS + 60, mitad - M - 20, 'Montacargas M-02')
  campo('Horómetro:', mitad + 10, Y_CAMPOS + 60, DER - mitad - 10, '4.812')

  // ---- Tabla ----
  x.strokeStyle = '#2b2b2b'
  x.lineWidth = 1.4
  x.fillStyle = 'rgba(40,40,40,0.08)'
  x.fillRect(M, Y_TABLA, DER - M, Y_ITEMS - Y_TABLA)
  x.strokeRect(M, Y_TABLA, DER - M, Y_ITEMS - Y_TABLA + ITEMS.length * FILA)
  x.fillStyle = '#222'
  x.font = `bold 13px ${IMPRESO}`
  x.fillText('ÍTEM A INSPECCIONAR', M + 12, Y_TABLA + 22)
  x.textAlign = 'center'
  ;['B', 'M', 'N.A.'].forEach((t, i) => x.fillText(t, COLS[i], Y_TABLA + 22))
  x.textAlign = 'left'
  x.lineWidth = 1
  x.strokeStyle = '#444'
  for (let i = 0; i <= ITEMS.length; i++) {
    const y = Y_ITEMS + i * FILA
    x.beginPath()
    x.moveTo(M, y)
    x.lineTo(DER, y)
    x.stroke()
  }
  for (const cx of [COLS[0] - 31, COLS[1] - 31, COLS[2] - 31]) {
    x.beginPath()
    x.moveTo(cx, Y_TABLA)
    x.lineTo(cx, Y_ITEMS + ITEMS.length * FILA)
    x.stroke()
  }
  x.font = `15px ${IMPRESO}`
  ITEMS.forEach((t, i) => {
    const y = Y_ITEMS + i * FILA
    x.fillStyle = '#222'
    x.fillText(`${i + 1}. ${t}`, M + 12, y + 27)
    // casillas impresas
    x.strokeStyle = '#555'
    for (const cx of COLS) x.strokeRect(cx - 9, y + 12, 18, 18)
    // marca a mano
    x.strokeStyle = TINTA
    x.lineWidth = 2.6
    x.lineCap = 'round'
    if (MARCA[i] === 1) equis(x, COLS[1], y + 21)
    else chulo(x, COLS[MARCA[i]], y + 21, r)
    x.lineWidth = 1
  })
  // Corrección: un chulo tachado en la fila de luces (alguien se equivocó)
  x.strokeStyle = TINTA
  x.lineWidth = 2
  chulo(x, COLS[0], Y_ITEMS + FILA + 21, r)
  x.beginPath()
  x.moveTo(COLS[0] - 14, Y_ITEMS + FILA + 30)
  x.lineTo(COLS[0] + 16, Y_ITEMS + FILA + 10)
  x.stroke()
  x.lineWidth = 1

  // ---- Observaciones ----
  x.fillStyle = '#222'
  x.font = `bold 13px ${IMPRESO}`
  x.fillText('OBSERVACIONES:', M, Y_OBS + 16)
  x.strokeStyle = '#777'
  for (let i = 0; i < 2; i++) {
    x.beginPath()
    x.moveTo(M, Y_OBS + 46 + i * 30)
    x.lineTo(DER, Y_OBS + 46 + i * 30)
    x.stroke()
  }
  x.fillStyle = TINTA
  x.font = `29px ${MANO}`
  x.save()
  x.translate(M + 4, Y_OBS + 41)
  x.rotate(-0.012)
  x.fillText('Estrobo no enciende. Se reporta a mantenimiento.', 0, 0)
  x.fillText('Equipo opera solo en patio con luz de día.', 0, 30)
  x.restore()

  // ---- Firmas ----
  x.fillStyle = '#222'
  x.font = `12px ${IMPRESO}`
  const fw = (DER - M - 40) / 2
  x.strokeStyle = '#444'
  for (let k = 0; k < 2; k++) {
    const fx = M + k * (fw + 40)
    x.beginPath()
    x.moveTo(fx, Y_FIRMA + 72)
    x.lineTo(fx + fw, Y_FIRMA + 72)
    x.stroke()
    x.fillText(k === 0 ? 'Firma del operador' : 'Vo. Bo. supervisor', fx, Y_FIRMA + 90)
  }
  x.strokeStyle = TINTA
  x.lineWidth = 2.2
  x.lineJoin = 'round'
  x.lineCap = 'round'
  trazarFirma(x, M + 20, Y_FIRMA + 12, fw * 0.75, 52)
  x.lineWidth = 1.6
  x.save()
  x.translate(M + fw + 40 + 30, Y_FIRMA + 30)
  x.scale(0.6, 0.55)
  trazarFirma(x, 0, 0, fw, 60)
  x.restore()

  // ---- Sello (tinta violeta, gastado): se pinta aparte para que el desgaste solo borre tinta ----
  const [cs, xs] = lienzo(160, 160)
  xs.translate(80, 80)
  xs.rotate(-0.22)
  xs.strokeStyle = 'rgba(88,58,168,0.8)'
  xs.fillStyle = 'rgba(88,58,168,0.8)'
  xs.lineWidth = 3
  xs.beginPath()
  xs.arc(0, 0, 58, 0, Math.PI * 2)
  xs.stroke()
  xs.lineWidth = 1.5
  xs.beginPath()
  xs.arc(0, 0, 49, 0, Math.PI * 2)
  xs.stroke()
  xs.font = `bold 11px ${IMPRESO}`
  xs.textAlign = 'center'
  const arco = '• CONTROL OPERACIONAL • ÁREA DE EQUIPOS '
  for (let i = 0; i < arco.length; i++) {
    const a = (i / arco.length) * Math.PI * 2
    xs.save()
    xs.rotate(a)
    xs.translate(0, -38)
    xs.fillText(arco[i], 0, 0)
    xs.restore()
  }
  xs.font = `bold 17px ${IMPRESO}`
  xs.fillText('REVISADO', 0, 6)
  xs.setTransform(1, 0, 0, 1, 0, 0)
  xs.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < 320; i++) {
    xs.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.6})`
    xs.beginPath()
    xs.arc(r() * 160, r() * 160, r() * 2.4, 0, Math.PI * 2)
    xs.fill()
  }
  // un lado del sello quedó con menos tinta
  const gs = xs.createLinearGradient(0, 0, 160, 160)
  gs.addColorStop(0, 'rgba(0,0,0,0)')
  gs.addColorStop(1, 'rgba(0,0,0,0.5)')
  xs.fillStyle = gs
  xs.fillRect(0, 0, 160, 160)
  x.drawImage(cs, DER - 172, Y_FIRMA - 50)
  // Anillo de café, abajo a la izquierda
  x.strokeStyle = 'rgba(140,95,50,0.13)'
  x.lineWidth = 7
  x.beginPath()
  x.ellipse(150, PH - 54, 58, 54, 0.3, 0.2, Math.PI * 1.85)
  x.stroke()
  x.strokeStyle = 'rgba(140,95,50,0.07)'
  x.lineWidth = 16
  x.beginPath()
  x.ellipse(150, PH - 54, 50, 46, 0.3, 0, Math.PI * 2)
  x.stroke()
  // Bordes un poco gastados
  const v = x.createRadialGradient(PW / 2, PH / 2, PH * 0.35, PW / 2, PH / 2, PH * 0.75)
  v.addColorStop(0, 'rgba(90,70,40,0)')
  v.addColorStop(1, 'rgba(90,70,40,0.16)')
  x.fillStyle = v
  x.globalCompositeOperation = 'source-atop'
  x.fillRect(0, 0, PW, PH)
  x.globalCompositeOperation = 'source-over'
}

// ---------------------------------------------------------------------------------------------------------------
// APP (mismo formato, digital)
// ---------------------------------------------------------------------------------------------------------------
const UI = {
  fondo: '#0e121a',
  tarjeta: '#171d29',
  tarjeta2: '#1e2636',
  borde: '#2a3346',
  texto: '#d7dce4',
  tenue: '#8d96a6',
  ok: '#5fd3a0',
  aviso: '#f2a65a',
  acc1: '#ff7a45',
  acc2: '#ff3d7f',
}

function chip(x: CanvasRenderingContext2D, px: number, py: number, texto: string, color: string, alinear: 'izq' | 'der' = 'izq', tam = 13): number {
  x.font = `600 ${tam}px ${SANS}`
  const w = x.measureText(texto).width + 34
  const x0 = alinear === 'der' ? px - w : px
  redondeado(x, x0, py, w, tam + 15, (tam + 15) / 2)
  x.fillStyle = color + '22'
  x.fill()
  x.strokeStyle = color + '66'
  x.lineWidth = 1
  x.stroke()
  x.fillStyle = color
  x.beginPath()
  x.arc(x0 + 14, py + (tam + 15) / 2, 4, 0, Math.PI * 2)
  x.fill()
  x.fillText(texto, x0 + 24, py + tam + 3)
  return w
}

// Maqueta de la hoja fotografiada (img/ia/hoja.png, recortada al papel): fracciones del ancho y del alto.
const HX = { izq: 0.082, num: 0.131, b: 0.528, m: 0.583, na: 0.638, obs: 0.665, der: 0.918, medio: 0.501 }
const HY_CAMPOS = [0.142, 0.178, 0.214, 0.251, 0.288]
const HY_TABLA = [0.311, 0.347]
const HY_FILAS = [0.347, 0.398, 0.435, 0.485, 0.524, 0.563, 0.602, 0.641, 0.683, 0.722, 0.761, 0.8, 0.839]

export function dibujarApp(c: HTMLCanvasElement, tx: TextosLienzo, opc: { sincronizado: boolean }): void {
  const x = c.getContext('2d')!
  const X = (f: number) => f * PW
  const Y = (f: number) => f * PH
  x.clearRect(0, 0, PW, PH)
  x.fillStyle = UI.fondo
  x.fillRect(0, 0, PW, PH)
  const g = x.createRadialGradient(PW * 0.1, 0, 0, PW * 0.1, 0, PH * 0.8)
  g.addColorStop(0, 'rgba(120,150,210,0.12)')
  g.addColorStop(1, 'rgba(120,150,210,0)')
  x.fillStyle = g
  x.fillRect(0, 0, PW, PH)
  x.textAlign = 'left'
  x.textBaseline = 'alphabetic'
  const L = X(HX.izq)
  const R = X(HX.der)

  // ---- Encabezado (donde va el título impreso) ----
  redondeado(x, L, Y(0.035), R - L, Y(0.09), 14)
  x.fillStyle = UI.tarjeta
  x.fill()
  x.fillStyle = UI.tenue
  x.font = `500 12px ${MONO}`
  x.fillText(tx.appTitulo, L + 18, Y(0.035) + 30)
  x.fillStyle = UI.texto
  x.font = `700 25px ${SANS}`
  x.fillText(tx.vehiculo, L + 18, Y(0.035) + 64)
  if (opc.sincronizado) chip(x, R - 16, Y(0.035) + 16, tx.sincronizado, UI.ok, 'der')
  else chip(x, R - 16, Y(0.035) + 16, tx.sinConexion, UI.aviso, 'der')
  x.fillStyle = UI.tenue
  x.font = `500 12px ${MONO}`
  x.textAlign = 'right'
  x.fillText(opc.sincronizado ? tx.haceMin : tx.seEnvia, R - 16, Y(0.035) + 66)
  x.textAlign = 'left'

  // ---- Campos (mismas filas que el formato) ----
  const campo = (etq: string, x0: number, x1: number, y0: number, y1: number, valor: string) => {
    redondeado(x, x0 + 2, y0 + 3, x1 - x0 - 4, y1 - y0 - 6, 9)
    x.fillStyle = UI.tarjeta
    x.fill()
    x.strokeStyle = UI.borde
    x.lineWidth = 1
    x.stroke()
    const yc = (y0 + y1) / 2 + 5
    x.fillStyle = UI.tenue
    x.font = `500 11px ${MONO}`
    x.fillText(etq.toUpperCase(), x0 + 14, yc)
    x.fillStyle = UI.texto
    x.font = `600 15px ${SANS}`
    x.textAlign = 'right'
    x.fillText(valor, x1 - 14, yc)
    x.textAlign = 'left'
  }
  const [c0, c1, c2, c3, c4] = HY_CAMPOS.map(Y)
  const c5 = Y(0.288)
  campo(tx.vehiculoEquipo, L, R, c0, c1, tx.vehiculo)
  campo(tx.placa, L, R, c1, c2, 'TKM-482')
  campo(tx.fecha, L, X(HX.medio), c2, c3, tx.fechaValor)
  campo(tx.kilometraje, X(HX.medio), R, c2, c3, tx.kilometrajeValor)
  campo(tx.inspector, L, R, c3, c4 + (c5 - c4), 'J. C. Mendoza')

  // ---- Lista ----
  const yt = (Y(HY_TABLA[0]) + Y(HY_TABLA[1])) / 2 + 4
  x.fillStyle = UI.tenue
  x.font = `500 11px ${MONO}`
  x.fillText(tx.inspeccion, L + 4, yt)
  x.textAlign = 'center'
  ;[['B', HX.b], ['M', HX.m], ['N/A', HX.na]].forEach(([t, f]) => x.fillText(String(t), X(Number(f)), yt))
  x.textAlign = 'left'
  x.fillText(tx.novedad, X(HX.obs) + 14, yt)
  for (let i = 0; i < tx.filas.length; i++) {
    const y0 = Y(HY_FILAS[i])
    const y1 = Y(HY_FILAS[i + 1])
    const yc = (y0 + y1) / 2
    redondeado(x, L, y0 + 2, R - L, y1 - y0 - 4, 8)
    x.fillStyle = UI.tarjeta
    x.fill()
    x.fillStyle = UI.texto
    x.font = `500 14px ${SANS}`
    x.fillText(tx.filas[i], L + 12, yc + 5)
    redondeado(x, X(HX.b) - 22, yc - 11, X(HX.na) - X(HX.b) + 44, 22, 7)
    x.fillStyle = UI.fondo
    x.fill()
    redondeado(x, X(HX.b) - 19, yc - 9, 38, 18, 5)
    x.fillStyle = UI.texto
    x.fill()
    x.textAlign = 'center'
    x.font = `700 11px ${SANS}`
    x.fillStyle = '#10141c'
    x.fillText('B', X(HX.b), yc + 4)
    x.fillStyle = UI.tenue
    x.fillText('M', X(HX.m), yc + 4)
    x.fillText('N/A', X(HX.na), yc + 4)
    x.textAlign = 'left'
    if (i === 1) chip(x, X(HX.obs) + 8, yc - 12, tx.presionAjustada, UI.aviso, 'izq', 11)
  }

  // ---- Aprobación y firma (donde están el sello y la firma) ----
  const yf = Y(0.858)
  const hf = Y(0.965) - yf
  const mitad = X(0.5)
  redondeado(x, L, yf, mitad - L - 8, hf, 12)
  x.fillStyle = UI.tarjeta
  x.fill()
  chip(x, L + 14, yf + 16, tx.aprobado, UI.ok)
  x.fillStyle = UI.tenue
  x.font = `500 12px ${SANS}`
  x.fillText(tx.revisionSst, L + 14, yf + hf - 18)
  redondeado(x, mitad + 8, yf, R - mitad - 8, hf, 12)
  x.fillStyle = UI.tarjeta
  x.fill()
  x.strokeStyle = UI.texto
  x.lineWidth = 2
  x.lineCap = 'round'
  x.lineJoin = 'round'
  trazarFirma(x, mitad + 26, yf + 14, (R - mitad) * 0.7, hf * 0.42)
  x.fillStyle = UI.tenue
  x.font = `500 11px ${MONO}`
  x.fillText(tx.firmaInspector, mitad + 22, yf + hf - 14)
  // pie
  x.fillStyle = opc.sincronizado ? UI.ok : UI.aviso
  x.font = `500 11px ${MONO}`
  x.textAlign = 'right'
  x.fillText(opc.sincronizado ? tx.enviados : tx.enCola, R, Y(0.988))
  x.textAlign = 'left'
  x.fillStyle = UI.tenue
  x.fillText(tx.funcionaSinInternet, L, Y(0.988))
}

// ---------------------------------------------------------------------------------------------------------------
// PANTALLA DEL PORTÁTIL: tablero con la tarjeta del formulario en el centro
// ---------------------------------------------------------------------------------------------------------------
export function dibujarPantalla(c: HTMLCanvasElement, app: HTMLCanvasElement, brillo: number, tarjeta: boolean, tx: TextosLienzo): void {
  const x = c.getContext('2d')!
  x.globalAlpha = 1
  x.fillStyle = '#03050a'
  x.fillRect(0, 0, SW, SH)
  if (brillo <= 0 && !tarjeta) return
  x.globalAlpha = brillo
  x.fillStyle = UI.fondo
  x.fillRect(0, 0, SW, SH)
  const g = x.createRadialGradient(SW * 0.95, SH * 1.05, 0, SW * 0.95, SH * 1.05, 520)
  g.addColorStop(0, 'rgba(255,122,69,0.16)')
  g.addColorStop(1, 'rgba(255,122,69,0)')
  x.fillStyle = g
  x.fillRect(0, 0, SW, SH)
  // barra superior
  x.fillStyle = 'rgba(215,220,228,0.05)'
  x.fillRect(0, 0, SW, 46)
  x.fillStyle = UI.texto
  x.font = `700 17px ${SANS}`
  x.fillText(tx.pantallaTitulo, 22, 29)
  x.fillStyle = UI.tenue
  x.font = `500 13px ${MONO}`
  x.fillText(tx.pantallaSub, 140, 29)
  x.textAlign = 'right'
  x.fillStyle = UI.ok
  x.fillText(tx.enLinea, SW - 22, 29)
  x.textAlign = 'left'
  // menú lateral
  tx.menu.forEach((m, i) => {
    const y = 84 + i * 40
    if (i === 1) {
      redondeado(x, 12, y - 22, 196, 34, 8)
      x.fillStyle = UI.tarjeta2
      x.fill()
      x.fillStyle = UI.acc1
      x.fillRect(12, y - 20, 3, 30)
    }
    x.fillStyle = i === 1 ? UI.texto : UI.tenue
    x.font = `${i === 1 ? 600 : 500} 15px ${SANS}`
    x.fillText(m, 30, y)
  })
  // panel derecho
  const px = TARJETA.x + TARJETA.w + 28
  const pw = SW - px - 22
  x.fillStyle = UI.tenue
  x.font = `500 12px ${MONO}`
  x.fillText(tx.hoy, px, 90)
  const datos: [string, string][] = [
    ['38', tx.datos[0]],
    ['3', tx.datos[1]],
    ['2', tx.datos[2]],
  ]
  datos.forEach(([v, t], i) => {
    const y = 104 + i * 74
    redondeado(x, px, y, pw, 62, 10)
    x.fillStyle = UI.tarjeta
    x.fill()
    x.fillStyle = i === 2 ? UI.aviso : UI.texto
    x.font = `700 30px ${SANS}`
    x.fillText(v, px + 16, y + 42)
    x.fillStyle = UI.tenue
    x.font = `500 14px ${SANS}`
    x.fillText(t, px + 70, y + 38)
  })
  // barras de la semana
  const by = 342
  redondeado(x, px, by, pw, 150, 10)
  x.fillStyle = UI.tarjeta
  x.fill()
  x.fillStyle = UI.tenue
  x.font = `500 12px ${MONO}`
  x.fillText(tx.ultimos7, px + 16, by + 24)
  const alt = [0.55, 0.7, 0.62, 0.8, 0.74, 0.9, 0.84]
  const bw = (pw - 32) / 7
  alt.forEach((a, i) => {
    const h = a * 90
    redondeado(x, px + 16 + i * bw + 4, by + 134 - h, bw - 8, h, 4)
    x.fillStyle = i === 6 ? UI.acc1 : '#3a4458'
    x.fill()
  })
  // registros recientes
  const ry = 510
  tx.registros.forEach((f, i) => {
    x.fillStyle = i === 0 ? UI.aviso : UI.ok
    x.beginPath()
    x.arc(px + 6, ry + i * 28 - 5, 4, 0, Math.PI * 2)
    x.fill()
    x.fillStyle = UI.tenue
    x.font = `500 14px ${SANS}`
    x.fillText(f, px + 18, ry + i * 28)
  })
  // tarjeta del formulario
  x.globalAlpha = tarjeta ? 1 : brillo
  x.save()
  redondeado(x, TARJETA.x, TARJETA.y, TARJETA.w, TARJETA.h, 10)
  x.clip()
  x.drawImage(app, TARJETA.x, TARJETA.y, TARJETA.w, TARJETA.h)
  x.restore()
  x.globalAlpha = brillo
  redondeado(x, TARJETA.x, TARJETA.y, TARJETA.w, TARJETA.h, 10)
  x.strokeStyle = UI.borde
  x.lineWidth = 1.5
  x.stroke()
  x.globalAlpha = 1
}

/** Pantalla de cierre: nicOS listo para encender. */
export function dibujarNicos(c: HTMLCanvasElement, tx: TextosLienzo): void {
  const x = c.getContext('2d')!
  x.globalAlpha = 1
  x.fillStyle = '#0b0f16'
  x.fillRect(0, 0, SW, SH)
  const g = x.createRadialGradient(SW / 2, SH / 2, 0, SW / 2, SH / 2, 420)
  g.addColorStop(0, 'rgba(255,122,69,0.18)')
  g.addColorStop(1, 'rgba(255,122,69,0)')
  x.fillStyle = g
  x.fillRect(0, 0, SW, SH)
  x.textAlign = 'center'
  x.fillStyle = UI.texto
  x.font = `700 72px ${SANS}`
  x.fillText('nicOS', SW / 2, SH / 2 + 4)
  x.fillStyle = UI.tenue
  x.font = `500 20px ${MONO}`
  x.fillText(tx.nicosListo, SW / 2, SH / 2 + 50)
  const gl = x.createLinearGradient(SW / 2 - 90, 0, SW / 2 + 90, 0)
  gl.addColorStop(0, UI.acc1)
  gl.addColorStop(1, UI.acc2)
  x.fillStyle = gl
  x.fillRect(SW / 2 - 90, SH / 2 + 78, 180, 3)
  x.textAlign = 'left'
}

export function crearLienzos() {
  const [papel] = lienzo(PW, PH)
  const [app] = lienzo(PW, PH)
  const [pantalla] = lienzo(SW, SH)
  return { papel, app, pantalla }
}

/** Espera a las fuentes que usan los lienzos (con tope de tiempo). */
export async function fuentesListas(): Promise<void> {
  const fuentes = [`30px ${MANO}`, `600 16px ${SANS}`, `700 27px ${SANS}`, `500 13px ${MONO}`]
  const fin = performance.now() + 3500
  // La hoja de Google Fonts puede no haber declarado aún la @font-face: se reintenta hasta que la manuscrita esté lista.
  while (performance.now() < fin) {
    await Promise.all(fuentes.map((f) => document.fonts.load(f).catch(() => [])))
    const cargada = (fam: string) => [...document.fonts].some((f) => f.family.replace(/["']/g, '') === fam && f.status === 'loaded')
    if (cargada('Caveat') && cargada('Instrument Sans Variable')) return
    await new Promise((r) => setTimeout(r, 150))
  }
}

/** Pantalla del tramo Web3: fondo oscuro con retícula tenue, para que el hashgraph se lea delante. */
export function dibujarFondoHG(c: HTMLCanvasElement, tx: TextosLienzo): void {
  const x = c.getContext('2d')!
  x.globalAlpha = 1
  x.fillStyle = '#080b12'
  x.fillRect(0, 0, SW, SH)
  const g = x.createRadialGradient(SW / 2, SH * 0.55, 0, SW / 2, SH * 0.55, 520)
  g.addColorStop(0, 'rgba(120,150,210,0.10)')
  g.addColorStop(1, 'rgba(120,150,210,0)')
  x.fillStyle = g
  x.fillRect(0, 0, SW, SH)
  x.strokeStyle = 'rgba(215,220,228,0.05)'
  x.lineWidth = 1
  for (let i = 0; i <= SW; i += 32) {
    x.beginPath()
    x.moveTo(i + 0.5, 0)
    x.lineTo(i + 0.5, SH)
    x.stroke()
  }
  for (let j = 0; j <= SH; j += 32) {
    x.beginPath()
    x.moveTo(0, j + 0.5)
    x.lineTo(SW, j + 0.5)
    x.stroke()
  }
  x.fillStyle = 'rgba(141,150,166,0.8)'
  x.font = `500 15px ${MONO}`
  x.fillText(tx.marcaHashgraph, 28, 40)
  x.textAlign = 'right'
  x.fillText('testnet', SW - 28, 40)
  x.textAlign = 'left'
}

/** Hoja fotografiada (recortada al papel, con alfa) como lienzo PW x PH; null si no carga. */
export async function cargarHoja(url: string): Promise<HTMLCanvasElement | null> {
  try {
    const img = new Image()
    img.decoding = 'async'
    img.src = url
    await img.decode()
    const c = document.createElement('canvas')
    c.width = PW
    c.height = PH
    c.getContext('2d')!.drawImage(img, 0, 0, PW, PH)
    return c
  } catch {
    return null
  }
}
