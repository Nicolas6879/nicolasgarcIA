// Puentes entre secciones: un objeto de una sección se vuelve el objeto de la siguiente.
// Todo es función pura de la posición de scroll (las posiciones salen de la caché de medidas.ts, sin leer el layout en cada tick), así que al subir se invierte solo.
//  1) Logros (justo antes de la discografía) → Discografía: el sello de la tarjeta "1.er puesto" se vuelve la etiqueta de un vinilo y luego la insignia "NG".
//  2) Discografía → Sobre mí: la última carátula se voltea y aterriza sobre la polaroid principal.
//  3) Hashgraph → Proyectos Web3: la línea del consenso (con su marca de tiempo) viaja y queda como el filo superior de las tarjetas (firmadas en cadena).
//  4) Las polaroides se revelan: la que aterriza se revela en vuelo; las demás, una tras otra al entrar.
import gsap from 'gsap'
import './estilos/puentes.css'
import { caja, centro, etqCons as etqPos, py, version, vista } from './medidas'

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const suave = (x: number) => x * x * (3 - 2 * x)
const lerp = (a: number, b: number, k: number) => a + (b - a) * k

function el(clase: string, html = ''): HTMLElement {
  const e = document.createElement('div')
  e.className = clase
  e.setAttribute('aria-hidden', 'true')
  e.innerHTML = html
  document.body.appendChild(e)
  return e
}

/** Anillo de tinta + monograma "NG" (igual que .disc-logo, pero con aspecto de sello). */
const SELLO = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor"><circle cx="50" cy="50" r="46" stroke-width="5"/><circle cx="50" cy="50" r="38" stroke-width="1.6" stroke-dasharray="3 2.4"/><text x="50" y="62" text-anchor="middle" font-family="ui-monospace,Consolas,monospace" font-weight="800" font-size="34" fill="currentColor" stroke="none">NG</text></svg>`

/** Surcos concéntricos del vinilo (viewBox 0..100, el centro lo tapa la etiqueta). */
function surcos(): string {
  let c = ''
  for (let i = 0; i < 28; i++) {
    const r = 17 + (i * 31) / 27
    c += `<circle cx="50" cy="50" r="${r.toFixed(2)}" stroke-opacity="${i % 5 === 0 ? 0.16 : 0.1}"/>`
  }
  return `<svg viewBox="0 0 100 100" fill="none" stroke="#fff" stroke-width="0.28">${c}</svg>`
}

