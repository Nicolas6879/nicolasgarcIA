// "Del papel al sistema": DOM, scroll y la escena 3D. Todo cuelga de un número T (0..6) que sale del scroll
// con anclas en el DOM (ver calcularAnclas); la escena y los efectos del DOM leen el mismo T.
// Los textos están en el HTML (generado en el build por idioma); los que crea el JS salen de contenidoActual().
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/instrument-sans'
import '@fontsource-variable/jetbrains-mono'
import './estilos/estilo.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { contenidoActual, idiomaActual } from './contenido/actual'
import { montarComparador } from './comparador'
import { iniciarNicos } from './nicos/lanzador'
import { clamp, lin, suave } from './util'
import { caja, etqCons, invalidarCajas, leerVista, py, version as versionMedidas, vista } from './medidas'
import { crearReten, type Anclaje, type Reten } from './guia'
import type { Etiquetas } from './escena/escena'

gsap.registerPlugin(ScrollTrigger)

const soportaWebGL = (() => {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
})()
/** Sin movimiento (preferencia del sistema) o sin WebGL: la página muestra el estado final de cada tramo, sin animar el scroll. */
let reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches || !soportaWebGL
const mqMovil = window.matchMedia('(max-width: 859px)')
const esMovil = () => mqMovil.matches
leerVista()
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!
const $$ = <T extends Element = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)]
if (reduce) document.documentElement.classList.add('quieto')
if (!soportaWebGL) document.documentElement.classList.add('sin-3d')

// ---------------------------------------------------------------------------------------------------------------
// Scroll suave (no en táctil ni con movimiento reducido)
// ---------------------------------------------------------------------------------------------------------------
const tactil = window.matchMedia('(pointer: coarse)').matches
const lenis: Lenis | null = reduce || tactil ? null : new Lenis({ autoRaf: false, lerp: 0.11, virtualScroll: (d) => reten?.filtro(d) ?? true })
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
}
/** Marca de tiempo hasta la que el snap no actúa (saltos de menú y de "Ver caso": ya caen en su sitio). */
let sinSnapHasta = 0
const irA = (y: number) => {
  sinSnapHasta = performance.now() + 2000
  reten?.soltar()
  if (lenis) lenis.scrollTo(y, { duration: 1.4 })
  else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' })
}

/** Sección en la que se abre cada enlace: el punto donde la escena ya está en su estado (T). */
const META_T: Record<string, number> = { '#inicio': 0, '#trabajo': 1.5, '#web3': 3.6, '#proyectos': 5, '#sobre-mi': 5.5, '#contacto': 6 }
/** IA y Logros no tienen T propio (el portátil ya salió de cuadro): se abren con su borde superior al 20 % de la pantalla, como el scroll guiado. */
const ABRE_AL_20 = ['#ia', '#logros']
/** Enlaces cuyo destino vive después de las portadas de IA y de la discografía (se montan al acercarse): hay que montarlas antes de calcular a dónde ir. */
const DE_DISCOS = ['#ia', '#logros', '#proyectos', '#sobre-mi', '#contacto']
const deDiscos = (id: string) => DE_DISCOS.includes(id) || id.startsWith('#logro-')
const porId = (id: string) => document.getElementById(id.slice(1))
function irASeccion(id: string, saltar?: HTMLElement): void {
  if (!deDiscos(id) && !porId(id)) return
  cerrarMenu()
  const ir = () => {
    const dest = porId(id)
    if (!dest) return
    // el salto es de ventana, pero el foco también debe llegar (enlace "Saltar al contenido")
    if (saltar) {
      dest.tabIndex = -1
      dest.focus({ preventScroll: true })
    }
    const arriba = dest.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(dest).scrollMarginTop) || 0)
    irA(ABRE_AL_20.includes(id) ? Math.max(0, arribaDoc(dest) - window.innerHeight * 0.2) : META_T[id] !== undefined && !reduce ? scrollDeT(META_T[id]) : arriba)
  }
  if (deDiscos(id)) void cargarDiscos().then(() => { calcularAnclas(); ir() })
  else ir()
}
$$<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href')!
    // "Ver caso": lleva al disco de la discografía y lo gira para mostrar su contraportada
    if (a.dataset.disco) {
      e.preventDefault()
      void irADisco(a.dataset.disco)
      return
    }
    if (!deDiscos(id) && !porId(id)) return
    e.preventDefault()
    irASeccion(id, a.classList.contains('saltar') ? a : undefined)
  })
})

// Selector de idioma: el enlace lleva a la misma sección de la otra página y guarda la preferencia
// (el script de index.html solo redirige a /es/ si no hay preferencia guardada).
let seccionActiva = 'inicio'
$$<HTMLAnchorElement>('a[data-lang]').forEach((a) => {
  a.addEventListener('click', () => {
    try {
      localStorage.setItem('lang', a.dataset.lang!)
    } catch {
      /* sin almacenamiento */
    }
    a.href = a.pathname + (location.hash || (seccionActiva !== 'inicio' ? `#${seccionActiva}` : ''))
  })
})

// Visor de pruebas (lightbox): diálogo con foco atrapado; cierra con Esc, clic fuera o el botón
const lb = $('.lb')
const lbImg = $<HTMLImageElement>('.lb-img')
const lbPie = $('.lb-pie')
const lbCerrar = $<HTMLButtonElement>('.lb-cerrar')
let lbOrigen: HTMLElement | null = null
const cerrarLb = () => {
  lb.hidden = true
  lenis?.start()
  lbOrigen?.focus()
}
$$<HTMLButtonElement>('.ver-prueba').forEach((b) => {
  b.addEventListener('click', () => {
    lbOrigen = b
    lbImg.src = b.dataset.img ?? ''
    lbImg.alt = b.dataset.alt ?? ''
    lbPie.textContent = b.dataset.pie ?? ''
    lb.hidden = false
    lenis?.stop()
    lbCerrar.focus()
  })
})
lbCerrar.addEventListener('click', cerrarLb)
lb.addEventListener('click', (e) => {
  if (e.target === lb) cerrarLb()
})
document.addEventListener('keydown', (e) => {
  if (lb.hidden) return
  if (e.key === 'Escape') cerrarLb()
  else if (e.key === 'Tab') {
    e.preventDefault()
    lbCerrar.focus()
  }
})

