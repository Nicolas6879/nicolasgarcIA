// Medidas compartidas entre main.ts y puentes.ts. Leer el layout (getBoundingClientRect, offsetWidth, scrollY) en
// mitad de un fotograma, entre escrituras de estilo, fuerza un layout síncrono cada vez. Aquí se mide UNA vez y se reutiliza:
//  - `vista`: scroll y tamaño de ventana, leídos una sola vez al empezar cada fotograma (leerVista).
//  - `caja(el)`: posición en coordenadas de documento de un elemento ESTÁTICO (sin transform propio ni de un ancestro).
//    La posición en pantalla es caja.top − vista.y. Se vuelve a medir solo cuando invalidarCajas() la descarta
//    (resize, load, fuentes, discografía montada: ver calcularAnclas en main.ts).
//  - `centro(el)`: igual para elementos que se mueven por su propio transform vertical (las polaroides con --py):
//    guarda el centro de su caja de layout sin ese desplazamiento; la posición actual es centro.cy + py − vista.y.

export type Caja = { top: number; bottom: number; left: number; right: number; width: number; height: number }
export type Centro = { cx: number; cy: number; w: number; h: number }

/** Scroll y ventana del fotograma en curso (se actualiza con leerVista al empezar el tick de main). */
export const vista = { y: 0, vw: 0, vh: 0 }
export function leerVista(): void {
  vista.y = window.scrollY
  vista.vw = window.innerWidth
  vista.vh = window.innerHeight
}

/** Sube cada vez que se descartan las medidas: quien guarde algo derivado (anchos, tamaños) compara con esto. */
export let version = 0

const cajas = new Map<Element, Caja>()
const centros = new Map<Element, Centro>()

/** Desplazamiento vertical actual (px) de las polaroides, el mismo valor que main escribe en --py. */
export const py = new WeakMap<Element, number>()

export function caja(el: Element): Caja {
  let c = cajas.get(el)
  if (!c) {
    const r = el.getBoundingClientRect()
    const sy = window.scrollY
    const sx = window.scrollX
    c = { top: r.top + sy, bottom: r.bottom + sy, left: r.left + sx, right: r.right + sx, width: r.width, height: r.height }
    cajas.set(el, c)
  }
  return c
}

export function centro(el: HTMLElement): Centro {
  let c = centros.get(el)
  if (!c) {
    const r = el.getBoundingClientRect()
    c = {
      cx: r.left + window.scrollX + r.width / 2,
      // el rect incluye el --py aplicado en este momento (y el giro, que no mueve el centro)
      cy: r.top + window.scrollY + r.height / 2 - (py.get(el) ?? 0),
      w: el.offsetWidth,
      h: el.offsetHeight,
    }
    centros.set(el, c)
  }
  return c
}

export function invalidarCajas(): void {
  cajas.clear()
  centros.clear()
  version++
}

/**
 * Etiqueta del consenso (hashgraph): `o` es su opacidad; (rx, ry) son su borde izquierdo y su centro vertical en pantalla,
 * medidos por main en la fase de lectura del fotograma (su contenedor es sticky, así que no basta con una caja en caché).
 * puentes.ts la usa como punto de partida de la línea del consenso.
 */
export const etqCons = { o: 0, rx: 0, ry: 0, ok: false }
