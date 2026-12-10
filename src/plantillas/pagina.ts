// HTML de la página a partir del contenido de un idioma (es.ts o en.ts). Se ejecuta en el build.
// Los enlaces a archivos de public/ son absolutos desde la raíz ("/img/...", "/cv/..."): sirven igual en / y en /es/.
import type { Cifra, Contenido } from '../contenido/tipos.ts'
import { conEm, e } from './util.ts'

const CV = { en: '/cv/Juan-Nicolas-Garcia-CV-EN.pdf', es: '/cv/Juan-Nicolas-Garcia-CV-ES.pdf' }
const SECCIONES = ['inicio', 'trabajo', 'web3', 'ia', 'proyectos', 'sobreMi', 'contacto'] as const
const ID: Record<(typeof SECCIONES)[number], string> = { inicio: 'inicio', trabajo: 'trabajo', web3: 'web3', ia: 'ia', proyectos: 'proyectos', sobreMi: 'sobre-mi', contacto: 'contacto' }

/** Objetos sueltos del inicio: [clase, profundidad, giro, archivo, ancho, alto]. */
const OBJ_ATRAS: [string, string, string, string, number, number][] = [
  ['amb-hoja', '0.35', '-14', 'hoja-alterna', 447, 640],
  ['amb-recibo', '0.45', '8', 'sueltos/recibo', 514, 520],
  ['amb-papel1', '0.6', '-6', 'sueltos/papel1', 448, 404],
  ['amb-postit', '0.22', '10', 'sueltos/postit', 520, 415],
  ['amb-clip2', '0.7', '20', 'sueltos/clip2', 304, 340],
]
const OBJ_DELANTE: [string, string, string, string, number, number][] = [
  ['amb-clip1', '1.3', '-30', 'sueltos/clip1', 288, 356],
  ['amb-clip3', '1.1', '25', 'sueltos/clip3', 288, 364],
  ['amb-sello', '1.6', '-12', 'sueltos/sello', 388, 488],
  ['amb-lapiz', '1.9', '18', 'sueltos/lapiz', 520, 455],
  ['amb-papel2', '1.2', '12', 'sueltos/papel2', 464, 388],
]
const objetos = (lista: typeof OBJ_ATRAS): string =>
  lista
    .map(([c, prof, giro, f, w, h]) => `<img class="amb ${c}" data-prof="${prof}" data-giro="${giro}" src="/img/${f}.webp" width="${w}" height="${h}" decoding="async" alt="" />`)
    .join('\n            ')

const FOTOS: [string, number, number][] = [
  ['vegas-letrero', 720, 900],
  ['miami', 720, 900],
  ['grado', 448, 560],
]
const POLA: [string, string][] = [
  ['0.9', '-5deg'],
  ['1.5', '3deg'],
  ['0.6', '-2deg'],
]

/** Selector ES/EN: la página actual queda marcada; la otra es un enlace (el script le agrega el #hash y guarda la preferencia). */
function selectorIdioma(c: Contenido, clase: string): string {
  const otra = c.lang === 'es' ? '/' : '/es/'
  const item = (lang: 'es' | 'en') =>
    lang === c.lang
      ? `<span lang="${lang}" aria-current="true">${lang.toUpperCase()}</span>`
      : `<a lang="${lang}" hreflang="${lang}" href="${otra}" data-lang="${lang}">${lang.toUpperCase()}</a>`
  return `<div class="${clase}" role="group" aria-label="${e(c.ui.idiomaAria)}">${item('es')}${item('en')}</div>`
}

function cabecera(c: Contenido): string {
  const u = c.ui
  const enlaces = SECCIONES.map((k) => `<a href="#${ID[k]}">${e(u.nav[k])}</a>`).join('\n        ')
  return `<header class="barra">
      <a class="marca" href="#inicio" aria-label="${e(u.marcaAria)}">
        <span class="marca-ini">JN</span>
        <span class="marca-nombre">Nicolás García</span>
        <span class="utc" title="${e(u.utcTitulo)}"><i aria-hidden="true"></i>UTC−5</span>
      </a>
      <nav class="pildora" aria-label="${e(u.navAria)}">
        ${enlaces}
      </nav>
      <div class="barra-der">
        ${selectorIdioma(c, 'idioma')}
        <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu-movil">
          ${e(u.menu)} <span class="menu-ico" aria-hidden="true"><i></i><i></i></span>
        </button>
      </div>
    </header>
    <nav id="menu-movil" class="menu-movil" aria-label="${e(u.navAria)}" hidden>
      ${SECCIONES.map((k) => `<a href="#${ID[k]}">${e(u.nav[k])}</a>`).join('\n      ')}
      ${selectorIdioma(c, 'idioma idioma-movil')}
      <p class="mono">${e(u.menuUbicacion)}</p>
    </nav>`
}

