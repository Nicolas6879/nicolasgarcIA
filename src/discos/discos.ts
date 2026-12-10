// Discografía de nicOS Records: una portada SVG por proyecto + contraportada "tracklist".
// Los textos salen del diccionario del idioma de la página; las portadas se dibujan en portadas.ts.
import '../estilos/discos.css'
import type { Contenido, Disco } from '../contenido/tipos'
import { PORTADAS, rng } from './portadas'

type Textos = Contenido['discografia']

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
const llenar = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_m, k: string) => esc(v[k] ?? ''))

const cat = (i: number) => 'NG-' + String(i + 1).padStart(3, '0')

function codigoBarras(seed: number): string {
  const r = rng(seed)
  let x = 0
  let o = ''
  while (x < 96) {
    const w = 1 + Math.floor(r() * 3)
    if (r() > 0.4) o += `<rect x="${x}" y="0" width="${w}" height="28"/>`
    x += w + 1
  }
  return `<svg viewBox="0 0 96 28" aria-hidden="true" fill="currentColor">${o}</svg>`
}

/** La carátula SVG de un disco (la misma en la discografía y en la sección de IA). */
function portadaSVG(tx: Textos, d: Disco, i: number): string {
  const { anio, arte } = PORTADAS[d.id]
  return `<svg viewBox="0 0 600 600" role="img" aria-label="${llenar(tx.portadaDe, { titulo: d.titulo, idea: d.idea })}" xmlns="http://www.w3.org/2000/svg">${arte(`d${i + 1}`, i + 1, anio, tx.portadas)}</svg>`
}

function fichaHTML(tx: Textos, d: Disco, i: number): string {
  const c = cat(i)
  const { lado, anio, acento } = PORTADAS[d.id]
  const titulo = esc(d.titulo)
  const svg = portadaSVG(tx, d, i)
  const pistas = d.pistas.map((t, k) => `<li><span>${String(k + 1).padStart(2, '0')}</span>${esc(t)}</li>`).join('')
  const links = d.enlaces
    .map((e) => `<a href="${esc(e.url)}" target="_blank" rel="noopener noreferrer">${esc(e.texto)}<i aria-hidden="true"> ↗</i><span class="dg-sr"> ${esc(tx.pestana)}</span></a>`)
    .join('')
  return `<li class="dg-disco" id="${d.id}" style="--ac:${acento}">
    <div class="dg-caja">
      <div class="dg-vinilo" aria-hidden="true"><span class="dg-etq">${c}</span></div>
      <div class="dg-funda">
        <div class="dg-cara dg-frente">
          ${svg}
          <button class="dg-girar" type="button" aria-pressed="false" aria-label="${llenar(tx.girar, { titulo: d.titulo })}"></button>
        </div>
        <div class="dg-cara dg-dorso" inert>
          <div class="dg-dorso-int">
            <p class="dg-dorso-lado"><span>${esc(tx.lados[lado as 'A' | 'S'].etiqueta)}</span><span>${c} · ${anio}</span></p>
            <h3>${titulo}</h3>
            <ol class="dg-pistas">${pistas}</ol>
            <p class="dg-hit"><b>★</b> ${esc(d.hit)}</p>
            <p class="dg-cred"><span>${esc(tx.creditos)}</span> ${d.creditos.map(esc).join(' · ')}</p>
            ${links ? `<p class="dg-enlaces">${links}</p>` : ''}
            <div class="dg-pie-dorso"><div class="dg-barras">${codigoBarras(i * 17 + 3)}</div><span>${esc(tx.sello)}</span></div>
          </div>
          <button class="dg-volver" type="button" aria-label="${llenar(tx.volver, { titulo: d.titulo })}"><span aria-hidden="true">↺</span></button>
        </div>
      </div>
    </div>
    <p class="dg-pie"><b>${c}</b> ${titulo}</p>
  </li>`
}

const FILAS = [
  { lado: 'A', id: 'lado-a' },
  { lado: 'S', id: 'sencillos' },
] as const

