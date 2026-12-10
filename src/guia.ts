// Retén del scroll guiado (escritorio, rueda y trackpad vía Lenis).
// Idea: al llegar a un anclaje la página se para ("medio se bloquea"); para pasar al siguiente hay que empujar con
// intención (un gesto de dedo largo o dos muescas de rueda). La inercia del trackpad nunca empuja: se traga.
import type Lenis from 'lenis'

export type Anclaje = { y: number; imana: boolean; lectura: boolean }

/** Parámetros del retén (px, ms y s). */
export const RETEN = {
  /** Distancia (px) mínima al anclaje para contar como "aún no llegó". */
  margen: 2,
  /** Duraciones (s): parada al llegar, vuelta con resorte y paso al siguiente anclaje. */
  // Muy sutil: una pausa corta y un empujón pequeño ya lo pasa (antes: parada 0.55 → 0.35 s, goma min(56, ·0.22) → min(36, ·0.15), dedo 280 → 190 px)
  paradaS: 0.18,
  resorteS: 0.35,
  pasoS: 0.8,
  /** El paso solo se anima si el siguiente anclaje está a esta distancia (en pantallas) o menos; si no, scroll libre. */
  // 0 = nunca salta solo al siguiente anclaje: al soltarse, el scroll sigue libre (el salto forzado se sentía pesado)
  pasoMaxPantallas: 0,
  /** Goma: desplazamiento visual = min(gomaMaxPx, empuje * gomaFactor). */
  gomaMaxPx: 14,
  gomaFactor: 0.08,
  /** Para soltarse: empuje (px) acumulado en un mismo gesto de dedo, o muescas de rueda en un mismo grupo. */
  umbralDedoPx: 70,
  umbralMuescas: 1,
  /** Hueco (ms) sin eventos que cierra un gesto de dedo; el de la rueda es más largo. */
  huecoDedoMs: 120,
  huecoMuescaMs: 450,
  /** Muesca de rueda: delta mínimo y múltiplo exacto (100 o 120); el primero exige un hueco previo. */
  muescaMinPx: 100,
  muescaAntesMs: 40,
  /** Dedo nuevo sobre la cola de inercia: el delta sube a más de `subidaFactor`x el anterior y pasa de `subidaMinPx`. */
  subidaFactor: 2,
  subidaMinPx: 6,
  /** Inercia sin cero previo: este número de caídas seguidas con razón entre `decaeMin` y `decaeMax`. */
  caidasInercia: 4,
  decaeMin: 0.78,
  decaeMax: 0.97,
  /** Deltas de este tamaño o menos se tratan como ruido (no sueltan por cambio de sentido). */
  ruidoPx: 3,
  /** Si la página se aleja tanto del anclaje retenido (barra, teclado, salto), el retén se suelta. */
  desvioMaxPx: 70,
}

const easeParada = (x: number) => 1 - Math.pow(1 - x, 3)
const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
/** Salida con un pequeño rebote: la vuelta al anclaje se siente como resorte. */
const easeResorte = (x: number) => {
  const c1 = 1.2
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2)
}

type Fase = 'dedo' | 'inercia'
type Clase = { fase: Fase; nuevo: boolean; muesca: boolean; fin: boolean }
type Retenido = { y: number; dir: number; acum: number; muescas: number }
type DatosRueda = { deltaX: number; deltaY: number; event: Event }

export type DepsReten = {
  lenis: Lenis
  anclajes: () => Anclaje[]
  /** Hay algo que debe dejar el scroll en paz (lightbox, menú, nicOS, teclado, foco en carrusel, saltos de navegación). */
  bloqueado: () => boolean
  /** Se llama en cada rueda, antes de decidir (cancela el imán en curso). */
  alGesto: () => void
}

export type Reten = {
  /** Filtro para `virtualScroll` de Lenis: false = el evento se traga. */
  filtro: (d: DatosRueda) => boolean
  /** Suelta el retén (saltos de navegación, teclado). */
  soltar: () => void
  /** Retiene en un anclaje al que llegó otro mecanismo (el imán). */
  retenerEn: (y: number, dir: number) => void
}