function inicio(c: Contenido): string {
  const i = c.inicio
  const n = i.contador.valor.toLocaleString(c.ui.localeNumeros)
  return `<section id="inicio" class="tramo inicio" aria-labelledby="h-inicio">
        <div class="fijo">
          <div class="ambiente atras" aria-hidden="true">
            ${objetos(OBJ_ATRAS)}
          </div>
          <figure class="retrato">
            <img src="/img/retrato.webp" alt="${e(i.retratoAlt)}" width="1100" height="1170" fetchpriority="high" decoding="async" />
          </figure>
          <div class="ambiente delante" aria-hidden="true">
            ${objetos(OBJ_DELANTE)}
          </div>
          <div class="hero">
            <p class="sobre mono">${e(i.sobre)}</p>
            <h1 id="h-inicio">${e(i.nombre)}</h1>
            <p class="frase">${conEm(i.frase)}</p>
            <p class="lugar">${i.lugar.map((t) => `<span>${e(t)}</span>`).join('<span class="pto" aria-hidden="true">·</span>')}</p>
            <ul class="creds" aria-label="${e(i.credsAria)}">
              ${i.creds.map((x) => `<li><a href="${x.href}">${e(x.texto)}</a></li>`).join('\n              ')}
            </ul>
            <div class="acciones">
              <div class="cv">
                <button class="btn cv-btn" type="button" aria-expanded="false" aria-controls="cv-opciones">
                  ${e(i.cv.boton)}
                  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
                </button>
                <ul id="cv-opciones" class="cv-opciones" hidden>
                  <li><a href="${CV.en}" download>${e(i.cv.ingles)} <span class="mono">PDF</span></a></li>
                  <li><a href="${CV.es}" download>${e(i.cv.espanol)} <span class="mono">PDF</span></a></li>
                </ul>
              </div>
              <a class="btn btn-ghost" href="mailto:${e(c.autor.email)}">${e(i.escribeme)}</a>
            </div>
          </div>
          <div class="contador" aria-live="off">
            <span class="cifra">${e(n)}+</span>
            <span class="cifra-txt">${e(i.contador.texto)}</span>
          </div>
          <p class="pista mono" aria-hidden="true"><span class="pista-linea"></span>${e(i.pista)}</p>
        </div>
      </section>`
}

const resultado = (r: Cifra): string => `<b class="num">${e(r.cifra)}</b> ${e(r.texto)}`

