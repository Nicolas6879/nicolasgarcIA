// Conecta la página con nicOS: el botón "Encender nicOS" del cierre y el atajo Ctrl/⌘ + K (terminal).
// El escritorio es un chunk perezoso: no se descarga hasta que hace falta (o al acercar el puntero al botón).
import { contenidoActual } from '../contenido/actual'
import { datosNicos, type DatosNicos, type VentanaId } from './datos'

type Escritorio = typeof import('./escritorio')
let escritorio: Promise<Escritorio> | null = null
const cargar = () => (escritorio ??= import('./escritorio').catch((err: unknown) => ((escritorio = null), Promise.reject(err))))
let datos: Promise<DatosNicos> | null = null
const cargarDatos = () => (datos ??= contenidoActual().then(datosNicos))

// Mientras carga el chunk, lo que se escriba se guarda y luego se pasa al input de la terminal.
let tecleado: string | null = null
let enviar = false
window.addEventListener(
  'keydown',
  (ev) => {
    if (tecleado === null || ev.ctrlKey || ev.metaKey || ev.altKey) return
    if (ev.key.length === 1) tecleado += ev.key
    else if (ev.key === 'Backspace') tecleado = tecleado.slice(0, -1)
    else if (ev.key === 'Enter') enviar = true
    else return
    ev.preventDefault()
  },
  true,
)

export function iniciarNicos(boton: HTMLElement, alFallar: () => void): void {
  const abrir = (v: VentanaId) => {
    if (v === 'terminal') tecleado ??= ''
    Promise.all([cargar(), cargarDatos()])
      .then(([m, d]) => {
        m.abrir(d, v)
        const input = document.querySelector<HTMLInputElement>('.nicos .nx-w-terminal input')
        if (input && tecleado) {
          input.value += tecleado
          input.dispatchEvent(new Event('input', { bubbles: true }))
          if (enviar) input.form?.requestSubmit()
        }
      })
      .catch(alFallar)
      .finally(() => {
        tecleado = null
        enviar = false
      })
  }
  boton.addEventListener('click', () => abrir('leeme'))
  boton.addEventListener('pointerenter', () => void cargar().catch(() => undefined), { once: true })
  window.addEventListener('keydown', (ev) => {
    if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && !ev.shiftKey && ev.key.toLowerCase() === 'k') {
      ev.preventDefault()
      abrir('terminal')
    }
  })
  // En Mac el atajo es ⌘K
  if (/Mac|iPhone|iPad/.test(navigator.platform)) document.querySelectorAll('.pie-atajo kbd').forEach((k) => (k.textContent = '⌘K'))
}
