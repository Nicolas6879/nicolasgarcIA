// Antes / después: la hoja fotografiada contra la app (mismos campos, misma posición).
// El control es un slider accesible (teclado, puntero y táctil) y, al llegar a la vista, hace una pasada de demostración.
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { cargarHoja, crearLienzos, dibujarApp, dibujarPapel, fuentesListas, PH, PW, type TextosLienzo } from './escena/lienzos'
import { clamp } from './util'

export async function montarComparador(caja: HTMLElement, textos: TextosLienzo, reduce: boolean): Promise<void> {
  await fuentesListas()
  const lz = crearLienzos()
  const foto = await cargarHoja('/img/hoja.webp')
  if (!foto) dibujarPapel(lz.papel)
  dibujarApp(lz.app, textos, { sincronizado: true })
  const antes = caja.querySelector<HTMLCanvasElement>('.antes canvas')!
  const despues = caja.querySelector<HTMLCanvasElement>('.despues canvas')!
  for (const [c, src, papel] of [[antes, foto ?? lz.papel, true], [despues, lz.app, false]] as const) {
    c.width = PW
    c.height = PH
    const x = c.getContext('2d')!
    if (papel) {
      x.fillStyle = '#d9d6cf'
      x.fillRect(0, 0, PW, PH)
    }
    x.drawImage(src, 0, 0, PW, PH)
  }
  const mango = caja.querySelector<HTMLElement>('.mango')!
  const { sistema, papel, porcentaje } = caja.dataset
  let v = 50
  const poner = (n: number) => {
    v = clamp(n, 0, 100)
    caja.style.setProperty('--corte', `${v}%`)
    mango.setAttribute('aria-valuenow', String(Math.round(v)))
    mango.setAttribute('aria-valuetext', v < 15 ? sistema! : v > 85 ? papel! : porcentaje!.replace('{n}', String(Math.round(v))))
  }
  poner(50)
  let arrastrando = false
  const desdeEvento = (e: PointerEvent) => {
    const r = caja.getBoundingClientRect()
    poner(((e.clientX - r.left) / r.width) * 100)
  }
  caja.addEventListener('pointerdown', (e) => {
    arrastrando = true
    caja.setPointerCapture(e.pointerId)
    desdeEvento(e)
    caja.classList.add('activo')
  })
  caja.addEventListener('pointermove', (e) => {
    if (arrastrando) desdeEvento(e)
  })
  const soltar = () => {
    arrastrando = false
    caja.classList.remove('activo')
  }
  caja.addEventListener('pointerup', soltar)
  caja.addEventListener('pointercancel', soltar)
  mango.addEventListener('keydown', (e) => {
    const paso = e.shiftKey ? 10 : 2
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') poner(v - paso)
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') poner(v + paso)
    else if (e.key === 'Home') poner(0)
    else if (e.key === 'End') poner(100)
    else if (e.key === 'PageUp') poner(v + 10)
    else if (e.key === 'PageDown') poner(v - 10)
    else return
    e.preventDefault()
  })
  if (!reduce) {
    ScrollTrigger.create({
      trigger: caja,
      start: 'top 70%',
      once: true,
      onEnter: () => {
        const o = { v: 50 }
        gsap
          .timeline()
          .to(o, { v: 28, duration: 0.7, ease: 'power2.inOut', onUpdate: () => poner(o.v) })
          .to(o, { v: 64, duration: 0.9, ease: 'power2.inOut', onUpdate: () => poner(o.v) })
          .to(o, { v: 50, duration: 0.6, ease: 'power2.out', onUpdate: () => poner(o.v) })
      },
    })
  }
}