export function crearReten({ lenis, anclajes, bloqueado, alGesto }: DepsReten): Reten {
  const R = RETEN
  let retenido: Retenido | null = null
  /** El gesto en curso ya no empuja (llegó, dio paso o terminó): hasta que empiece un dedo nuevo. */
  let gastado = false
  /** No se cuentan empujes mientras corre una animación propia (parada, resorte, paso). */
  let animandoHasta = 0
  let temporizadorFin = 0
  // estado del clasificador de eventos
  let fase: Fase = 'dedo'
  let ultimoT = 0
  let ultimoAbs = 0
  let trasCero = false
  let caidas = 0
  let enMuesca = false

  /** Clasifica la rueda como dedo o inercia (trackpad) o como muesca (mouse, cuenta como dedo). */
  function clasificar(dy: number, t: number): Clase {
    const abs = Math.abs(dy)
    const hueco = t - ultimoT
    const faseAntes = fase
    const muescaAntes = enMuesca
    const prevAbs = ultimoAbs
    ultimoT = t
    ultimoAbs = abs
    if (dy === 0) {
      // levantar los dedos: lo que siga es inercia
      fase = 'inercia'
      trasCero = true
      caidas = 0
      enMuesca = false
      return { fase, nuevo: false, muesca: false, fin: faseAntes === 'dedo' }
    }
    const muesca = abs >= R.muescaMinPx && (abs % 100 === 0 || abs % 120 === 0) && (muescaAntes || hueco > R.muescaAntesMs)
    enMuesca = muesca
    if (muesca) {
      fase = 'dedo'
      trasCero = false
      caidas = 0
      return { fase, nuevo: !muescaAntes || hueco > R.huecoMuescaMs, muesca: true, fin: false }
    }
    let nuevo = false
    if (trasCero) {
      trasCero = false
      fase = 'inercia'
    } else if (hueco > R.huecoDedoMs || muescaAntes) {
      fase = 'dedo'
      nuevo = true
      caidas = 0
    } else if (fase === 'inercia') {
      if (abs > prevAbs * R.subidaFactor && abs > R.subidaMinPx) {
        fase = 'dedo'
        nuevo = true
        caidas = 0
      }
    } else {
      const decae = (abs <= prevAbs * R.decaeMax && abs >= prevAbs * R.decaeMin) || (abs <= R.ruidoPx && prevAbs <= R.ruidoPx && abs <= prevAbs)
      caidas = decae ? caidas + 1 : 0
      if (caidas >= R.caidasInercia) fase = 'inercia'
    }
    return { fase, nuevo, muesca: false, fin: faseAntes === 'dedo' && fase === 'inercia' }
  }

  const animar = (y: number, duracion: number, easing: (x: number) => number) => {
    animandoHasta = performance.now() + duracion * 1000
    lenis.scrollTo(y, { duration: duracion, easing })
  }
  const tragar = (ev: Event): false => {
    if (ev.cancelable) ev.preventDefault()
    return false
  }
  function soltar() {
    clearTimeout(temporizadorFin)
    retenido = null
    animandoHasta = 0
  }

  /** Fin de un gesto de dedo: si no alcanzó el umbral, la goma vuelve al anclaje. */
  function finGesto() {
    clearTimeout(temporizadorFin)
    const r = retenido
    if (!r) return
    gastado = true
    if (r.acum > 0) {
      r.acum = 0
      r.muescas = 0
      animar(r.y, R.resorteS, easeResorte)
    }
  }

  /** Siguiente anclaje en el sentido `dir` desde `y` (los extremos de la página no cuentan: ya son tope). */
  function siguiente(y: number, dir: number): Anclaje | undefined {
    const limite = lenis.limit
    const lista = anclajes().filter((a) => a.y > 2 && a.y < limite - 2)
    return dir > 0 ? lista.find((a) => a.y > y + R.margen) : [...lista].reverse().find((a) => a.y < y - R.margen)
  }

  /** Libre: ¿este impulso cruza el siguiente anclaje? Entonces se para ahí y queda retenido. */
  function llegar(ev: Event, dy: number, dir: number): boolean {
    const objetivo = lenis.targetScroll + dy
    // la base es la posición más atrasada entre la visual y la destino: así no se salta un anclaje que está a pocos px
    const base = dir > 0 ? Math.min(lenis.animatedScroll, lenis.targetScroll) : Math.max(lenis.animatedScroll, lenis.targetScroll)
    const alto = siguiente(base, dir)
    if (!alto || (dir > 0 ? alto.y > objetivo : alto.y < objetivo)) return true
    retenido = { y: alto.y, dir, acum: 0, muescas: 0 }
    gastado = true
    animar(alto.y, R.paradaS, easeParada)
    return tragar(ev)
  }

  /** Retenido: la inercia se ignora; solo el dedo (o las muescas) en el mismo sentido suma al empuje. */
  function sostener(r: Retenido, ev: Event, dy: number, dir: number, c: Clase, ahora: number): boolean {
    if (dir !== r.dir) {
      if (Math.abs(dy) <= R.ruidoPx) return tragar(ev)
      soltar()
      return llegar(ev, dy, dir)
    }
    if (c.fase === 'inercia' || gastado) return tragar(ev)
    if (ahora < animandoHasta) {
      gastado = true // un gesto que empezó durante la animación no cuenta
      return tragar(ev)
    }
    if (c.nuevo) {
      r.acum = 0
      r.muescas = 0
    }
    r.acum += Math.abs(dy)
    if (c.muesca) r.muescas += Math.max(1, Math.round(Math.abs(dy) / (Math.abs(dy) % 120 === 0 ? 120 : 100)))
    const supera = c.muesca ? r.muescas >= R.umbralMuescas : r.acum > R.umbralDedoPx
    if (supera) {
      // PASO: al siguiente anclaje si está cerca; si no, scroll normal hasta cruzar el próximo
      const sig = siguiente(r.y, dir)
      clearTimeout(temporizadorFin)
      if (!sig || Math.abs(sig.y - r.y) > R.pasoMaxPantallas * window.innerHeight) {
        // sección larga: scroll normal; lo empujado hasta ahora se le devuelve (suave) para que no se pierda
        soltar()
        lenis.scrollTo(r.y + dir * r.acum, { programmatic: false, lerp: lenis.options.lerp })
        return tragar(ev)
      }
      r.y = sig.y
      r.acum = 0
      r.muescas = 0
      gastado = true
      animar(sig.y, R.pasoS, easeInOutCubic)
      return tragar(ev)
    }
    // goma: la página se desplaza un poco desde el anclaje, de inmediato
    lenis.scrollTo(r.y + dir * Math.min(R.gomaMaxPx, r.acum * R.gomaFactor), { immediate: true })
    clearTimeout(temporizadorFin)
    temporizadorFin = window.setTimeout(finGesto, c.muesca ? R.huecoMuescaMs : R.huecoDedoMs + 10)
    return tragar(ev)
  }

  function filtro(d: DatosRueda): boolean {
    const ev = d.event
    if (!(ev instanceof WheelEvent) || ev.ctrlKey || Math.abs(d.deltaX) > Math.abs(d.deltaY)) return true
    alGesto()
    if (bloqueado() || (ev.target as Element | null)?.closest?.('[data-lenis-prevent], [data-lenis-prevent-wheel]')) {
      soltar()
      return true
    }
    const ahora = performance.now()
    const c = clasificar(d.deltaY, ahora)
    if (c.nuevo) gastado = false
    if (c.fin || d.deltaY === 0) finGesto()
    if (d.deltaY === 0) return true
    const dir = Math.sign(d.deltaY)
    const r = retenido
    if (!r) return llegar(ev, d.deltaY, dir)
    if (ahora >= animandoHasta && Math.abs(lenis.animatedScroll - r.y) > R.desvioMaxPx) {
      soltar()
      return llegar(ev, d.deltaY, dir)
    }
    return sostener(r, ev, d.deltaY, dir, c, ahora)
  }

  return {
    filtro,
    soltar,
    retenerEn: (y, dir) => {
      retenido = { y, dir, acum: 0, muescas: 0 }
      gastado = true
    },
  }
}