function trabajo(c: Contenido): string {
  const t = c.trabajo
  const cp = t.comparar
  const [d1, d2, d3] = t.banda.datos
  const dg = t.digitaliza
  const caso = (x: (typeof t.casos)[number]): string => `<article class="caso${x.disco === 'expedientes' ? ' caso-exp' : ''}">
              <p class="mono caso-tag">${e(x.etiqueta)}</p>
              <dl>
                <dt>${e(t.casosEtiquetas.problema)}</dt>
                <dd>${e(x.problema)}</dd>
                <dt>${e(t.casosEtiquetas.construi)}</dt>
                <dd>${e(x.construi)}</dd>
                <dt>${e(t.casosEtiquetas.resultado)}</dt>
                <dd class="res">${resultado(x.resultado)}</dd>
              </dl>
              <a class="ver" href="#${x.disco}" data-disco="${x.disco}">${e(t.casosEtiquetas.verCaso)} <span aria-hidden="true">→</span></a>
            </article>`
  return `<section id="trabajo" class="tramo trabajo mundo" aria-labelledby="h-trabajo">
        <div class="ambiente amb-trabajo" aria-hidden="true">
          ${t.fichas
            .map((f) => `<span class="ficha" data-vel="${f.vel}" style="--x: ${f.x}; --y: ${f.y}">${f.estado ? `<i class="${f.estado}"></i>` : ''}${e(f.texto)}</span>`)
            .join('\n          ')}
        </div>
        <div class="contenido">
          <header class="cab">
            <p class="mono sobre">${e(t.sobre)}</p>
            <h2 id="h-trabajo">${e(t.titulo)}</h2>
            <p class="lead">${e(t.lead)}</p>
          </header>

          <div class="comparar-bloque">
            <div class="comparar-col">
              <p class="etiquetas mono" aria-hidden="true"><span>${e(cp.etiquetaPapel)}</span><span>${e(cp.etiquetaSistema)}</span></p>
              <div class="comparar" data-sistema="${e(cp.valorSistema)}" data-papel="${e(cp.valorPapel)}" data-porcentaje="${e(cp.valorPorcentaje)}">
                <figure class="capa despues"><canvas aria-hidden="true"></canvas></figure>
                <figure class="capa antes"><canvas aria-hidden="true"></canvas></figure>
                <div class="mango" role="slider" tabindex="0" aria-label="${e(cp.aria)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-orientation="horizontal">
                  <span class="mango-bola" aria-hidden="true">
                    <svg width="22" height="12" viewBox="0 0 22 12"><path d="M6 1 1 6l5 5M16 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" /></svg>
                  </span>
                </div>
              </div>
            </div>
            <div class="comparar-texto tarjeta-suave">
              <h3>${e(cp.titulo)}</h3>
              <p>${e(cp.parrafos[0])}</p>
              <p>${e(cp.parrafos[1])}</p>
              <p class="nota mono">${e(cp.nota)}</p>
            </div>
          </div>

          <!-- Banda: el portátil pasa al centro y los datos se acomodan alrededor -->
          <div class="banda">
            <p class="banda-titulo mono">${e(t.banda.titulo)}</p>
            <div class="dato d1"><b>${e(d1.cifra)}</b><span>${e(d1.texto)}</span></div>
            <div class="dato d2"><b>${e(d2.cifra)}</b><span>${e(d2.texto)}</span></div>
            <div class="dato d3"><b>${e(d3.cifra)}</b><span>${e(d3.texto)}</span></div>
          </div>

          <!-- Digitalización: la pila de carpetas se vuelve filas -->
          <div class="digitaliza">
            <div class="dig-texto tarjeta-suave">
              <h3><span class="num">${e(dg.cifra)}</span>${e(dg.titulo)}</h3>
              <p>${e(dg.texto)}</p>
              <ul class="filas">
                ${dg.filas
                  .map((f) => `<li><span class="mono">${e(f.codigo)}</span><span>${e(f.texto)}</span><span class="ok mono">${e(f.estado === 'firmado' ? dg.firmado : dg.archivado)}</span></li>`)
                  .join('\n                ')}
              </ul>
            </div>
            <div class="pila" aria-hidden="true">
              <img src="/img/carpetas.webp" width="972" height="1000" loading="lazy" decoding="async" alt="" />
              <i class="vuela"></i><i class="vuela"></i><i class="vuela"></i><i class="vuela"></i>
            </div>
          </div>

          <div class="casos">
            ${t.casos.map(caso).join('\n            ')}
          </div>
        </div>
      </section>`
}

function web3(c: Contenido): string {
  const w = c.web3
  return `<section id="web3" class="tramo web3 mundo" aria-labelledby="h-web3">
        <div class="fijo">
          <div class="web3-intro">
            <p class="mono sobre">${e(w.sobre)}</p>
            <h2 id="h-web3">${e(w.titulo)}</h2>
            <p class="principio">${conEm(w.principio)}</p>
            <p class="web3-txt">${e(w.texto)}</p>
            <ol class="pasos" aria-label="${e(w.pasosAria)}">
              ${w.pasos.map((p) => `<li data-paso="${p.id}"><b>${e(p.titulo)}</b><span>${e(p.texto)}</span></li>`).join('\n              ')}
            </ol>
          </div>
          <div class="hg-etq" aria-hidden="true">
            ${w.pasos.map((p) => `<span class="etq-hg${p.id === 'consenso' ? ' etq-cons' : ''}" data-e="${p.id}">${e(p.etiqueta)}${p.id === 'consenso' ? ' <b class="ts"></b>' : ''}</span>`).join('\n            ')}
          </div>
        </div>
      </section>
      <section class="tramo web3-mas" aria-label="${e(w.mas.aria)}">
        <div class="contenido">
          <ul class="proy3">
            ${w.mas.proyectos.map((p) => `<li class="tarjeta"><b>${e(p.nombre)}</b><span>${e(p.texto)}</span></li>`).join('\n            ')}
          </ul>
        </div>
      </section>`
}

function ia(c: Contenido): string {
  const t = c.ia
  return `<section id="ia" class="tramo ia mundo" aria-labelledby="h-ia">
        <div class="contenido">
          <header class="cab ia-cab">
            <p class="mono sobre">${e(t.sobre)}</p>
            <h2 id="h-ia">${e(t.titulo)}</h2>
            <p class="lead">${e(t.lead)}</p>
          </header>
          <ul id="ia-estante" class="ia-lista" role="list"></ul>
        </div>
      </section>`
}