/** Clona el SVG de la portada renombrando sus ids (y las referencias) para no duplicarlos en el documento. */
function clonarSinIds(n: HTMLElement): HTMLElement {
  const c = n.cloneNode(true) as HTMLElement
  c.removeAttribute('id')
  c.querySelectorAll('button').forEach((b) => b.remove())
  c.querySelectorAll('[id]').forEach((x) => {
    if (x instanceof SVGElement) return
    x.removeAttribute('id')
  })
  c.querySelectorAll('svg').forEach((s) => {
    s.innerHTML = s.innerHTML.replace(/(\bid="|url\(#|href="#)([^"')]+)/g, '$1$2-pt')
    s.removeAttribute('role')
  })
  return c
}

/** Filtro de una foto sin revelar (d=0) a revelada (d=1 → ninguno). */
function filtroRevelado(d: number): string {
  if (d >= 1) return 'none'
  const k = 1 - d
  // sin blur(): un desenfoque animado sobre la foto cuesta un repintado grande por fotograma y casi no se nota a 0.6 px
  return `grayscale(${k.toFixed(2)}) sepia(${(0.35 * k).toFixed(2)}) brightness(${(1 + 0.55 * k).toFixed(2)}) contrast(${(1 - 0.45 * k).toFixed(2)})`
}

/** Muestra u oculta un objeto fijo; solo mientras está activo se le pide su propia capa (will-change). */
function vis(e: HTMLElement, si: boolean): void {
  const v = si ? 'visible' : 'hidden'
  if (e.style.visibility === v) return
  e.style.visibility = v
  e.style.willChange = si ? 'transform, opacity' : ''
}

export function montarPuentes(): void {
  const q = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)
  const ctf = q('#logro-ctf')
  const proy = q('#proyectos')
  const cab = q('.disc-cab')
  const logo = q('.disc-logo')
  if (!ctf || !proy || !cab || !logo || document.body.dataset.puentes) return
  document.body.dataset.puentes = '1'

  // ---------- Puente 1 ----------
  const vinilo = el('pt-vinilo', `${surcos()}<div class="pt-brillo"></div>`)
  const sello = el('pt-sello', SELLO)
  // anillo de tinta: se expande y se desvanece cuando el sello "golpea" la tarjeta
  const tinta = el('pt-tinta')
  let visible1 = false
  const ocultar1 = () => {
    if (!visible1) return
    visible1 = false
    vis(vinilo, false)
    vis(sello, false)
    vis(tinta, false)
    logo.style.opacity = ''
  }
  let laEl: HTMLElement | null = null
  let tamSello = 112
  let versionTam = -1

  function puente1(vw: number, vh: number): void {
    const y = vista.y
    const movil = vw < 860
    const rc = caja(ctf!)
    const rcTop = rc.top - y
    const rpTop = caja(proy!).top - y
    laEl ??= document.getElementById('lado-a')
    // el golpe termina antes del reposo de Logros (sección a 0.2·vh deja la tarjeta del 1.º hacia 0.54·vh): quieto, el sello ya está puesto
    const pa = suave(clamp((vh * 0.95 - rcTop) / (vh * 0.35)))
    const pb = suave(clamp((vh * 1.0 - rpTop) / (vh * 0.9)))
    // sin estante aún (carga diferida) se usa la parte baja de la cabecera como referencia
    const pc = laEl ? suave(clamp((vh * 0.6 - (caja(laEl).top - y)) / (vh * 0.5))) : 0
    if (pa <= 0 || pc >= 1 || (pb <= 0 && rc.bottom - y < -80)) return ocultar1()
    visible1 = true

    const rcab = caja(cab!)
    const rlogo = caja(logo!)
    const cabTop = rcab.top - y
    const D = movil ? 260 : 520
    // en móvil no hay vinilo (taparía el título): el sello solo reposa junto a la línea de la etiqueta, a la derecha
    const cx = movil ? vw - 54 : vw * 0.72
    const cy = movil ? cabTop + 8 : cabTop + rcab.height / 2

    // sello: pegado a la esquina de la tarjeta → centro del vinilo → insignia
    if (versionTam !== version) {
      versionTam = version
      tamSello = sello.offsetWidth || 112
    }
    const tam = tamSello
    // al lado de la tarjeta, sin quedar medio tapado por ella
    const ax = Math.min(rc.right + tam / 2 + 10, vw - tam / 2 - 6)
    const ay = rcTop + 34
    let x = lerp(ax, cx, pb)
    let yy = lerp(ay, cy, pb)
    x = lerp(x, rlogo.left + rlogo.width / 2, pc)
    yy = lerp(yy, rlogo.top - y + rlogo.height / 2, pc)
    const etq = movil ? 0.9 : 130 / tam
    const esc = lerp(lerp(1.5 - 0.5 * pa, etq, pb), rlogo.width / tam, pc)
    const rot = lerp(lerp(-18, -8, pa), 0, pb)
    vis(sello, true)
    sello.style.opacity = String(0.9 * pa * (1 - pc * pc))
    // aplastamiento breve al caer: ×0.92 hacia pa≈0.9 y de vuelta a 1 en pa=1
    const aplast = pa < 0.8 ? 1 : pa < 0.9 ? lerp(1, 0.92, (pa - 0.8) / 0.1) : lerp(0.92, 1, (pa - 0.9) / 0.1)
    sello.style.transform = `translate3d(${(x - tam / 2).toFixed(1)}px,${(yy - tam / 2).toFixed(1)}px,0) rotate(${rot.toFixed(1)}deg) scale(${(esc * aplast).toFixed(3)})`
    // anillo de tinta: pa 0.8→1 escala 1→1.9 y opacidad 0.55→0 (solo mientras el sello aún está sobre la tarjeta)
    const q = clamp((pa - 0.8) / 0.2)
    const ro = pa > 0.8 && pb <= 0 ? 0.55 * (1 - q) * clamp((pa - 0.8) / 0.03) : 0
    vis(tinta, ro > 0.005)
    if (ro > 0.005) {
      tinta.style.opacity = ro.toFixed(3)
      tinta.style.transform = `translate3d(${(x - tam / 2).toFixed(1)}px,${(yy - tam / 2).toFixed(1)}px,0) scale(${(esc * lerp(1, 1.9, q)).toFixed(3)})`
    }
    sello.classList.toggle('pt-sobre', pb > 0)

    // vinilo: nace alrededor de la etiqueta, gira con el scroll y se encoge al llegar a los estantes
    const s = Math.max(0.0001, pb * (1 - pc))
    vis(vinilo, pb > 0 && !movil)
    if (pb > 0 && !movil) {
      vinilo.style.opacity = String((movil ? 0.55 : 0.9) * (1 - pc))
      vinilo.style.transform = `translate3d(${(cx - D / 2).toFixed(1)}px,${(cy - D / 2).toFixed(1)}px,0) rotate(${(y * 0.25).toFixed(1)}deg) scale(${((s * D) / 520).toFixed(3)})`
    }

    // la insignia real aparece cuando el sello llega (fundido cruzado)
    logo!.style.opacity = String(clamp((pc - 0.55) / 0.45))
  }

  // ---------- Puente 2 ----------
  const volteo = el('pt-volteo')
  // sombra pre-difuminada (box-shadow estático): en vuelo solo cambian su opacidad y su transform, sin repintar nada
  const sombra = document.createElement('div')
  sombra.className = 'pt-sombra'
  let origen: HTMLElement | null = null
  let destino: HTMLElement | null = null
  let cuerpo: HTMLElement | null = null
  let W = 0
  let H = 0
  let estado: 'antes' | 'vuelo' | 'despues' = 'antes'
  const sobreMi = document.getElementById('sobre-mi')

  /** Prepara las caras: frente = clon de la última carátula; dorso = clon de la polaroid más destacada. */
  function preparar(): boolean {
    const fila = document.querySelectorAll<HTMLElement>('#sencillos .dg-disco')
    const caja = fila[fila.length - 1]?.querySelector<HTMLElement>('.dg-caja')
    const frente = caja?.querySelector<HTMLElement>('.dg-frente')
    // polaroid principal: la de mayor z-index (la central, adelantada) y, a igualdad, la de mayor área
    const polas = [...document.querySelectorAll<HTMLElement>('#sobre-mi .polaroides .pola')]
    const dest = polas.sort((a, b) => {
      const za = Number.parseInt(getComputedStyle(a).zIndex) || 0
      const zb = Number.parseInt(getComputedStyle(b).zIndex) || 0
      return zb - za || b.offsetWidth * b.offsetHeight - a.offsetWidth * a.offsetHeight
    })[0]
    if (!caja || !frente || !dest) return false
    origen = caja
    destino = dest
    W = dest.offsetWidth
    H = dest.offsetHeight
    volteo.innerHTML = ''
    volteo.appendChild(sombra)
    cuerpo = document.createElement('div')
    cuerpo.className = 'pt-cuerpo'
    const f = document.createElement('div')
    f.className = 'pt-cara pt-frente'
    f.style.top = `${((H - W) / 2).toFixed(1)}px`
    f.appendChild(clonarSinIds(frente))
    const d = document.createElement('div')
    d.className = 'pt-cara pt-dorso'
    d.appendChild(clonarSinIds(dest))
    cuerpo.append(f, d)
    volteo.appendChild(cuerpo)
    imgDorso = d.querySelector('img')
    revDorso = -1
    volteo.style.width = `${W}px`
    volteo.style.height = `${H}px`
    return true
  }
  let imgDorso: HTMLElement | null = null
  let revDorso = -1
  const mostrar = (e: HTMLElement | null, si: boolean) => {
    if (e) e.style.visibility = si ? '' : 'hidden'
  }
  const reposo = (nuevo: typeof estado) => {
    if (estado === nuevo) return
    estado = nuevo
    vis(volteo, false)
    mostrar(origen, nuevo !== 'despues')
    mostrar(destino, nuevo !== 'antes')
  }

  let versionW = -1
  function puente2(vh: number): void {
    const y = vista.y
    // el ancho de la polaroid solo cambia con el layout: se comprueba cuando se descartan las medidas
    let cambio = !origen?.isConnected || !destino?.isConnected
    if (!cambio && versionW !== version) {
      versionW = version
      cambio = Math.abs(W - destino!.offsetWidth) > 1
    }
    if (cambio) {
      mostrar(origen, true)
      mostrar(destino, true)
      if (!preparar()) return
      versionW = version
    }
    if (!origen || !destino || !cuerpo) return
    const ro = caja(origen)
    const cd = centro(destino)
    const oc = ro.top - y + ro.height / 2
    // la polaroid se mueve con su parallax (--py): su centro es el de layout más el desplazamiento actual
    const dcy = cd.cy + (py.get(destino) ?? 0) - y
    // p: 0 cuando el centro de la carátula cruza 0.72·vh; 1 cuando el borde superior de Sobre mí llega a 0.32·vh.
    // Termina antes del anclaje del scroll guiado (Sobre mí a 0.2·vh): si la página se detiene ahí, la polaroid ya aterrizó.
    const a = vh * 0.72 - oc
    const b = (sobreMi ? caja(sobreMi).top - y : dcy - cd.h / 2) - vh * 0.32
    const total = a + b
    const p = total <= 1 ? (a > 0 ? 1 : 0) : clamp(a / total)
    if (p <= 0) return reposo('antes')
    if (p >= 1) return reposo('despues')
    if (estado !== 'vuelo') {
      estado = 'vuelo'
      mostrar(origen, false)
      mostrar(destino, false)
      vis(volteo, true)
    }
    const e = suave(p)
    const x = lerp(ro.left + ro.width / 2, cd.cx, e)
    const yy = lerp(oc, dcy, e)
    const s0 = ro.width / W
    const k = lerp(s0, 1, e) * (1 + 0.15 * Math.sin(Math.PI * p))
    // la polaroid tiene su giro en --r (p. ej. "-3deg")
    const rz = lerp(0, Number.parseFloat(destino.style.getPropertyValue('--r')) || 0, e)
    // sombra suave bajo la carta en vuelo, más fuerte a mitad de camino; sigue la silueta (cuadrada → polaroid) y se afina al girar de canto
    const sb = Math.sin(Math.PI * p)
    const canto = Math.max(0.02, Math.abs(Math.cos(Math.PI * e)))
    sombra.style.opacity = (0.3 + 0.45 * sb).toFixed(2)
    sombra.style.transform = `rotate(${rz.toFixed(2)}deg) scale(${(k * canto).toFixed(4)}, ${(k * lerp(W / H, 1, e)).toFixed(4)})`
    volteo.style.transform = `translate3d(${(x - W / 2).toFixed(1)}px,${(yy - H / 2).toFixed(1)}px,0)`
    // el dorso nace sin revelar y se revela sobre todo en la mayor parte del vuelo (p 0.35→1)
    const dd = Math.round(suave(clamp((p - 0.35) / 0.65)) * 100) / 100
    if (dd !== revDorso && imgDorso) {
      revDorso = dd
      imgDorso.style.filter = filtroRevelado(dd)
    }
    cuerpo.style.transform = `rotateZ(${rz.toFixed(2)}deg) rotateY(${(180 * e).toFixed(1)}deg) scale(${k.toFixed(4)})`
  }

  // ---------- Puente 3 ----------
  const lista = q('.web3-mas ul.proy3')
  const tsEtq = q('.etq-cons .ts')
  const consenso = el('pt-consenso', '<span class="pt-ts"></span><i class="pt-lin pt-cian"></i><i class="pt-lin pt-naranja"></i>')
  const tsPt = consenso.querySelector<HTMLElement>('.pt-ts')!
  const linCian = consenso.querySelector<HTMLElement>('.pt-cian')!
  const linNaranja = consenso.querySelector<HTMLElement>('.pt-naranja')!
  let ultEtq: { x: number; y: number } | null = null
  let anchoLista = 0
  let visible3 = false
  let firmada = false
  let textoTs = ''
  const ocultar3 = () => {
    if (!visible3) return
    visible3 = false
    vis(consenso, false)
    vis(linCian, false)
    vis(linNaranja, false)
  }

  function puente3(vw: number, vh: number): void {
    if (!lista) return
    const yv = vista.y
    // última posición conocida de la etiqueta mientras se veía (main la mide al empezar el fotograma)
    if (etqPos.o > 0.3 && etqPos.ok) ultEtq = { x: etqPos.rx, y: etqPos.ry }
    const rl = caja(lista)
    const rlTop = rl.top - yv
    const p = clamp((vh * 1.3 - rlTop) / (vh * 0.68))
    const f = p >= 1
    if (f !== firmada) {
      firmada = f
      lista.classList.toggle('pt-firmada', f)
    }
    if (p <= 0 || f) return ocultar3()
    if (rl.width < 1) return ocultar3()
    // el elemento tiene el ancho de la lista; en el origen se encoge con scaleX (sin tocar el layout por frame)
    if (Math.abs(anchoLista - rl.width) > 0.5) {
      anchoLista = rl.width
      consenso.style.width = `${rl.width.toFixed(1)}px`
    }
    const t = (tsEtq?.textContent ?? '').trim()
    if (t) textoTs = t.split(' · ')[0]
    if (tsPt.textContent !== textoTs) tsPt.textContent = textoTs
    const x0 = ultEtq?.x ?? vw * 0.5
    const y0 = ultEtq?.y ?? vh * 0.5
    const w0 = Math.min(220, rl.width)
    const e = suave(p)
    const x = lerp(x0, rl.left, e)
    const y = lerp(y0, rlTop - 10, e)
    const sx = lerp(w0 / rl.width, 1, e)
    if (!visible3) {
      visible3 = true
      vis(consenso, true)
      vis(linCian, true)
      vis(linNaranja, true)
    }
    // 85 % de opacidad: se mantiene por encima del texto de las tarjetas pero sin taparlo
    consenso.style.opacity = String((0.85 * clamp(p / 0.08)).toFixed(3))
    consenso.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`
    linCian.style.transform = linNaranja.style.transform = `scaleX(${sx.toFixed(4)})`
    linCian.style.opacity = String(1 - e)
    linNaranja.style.opacity = String(e)
    tsPt.style.opacity = String(1 - clamp((p - 0.5) / 0.4))
  }

  // ---------- Puente 4 ----------
  const revelados = new Map<HTMLElement, number>()
  let polasRev: HTMLElement[] | null = null
  function puente4(vh: number): void {
    if (!sobreMi) return
    const y = vista.y
    const top = caja(sobreMi).top - y
    const lejos = top > vh * 1.6
    // en móvil las polaroides quedan más abajo (≈0.7·vh con Sobre mí en su anclaje): ventana más corta y más baja para que ahí ya estén reveladas
    const [ini, tam] = vista.vw < 860 ? [1.0, 0.2] : [0.95, 0.55]
    polasRev ??= [...sobreMi.querySelectorAll<HTMLElement>('.polaroides .pola')]
    polasRev.forEach((pola, i) => {
      if (pola === destino) return // la principal se revela durante el vuelo del puente 2
      const img = pola.querySelector<HTMLElement>('img')
      if (!img) return
      const c = centro(pola)
      const d = lejos ? 0 : Math.round(clamp((vh * ini - (c.cy + (py.get(pola) ?? 0) - c.h / 2 - y)) / (vh * tam) - 0.12 * i) * 100) / 100
      if (revelados.get(pola) === d || (lejos && !revelados.has(pola))) return
      revelados.set(pola, d)
      img.style.filter = filtroRevelado(d)
    })
  }

  function tick(): void {
    // main ya leyó scroll y ventana en este fotograma (su tick va antes en el ticker): aquí no se lee el layout
    const { vw, vh } = vista
    puente1(vw, vh)
    puente2(vh)
    puente3(vw, vh)
    puente4(vh)
  }
  gsap.ticker.add(tick)
}