let tAviso = 0
function aviso(txt: string) {
  const el = $('.aviso')
  el.textContent = txt
  el.classList.add('ver')
  clearTimeout(tAviso)
  tAviso = window.setTimeout(() => el.classList.remove('ver'), 2600)
}

// ---------------------------------------------------------------------------------------------------------------
// Menú móvil y menú del CV
// ---------------------------------------------------------------------------------------------------------------
const btnMenu = $<HTMLButtonElement>('.menu-btn')
const menu = $('#menu-movil')
function cerrarMenu() {
  btnMenu.setAttribute('aria-expanded', 'false')
  menu.hidden = true
}
btnMenu.addEventListener('click', () => {
  const abrir = btnMenu.getAttribute('aria-expanded') !== 'true'
  btnMenu.setAttribute('aria-expanded', String(abrir))
  menu.hidden = !abrir
  if (abrir) menu.querySelector<HTMLElement>('a')?.focus()
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    cerrarMenu()
    cerrarCv()
  }
})
const btnCv = $<HTMLButtonElement>('.cv-btn')
const listaCv = $('#cv-opciones')
function cerrarCv() {
  btnCv.setAttribute('aria-expanded', 'false')
  listaCv.hidden = true
}
btnCv.addEventListener('click', (e) => {
  e.stopPropagation()
  const abrir = btnCv.getAttribute('aria-expanded') !== 'true'
  btnCv.setAttribute('aria-expanded', String(abrir))
  listaCv.hidden = !abrir
  if (!abrir) return
  // el inicio recorta lo que sale de su caja (overflow: hidden): si abajo no cabe, el menú se abre hacia arriba
  listaCv.classList.remove('arriba')
  const caja = (btnCv.closest('.fijo') ?? document.body).getBoundingClientRect()
  const abajo = Math.min(caja.bottom, window.innerHeight)
  if (listaCv.getBoundingClientRect().bottom > abajo - 8) listaCv.classList.add('arriba')
})
document.addEventListener('click', (e) => {
  if (!listaCv.hidden && !(e.target as HTMLElement).closest('.cv')) cerrarCv()
})
// nicOS: "Encender nicOS" y Ctrl/⌘ + K. Mientras está abierto, el scroll de la página se detiene.
let nicosAbierto = false
iniciarNicos($('.btn-nicos'), () => void contenidoActual().then((c) => aviso(c.ui.noNicos)))
window.addEventListener('nicos:open', () => {
  nicosAbierto = true
  lenis?.stop()
})
window.addEventListener('nicos:close', () => {
  nicosAbierto = false
  lenis?.start()
})

void contenidoActual().then((c) => montarComparador($('.comparar'), c.lienzo, reduce))

// ---------------------------------------------------------------------------------------------------------------
// T a partir del scroll: anclas en el DOM, interpolación por tramos
// ---------------------------------------------------------------------------------------------------------------
let anclas: [number, number][] = [[0, 0], [1, 5]]
const arribaDoc = (el: Element) => el.getBoundingClientRect().top + window.scrollY
const centroEn = (el: Element, f: number) => {
  const r = el.getBoundingClientRect()
  return r.top + window.scrollY + r.height / 2 - window.innerHeight * f
}
function calcularAnclas() {
  // las medidas en caché (ver medidas.ts) se descartan aquí: es el único sitio que reacciona a resize, load, fuentes y discos montados
  invalidarCajas()
  const vh = window.innerHeight
  const inicio = $('#inicio')
  const web3 = $('#web3')
  const fin = Math.max(1, document.documentElement.scrollHeight - vh)
  const lista: [number, number][] = [
    [0, 0],
    [arribaDoc(inicio) + inicio.offsetHeight - vh, 1],
    [arribaDoc($('.cab')) - vh * 0.2, 1.5],
    [centroEn($('.comparar-bloque'), 0.5), 2],
    [centroEn($('.banda'), 0.5), 2.5],
    [centroEn($('.casos'), 0.55), 3],
    [arribaDoc(web3), 3.5],
    [arribaDoc(web3) + web3.offsetHeight - vh, 4.5],
    [centroEn($('.web3-mas .contenido'), 0.5), 4.8],
    // IA y Logros ocupan este tramo con el portátil ya fuera de cuadro: sale del todo antes de que asome la sección de IA
    [arribaDoc($('#ia')) - vh * 0.7, 4.995],
    [arribaDoc($('#proyectos')) - vh * 0.2, 5],
    [arribaDoc($('#sobre-mi')) - vh * 0.2, 5.5],
    [arribaDoc($('#contacto')) - vh * 0.7, 5.75],
    [fin, 6],
  ]
  for (let i = 1; i < lista.length; i++) lista[i][0] = Math.max(lista[i][0], lista[i - 1][0] + 1)
  anclas = lista
  medirDigitaliza()
  // inicio de cada punto del surco, en píxeles de scroll (los de IA y Logros salen de su posición, no de T)
  puntoY = PUNTOS.map((p) => (p.el ? caja($(p.el)).top - vh * 0.45 : p.t < 0 ? -Infinity : scrollDeT(p.t)))
  domSucio = true
  guiaSucia = true
  muescasSucias = true
}
const tDeScroll = (y: number) => {
  if (y <= anclas[0][0]) return anclas[0][1]
  for (let i = 0; i < anclas.length - 1; i++) {
    const [ya, ta] = anclas[i]
    const [yb, tb] = anclas[i + 1]
    if (y <= yb) return ta + ((y - ya) / (yb - ya)) * (tb - ta)
  }
  return anclas[anclas.length - 1][1]
}
function scrollDeT(t: number) {
  for (let i = 0; i < anclas.length - 1; i++) {
    const [ya, ta] = anclas[i]
    const [yb, tb] = anclas[i + 1]
    if (t <= tb) return ya + ((t - ta) / (tb - ta)) * (yb - ya)
  }
  return anclas[anclas.length - 1][0]
}
// ---------------------------------------------------------------------------------------------------------------
// Scroll guiado: tres ayudas sobre el mismo juego de anclajes (una guía, no un bloqueo)
//  1. Retén (escritorio, rueda/trackpad vía Lenis): un gesto que va a cruzar un anclaje se detiene en él.
//  2. Imán: al quedar quieto, la página se desliza al anclaje cercano (no dentro de las secciones largas de lectura).
//  3. Táctil (scroll nativo): tras la inercia, vuelve al anclaje que cruzó el deslizamiento o va al más cercano.
// ---------------------------------------------------------------------------------------------------------------
const SNAP = {
  /** T de cada anclaje: solo el inicio de cada sección (los pasos internos de Trabajo y Web3 se sentían como trabas). */
  t: [0, 1.5, 3.6, 4.8, 5, 5.5, 6],
  /** T de los anclajes que abren una sección de lectura larga (discografía, Sobre mí): el imán solo tira de ellos hacia delante. */
  tLectura: [5, 5.5],
  /** Distancia máxima al anclaje (fracción del alto de ventana) para que el imán lo recoja. */
  // (antes 0.45)
  radio: 0.18,
  /** Pasado un anclaje de lectura, el imán solo actúa muy cerca (para no impedir leer). */
  radioLectura: 0.12,
  /** Silencio (ms) tras el último movimiento antes de decidir. */
  espera: 220,
  esperaTactil: 160,
  duracion: [0.5, 0.8],
  /** Táctil: un deslizamiento que cruzó un anclaje vuelve a él si terminó a menos de esta fracción de pantalla más allá. */
  retenTactil: 1,
  /** Táctil: píxeles que debe haberse alejado del punto de partida para contar un anclaje como cruzado. */
  margenTactil: 4,
}
let guia: Anclaje[] = []
let guiaSucia = true
/** Anclajes en píxeles: el inicio de cada sección. */
function anclajesGuia(): Anclaje[] {
  if (!guiaSucia) return guia
  guiaSucia = false
  const vh = window.innerHeight
  const lista: Anclaje[] = SNAP.t.map((t) => ({ y: Math.round(scrollDeT(t)), imana: true, lectura: SNAP.tLectura.includes(t) }))
  // IA (lectura larga) y Logros: el inicio de cada una, igual que la discografía
  for (const [sel, lectura] of [['#ia', true], ['#logros', false]] as const) lista.push({ y: Math.round(caja($(sel)).top - vh * 0.2), imana: true, lectura })
  lista.sort((a, b) => a.y - b.y)
  const fin = Math.max(1, document.documentElement.scrollHeight - vh)
  guia = lista.filter((a, i) => a.y >= 0 && a.y <= fin && (i === 0 || a.y - lista[i - 1].y > 8))
  return guia
}