function logros(c: Contenido): string {
  const l = c.web3.logros
  return `<section id="logros" class="tramo logros mundo" aria-labelledby="h-logros">
        <div class="contenido">
          <header class="cab logros-cab">
            <p class="mono sobre">${e(l.cab.sobre)}</p>
            <h2 id="h-logros">${e(l.cab.titulo)}</h2>
            <p class="lead">${e(l.cab.lead)}</p>
          </header>
          <ul class="logros">
            <li id="logro-ctf">
              <b class="num">${e(l.ctf.titulo)}</b>
              <span>${e(l.ctf.texto)}</span>
              <p class="pruebas"><button class="ver-prueba" type="button" data-img="/img/pruebas/ctf-marcador.webp" data-pie="${e(l.ctf.pie)}" data-alt="${e(l.ctf.alt)}">${e(l.ctf.verMarcador)}</button><a href="https://devday.hedera.com/" target="_blank" rel="noopener">${e(l.ctf.evento)}<span class="sr"> ${e(c.ui.pestana)}</span></a></p>
            </li>
            <li id="logro-hive">
              <b class="num">${e(l.hive.titulo)}</b>
              <span>${e(l.hive.texto)}</span>
              <p class="pruebas"><a href="https://devfolio.co/projects/hive-protocol-8945" target="_blank" rel="noopener">Devfolio<span class="sr"> ${e(c.ui.pestana)}</span></a></p>
            </li>
            <li id="logro-embajador">
              <b>${e(l.embajador.titulo)}</b>
              <span>${e(l.embajador.texto)}</span>
            </li>
            <li id="logro-summit">
              <b>${e(l.ponente.titulo)}</b>
              <span>${e(l.ponente.texto)}</span>
            </li>
          </ul>
        </div>
      </section>`
}

function discografia(c: Contenido): string {
  const d = c.discografia
  return `<section id="proyectos" class="tramo discografia mundo" aria-labelledby="h-proyectos">
        <div class="contenido">
          <header class="disc-cab">
            <p class="mono sobre disc-sello"><span class="disc-logo" aria-hidden="true">NG</span>${e(d.sello)}</p>
            <h2 id="h-proyectos">${e(d.titulo)}</h2>
            <p class="lead">${e(d.lead)} <span class="t-mouse">${e(d.leadMouse)}</span><span class="t-toque">${e(d.leadToque)}</span></p>
          </header>
          <div id="discos-estante" class="dg-hueco"></div>
        </div>
      </section>`
}

function sobreMi(c: Contenido): string {
  const s = c.sobreMi
  const pola = s.polaroides
    .map((p, i) => {
      const [img, w, h] = FOTOS[i]
      const [vel, giro] = POLA[i]
      return `<figure class="pola" data-vel="${vel}" style="--r: ${giro}">
                <img src="/img/fotos/${img}.webp" width="${w}" height="${h}" loading="lazy" alt="${e(p.alt)}" />
                <figcaption>${e(p.pie)}</figcaption>
              </figure>`
    })
    .join('\n              ')
  const idiomas = s.idiomas.items
    .map((x) => {
      const barras = Array.from({ length: 6 }, (_v, k) => `<i${k < x.nivel ? ' class="on"' : x.enCurso && k === x.nivel ? ' class="en-curso"' : ''}></i>`).join('')
      return `<li role="img" aria-label="${e(x.aria)}">
                  <span class="sm-idioma">${e(x.nombre)}</span>
                  <span class="sm-nivel" aria-hidden="true">${barras}</span>
                  <span class="mono sm-et">${e(x.etiqueta)}</span>
                </li>`
    })
    .join('\n                ')
  const co = s.comunidad
  return `<section id="sobre-mi" class="tramo sobre-mi mundo" aria-labelledby="h-sobre-mi">
        <div class="contenido">
          <div class="sm-arriba">
            <header class="sm-cab">
              <p class="mono sobre">${e(s.sobre)}</p>
              <h2 id="h-sobre-mi">${e(s.titulo)}</h2>
              <p class="sm-intro">${e(s.intro)}</p>
            </header>
            <div class="polaroides">
              ${pola}
            </div>
          </div>

          <div class="sm-grid">
            <article class="sm-card sm-ensena">
              <p class="mono sm-tag">${e(s.ensenanza.etiqueta)}</p>
              <p class="sm-cifra"><b class="num">${e(s.ensenanza.cifra)}</b><span>${e(s.ensenanza.cifraTexto)}</span></p>
              <p>${e(s.ensenanza.texto)}</p>
            </article>

            <article class="sm-card sm-comu">
              <p class="mono sm-tag">${e(co.etiqueta)}</p>
              <p class="sm-rol"><b>${e(co.rol)}</b><span class="mono">${e(co.fechas)}</span></p>
              <ul class="sm-lista">
                ${co.lista.map((x) => `<li><b class="num">${e(x.cifra)}</b><span>${e(x.texto)}</span></li>`).join('\n                ')}
              </ul>
            </article>

            <article class="sm-card sm-idiomas">
              <p class="mono sm-tag">${e(s.idiomas.etiqueta)}</p>
              <ul class="sm-barras">
                ${idiomas}
              </ul>
            </article>

            <div class="sm-tray">
              <p class="mono sm-tag">${e(s.trayectoria.etiqueta)}</p>
              <ol class="sm-linea">
                ${s.trayectoria.hitos.map((h) => `<li${h.siguiente ? ' class="sm-sig"' : ''}><b class="num">${e(h.anio)}</b><span>${e(h.texto)}</span></li>`).join('\n                ')}
              </ol>
            </div>
          </div>
        </div>
      </section>`
}

