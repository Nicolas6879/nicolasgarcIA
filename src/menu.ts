// Menú de secciones en móvil (<860px): panel con la lista completa, Descargar CV e idioma. Chunk perezoso: se descarga al
// primer toque del botón de la cabecera. Disclosure accesible: aria-expanded/aria-controls, Esc, toque en un enlace o fuera,
// foco al primer enlace al abrir y de vuelta al botón al cerrar con Esc o con el propio botón.
const root = document.documentElement
const btn = document.getElementById('menu-btn') as HTMLButtonElement
const panel = document.getElementById('menu-movil') as HTMLElement
const fondo = document.getElementById('menu-fondo') as HTMLElement
const cab = document.querySelector<HTMLElement>('header.top')
const enlaces = () => Array.from(panel.querySelectorAll<HTMLElement>('a[href]'))
let abierto = false

function cerrar(devolverFoco: boolean) {
  if (!abierto) return
  abierto = false
  panel.hidden = fondo.hidden = true
  btn.setAttribute('aria-expanded', 'false')
  root.classList.remove('menu-abierto')
  if (devolverFoco) btn.focus()
}

function abrir() {
  abierto = true
  panel.style.setProperty('--menu-top', (cab?.offsetHeight ?? 102) + 'px')
  // La sección actual se marca igual que en la tira de la cabecera.
  const actual = document.querySelector('.subnav-in a[aria-current]')?.getAttribute('href')
  enlaces().forEach((a) => (a.getAttribute('href') === actual ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')))
  panel.hidden = fondo.hidden = false
  btn.setAttribute('aria-expanded', 'true')
  root.classList.add('menu-abierto')
  enlaces()[0]?.focus()
}

export function alternar() {
  if (abierto) cerrar(true)
  else abrir()
}

document.addEventListener('keydown', (ev) => {
  if (!abierto) return
  if (ev.key === 'Escape') {
    ev.preventDefault()
    cerrar(true)
  } else if (ev.key === 'Tab') {
    // Disclosure no modal: el foco da la vuelta entre el último/primer enlace y el botón en vez de saltar al contenido de detrás.
    const l = enlaces()
    const act = document.activeElement
    if (ev.shiftKey ? act === l[0] : act === l[l.length - 1]) {
      ev.preventDefault()
      btn.focus()
    }
  }
})
// Toque en un enlace del panel o fuera de él (en el fondo o en cualquier otro punto, salvo el propio botón): se cierra.
document.addEventListener('click', (ev) => {
  if (!abierto) return
  const t = ev.target as Element
  if (t.closest('#menu-btn')) return
  const lang = t.closest<HTMLAnchorElement>('.menu-lang')
  if (lang) lang.href = lang.getAttribute('href')!.split('#')[0] + location.hash
  if (!t.closest('#menu-movil') || t.closest('a')) cerrar(false)
})
window.matchMedia('(min-width: 860px)').addEventListener('change', (e) => e.matches && cerrar(false))