const easeSnap = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
let snapActivo = false
let dedoAbajo = false
let entradaTeclado = false
let tSnap = 0
let tweenSnap: gsap.core.Tween | null = null
/** Posición al apoyar el dedo: sirve para saber qué anclajes cruzó el deslizamiento. */
let yDedo: number | null = null
const cancelarSnap = () => {
  clearTimeout(tSnap)
  if (!snapActivo) return
  snapActivo = false
  tweenSnap?.kill()
  tweenSnap = null
  // Lenis: se queda donde está y toma el control de nuevo
  lenis?.scrollTo(window.scrollY, { immediate: true })
}
const snapBloqueado = () =>
  reduce ||
  entradaTeclado ||
  !lb.hidden ||
  nicosAbierto ||
  !menu.hidden ||
  performance.now() < sinSnapHasta ||
  !!document.activeElement?.closest('.dg, .lb, .mango')

/** Desliza la página a `y` (Lenis en escritorio; en táctil, un tween propio sobre el scroll nativo). */
function deslizarA(y: number, duracion: number, alLlegar?: () => void) {
  snapActivo = true
  const fin = () => {
    snapActivo = false
    tweenSnap = null
    alLlegar?.()
  }
  if (lenis) lenis.scrollTo(y, { duration: duracion, easing: easeSnap, onComplete: fin })
  else {
    const o = { y: window.scrollY }
    tweenSnap = gsap.to(o, { y, duration: duracion, ease: easeSnap, onUpdate: () => window.scrollTo({ top: o.y, behavior: 'instant' }), onComplete: fin })
  }
}
const duracionPara = (dist: number, max: number) => {
  const [dMin, dMax] = SNAP.duracion
  return dMin + (dMax - dMin) * Math.min(1, dist / max)
}

function intentarSnap() {
  if (snapActivo) return
  if (dedoAbajo || lenis?.isScrolling) return armarSnap()
  const y0 = yDedo
  yDedo = null
  if (snapBloqueado()) return
  const vh = window.innerHeight
  const y = window.scrollY
  const lista = anclajesGuia()
  // táctil: si un solo deslizamiento cruzó un anclaje, vuelve al primero que cruzó
  if (tactil && y0 !== null && Math.abs(y - y0) > 8) {
    const dir = Math.sign(y - y0)
    const cruzados = lista.filter((a) => (dir > 0 ? a.y > y0 + SNAP.margenTactil && a.y <= y : a.y < y0 - SNAP.margenTactil && a.y >= y))
    const a = dir > 0 ? cruzados[0] : cruzados[cruzados.length - 1]
    if (a && Math.abs(y - a.y) <= SNAP.retenTactil * vh) {
      if (Math.abs(y - a.y) < 2) return
      return deslizarA(a.y, duracionPara(Math.abs(y - a.y), vh * SNAP.retenTactil))
    }
  }
  // imán: el anclaje más cercano dentro del radio. Nunca tira en contra del último movimiento
  // (subir y que la página te devuelva abajo se siente como pelear).
  const dirUltima = y0 !== null && Math.abs(y - y0) > 8 ? Math.sign(y - y0) : (lenis?.direction ?? 0)
  let mejor: Anclaje | null = null
  let dist = Infinity
  for (const a of lista) {
    if (!a.imana) continue
    const d = a.y - y
    // nunca tira en contra del último movimiento: al soltarse del retén la página queda a unos px del anclaje
    // y el imán la devolvía, y el retén la volvía a sujetar (quedaba atascada)
    if (dirUltima !== 0 && Math.sign(d) === -dirUltima) continue
    const radio = (a.lectura && d < 0 ? SNAP.radioLectura : SNAP.radio) * vh
    if (Math.abs(d) <= radio && Math.abs(d) < dist) {
      dist = Math.abs(d)
      mejor = a
    }
  }
  if (!mejor || dist < 2) return
  const destino = mejor.y
  // al llegar el imán, la página queda retenida ahí (como si hubiera llegado con el gesto)
  deslizarA(destino, duracionPara(dist, SNAP.radio * vh), () => reten?.retenerEn(destino, Math.sign(destino - y) || 1))
}
function armarSnap() {
  clearTimeout(tSnap)
  tSnap = window.setTimeout(intentarSnap, tactil ? SNAP.esperaTactil : SNAP.espera)
}