function cierre(c: Contenido): string {
  const k = c.cierre
  const mail = c.autor.email
  return `<section id="contacto" class="tramo cierre mundo" aria-labelledby="h-contacto">
        <div class="contenido">
          <div class="cierre-in">
            <p class="mono sobre">${e(k.sobre)}</p>
            <h2 id="h-contacto">${e(k.titulo)}</h2>
            <p class="lead">${e(k.lead)}</p>
            <a class="correo" href="mailto:${e(mail)}?subject=${encodeURIComponent(k.asunto)}">${e(mail)}</a>
            <div class="acciones">
              <a class="btn" href="mailto:${e(mail)}?subject=${encodeURIComponent(k.asunto)}">${e(k.escribeme)}</a>
              <button class="btn btn-ghost btn-nicos" type="button" aria-haspopup="dialog">
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1v5M3.6 3.3a5 5 0 1 0 6.8 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
                ${e(k.nicos)}
              </button>
            </div>
          </div>
          <footer class="pie mono"><span>${e(k.pie)}</span><span class="pie-atajo"> · ${e(k.pieAtajo).replace('{k}', '<kbd>Ctrl K</kbd>')}</span></footer>
        </div>
      </section>`
}

export function renderPagina(c: Contenido): string {
  const p = c.palabras
  const v = c.web3.visor
  return `<a class="saltar" href="#trabajo">${e(c.ui.saltar)}</a>

    <!-- Escena: lienzo de fondo (detrás del texto) y lienzo de frente (encima, solo en momentos puntuales) -->
    <div class="ola" aria-hidden="true"></div>
    <div class="luz" aria-hidden="true"></div>
    <div class="palabras" aria-hidden="true">
      <div class="palabra palabra-hero" data-p="hero"><span class="p-papel">${e(p.papel)}</span><span class="p-sistema">${e(p.sistema)}</span></div>
      <div class="palabra palabra-sec" data-p="trabajo">${e(p.trabajo)}</div>
      <div class="palabra palabra-sec" data-p="web3">${e(p.web3)}</div>
      <div class="palabra palabra-sec" data-p="discos">${e(p.discos)}</div>
      <div class="palabra palabra-sec" data-p="nico">${e(p.nico)}</div>
    </div>
    <div class="escena" aria-hidden="true"><canvas id="lienzo"></canvas></div>
    <canvas id="lienzo-frente" class="frente" aria-hidden="true"></canvas>

    ${cabecera(c)}

    <main>
      <!-- 1. INICIO: papel → sistema -->
      ${inicio(c)}

      <!-- 2. TRABAJO -->
      ${trabajo(c)}

      <!-- 3. WEB3: hashgraph -->
      ${web3(c)}

      <!-- 4. IA: los tres proyectos de IA (discos.ts monta las portadas al acercarse) -->
      ${ia(c)}

      <!-- 5. LOGROS -->
      ${logros(c)}

      <!-- 6. DISCOGRAFÍA: una carátula por proyecto (discos.ts monta la galería al acercarse) -->
      ${discografia(c)}

      <!-- 7. SOBRE MÍ -->
      ${sobreMi(c)}

      <!-- 8. CIERRE -->
      ${cierre(c)}
    </main>
    <div class="lb" role="dialog" aria-modal="true" aria-label="${e(v.aria)}" hidden>
      <figure class="lb-fig">
        <img class="lb-img" src="" alt="" />
        <figcaption class="lb-pie"></figcaption>
      </figure>
      <button class="lb-cerrar" type="button" aria-label="${e(v.cerrar)}">${e(v.cerrar)}</button>
    </div>
    <div class="aviso" role="status" aria-live="polite"></div>`
}
