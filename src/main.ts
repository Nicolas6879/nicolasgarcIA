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
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!
const $$ = <T extends Element = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)]
if (reduce) document.documentElement.classList.add('quieto')
if (!soportaWebGL) document.documentElement.classList.add('sin-3d')

// ---------------------------------------------------------------------------------------------------------------
// Scroll suave (no en táctil ni con movimiento reducido)
// ---------------------------------------------------------------------------------------------------------------
const tactil = window.matchMedia('(pointer: coarse)').matches
const lenis = reduce || tactil ? null : new Lenis({ autoRaf: false, lerp: 0.11 })
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
}
/** Marca de tiempo hasta la que el snap no actúa (saltos de menú y de "Ver caso": ya caen en su sitio). */
let sinSnapHasta = 0
const irA = (y: number) => {
  sinSnapHasta = performance.now() + 2000
  if (lenis) lenis.scrollTo(y, { duration: 1.4 })
  else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' })
}

/** Sección en la que se abre cada enlace: el punto donde la escena ya está en su estado (T). */
const META_T: Record<string, number> = { '#inicio': 0, '#trabajo': 1.5, '#web3': 3.6, '#proyectos': 5, '#sobre-mi': 5.5, '#contacto': 6 }
/** Enlaces cuyo destino vive en la discografía (se monta al acercarse): hay que montarla antes de calcular a dónde ir. */
const DE_DISCOS = ['#ia', '#proyectos', '#sobre-mi', '#contacto']
const porId = (id: string) => document.getElementById(id.slice(1))
function irASeccion(id: string, saltar?: HTMLElement): void {
  if (!DE_DISCOS.includes(id) && !porId(id)) return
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
    irA(META_T[id] !== undefined && !reduce ? scrollDeT(META_T[id]) : arriba)
  }
  if (DE_DISCOS.includes(id)) void cargarDiscos().then(() => { calcularAnclas(); ir() })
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
    if (!DE_DISCOS.includes(id) && !porId(id)) return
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
    [arribaDoc($('#proyectos')) - vh * 0.2, 5],
    [arribaDoc($('#sobre-mi')) - vh * 0.2, 5.5],
    [arribaDoc($('#contacto')) - vh * 0.7, 5.75],
    [fin, 6],
  ]
  for (let i = 1; i < lista.length; i++) lista[i][0] = Math.max(lista[i][0], lista[i - 1][0] + 1)
  anclas = lista
  domSucio = true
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
// Scroll guiado: cuando el scroll se detiene cerca de un anclaje, la página se desliza hasta él (una guía, no un bloqueo)
// ---------------------------------------------------------------------------------------------------------------
const SNAP = {
  /** T de cada anclaje: inicio de sección y, en Trabajo y Web3, sus pasos (cabecera, comparador, banda, casos / gossip, votación, consenso). */
  t: [0, 1.5, 2, 2.5, 3, 3.6, 3.85, 4.25, 4.47, 4.8, 5, 5.5, 6],
  /** Distancia máxima al anclaje (fracción del alto de ventana) para que la página se deslice a él. */
  radio: 0.2,
  radioTactil: 0.3,
  /** Silencio (ms) tras el último movimiento antes de decidir. */
  espera: 130,
  esperaTactil: 160,
  duracion: [0.5, 0.8],
}
const easeSnap = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
let snapActivo = false
let dedoAbajo = false
let entradaTeclado = false
let tSnap = 0
let tweenSnap: gsap.core.Tween | null = null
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
function intentarSnap() {
  if (snapActivo) return
  if (dedoAbajo || lenis?.isScrolling) return armarSnap()
  if (snapBloqueado()) return
  const vh = window.innerHeight
  const y = window.scrollY
  let mejor = y
  let dist = Infinity
  for (const t of SNAP.t) {
    const a = Math.round(scrollDeT(t))
    if (Math.abs(a - y) < dist) {
      dist = Math.abs(a - y)
      mejor = a
    }
  }
  const radio = (tactil ? SNAP.radioTactil : SNAP.radio) * vh
  if (dist < 2 || dist > radio) return
  snapActivo = true
  const [dMin, dMax] = SNAP.duracion
  const duracion = dMin + (dMax - dMin) * Math.min(1, dist / radio)
  const fin = () => {
    snapActivo = false
    tweenSnap = null
  }
  if (lenis) lenis.scrollTo(mejor, { duration: duracion, easing: easeSnap, onComplete: fin })
  else {
    const o = { y }
    tweenSnap = gsap.to(o, { y: mejor, duration: duracion, ease: easeSnap, onUpdate: () => window.scrollTo({ top: o.y, behavior: 'instant' }), onComplete: fin })
  }
}
function armarSnap() {
  clearTimeout(tSnap)
  tSnap = window.setTimeout(intentarSnap, tactil ? SNAP.esperaTactil : SNAP.espera)
}
if (!reduce) {
  window.addEventListener('scroll', () => { if (!snapActivo) armarSnap() }, { passive: true })
  // cualquier gesto del usuario cancela el snap en curso y devuelve el control
  const gesto = () => {
    entradaTeclado = false
    cancelarSnap()
  }
  window.addEventListener('wheel', gesto, { passive: true })
  window.addEventListener('pointerdown', gesto, { passive: true })
  window.addEventListener('touchstart', () => { dedoAbajo = true; gesto() }, { passive: true })
  const sueltaDedo = () => { dedoAbajo = false; armarSnap() }
  window.addEventListener('touchend', sueltaDedo, { passive: true })
  window.addEventListener('touchcancel', sueltaDedo, { passive: true })
  window.addEventListener('keydown', (e) => {
    if (!['Tab', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) return
    entradaTeclado = true
    cancelarSnap()
  })
}

/** Con movimiento reducido: estado final estático del tramo que ocupa la pantalla (en Trabajo, el portátil cerrado y quieto arriba a la derecha: nada despiezado que se cruce con el texto al desplazarse; en la discografía, fuera de cuadro). */
const tReducido = (): number => {
  const ref = window.innerHeight * 0.5
  const ids: [string, number][] = [['#inicio', 1], ['#trabajo', 1.5], ['#web3', 4.45], ['.web3-mas', 4.8], ['#proyectos', 5.2], ['#sobre-mi', 5.6], ['#contacto', 6]]
  let t = 1
  for (const [s, v] of ids) if ($(s).getBoundingClientRect().top <= ref) t = v
  // en celular el portátil fijo quedaría tapado por las tarjetas y solo asomarían trozos: se oculta pasado el encabezado de Trabajo
  document.documentElement.classList.toggle('sin-portatil', esMovil() && t === 1.5 && $('.comparar-bloque').getBoundingClientRect().top <= ref)
  return t
}
let tSuave = 0
const T = () => (reduce ? tReducido() : tSuave)
const avanzarT = () => {
  const meta = tDeScroll(window.scrollY)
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

// Mundos: cada sección trae su tono; el borde superior de la sección es la línea del barrido
const MUNDOS: [string, string][] = [
  ['#inicio', '#161b26'],
  ['#trabajo', '#11161f'],
  ['#web3', '#0b0e15'],
  ['.web3-mas', '#0b0e15'],
  ['#proyectos', '#15101e'],
  ['#sobre-mi', '#14191c'],
  ['#contacto', '#161b26'],
]
const secMundo = MUNDOS.map(([s, c]) => ({ el: $(s), c }))
const pintarMundo = () => {
  const vh = window.innerHeight
  let base = MUNDOS[0][1]
  let borde = -1
  let nuevo = base
  for (let i = 0; i < secMundo.length; i++) {
    const top = secMundo[i].el.getBoundingClientRect().top
    if (top <= 0) base = secMundo[i].c
    else if (top < vh && secMundo[i].c !== base && borde < 0) {
      borde = top
      nuevo = secMundo[i].c
    }
  }
  raiz.style.setProperty('--fondo', base)
  if (borde >= 0) {
    ola.style.top = `${borde}px`
    ola.style.setProperty('--ola', nuevo)
    ola.style.setProperty('--ola-brillo', String(Math.min(1, (vh - borde) / (vh * 0.12), borde / (vh * 0.12))))
  } else ola.style.top = '100%'
}

// Digitalización: hojas que salen de la pila y se vuelven filas
const pila = $('.pila')
const vuelan = $$<HTMLElement>('.pila .vuela')
const filas = $$<HTMLElement>('.filas li')
const pintarDigitaliza = () => {
  const vh = window.innerHeight
  const r = $('.digitaliza').getBoundingClientRect()
  if (r.bottom < -100 || r.top > vh + 100) return
  const p = reduce ? 1 : lin(vh * 0.9, vh * 0.15, r.top + r.height * 0.25)
  const rp = pila.getBoundingClientRect()
  const ox = rp.left + rp.width * 0.51
  const oy = rp.top + rp.height * 0.36 + rp.width * 0.153
  vuelan.forEach((v, i) => {
    const f = reduce ? 1 : clamp(p * 1.5 - i * 0.16)
    const rf = filas[i].getBoundingClientRect()
    const dx = (rf.left + rf.width / 2 - ox) * f
    const dy = (rf.top + rf.height / 2 - oy) * f - Math.sin(f * Math.PI) * 60
    v.style.opacity = String(Math.min(suave(0, 0.08, f), 1 - suave(0.82, 0.96, f)))
    v.style.transform = `translate(${dx}px, ${dy}px) rotate(${(1 - f) * (i % 2 ? 14 : -10) + f * 60}deg) scale(${1 - f * 0.55})`
    // las filas se ven como huecos tenues desde el principio (así la tarjeta no se ve vacía) y se llenan al llegar la hoja
    const fr = suave(0.84, 1, f)
    filas[i].style.opacity = String(0.22 + 0.78 * fr)
    filas[i].style.transform = `translateX(${(1 - fr) * 14}px)`
  })
}

let ultimoT = -1
let domSucio = true
let ultimoY = -1
const actualizarDom = (t: number, tiempo: number) => {
  const y = window.scrollY
  const vh = window.innerHeight
  // sin cambios de T ni de scroll solo hay que repintar lo que se mueve con el tiempo (objetos del inicio, polaroids de Sobre mí)
  if (!domSucio && Math.abs(t - ultimoT) < 1e-4 && y === ultimoY) {
    const rs = sobreMi.getBoundingClientRect()
    if (reduce || (t >= 1.3 && !(rs.top < vh && rs.bottom > 0))) return
  }
  domSucio = false
  ultimoT = t
  ultimoY = y
  // contador del inicio
  const c = suave(0.84, 0.95, t) * (1 - suave(1.06, 1.25, t))
  contador.style.opacity = String(c)
  contador.style.transform = `translateY(${(1 - suave(0.84, 0.92, t)) * 18}px)`
  const n = Math.round(3100 * suave(0.84, 0.96, t))
  cifra.textContent = `${n.toLocaleString(idiomaActual() === 'es' ? 'es-CO' : 'en-US')}${n >= 3100 ? '+' : ''}`
  pista.style.opacity = String(1 - suave(0.02, 0.07, t))
  // la discografía resalta "IA" mientras el estante Lado B cruza la mitad de la pantalla, y "Proyectos" el resto
  const ia = document.getElementById('ia')?.getBoundingClientRect()
  const enIa = !!ia && ia.top <= vh * 0.45 && ia.bottom > vh * 0.45
  const activo = t < 1.25 ? 'inicio' : t < 3.3 ? 'trabajo' : t < 4.95 ? 'web3' : t < 5.5 ? (enIa ? 'ia' : 'proyectos') : t < 5.75 ? 'sobre-mi' : 'contacto'
  seccionActiva = activo
  for (const a of enlaces) {
    if (a.getAttribute('href') === `#${activo}`) a.setAttribute('aria-current', 'true')
    else a.removeAttribute('aria-current')
  }
  pintarMundo()
  // palabras gigantes
  const scan = lin(0.08, 0.5, t)
  palabra.hero.style.setProperty('--scan', `${(scan * 100).toFixed(2)}%`)
  palabra.hero.style.opacity = String(1 - suave(1.0, 1.2, t))
  palabra.hero.style.transform = `translateY(${-t * 4}vh)`
  palabra.trabajo.style.opacity = String(suave(1.12, 1.4, t) * (1 - suave(3.1, 3.4, t)))
  palabra.trabajo.style.transform = `translateY(${(2.2 - t) * 16}vh)`
  palabra.web3.style.opacity = String(suave(3.3, 3.55, t) * (1 - suave(4.55, 4.8, t)))
  palabra.web3.style.transform = `translateY(${(4 - t) * 10}vh)`
  palabra.discos.style.opacity = String(suave(4.86, 5.08, t) * (1 - suave(5.2, 5.42, t)))
  palabra.discos.style.transform = `translateY(${(5.25 - t) * 12}vh)`
  palabra.nico.style.opacity = String(suave(5.45, 5.6, t) * (1 - suave(5.66, 5.75, t)))
  palabra.nico.style.transform = `translateY(${(5.6 - t) * 14}vh)`
  // objetos sueltos del inicio: suben a distinta velocidad (los de adelante, más rápido); fuera del inicio no se pintan
  for (const a of ambienteHero) a.style.visibility = t < 1.3 ? '' : 'hidden'
  if (t < 1.3) {
    for (const a of ambHero) {
      const flot = reduce ? 0 : Math.sin(tiempo * 0.6 + a.fase) * 6
      const ty = reduce ? 0 : -t * a.prof * 42
      a.el.style.transform = `translateY(calc(${ty}vh + ${flot}px)) rotate(${a.giro + (reduce ? 0 : t * a.prof * 14)}deg)`
    }
  }
  // fichas de app en Trabajo
  const rt = trabajo.getBoundingClientRect()
  if (rt.top < vh && rt.bottom > 0 && !reduce) for (const f of fichas) f.el.style.transform = `translateY(${rt.top * f.vel * 0.35}px)`
  // Sobre mí: las polaroids flotan con un parallax suave (cada una a su velocidad) y una oscilación leve
  const rs = sobreMi.getBoundingClientRect()
  if (rs.top < vh && rs.bottom > 0 && !reduce) {
    for (const p of polas) {
      const dy = (rs.top - vh * 0.3) * p.vel * 0.06 + Math.sin(tiempo * 0.7 + p.fase) * 5
      p.el.style.setProperty('--py', `${dy.toFixed(1)}px`)
    }
  }
  pintarDigitaliza()
  // Web3: introducción y pasos
  intro3.style.opacity = String(reduce ? 1 : suave(3.3, 3.55, t) * (1 - suave(4.55, 4.75, t)))
  const w = t - 3.5
  const fase = w < 0.6 ? 0 : w < 0.9 ? 1 : 2
  pasos.forEach((li, i) => {
    li.classList.toggle('activo', i === fase && w > 0.02)
    li.classList.toggle('hecho', i < fase)
  })
}

// Etiquetas del hashgraph: la escena entrega dónde caen en pantalla
const etqs = Object.fromEntries($$('.etq-hg').map((e) => [e.dataset.e!, e])) as Record<'gossip' | 'voto' | 'consenso', HTMLElement>
const tsCons = $('.etq-cons .ts')
let eventosEnOrden = ''
const ponerEtiquetas = (e: Etiquetas) => {
  const vis = reduce ? 1 : suave(3.5, 3.6, ultimoT) * (1 - suave(4.5, 4.62, ultimoT))
  tsCons.textContent = esMovil() ? e.consenso.hora : `${e.consenso.hora} · ${e.consenso.eventos} ${eventosEnOrden}`
  for (const k of ['gossip', 'voto', 'consenso'] as const) {
    const el = etqs[k]
    const o = e[k].o * vis
    el.style.opacity = o.toFixed(3)
    if (o > 0.001) {
      // sin salirse de la ventana
      let x = Math.min(e[k].x + 12, window.innerWidth - el.offsetWidth - 10)
      let y = e[k].y - 12
      // en celular las tres etiquetas van en una franja libre bajo el portátil, centradas, para no tapar el grafo
      if (esMovil()) {
        x = (window.innerWidth - el.offsetWidth) / 2
        y = window.innerHeight * 0.585
      }
      el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`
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
          tarjeta: () => tarjetaExp.getBoundingClientRect(),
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
let discosP: Promise<void> | null = null
function cargarDiscos(): Promise<void> {
  discosP ??= Promise.all([import('./discos/discos'), contenidoActual()])
    .then(([{ montarDiscos }, c]) => {
      if (montarDiscos(hueco, c.discografia)) recalcular()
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
  io.observe($('#proyectos'))
} else void cargarDiscos()
window.addEventListener('resize', calcularAnclas)
document.fonts?.ready.then(calcularAnclas)
mqMovil.addEventListener('change', recalcular)
if (location.hash) window.addEventListener('load', () => irASeccion(location.hash), { once: true })