/**
 * Sección de IA: los discos del lado B, pero sin estante ni vinilo. Cada proyecto es una fila con su carátula (la misma
 * del disco) y, a la vista, el texto de su contraportada: qué hace y el resultado.
 */
export function montarIa(lista: HTMLElement, tx: Textos): boolean {
  if (lista.dataset.montado) return false
  lista.dataset.montado = '1'
  lista.innerHTML = tx.discos
    .map((d, i) => ({ d, i }))
    .filter((x) => PORTADAS[x.d.id].lado === 'B')
    .map(({ d, i }) => {
      const { anio, acento } = PORTADAS[d.id]
      const pistas = d.pistas.map((t) => `<li>${esc(t)}</li>`).join('')
      const links = d.enlaces
        .map((e) => `<a href="${esc(e.url)}" target="_blank" rel="noopener noreferrer">${esc(e.texto)}<i aria-hidden="true"> ↗</i><span class="dg-sr"> ${esc(tx.pestana)}</span></a>`)
        .join('')
      return `<li class="ia-item" style="--ac:${acento}">
        <figure class="ia-portada">${portadaSVG(tx, d, i)}</figure>
        <div class="ia-texto">
          <p class="ia-cat mono">${cat(i)} · ${anio}</p>
          <h3>${esc(d.titulo)}</h3>
          <p class="ia-hit">${esc(d.hit)}</p>
          <ul class="ia-pistas">${pistas}</ul>
          <p class="ia-cred mono"><span>${esc(tx.creditos)}</span> ${d.creditos.map(esc).join(' · ')}</p>
          ${links ? `<p class="ia-enlaces mono">${links}</p>` : ''}
        </div>
      </li>`
    })
    .join('')
  return true
}

/** Monta la galería dentro de `estante` (lo marca con la clase dg). Devuelve true si montó. */
export function montarDiscos(estante: HTMLElement, tx: Textos, nivel: 2 | 3 = 3): boolean {
  if (estante.dataset.montado) return false
  estante.dataset.montado = '1'
  estante.classList.add('dg')
  estante.innerHTML = FILAS.map((fl) => {
    const items = tx.discos.map((d, i) => ({ d, i })).filter((x) => PORTADAS[x.d.id].lado === fl.lado)
    const l = tx.lados[fl.lado]
    return `<section class="dg-lado" id="${fl.id}" aria-labelledby="dg-h-${fl.lado}">
        <header><h${nivel} id="dg-h-${fl.lado}">${esc(l.titulo)}</h${nivel}><p>${esc(l.sub)}</p></header>
        <ul class="dg-fila" role="list">${items.map((x) => fichaHTML(tx, x.d, x.i)).join('')}</ul>
        <div class="dg-tabla" aria-hidden="true"></div>
      </section>`
  }).join('')

  const girar = (li: HTMLElement, si: boolean, foco = true) => {
    li.classList.toggle('dg-girado', si)
    const fr = li.querySelector<HTMLElement>('.dg-frente')
    const dr = li.querySelector<HTMLElement>('.dg-dorso')
    if (!fr || !dr) return
    fr.inert = si
    dr.inert = !si
    li.querySelector('.dg-girar')?.setAttribute('aria-pressed', String(si))
    if (foco) li.querySelector<HTMLElement>(si ? '.dg-volver' : '.dg-girar')?.focus({ preventScroll: true })
  }
  estante.addEventListener('click', (e) => {
    const t = e.target as HTMLElement
    const li = t.closest<HTMLElement>('.dg-disco')
    if (!li) return
    if (t.closest('.dg-girar')) girar(li, true)
    else if (t.closest('.dg-volver')) girar(li, false)
    else if (li.classList.contains('dg-girado') && !t.closest('a')) girar(li, false)
  })
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return
    estante.querySelectorAll<HTMLElement>('.dg-disco.dg-girado').forEach((li) => girar(li, false, li.contains(document.activeElement)))
  })
  return true
}