/** Retén de la rueda/trackpad (ver guia.ts); solo existe con Lenis (no en táctil ni con movimiento reducido). */
const reten: Reten | null = lenis
  ? crearReten({
      lenis,
      anclajes: anclajesGuia,
      bloqueado: snapBloqueado,
      alGesto: () => {
        entradaTeclado = false
        if (snapActivo) cancelarSnap()
      },
    })
  : null

if (!reduce) {
  window.addEventListener('scroll', () => { if (!snapActivo) armarSnap() }, { passive: true })
  // cualquier gesto del usuario cancela el snap en curso y devuelve el control
  const gesto = () => {
    entradaTeclado = false
    cancelarSnap()
  }
  window.addEventListener('wheel', gesto, { passive: true })
  window.addEventListener('pointerdown', gesto, { passive: true })
  window.addEventListener('touchstart', () => { dedoAbajo = true; yDedo = window.scrollY; gesto() }, { passive: true })
  const sueltaDedo = () => { dedoAbajo = false; armarSnap() }
  window.addEventListener('touchend', sueltaDedo, { passive: true })
  window.addEventListener('touchcancel', sueltaDedo, { passive: true })
  window.addEventListener('keydown', (e) => {
    if (!['Tab', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) return
    entradaTeclado = true
    reten?.soltar()
    cancelarSnap()
  })
}

// ---------------------------------------------------------------------------------------------------------------
// Indicador de secciones (escritorio): puntos en el borde derecho; el activo se alarga y el nombre sale al pasar el mouse
// ---------------------------------------------------------------------------------------------------------------
// Cada punto empieza en un T (secciones con escena) o en su elemento (IA y Logros: su T casi no cambia, el portátil ya salió).
const PUNTOS: { id: string; t: number; el?: string; nombre: 'inicio' | 'trabajo' | 'web3' | 'ia' | 'logros' | 'proyectos' | 'sobreMi' | 'contacto' }[] = [
  { id: '#inicio', t: -1, nombre: 'inicio' },
  { id: '#trabajo', t: 1.25, nombre: 'trabajo' },
  { id: '#web3', t: 3.3, nombre: 'web3' },
  { id: '#ia', t: 0, el: '#ia', nombre: 'ia' },
  { id: '#logros', t: 0, el: '#logros', nombre: 'logros' },
  { id: '#proyectos', t: 0, el: '#proyectos', nombre: 'proyectos' },
  { id: '#sobre-mi', t: 5.5, nombre: 'sobreMi' },
  { id: '#contacto', t: 5.75, nombre: 'contacto' },
]
let puntoY: number[] = []
/** Punto del surco que ocupa el scroll `y` (el último cuyo inicio ya pasó). */
const puntoDe = (y: number) => {
  let i = 0
  for (let k = 1; k < puntoY.length; k++) if (puntoY[k] <= y) i = k
  return i
}
let puntosEl: HTMLAnchorElement[] = []
let puntoActivo = -1
// Surco: la página entera es una pista de 4:12. La aguja y las muescas van en proporción al scroll real
// (no a T, que comprime la discografía y Sobre mí al final), así el avance se siente parejo.
const PISTA_S = 252
let muescasSucias = true
/** Fracción del recorrido (0..1) del scroll que corresponde a un T. */
const fraccionDeY = (y: number) => {
  const fin = anclas[anclas.length - 1][0]
  return fin > 0 ? Math.min(1, Math.max(0, y / fin)) : 0
}
const fraccionDeT = (t: number) => fraccionDeY(scrollDeT(t))
let surcoEl: HTMLElement | null = null
let agujaEl: HTMLElement | null = null
let recorridoEl: HTMLElement | null = null
let cuentaEl: HTMLElement | null = null
let surcoAlto = 0
let agujaPx = -1
let cuentaTxt = ''
void contenidoActual().then((c) => {
  const nav = document.createElement('div')
  nav.className = 'guia'
  nav.setAttribute('aria-hidden', 'true')
  recorridoEl = document.createElement('div')
  recorridoEl.className = 'guia-recorrido'
  agujaEl = document.createElement('div')
  agujaEl.className = 'guia-aguja'
  cuentaEl = document.createElement('div')
  cuentaEl.className = 'guia-cuenta'
  nav.append(recorridoEl, agujaEl, cuentaEl)
  puntosEl = PUNTOS.map((p) => {
    const a = document.createElement('a')
    a.href = p.id
    a.tabIndex = -1
    a.dataset.nombre = c.ui.nav[p.nombre]
    a.addEventListener('click', (e) => {
      e.preventDefault()
      irASeccion(p.id)
    })
    nav.append(a)
    return a
  })
  surcoEl = nav
  document.body.append(nav)
  puntoActivo = -1
  agujaPx = -1
  cuentaTxt = ''
  marcarGuia(ultimoT)
})
window.addEventListener('resize', () => { surcoAlto = 0 })
function marcarGuia(t: number) {
  if (!puntosEl.length || !surcoEl) return
  const i = puntoDe(vista.y)
  if (i !== puntoActivo) {
    puntoActivo = i
    puntosEl.forEach((a, k) => a.classList.toggle('activo', k === i))
  }
  // muescas donde empieza cada sección (se recalculan cuando cambian las anclas)
  if (muescasSucias) {
    muescasSucias = false
    puntosEl.forEach((a, k) => (a.style.top = `${(fraccionDeY(Math.max(0, puntoY[k])) * 100).toFixed(2)}%`))
  }
  // aguja (translateY, al 0.5 px) y tramo recorrido (scaleY); solo se toca el DOM si el valor redondeado cambia
  const f = fraccionDeT(t)
  if (!surcoAlto) surcoAlto = surcoEl.clientHeight
  const px = Math.round(f * surcoAlto * 2) / 2
  if (px !== agujaPx && agujaEl && recorridoEl) {
    agujaPx = px
    agujaEl.style.transform = `translateY(${px}px)`
    recorridoEl.style.transform = `scaleY(${surcoAlto ? px / surcoAlto : 0})`
  }
  const seg = Math.floor(f * PISTA_S)
  const txt = `${String(Math.max(0, i) + 1).padStart(2, '0')} · ${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')}`
  if (txt !== cuentaTxt && cuentaEl) {
    cuentaTxt = txt
    cuentaEl.textContent = txt
  }
}

/** Con movimiento reducido: estado final estático del tramo que ocupa la pantalla (en Trabajo, el portátil cerrado y quieto arriba a la derecha: nada despiezado que se cruce con el texto al desplazarse; en la discografía, fuera de cuadro). */
const tReducido = (): number => {
  const ref = vista.vh * 0.5
  const ids: [string, number][] = [['#inicio', 1], ['#trabajo', 1.5], ['#web3', 4.45], ['.web3-mas', 4.8], ['#ia', 5.2], ['#logros', 5.2], ['#proyectos', 5.2], ['#sobre-mi', 5.6], ['#contacto', 6]]
  let t = 1
  for (const [s, v] of ids) if (caja($(s)).top - vista.y <= ref) t = v
  // en celular el portátil fijo quedaría tapado por las tarjetas y solo asomarían trozos: se oculta pasado el encabezado de Trabajo
  document.documentElement.classList.toggle('sin-portatil', esMovil() && t === 1.5 && caja($('.comparar-bloque')).top - vista.y <= ref)
  return t
}
let tSuave = 0
const T = () => (reduce ? tReducido() : tSuave)
const avanzarT = () => {
  const meta = tDeScroll(vista.y)
  // con Lenis el scroll ya viene suavizado; en táctil se amortigua aquí
  tSuave = lenis ? meta : Math.abs(meta - tSuave) < 1e-4 ? meta : tSuave + (meta - tSuave) * 0.2
}

// ---------------------------------------------------------------------------------------------------------------
// Efectos del DOM que dependen de T
// ---------------------------------------------------------------------------------------------------------------
const raiz = document.documentElement
const contador = $('.contador')
const cifra = $('.contador .cifra')
const pista = $('.pista')
const enlaces = $$<HTMLAnchorElement>('.pildora a, #menu-movil a')
const intro3 = $('.web3-intro')
const pasos = $$('.pasos li')
const palabra = Object.fromEntries($$('.palabra').map((p) => [p.dataset.p!, p])) as Record<'hero' | 'trabajo' | 'web3' | 'discos' | 'nico', HTMLElement>
const ambHero = $$<HTMLElement>('.inicio .amb').map((el) => ({ el, prof: Number(el.dataset.prof), giro: Number(el.dataset.giro ?? 0), fase: Math.random() * 6 }))
const ambienteHero = $$('.inicio .ambiente')
const fichas = $$<HTMLElement>('.ficha').map((el) => ({ el, vel: Number(el.dataset.vel) }))
const polas = $$<HTMLElement>('.pola').map((el) => ({ el, vel: Number(el.dataset.vel), fase: Math.random() * 6 }))
const sobreMi = $('#sobre-mi')
const trabajo = $('#trabajo')
const ola = $('.ola')

// Clima: cada sección trae su tono de fondo y su luz; entre dos secciones se mezclan de forma continua (sin bordes).
// Solo Inicio→Trabajo conserva el barrido con línea de luz (.ola): es el "escáner" del paso de papel a app.
// Capas fijas con un hijo por sección (ver estilo.css): .clima (el color de fondo, bajo .ola) y .luz (las dos manchas
// de luz, sobre .ola). Cambiar de clima es solo mover la `opacity` de esos hijos: lo hace el compositor, sin recalcular
// estilos del documento ni repintar la pantalla entera (antes se reescribían variables CSS en <html> en cada fotograma).
// La luz queda sobre .clima y bajo todo el contenido y los lienzos (todas las capas son opacity/transform: las pinta el compositor).
type Mundo = { el: HTMLElement; c: number[]; luz: number[]; o: number }
const rgbDe = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const MUNDOS: Mundo[] = (
  [
    ['#inicio', '#161b26', [255, 122, 69], 0],
    ['#trabajo', '#10161f', [255, 122, 69], 0.07],
    ['#web3', '#061224', [64, 170, 255], 0.22],
    ['.web3-mas', '#110e26', [150, 120, 255], 0.16],
    ['#ia', '#04181a', [60, 220, 190], 0.18],
    ['#logros', '#110e26', [150, 120, 255], 0.16],
    ['#proyectos', '#23150a', [255, 170, 60], 0.22],
    ['#sobre-mi', '#241810', [255, 150, 90], 0.16],
    ['#contacto', '#2a1611', [255, 110, 70], 0.2],
  ] as [string, string, number[], number][]
).map(([s, c, luz, o]) => ({ el: $(s), c: rgbDe(c), luz, o }))
const capasClima = (() => {
  const fondo = document.createElement('div')
  fondo.className = 'clima'
  fondo.setAttribute('aria-hidden', 'true')
  const luz = $('.luz')
  const hijo = (cont: HTMLElement, fondoCss: string) => {
    const d = document.createElement('i')
    d.style.background = fondoCss
    d.style.opacity = '0'
    cont.append(d)
    return d
  }
  // luz principal arriba a la derecha y un reflejo más tenue abajo a la izquierda
  const mancha = (m: Mundo) =>
    `radial-gradient(75% 65% at 80% 24%, rgb(${m.luz.join(' ')} / ${m.o}), transparent 72%), radial-gradient(60% 55% at 8% 96%, rgb(${m.luz.join(' ')} / ${(m.o * 0.55).toFixed(4)}), transparent 70%)`
  const fondos = MUNDOS.map((m) => hijo(fondo, `rgb(${m.c.join(' ')})`))
  const luces = MUNDOS.map((m) => hijo(luz, mancha(m)))
  ola.before(fondo)
  return { fondos, luces, opF: MUNDOS.map(() => -1), opL: MUNDOS.map(() => -1) }
})()
const ponerClima = (el: HTMLElement, memo: number[], i: number, v: number) => {
  const r = v < 0.002 ? 0 : v > 0.998 ? 1 : Math.round(v * 1000) / 1000
  if (memo[i] === r) return
  memo[i] = r
  el.style.opacity = String(r)
}
// la ola trae su color una sola vez; después solo se desplaza (transform) y cambia el brillo de su línea
ola.style.setProperty('--ola', `rgb(${MUNDOS[1].c.join(' ')})`)
let olaPuesta = ''
let olaBrillo = ''
const pintarMundo = (y: number, vh: number) => {
  // sección vigente (la última cuyo borde superior ya pasó el 15 % de la pantalla; con movimiento reducido, el borde superior)
  const corte = reduce ? 0 : vh * 0.15
  let cur = 0
  for (let i = 1; i < MUNDOS.length; i++) if (caja(MUNDOS[i].el).top - y <= corte) cur = i
  let k = 0
  let sig = -1
  const bordeSig = MUNDOS[cur + 1] ? caja(MUNDOS[cur + 1].el).top - y : 0
  if (MUNDOS[cur + 1] && !reduce) {
    const p = Math.min(1, Math.max(0, (vh * 0.85 - bordeSig) / (vh * 0.7)))
    k = p * p * (3 - 2 * p)
    if (k > 0) sig = cur + 1
  }
  for (let i = 0; i < MUNDOS.length; i++) {
    // fondo: el vigente opaco y el siguiente se funde encima (Inicio→Trabajo no: ahí el fondo lo trae la ola)
    ponerClima(capasClima.fondos[i], capasClima.opF, i, i === cur ? 1 : i === sig && sig !== 1 ? k : 0)
    // luz: fundido cruzado entre las dos manchas
    ponerClima(capasClima.luces[i], capasClima.opL, i, i === cur ? 1 - k : i === sig ? k : 0)
  }
  // barrido con línea: solo en el borde Inicio→Trabajo
  const borde = caja(MUNDOS[1].el).top - y
  if (!reduce && borde > 0 && borde < vh) {
    const tr = `translate3d(0, ${borde.toFixed(1)}px, 0)`
    if (olaPuesta !== tr) {
      if (!olaPuesta || olaPuesta === 'fuera') ola.style.willChange = 'transform'
      olaPuesta = tr
      ola.style.transform = tr
    }
    const b = Math.min(1, (vh - borde) / (vh * 0.12), borde / (vh * 0.12)).toFixed(3)
    if (b !== olaBrillo) {
      olaBrillo = b
      ola.style.setProperty('--ola-brillo', b)
    }
  } else if (olaPuesta !== 'fuera') {
    olaPuesta = 'fuera'
    ola.style.transform = 'translate3d(0, 100%, 0)'
    ola.style.willChange = ''
  }
}

// Escritura de estilos solo si el valor (ya redondeado) cambió respecto a lo último escrito
const ultimo = new WeakMap<HTMLElement, { o?: string; t?: string }>()
const ponerEst = (el: HTMLElement, o?: string, t?: string) => {
  let u = ultimo.get(el)
  if (!u) ultimo.set(el, (u = {}))
  if (o !== undefined && u.o !== o) {
    u.o = o
    el.style.opacity = o
  }
  if (t !== undefined && u.t !== t) {
    u.t = t
    el.style.transform = t
  }
}
const num = (v: number, d = 3) => (Math.abs(v) < 0.5 * 10 ** -d ? '0' : v.toFixed(d))

// Digitalización: hojas que salen de la pila y se vuelven filas
const digitaliza = $('.digitaliza')
const pila = $('.pila')
const vuelan = $$<HTMLElement>('.pila .vuela')
const filas = $$<HTMLElement>('.filas li')
/** translateX que lleva cada fila ahora mismo (su caja medida lo incluye y hay que descontarlo). */
const filaTx = filas.map(() => 14)
/** Destino de cada hoja respecto al origen (en px de documento: no cambia con el scroll). */
let destinoHoja: { dx: number; dy: number }[] = []
let pDigitaliza = NaN
function medirDigitaliza() {
  const rp = caja(pila)
  const ox = rp.left + rp.width * 0.51
  const oy = rp.top + rp.height * 0.36 + rp.width * 0.153
  destinoHoja = filas.map((li, i) => {
    const r = li.getBoundingClientRect()
    return { dx: r.left + window.scrollX - filaTx[i] + r.width / 2 - ox, dy: r.top + window.scrollY + r.height / 2 - oy }
  })
  pDigitaliza = NaN
}
const pintarDigitaliza = (y: number, vh: number) => {
  const r = caja(digitaliza)
  const top = r.top - y
  if (r.bottom - y < -100 || top > vh + 100) return
  const p = reduce ? 1 : lin(vh * 0.9, vh * 0.15, top + r.height * 0.25)
  if (p === pDigitaliza) return
  pDigitaliza = p
  vuelan.forEach((v, i) => {
    const f = reduce ? 1 : clamp(p * 1.5 - i * 0.16)
    const d = destinoHoja[i]
    const dx = d.dx * f
    const dy = d.dy * f - Math.sin(f * Math.PI) * 60
    ponerEst(v, num(Math.min(suave(0, 0.08, f), 1 - suave(0.82, 0.96, f))), `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${((1 - f) * (i % 2 ? 14 : -10) + f * 60).toFixed(2)}deg) scale(${(1 - f * 0.55).toFixed(3)})`)
    // las filas se ven como huecos tenues desde el principio (así la tarjeta no se ve vacía) y se llenan al llegar la hoja
    const fr = suave(0.84, 1, f)
    filaTx[i] = (1 - fr) * 14
    ponerEst(filas[i], num(0.22 + 0.78 * fr), `translateX(${((1 - fr) * 14).toFixed(2)}px)`)
  })
}

let ultimoT = -1
let domSucio = true
let ultimoY = -1
let activoPuesto = ''
let cifraTxt = ''
let ambVisible: boolean | null = null
const palOp: Partial<Record<keyof typeof palabra, string>> = {}
/** Palabra gigante: mientras está invisible (y ya estaba invisible) no se toca su transform. Devuelve si escribió. */
const ponerPalabra = (k: keyof typeof palabra, o: number, ty: number): boolean => {
  const so = o < 0.001 ? '0' : o.toFixed(3)
  if (so === '0' && palOp[k] === '0') return false
  palOp[k] = so
  ponerEst(palabra[k], so, `translateY(${ty.toFixed(2)}vh)`)
  return true
}

/** Todo lo que depende solo de T y del scroll: se repinta cuando alguno de los dos cambia. */
const pintarTramos = (t: number, y: number, vh: number) => {
  // contador del inicio
  const c = suave(0.84, 0.95, t) * (1 - suave(1.06, 1.25, t))
  ponerEst(contador, num(c), `translateY(${((1 - suave(0.84, 0.92, t)) * 18).toFixed(2)}px)`)
  const n = Math.round(3100 * suave(0.84, 0.96, t))
  const txt = `${n.toLocaleString(idiomaActual() === 'es' ? 'es-CO' : 'en-US')}${n >= 3100 ? '+' : ''}`
  if (txt !== cifraTxt) {
    cifraTxt = txt
    cifra.textContent = txt
  }
  ponerEst(pista, num(1 - suave(0.02, 0.07, t)))
  // sección vigente según el orden real de la página; Logros no está en el menú: ahí no se marca ninguna
  const idPunto = PUNTOS[puntoDe(y)].id
  seccionActiva = idPunto.slice(1)
  const activo = idPunto === '#logros' ? '' : seccionActiva
  marcarGuia(t)
  if (activo !== activoPuesto) {
    activoPuesto = activo
    for (const a of enlaces) {
      if (a.getAttribute('href') === `#${activo}`) a.setAttribute('aria-current', 'true')
      else a.removeAttribute('aria-current')
    }
  }
  pintarMundo(y, vh)
  // palabras gigantes
  const scan = lin(0.08, 0.5, t)
  if (ponerPalabra('hero', 1 - suave(1.0, 1.2, t), -t * 4)) palabra.hero.style.setProperty('--scan', `${(scan * 100).toFixed(2)}%`)
  ponerPalabra('trabajo', suave(1.12, 1.4, t) * (1 - suave(3.1, 3.4, t)), (2.2 - t) * 16)
  ponerPalabra('web3', suave(3.3, 3.55, t) * (1 - suave(4.55, 4.8, t)), (4 - t) * 10)
  ponerPalabra('discos', suave(5.0, 5.1, t) * (1 - suave(5.2, 5.42, t)), (5.25 - t) * 12)
  ponerPalabra('nico', suave(5.45, 5.6, t) * (1 - suave(5.66, 5.75, t)), (5.6 - t) * 14)
  // objetos sueltos del inicio: fuera del inicio no se pintan
  const verAmb = t < 1.3
  if (verAmb !== ambVisible) {
    ambVisible = verAmb
    for (const a of ambienteHero) a.style.visibility = verAmb ? '' : 'hidden'
  }
  if (reduce && verAmb) for (const a of ambHero) a.el.style.transform = `translateY(calc(0vh + 0px)) rotate(${a.giro}deg)`
  // fichas de app en Trabajo
  const rt = caja(trabajo)
  if (rt.top - y < vh && rt.bottom - y > 0 && !reduce) for (const f of fichas) f.el.style.transform = `translateY(${((rt.top - y) * f.vel * 0.35).toFixed(1)}px)`
  pintarDigitaliza(y, vh)
  // Web3: introducción y pasos
  ponerEst(intro3, num(reduce ? 1 : suave(3.3, 3.55, t) * (1 - suave(4.55, 4.75, t))))
  const w = t - 3.5
  const fase = w < 0.6 ? 0 : w < 0.9 ? 1 : 2
  pasos.forEach((li, i) => {
    li.classList.toggle('activo', i === fase && w > 0.02)
    li.classList.toggle('hecho', i < fase)
  })
}

/** Lo que se mueve con el tiempo aunque el scroll esté quieto: objetos del inicio y polaroides de Sobre mí. */
const animarTiempo = (t: number, y: number, vh: number, tiempo: number) => {
  // objetos sueltos del inicio: suben a distinta velocidad (los de adelante, más rápido)
  if (t < 1.3) {
    for (const a of ambHero) {
      const flot = Math.sin(tiempo * 0.6 + a.fase) * 6
      a.el.style.transform = `translateY(calc(${-t * a.prof * 42}vh + ${flot}px)) rotate(${a.giro + t * a.prof * 14}deg)`
    }
  }
  // Sobre mí: las polaroids flotan con un parallax suave (cada una a su velocidad) y una oscilación leve
  const rs = caja(sobreMi)
  const arriba = rs.top - y
  if (arriba < vh && rs.bottom - y > 0) {
    for (const p of polas) {
      const dy = (arriba - vh * 0.3) * p.vel * 0.06 + Math.sin(tiempo * 0.7 + p.fase) * 5
      const s = dy.toFixed(1)
      p.el.style.setProperty('--py', `${s}px`)
      py.set(p.el, Number(s))
    }
  }
}

const actualizarDom = (t: number, tiempo: number) => {
  const { y, vh } = vista
  // sin cambios de T ni de scroll solo hay que repintar lo que se mueve con el tiempo
  if (domSucio || Math.abs(t - ultimoT) >= 1e-4 || y !== ultimoY) {
    domSucio = false
    ultimoT = t
    ultimoY = y
    pintarTramos(t, y, vh)
  }
  if (!reduce) animarTiempo(t, y, vh, tiempo)
}

// Etiquetas del hashgraph: la escena entrega dónde caen en pantalla
const etqs = Object.fromEntries($$('.etq-hg').map((e) => [e.dataset.e!, e])) as Record<'gossip' | 'voto' | 'consenso', HTMLElement>
const tsCons = $('.etq-cons .ts')
let eventosEnOrden = ''
let tsTxt = ''
/** Ancho de cada etiqueta (px): se mide al cambiar su texto o el layout, no en cada fotograma. */
const anchoEtq: Partial<Record<'gossip' | 'voto' | 'consenso', number>> = {}
let versionAnchos = -1
const ponerEtiquetas = (e: Etiquetas) => {
  const vis = reduce ? 1 : suave(3.5, 3.6, ultimoT) * (1 - suave(4.5, 4.62, ultimoT))
  // asignar el mismo texto ensucia el layout igual: solo si cambió
  const txt = esMovil() ? e.consenso.hora : `${e.consenso.hora} · ${e.consenso.eventos} ${eventosEnOrden}`
  if (txt !== tsTxt) {
    tsTxt = txt
    tsCons.textContent = txt
    delete anchoEtq.consenso
  }
  if (versionAnchos !== versionMedidas) {
    versionAnchos = versionMedidas
    for (const k of ['gossip', 'voto', 'consenso'] as const) delete anchoEtq[k]
  }
  const { vw, vh } = vista
  for (const k of ['gossip', 'voto', 'consenso'] as const) {
    const el = etqs[k]
    const o = e[k].o * vis
    ponerEst(el, o.toFixed(3))
    if (k === 'consenso') etqCons.o = o
    if (o > 0.001) {
      // sin salirse de la ventana
      const ancho = (anchoEtq[k] ??= el.offsetWidth)
      let x = Math.min(e[k].x + 12, vw - ancho - 10)
      let y = e[k].y - 12
      // en celular las tres etiquetas van en una franja libre bajo el portátil, centradas, para no tapar el grafo
      if (esMovil()) {
        x = (vw - ancho) / 2
        y = vh * 0.585
      }
      ponerEst(el, undefined, `translate(${Math.round(x)}px, ${Math.round(y)}px)`)
    }
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Escena 3D (chunk aparte)
// ---------------------------------------------------------------------------------------------------------------
const lienzo = $<HTMLCanvasElement>('#lienzo')
const frente = $<HTMLCanvasElement>('#lienzo-frente')
const tarjetaExp = $('.caso-exp')
let fijar: ((t: number) => void) | null = null
if (soportaWebGL) {
  void contenidoActual().then((c) => {
    eventosEnOrden = c.web3.eventosEnOrden
    return import('./escena/escena')
      .then(({ crearEscena }) =>
        crearEscena(lienzo, frente, {
          reduce,
          textos: c.lienzo,
          esMovil,
          // la tarjeta no se mueve por sí sola: su posición sale de la medida en caché (ver medidas.ts)
          tarjeta: () => {
            const c = caja(tarjetaExp)
            return { top: c.top - vista.y, bottom: c.bottom - vista.y, left: c.left, right: c.right, width: c.width, height: c.height } as DOMRect
          },
          alListo: () => raiz.classList.add('escena-lista'),
          alEtiquetas: ponerEtiquetas,
        }),
      )
      .then((esc) => {
        fijar = esc.fijarT
        fijar(T())
      })
      .catch(sinTresD)
  })
}

/** Si la escena no carga: la página queda como estado final estático de cada tramo, sin 3D (igual que sin WebGL). */
function sinTresD() {
  reduce = true
  raiz.classList.add('quieto', 'sin-3d')
  window.addEventListener('scroll', tick, { passive: true })
  domSucio = true
}

const t0 = performance.now()
const tick = () => {
  // lectura única de scroll y ventana al empezar el fotograma (ver medidas.ts); después solo se escribe
  leerVista()
  // única lectura de layout del fotograma, antes de cualquier escritura: la etiqueta del consenso (puentes.ts la usa de punto de partida)
  if (etqCons.o > 0.3) {
    const r = etqs.consenso.getBoundingClientRect()
    etqCons.ok = r.width > 0
    etqCons.rx = r.left
    etqCons.ry = r.top + r.height / 2
  }
  avanzarT()
  const t = T()
  actualizarDom(t, (performance.now() - t0) / 1000)
  fijar?.(t)
}
calcularAnclas()
gsap.ticker.add(tick)
if (reduce) window.addEventListener('scroll', tick, { passive: true })
const recalcular = () => {
  calcularAnclas()
  ScrollTrigger.refresh()
}
window.addEventListener('load', recalcular)

// Discografía: las 14 portadas SVG y su CSS se cargan cuando la sección se acerca (o al saltar a ella desde el menú)
const hueco = $('#discos-estante')
const huecoIa = $('#ia-estante')
let discosP: Promise<void> | null = null
function cargarDiscos(): Promise<void> {
  discosP ??= Promise.all([import('./discos/discos'), contenidoActual()])
    .then(([{ montarDiscos, montarIa }, c]) => {
      const nuevaIa = montarIa(huecoIa, c.discografia)
      if (montarDiscos(hueco, c.discografia) || nuevaIa) recalcular()
      if (!reduce) void import('./puentes').then((m) => m.montarPuentes())
    })
    .catch(() => {
      discosP = null
      void contenidoActual().then((c) => (hueco.textContent = c.ui.noDiscos))
    })
  return discosP
}
async function irADisco(id: string) {
  cerrarMenu()
  await cargarDiscos()
  calcularAnclas()
  await new Promise((r) => requestAnimationFrame(() => r(null)))
  const li = document.getElementById(id)
  if (!li) return
  const r = li.getBoundingClientRect()
  const y = Math.max(0, r.top + window.scrollY - Math.max(96, (window.innerHeight - r.height) / 2))
  irA(y)
  if (!li.classList.contains('dg-girado')) li.querySelector<HTMLButtonElement>('.dg-girar')?.click()
}
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (es) => {
      if (!es.some((x) => x.isIntersecting)) return
      io.disconnect()
      void cargarDiscos()
    },
    { rootMargin: '1400px 0px' },
  )
  io.observe($('#ia'))
  io.observe($('#proyectos'))
} else void cargarDiscos()
window.addEventListener('resize', calcularAnclas)
// si el contenido cambia de alto sin evento de ventana (imágenes diferidas, discografía), las medidas en caché se rehacen
if ('ResizeObserver' in window) {
  let alto = document.body.offsetHeight
  new ResizeObserver(() => {
    if (Math.abs(document.body.offsetHeight - alto) < 1) return
    alto = document.body.offsetHeight
    calcularAnclas()
  }).observe(document.body)
}
document.fonts?.ready.then(calcularAnclas)
mqMovil.addEventListener('change', recalcular)
if (location.hash) window.addEventListener('load', () => irASeccion(location.hash), { once: true })
