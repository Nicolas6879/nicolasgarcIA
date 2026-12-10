// Portadas SVG de la discografía de nicOS Records: una por proyecto (600x600), dibujadas con código.
// Los textos que llevan escritos salen del diccionario del idioma (`TextosPortadas`); los nombres propios y el sello "nicOS Records" no cambian.
import type { IdDisco, TextosPortadas } from '../contenido/tipos'

// ---------- Paleta y tipografías ----------
const G = '#161B26' // grafito
const A = '#D7DCE4' // aluminio
const O = '#FF7A45'
const P = '#FF3D7F'
const H = '#2DDC8C' // verde Hedera (solo Web3)
const F_T = "'Bricolage Grotesque Variable', system-ui, sans-serif"
const F_X = "'Instrument Sans Variable', system-ui, sans-serif"
const F_M = "'JetBrains Mono Variable', ui-monospace, monospace"
const F_S = "'Instrument Serif', 'Iowan Old Style', Georgia, serif"
const F_I = "Impact, 'Haettenschweiler', 'Arial Narrow Bold', sans-serif"
const F_G = "Georgia, 'Times New Roman', serif"

export const rng = (seed: number) => () => {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const f = (n: number) => n.toFixed(1)
const lin = (id: string, c1 = O, c2 = P, x1 = 0, y1 = 0, x2 = 1, y2 = 1, abs = false) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${abs ? ' gradientUnits="userSpaceOnUse"' : ''}><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`

// ---------- Sistema de sello (igual en las 14 portadas) ----------
function sello(n: number, anio: number, fg: string, y = 36, bg?: string): string {
  const cat = 'NG-' + String(n).padStart(3, '0')
  return `<g font-family="${F_M}" fill="${fg}">
    ${bg ? `<rect x="0" y="0" width="600" height="${y + 18}" fill="${bg}"/>` : ''}
    <circle cx="42" cy="${y}" r="12" fill="none" stroke="${fg}" stroke-width="1.6"/>
    <text x="42" y="${y + 3.4}" font-size="9.5" font-weight="800" text-anchor="middle">NG</text>
    <text x="62" y="${y + 3.6}" font-size="10.5" font-weight="700" letter-spacing="2.2">nicOS RECORDS</text>
    <text x="570" y="${y + 3.6}" font-size="10.5" font-weight="700" text-anchor="end" letter-spacing="1.2">${cat} · ${anio}</text>
  </g>`
}

// Foto impresa (captura real de la demo) pegada dentro de la carátula
function polaroid(p: string, href: string, x: number, y: number, w: number, rot: number, cap: string, tape = true): string {
  const h = w / 1.6
  const fw = w + 14
  const fh = h + 14 + 24
  return `<defs><filter id="${p}sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#000" flood-opacity=".55"/></filter>
    <clipPath id="${p}pc"><rect x="${f(-w / 2)}" y="${f(-fh / 2 + 7)}" width="${f(w)}" height="${f(h)}"/></clipPath></defs>
  <g transform="translate(${x} ${y}) rotate(${rot})">
    <rect x="${f(-fw / 2)}" y="${f(-fh / 2)}" width="${f(fw)}" height="${f(fh)}" fill="#ECEFF4" filter="url(#${p}sh)"/>
    <image href="/img/discos/${href}" x="${f(-w / 2)}" y="${f(-fh / 2 + 7)}" width="${f(w)}" height="${f(h)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${p}pc)"/>
    <rect x="${f(-w / 2)}" y="${f(-fh / 2 + 7)}" width="${f(w)}" height="${f(h)}" fill="none" stroke="#000" stroke-opacity=".25"/>
    <text x="0" y="${f(fh / 2 - 8)}" font-family="${F_M}" font-size="9" font-weight="700" fill="${G}" text-anchor="middle" letter-spacing="1">${cap}</text>
    ${tape ? `<rect x="-26" y="${f(-fh / 2 - 7)}" width="52" height="15" fill="#FFE9B0" fill-opacity=".75" transform="rotate(-3)"/>` : ''}
  </g>`
}

/** Dibuja una portada 600x600. `p` es un prefijo único para los ids del SVG; `tx` son los textos del idioma. */
export type Arte = (p: string, n: number, anio: number, tx: TextosPortadas) => string

// ============ 01 · ISO 9001 · estilo suizo ============
const arte1: Arte = (p, n, y, { calidad: tx }) => {
  let rejilla = ''
  for (let i = 0; i < 8; i++) rejilla += `<line x1="${28 + i * 77.7}" y1="0" x2="${28 + i * 77.7}" y2="600"/>`
  for (let i = 0; i < 8; i++) rejilla += `<line x1="0" y1="${28 + i * 77.7}" x2="600" y2="${28 + i * 77.7}"/>`
  const mods = tx.modulos
  const cuadros = mods
    .map((m, i) => {
      const x = 28 + i * 44
      const marca =
        i === 5
          ? `<path d="M${x + 9} ${486} l8 8 l12 -16" stroke="${G}" stroke-width="3.2" fill="none"/>`
          : `<path d="M${x + 9} ${486} l8 8 l12 -16" stroke="${G}" stroke-width="3" fill="none"/>`
      return `<rect x="${x}" y="466" width="36" height="36" fill="${i === 5 ? `url(#${p}g)` : 'none'}" stroke="${G}" stroke-width="2.4"/>${marca}
      <text x="${x}" y="520" font-family="${F_M}" font-size="9" font-weight="700" fill="${G}" letter-spacing="1">${m}</text>`
    })
    .join('')
  return `<defs>${lin(p + 'g')}</defs>
  <rect width="600" height="600" fill="${A}"/>
  <g stroke="${G}" stroke-opacity=".11" stroke-width="1">${rejilla}</g>
  <rect x="338" y="80" width="234" height="234" fill="url(#${p}g)"/>
  <text x="28" y="404" font-family="${F_T}" font-size="296" font-weight="800" fill="${G}" textLength="548" lengthAdjust="spacingAndGlyphs" style="font-variation-settings:'wdth' 75">9001</text>
  <text x="28" y="132" font-family="${F_M}" font-size="46" font-weight="800" fill="${G}" letter-spacing="2">ISO</text>
  <rect x="28" y="144" width="62" height="8" fill="${G}"/>
  ${cuadros}
  <text x="300" y="484" font-family="${F_T}" font-size="29" font-weight="800" fill="${G}" letter-spacing="-.5">${tx.titulo1}</text>
  <text x="300" y="516" font-family="${F_T}" font-size="29" font-weight="800" fill="${G}" letter-spacing="-.5">${tx.titulo2}</text>
  <text x="300" y="554" font-family="${F_M}" font-size="10.5" font-weight="500" fill="${G}" letter-spacing="1.4">${tx.sub}</text>
  ${sello(n, y, G)}`
}

// ============ 02 · Preoperacionales · crestas de onda (hoja → sonido) ============
const arte2: Arte = (p, n, y, { preoperacionales: tx }) => {
  const r = rng(11)
  let ondas = ''
  let hoja = ''
  const filas = 11
  for (let i = 0; i < filas; i++) {
    const y0 = 150 + i * 34
    let d = `M232,${y0}`
    for (let x = 236; x <= 586; x += 4) {
      const e =
        Math.exp(-Math.pow((x - 440) / 85, 2)) * (0.6 + 0.4 * Math.sin(i * 1.7)) + Math.exp(-Math.pow((x - 330) / 38, 2)) * 0.4
      d += ` L${x},${f(y0 - e * (6 + r() * 46))}`
    }
    ondas += `<path d="${d} L586,${y0 + 30} L232,${y0 + 30} Z" fill="${G}"/><path d="${d}" fill="none" stroke="url(#${p}w)" stroke-width="1.8" stroke-linejoin="round"/>`
    const ok = i % 4 !== 2
    hoja += `<rect x="56" y="${y0 - 9}" width="17" height="17" fill="none" stroke="${G}" stroke-width="2"/>
      ${ok ? `<path d="M59 ${y0} l5 6 l10 -14" stroke="${O}" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
      <rect x="88" y="${y0 - 2}" width="${70 + ((i * 37) % 70)}" height="5" fill="${G}" fill-opacity=".38"/>`
  }
  return `<defs><linearGradient id="${p}w" gradientUnits="userSpaceOnUse" x1="232" y1="0" x2="586" y2="0"><stop offset="0" stop-color="${A}"/><stop offset=".5" stop-color="${O}"/><stop offset="1" stop-color="${P}"/></linearGradient></defs>
  <rect width="600" height="600" fill="${G}"/>
  <rect x="42" y="114" width="196" height="410" fill="#000" fill-opacity=".4"/>
  <rect x="36" y="108" width="196" height="410" fill="${A}"/>
  <path d="M206 108 L232 134 L206 134 Z" fill="#aab1bf"/>
  <text x="56" y="132" font-family="${F_M}" font-size="9" font-weight="800" fill="${G}" letter-spacing="1.6">${tx.hoja}</text>
  ${hoja}
  ${ondas}
  <rect x="36" y="108" width="196" height="410" fill="none"/>
  <text x="36" y="562" font-family="${F_T}" font-size="42" font-weight="800" fill="${A}" letter-spacing="-1">${tx.titulo}</text>
  <text x="580" y="562" font-family="${F_M}" font-size="10" fill="${O}" text-anchor="end" letter-spacing="1.4">${tx.sub}</text>
  ${sello(n, y, A)}`
}

// ============ 03 · Expedientes · pila de carpetas isométricas ============
const arte3: Arte = (p, n, y, { expedientes: tx }) => {
  const ox = 262
  const oy = 300
  const W = 240
  const D = 170
  const iso = (x: number, yy: number, z: number): string => `${f(ox + (x - yy) * 0.866)},${f(oy + (x + yy) * 0.5 - z)}`
  const poly = (pts: string[], fill: string, extra = '') => `<polygon points="${pts.join(' ')}" fill="${fill}" ${extra}/>`
  let out = ''
  const N = 6
  for (let i = 0; i < N; i++) {
    const top = i === N - 1
    const z0 = i * 20 + (top ? 40 : 0)
    const z1 = z0 + 14
    const dx = ((i * 7) % 5) - 2
    const tab0 = [0.04, 0.38, 0.7][i % 3] * W
    const tab1 = tab0 + 0.26 * W
    const cT = top ? `url(#${p}g)` : i % 2 ? '#C7CDD8' : A
    const cL = top ? '#D9532B' : i % 2 ? '#8E97A8' : '#9BA4B5'
    const cR = top ? '#B02F5E' : i % 2 ? '#6F788A' : '#7B8497'
    const X = dx * 2
    if (top) {
      // hojas asomando de la carpeta de abajo
      out += poly([iso(X + 22, -34, z0 - 10), iso(X + W - 22, -34, z0 - 10), iso(X + W - 22, D - 50, z0 - 10), iso(X + 22, D - 50, z0 - 10)], '#F4F6FA')
      out += poly([iso(X + 30, -44, z0 - 4), iso(X + W - 40, -44, z0 - 4), iso(X + W - 40, D - 60, z0 - 4), iso(X + 30, D - 60, z0 - 4)], '#E7EAF0')
    }
    out += poly([iso(X, D, z0), iso(X + W, D, z0), iso(X + W, D, z1), iso(X, D, z1)], cL)
    out += poly([iso(X + W, 0, z0), iso(X + W, D, z0), iso(X + W, D, z1), iso(X + W, 0, z1)], cR)
    out += poly([iso(X + tab0, 0, z1), iso(X + tab0 + 10, -22, z1), iso(X + tab1 - 10, -22, z1), iso(X + tab1, 0, z1)], top ? `url(#${p}g)` : i % 3 === 0 ? O : cT)
    out += poly([iso(X, 0, z1), iso(X + W, 0, z1), iso(X + W, D, z1), iso(X, D, z1)], cT)
    // pestaña y línea de etiqueta
    out += `<polyline points="${iso(X + 26, D - 30, z1)} ${iso(X + 120, D - 30, z1)}" stroke="${G}" stroke-opacity=".35" stroke-width="3" fill="none"/>`
  }
  const dots: string[] = []
  for (let a = 0; a < 14; a++) for (let b = 0; b < 14; b++) dots.push(`<circle cx="${a * 44 + (b % 2) * 22}" cy="${b * 38}" r="1.6"/>`)
  return `<defs>${lin(p + 'g', O, P, 0, 0, 1, 1)}<filter id="${p}b"><feGaussianBlur stdDeviation="12"/></filter></defs>
  <rect width="600" height="600" fill="#12161f"/>
  <g fill="${A}" fill-opacity=".13">${dots.join('')}</g>
  <polygon points="${iso(-10, 10, 0)} ${iso(W + 30, 10, 0)} ${iso(W + 30, D + 40, 0)} ${iso(-10, D + 40, 0)}" fill="#000" fill-opacity=".65" filter="url(#${p}b)" transform="translate(30 34)"/>
  ${out}
  <text x="34" y="556" font-family="${F_T}" font-size="54" font-weight="800" fill="${A}" letter-spacing="-1.5">${tx.titulo}</text>
  <text x="38" y="584" font-family="${F_S}" font-size="26" font-style="italic" fill="${O}">${tx.subtitulo}</text>
  <text x="566" y="584" font-family="${F_M}" font-size="10.5" font-weight="700" fill="${A}" fill-opacity=".8" text-anchor="end" letter-spacing="1.2">${tx.sub}</text>
  ${sello(n, y, A)}`
}

// ============ 04 · Migración desde C# · código que se derrite ============
const arte4: Arte = (p, n, y, { migracion: tx }) => {
  const r = rng(404)
  const lineas = [
    'public class Pedido : Form {',
    '  private SqlConnection cn;',
    '  void Guardar_Click(object s,',
    '        EventArgs e) {',
    '    var cmd = new SqlCommand(sql, cn);',
    '    cmd.ExecuteNonQuery();',
    '  }  }',
  ]
  let yy = 78
  let texto = ''
  lineas.forEach((l, i) => {
    const s = 1 + i * 0.26 + i * i * 0.03
    texto += `<text transform="translate(30 ${f(yy)}) scale(1 ${f(s)})" font-family="${F_M}" font-size="19" font-weight="600" fill="${A}" fill-opacity="${f(1 - i * 0.07)}" xml:space="preserve">${l.replace(/</g, '&lt;')}</text>`
    yy += 24 * s
  })
  let barras = ''
  for (let x = 0; x < 600; x += 5) {
    const cluster = 0.5 + 0.5 * Math.sin(x * 0.021) * Math.cos(x * 0.0073 + 1)
    const len = 30 + Math.pow(r(), 1.6) * 150 * (0.35 + cluster)
    const w = r() > 0.88 ? 10 : 5
    barras += `<rect x="${x}" y="262" width="${w}" height="${f(len)}" rx="${w / 2}" fill="url(#${p}m)"/><circle cx="${x + w / 2}" cy="${f(262 + len)}" r="${w * 0.85}" fill="url(#${p}m)"/>`
  }
  return `<defs>${lin(p + 'm', A, P, 0, 262, 0, 440, true).replace('<stop offset="1"', `<stop offset=".45" stop-color="${O}"/><stop offset="1"`)}</defs>
  <rect width="600" height="600" fill="#0d1017"/>
  ${texto}
  <mask id="${p}mk" maskUnits="userSpaceOnUse" x="0" y="240" width="600" height="260"><linearGradient id="${p}mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".3" stop-color="#fff"/></linearGradient><rect x="0" y="240" width="600" height="260" fill="url(#${p}mg)"/></mask>
  <g mask="url(#${p}mk)">${barras}</g>
  <g font-family="${F_M}" font-weight="700" font-size="17" xml:space="preserve">
    <text x="30" y="508" fill="${O}">Route::post('/pedidos',</text>
    <text x="30" y="530" fill="${P}">  [PedidoController::class, 'store']);</text>
  </g>
  <text x="30" y="590" font-family="${F_I}" font-size="58" fill="${A}" letter-spacing="1">${tx.titulo}</text>
  <text x="570" y="590" font-family="${F_M}" font-size="13" font-weight="800" text-anchor="end" fill="${O}" letter-spacing="1">C# → VUE · LARAVEL</text>
  ${sello(n, y, A)}`
}

// ============ 05 · Servidor MCP · archivador de fichas + cable ============
const arte5: Arte = (p, n, y, { mcp: tx }) => {
  const letras = [...'A-C D-F G-I J-L M-O P-R S-U V-X Y-Z 0-9'.split(' '), ...tx.cajones]
  let cajones = ''
  let k = 0
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const x = 45 + j * 130
      const yy = 72 + i * 72
      const abierto = i === 1 && j === 2
      const lt = letras[k++]
      if (abierto) {
        cajones += `<rect x="${x}" y="${yy}" width="120" height="62" fill="#0a0d13" stroke="${A}" stroke-opacity=".3" stroke-width="1.5"/>`
        continue
      }
      cajones += `<g><rect x="${x}" y="${yy}" width="120" height="62" fill="#1d2433" stroke="${A}" stroke-opacity=".55" stroke-width="1.5"/>
        <rect x="${x + 28}" y="${yy + 10}" width="64" height="20" fill="none" stroke="${A}" stroke-opacity=".7"/>
        <text x="${x + 60}" y="${yy + 24}" font-family="${F_M}" font-size="10.5" font-weight="700" fill="${A}" text-anchor="middle">${lt}</text>
        <rect x="${x + 43}" y="${yy + 42}" width="34" height="8" rx="4" fill="${A}" fill-opacity=".8"/></g>`
    }
  }
  const ax = 45 + 2 * 130
  const ay = 72 + 72 + 24
  return `<defs>${lin(p + 'g', O, P, 0, 0, 1, 1)}${lin(p + 'c', O, P, 0, 0, 1, 1)}<filter id="${p}s"><feDropShadow dx="0" dy="10" stdDeviation="9" flood-opacity=".7"/></filter></defs>
  <rect width="600" height="600" fill="${G}"/>
  <rect x="30" y="58" width="540" height="304" fill="#10141c" stroke="${A}" stroke-opacity=".25"/>
  ${cajones}
  <g transform="rotate(-5 ${ax + 60} ${ay})"><rect x="${ax + 14}" y="${ay - 52}" width="92" height="64" fill="#F4F6FA"/><rect x="${ax + 26}" y="${ay - 38}" width="50" height="5" fill="${G}" fill-opacity=".5"/><rect x="${ax + 26}" y="${ay - 26}" width="66" height="5" fill="${G}" fill-opacity=".35"/></g>
  <g filter="url(#${p}s)"><rect x="${ax - 4}" y="${ay}" width="128" height="68" fill="url(#${p}g)"/>
    <rect x="${ax + 32}" y="${ay + 12}" width="64" height="20" fill="none" stroke="${G}" stroke-width="1.5"/>
    <text x="${ax + 64}" y="${ay + 26}" font-family="${F_M}" font-size="10.5" font-weight="800" fill="${G}" text-anchor="middle">${tx.ficha}</text>
    <rect x="${ax + 47}" y="${ay + 46}" width="34" height="8" rx="4" fill="${G}"/></g>
  <path d="M${ax + 62} ${ay + 54} C ${ax + 62} 420, 360 390, 396 490" stroke="url(#${p}c)" stroke-width="10" fill="none" stroke-linecap="round"/>
  <rect x="480" y="462" width="96" height="62" rx="9" fill="#0a0d13" stroke="${A}" stroke-opacity=".55" stroke-width="1.6"/>
  <rect x="494" y="476" width="30" height="8" rx="2" fill="${A}" fill-opacity=".25"/><rect x="494" y="500" width="30" height="8" rx="2" fill="${A}" fill-opacity=".25"/>
  <rect x="382" y="466" width="62" height="54" rx="10" fill="${A}"/><rect x="444" y="476" width="52" height="8" fill="${A}"/><rect x="444" y="500" width="52" height="8" fill="${A}"/>
  <rect x="394" y="478" width="34" height="6" fill="${G}" fill-opacity=".35"/>
  <text x="34" y="536" font-family="${F_T}" font-size="176" font-weight="800" fill="${A}" letter-spacing="-8" textLength="336" lengthAdjust="spacingAndGlyphs">MCP</text>
  <text x="38" y="572" font-family="${F_M}" font-size="12" font-weight="700" fill="${O}" letter-spacing="2">${tx.sub}</text>
  ${sello(n, y, A)}`
}

// ============ 06 · Tacaño · moneda partida (risografía) ============
const arte6: Arte = (p, n, y) => {
  const crack = '305,96 322,160 292,212 288,250 286,290 290,340 280,388 314,432 298,482'
  const mitad = (lado: 'i' | 'd') => {
    const tr = lado === 'i' ? 'translate(-26 12) rotate(-6 300 290)' : 'translate(24 -10) rotate(5 300 290)'
    const clip = lado === 'i' ? `M${crack.split(' ').join(' L')} L0,482 L0,96 Z` : `M${crack.split(' ').join(' L')} L600,482 L600,96 Z`
    return `<clipPath id="${p}c${lado}"><path d="${clip}"/></clipPath>
    <g transform="${tr}"><g clip-path="url(#${p}c${lado})">
      <circle cx="309" cy="298" r="172" fill="${P}" style="mix-blend-mode:multiply"/>
      <use href="#${p}coin"/></g>
      <polyline points="${crack}" fill="none" stroke="${G}" stroke-width="2.4" stroke-dasharray="2 5" opacity=".9"/></g>`
  }
  let halftone = ''
  for (let a = 0; a < 30; a++) for (let b = 0; b < 26; b++) halftone += `<circle cx="${a * 8 + (b % 2) * 4}" cy="${b * 8}" r="2.1"/>`
  return `<defs>
    <filter id="${p}n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix type="saturate" values="0"/></filter>
    <radialGradient id="${p}r" cx="0" cy="1" r="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
    <mask id="${p}hm"><rect width="240" height="210" fill="url(#${p}r)"/></mask>
    <path id="${p}arc" d="M300,290 m-132,0 a132,132 0 1,1 264,0 a132,132 0 1,1 -264,0"/>
    <g id="${p}coin">
      <circle cx="300" cy="290" r="172" fill="${O}"/>
      <circle cx="300" cy="290" r="165" fill="none" stroke="${G}" stroke-width="3" stroke-dasharray="3 5"/>
      <circle cx="300" cy="290" r="146" fill="none" stroke="${G}" stroke-width="3"/>
      <text font-family="${F_I}" font-size="21" fill="${G}" letter-spacing="3"><textPath href="#${p}arc" startOffset="0">TACAÑO ★ PLUGIN OPEN SOURCE ★ TOKENS ★ TACAÑO ★ </textPath></text>
      <text x="300" y="332" font-family="${F_I}" font-size="136" fill="${G}" text-anchor="middle" letter-spacing="-2">−39%</text>
    </g></defs>
  <rect width="600" height="600" fill="#E6E1D6"/>
  <g transform="translate(0 390)" fill="${P}" fill-opacity=".85" mask="url(#${p}hm)" style="mix-blend-mode:multiply">${halftone}</g>
  <ellipse cx="320" cy="500" rx="190" ry="16" fill="${G}" fill-opacity=".18"/>
  ${mitad('i')}${mitad('d')}
  <text x="26" y="586" font-family="${F_S}" font-size="124" font-style="italic" fill="${G}" letter-spacing="-3" style="mix-blend-mode:multiply">Tacaño</text>
  <rect width="600" height="600" filter="url(#${p}n)" opacity=".16" style="mix-blend-mode:multiply"/>
  ${sello(n, y, G)}`
}

// ============ 07 · Asistente de IA interno · fotograma de cine ============
const arte7: Arte = (p, n, y, { asistente: tx }) => {
  const r = rng(77)
  let humo = ''
  for (let i = 0; i < 9; i++) humo += `<ellipse cx="${f(168 + i * 15 + r() * 20)}" cy="${f(280 - i * 20)}" rx="${f(18 + i * 7)}" ry="${f(12 + i * 4)}" fill="#f3c4d8" fill-opacity="${f(0.4 - i * 0.03)}" filter="url(#${p}b6)"/>`
  let diente = ''
  for (let i = 0; i < 5; i++) diente += `L${252 + i * 34},${408} L${252 + i * 34},${390} L${286 + i * 34},${408} `
  // ventanas encendidas en los edificios altos (coordenadas del skyline, antes del desplazamiento)
  let ventanas = ''
  const bloques: [number, number, number, number][] = [[120, 16, 334, 394], [164, 18, 304, 394], [214, 18, 376, 406], [440, 12, 354, 406], [524, 24, 364, 384], [500, 72, 390, 406], [26, 60, 398, 408]]
  for (const [bx, bw, by0, by1] of bloques) for (let wy = by0; wy < by1 - 3; wy += 9) for (let wx = bx + 3; wx < bx + bw - 4; wx += 7) if (r() > 0.42) ventanas += `<rect x="${wx}" y="${wy}" width="3.4" height="4.6" fill="#FFD3A0"/>`
  return `<defs>
    <linearGradient id="${p}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34205f"/><stop offset=".42" stop-color="#b3367a"/><stop offset=".74" stop-color="${P}"/><stop offset="1" stop-color="#FFB066"/></linearGradient>
    <linearGradient id="${p}pn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1228"/><stop offset="1" stop-color="#0c0a12"/></linearGradient>
    <filter id="${p}b6"><feGaussianBlur stdDeviation="9"/></filter><filter id="${p}b2"><feGaussianBlur stdDeviation="3"/></filter>
    <filter id="${p}n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="9"/><feColorMatrix type="saturate" values="0"/></filter>
    <clipPath id="${p}fr"><rect x="0" y="70" width="600" height="360"/></clipPath></defs>
  <rect width="600" height="600" fill="url(#${p}pn)"/>
  <g clip-path="url(#${p}fr)">
    <rect y="70" width="600" height="360" fill="url(#${p}s)"/>
    <circle cx="432" cy="372" r="150" fill="#FF9A5A" fill-opacity=".55" filter="url(#${p}b6)"/>
    <circle cx="432" cy="372" r="84" fill="#FFE9CF" filter="url(#${p}b2)"/>
    ${humo}
    <g transform="translate(0 -34)">
      <path d="M0,430 L0,396 L26,396 L26,380 L46,392 L46,380 L66,392 L66,380 L86,392 L86,396 L120,396 L120,330 L136,330 L136,396 L164,396 L164,300 L182,300 L182,396 L214,396 L214,372 L232,372 L232,408 ${diente} L440,408 L440,350 L452,350 L452,408 L500,408 L500,386 L524,386 L524,360 L548,360 L548,386 L572,386 L572,408 L600,408 L600,440 L0,440 Z" fill="#150b20"/>
      ${ventanas}
    </g>
    <g transform="translate(300 202)"><rect x="-96" y="-38" width="192" height="76" rx="24" fill="#F1F3F7"/><path d="M-32 37 L-52 66 L-6 37 Z" fill="#F1F3F7"/>
      <circle cx="-34" cy="0" r="8" fill="${G}"/><circle cx="0" cy="0" r="8" fill="${G}"/><circle cx="34" cy="0" r="8" fill="${O}"/></g>
    <rect x="0" y="70" width="600" height="360" filter="url(#${p}n)" opacity=".16" style="mix-blend-mode:overlay"/>
    <rect x="132" y="386" width="336" height="34" rx="7" fill="#000" fill-opacity=".62"/>
    <text x="300" y="411" font-family="${F_X}" font-size="22" font-weight="700" fill="#fff" text-anchor="middle">${tx.pregunta}</text>
  </g>
  <text x="300" y="512" font-family="${F_S}" font-size="78" font-style="italic" fill="#EEF1F6" text-anchor="middle" letter-spacing="-1">${tx.titulo}</text>
  <text x="300" y="546" font-family="${F_M}" font-size="14" font-weight="800" fill="#FF9A68" text-anchor="middle" letter-spacing="4">${tx.subtitulos}</text>
  <text x="300" y="574" font-family="${F_M}" font-size="11.5" font-weight="600" fill="${A}" fill-opacity=".85" text-anchor="middle" letter-spacing="2">${tx.sub}</text>
  ${sello(n, y, A, 36)}`
}

// ============ 08 · Willys por Colombia · jazz de Blue Note, el jeep en líneas ============
const arte8: Arte = (p, n, y, { willys: tx }) => {
  const rueda = (cx: number, cy: number) => `<circle cx="${cx}" cy="${cy}" r="27" fill="${G}" stroke="${A}" stroke-width="7"/><circle cx="${cx}" cy="${cy}" r="14" fill="${O}" stroke="${A}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="3.5" fill="${A}"/>`
  let pauta = ''
  for (let i = 0; i < 5; i++) {
    let d = ''
    for (let x = -10; x <= 610; x += 10) d += `${x === -10 ? 'M' : 'L'}${x},${f(412 + i * 11 + Math.sin(x / 55 + 0.4) * 9)}`
    pauta += `<path d="${d}" fill="none" stroke="${A}" stroke-width="2.6"/>`
  }
  const nota = (x: number, yy: number, r: number) => `<g transform="translate(${x} ${yy}) rotate(${r})"><ellipse cx="0" cy="0" rx="10" ry="7.5" transform="rotate(-20)" fill="${A}"/><rect x="8" y="-38" width="3" height="38" fill="${A}"/><path d="M11 -38 q14 6 8 22" stroke="${A}" stroke-width="3" fill="none"/></g>`
  return `<defs>${lin(p + 'g', A, '#EEF1F6', 0, 0, 1, 1)}</defs>
  <rect width="600" height="600" fill="${O}"/>
  <circle cx="340" cy="250" r="196" fill="${G}"/>
  <circle cx="340" cy="250" r="176" fill="none" stroke="${A}" stroke-opacity=".18" stroke-width="1.5"/>
  <rect x="0" y="470" width="600" height="130" fill="${G}"/>
  <g transform="translate(60 178) scale(1.62)" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke="${A}" stroke-width="5.5">
    <path d="M30 66 L136 66 L146 58 L244 58 Q262 58 264 74 L264 104 L36 104 Q30 104 30 98 Z" fill="${G}"/>
    <path d="M146 58 L138 18 L170 18 L172 58" fill="${O}" fill-opacity=".85"/>
    <path d="M160 70 L244 70" stroke-width="3.5"/>
    <path d="M112 66 L112 98 M124 66 Q150 66 150 80" stroke-width="3.5"/>
    <path d="M70 66 L70 34 Q70 28 76 28 L86 28 L88 66" stroke-width="4.5"/>
    <path d="M120 62 L134 40" stroke-width="3.5"/><ellipse cx="128" cy="38" rx="12" ry="4" transform="rotate(-24 128 38)" stroke-width="3.5"/>
    <circle cx="256" cy="76" r="8" fill="${O}" stroke-width="4"/>
    <path d="M244 84 L244 98 M250 84 L250 98 M256 84 L256 98" stroke-width="3"/>
    <circle cx="20" cy="80" r="17" fill="${G}"/><circle cx="20" cy="80" r="7" stroke-width="3.5"/>
    <path d="M26 66 Q30 56 44 56 L60 56" stroke-width="3.5"/>
    ${rueda(78, 108)}${rueda(222, 108)}
  </g>
  ${pauta}
  ${nota(470, 392, -8)}${nota(520, 372, 10)}${nota(560, 340, -4)}
  <text x="24" y="560" font-family="${F_T}" font-size="116" font-weight="800" fill="${O}" letter-spacing="-5" textLength="372" lengthAdjust="spacingAndGlyphs">willys</text>
  <text x="26" y="588" font-family="${F_M}" font-size="13" font-weight="800" fill="${A}" letter-spacing="3">${tx.sub}</text>
  ${polaroid(p, 'foto-willys.webp', 498, 516, 150, 6, tx.foto)}
  ${sello(n, y, G)}`
}

// ============ 09 · PULSO Tanda · la ronda como tocadiscos y reloj (Bauhaus) ============
const arte9: Arte = (p, n, y, { pulso: tx }) => {
  const cx = 432
  const cy = 402
  const R = 218
  const Rm = 150 // órbita de las monedas
  let marcas = ''
  for (let i = 0; i < 60; i++) {
    const a = (i * 6 - 90) * (Math.PI / 180)
    const l = i % 5 === 0 ? 16 : 7
    marcas += `<line x1="${f(cx + Math.cos(a) * (R - 8))}" y1="${f(cy + Math.sin(a) * (R - 8))}" x2="${f(cx + Math.cos(a) * (R - 8 - l))}" y2="${f(cy + Math.sin(a) * (R - 8 - l))}" stroke="${A}" stroke-opacity="${i % 5 === 0 ? 0.9 : 0.4}" stroke-width="${i % 5 === 0 ? 2.6 : 1.4}"/>`
  }
  let surcos = ''
  for (const rr of [196, 184, 120, 108, 96, 86]) surcos += `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="none" stroke="${A}" stroke-opacity=".1" stroke-width="1.4"/>`
  const pos = (i: number) => {
    const a = (-90 + i * 72) * (Math.PI / 180)
    return [cx + Math.cos(a) * Rm, cy + Math.sin(a) * Rm] as const
  }
  let monedas = ''
  for (let i = 0; i < 5; i++) {
    const [x, yy] = pos(i)
    if (i === 0) monedas += `<circle cx="${f(x)}" cy="${f(yy)}" r="31" fill="url(#${p}g)"/><path d="M${f(x)} ${f(yy - 16)} l4.8 10.4 11.2 1.3 -8.4 7.6 2.4 11 -10 -5.6 -10 5.6 2.4 -11 -8.4 -7.6 11.2 -1.3 Z" fill="${G}"/>`
    else if (i === 3) monedas += `<circle cx="${f(x)}" cy="${f(yy)}" r="43" fill="none" stroke="${P}" stroke-width="3" stroke-dasharray="6 5"/><circle cx="${f(x)}" cy="${f(yy)}" r="31" fill="${P}"/><text x="${f(x)}" y="${f(yy + 8)}" font-family="${F_T}" font-size="25" font-weight="800" fill="${G}" text-anchor="middle">${i + 1}</text>`
    else monedas += `<circle cx="${f(x)}" cy="${f(yy)}" r="31" fill="${A}"/><circle cx="${f(x)}" cy="${f(yy)}" r="24" fill="none" stroke="${G}" stroke-opacity=".35" stroke-width="1.6"/><text x="${f(x)}" y="${f(yy + 8)}" font-family="${F_T}" font-size="25" font-weight="800" fill="${G}" text-anchor="middle">${i + 1}</text>`
  }
  const [mx, my] = pos(3)
  return `<defs>${lin(p + 'g')}${lin(p + 'l', P, O, 0, 0, 1, 0)}${lin(p + 'e', O, P)}</defs>
  <rect width="600" height="600" fill="${A}"/>
  <rect x="0" y="0" width="600" height="62" fill="${G}"/>
  <circle cx="${cx}" cy="${cy}" r="${R}" fill="${G}"/>
  ${surcos}${marcas}
  <path d="M0 372 L200 372 L214 364 L232 410 L252 322 L272 396 L286 372 L600 372" fill="none" stroke="url(#${p}l)" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
  <line x1="${cx}" y1="${cy}" x2="${f(mx)}" y2="${f(my)}" stroke="${P}" stroke-width="7" stroke-linecap="round"/>
  <line x1="${cx}" y1="${cy}" x2="${f(cx - (mx - cx) * 0.28)}" y2="${f(cy - (my - cy) * 0.28)}" stroke="${P}" stroke-width="7" stroke-linecap="round"/>
  ${monedas}
  <circle cx="${cx}" cy="${cy}" r="58" fill="url(#${p}e)"/>
  <circle cx="${cx}" cy="${cy}" r="9" fill="${G}"/><circle cx="${cx}" cy="${cy}" r="3.4" fill="${A}"/>
  <text x="26" y="168" font-family="${F_T}" font-size="124" font-weight="800" fill="${G}" letter-spacing="-5">PULSO</text>
  <text x="30" y="222" font-family="${F_S}" font-size="60" font-style="italic" fill="${G}">tanda</text>
  <rect x="30" y="238" width="64" height="8" fill="${P}"/>
  <g font-family="${F_M}" font-size="10.5" font-weight="800" fill="${G}" letter-spacing="1.6">${tx.lineas.map((l, k) => `<text x="30" y="${278 + k * 18}">${l}</text>`).join('')}</g>
  ${polaroid(p, 'foto-pulso.webp', 112, 478, 158, -6, tx.foto)}
  <text x="26" y="584" font-family="${F_M}" font-size="10" font-weight="800" fill="${G}" letter-spacing="2">${tx.sub}</text>
  ${sello(n, y, A)}`
}

// ============ 10 · ScoutBrief · expediente con tachaduras ============
const arte10: Arte = (p, n, y, { scoutbrief: tx }) => {
  const r = rng(10)
  let lineas = ''
  for (let i = 0; i < 9; i++) {
    const yy = 214 + i * 27
    const w = 120 + r() * 170
    lineas += `<rect x="74" y="${yy}" width="${f(w)}" height="15" fill="${G}"/>`
    if (i % 3 === 1) lineas += `<text x="${f(80 + w)}" y="${yy + 12}" font-family="${F_M}" font-size="12" fill="${G}" font-weight="700">  ${tx.items[i % 3]}</text>`
  }
  return `<defs>${lin(p + 'g')}<filter id="${p}s" x="-10%" y="-10%" width="125%" height="125%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-opacity=".6"/></filter>
    <clipPath id="${p}lens"><circle cx="410" cy="432" r="64"/></clipPath></defs>
  <rect width="600" height="600" fill="#0e1118"/>
  <g transform="rotate(-3 300 320)" filter="url(#${p}s)">
    <rect x="52" y="96" width="400" height="436" fill="${A}"/>
    <rect x="52" y="96" width="400" height="10" fill="${O}"/>
    <text x="74" y="156" font-family="${F_M}" font-size="29" font-weight="800" fill="${G}" letter-spacing="1">SCOUTBRIEF</text>
    <text x="74" y="180" font-family="${F_M}" font-size="11" font-weight="700" fill="${G}" fill-opacity=".7" letter-spacing="2.4">${tx.sub}</text>
    <line x1="74" y1="194" x2="430" y2="194" stroke="${G}" stroke-width="1.6"/>
    ${lineas}
    <g transform="translate(330 500) rotate(-9)"><rect x="-96" y="-22" width="196" height="44" fill="none" stroke="${H}" stroke-width="3.4"/><text x="2" y="6" font-family="${F_I}" font-size="22" fill="${H}" text-anchor="middle" letter-spacing="2">${tx.sello}</text></g>
  </g>
  <circle cx="410" cy="432" r="64" fill="${G}" fill-opacity=".92"/>
  <g clip-path="url(#${p}lens)"><text x="410" y="446" font-family="${F_I}" font-size="40" fill="${A}" text-anchor="middle" letter-spacing="2">HBAR</text><text x="410" y="470" font-family="${F_M}" font-size="10" font-weight="700" fill="${O}" text-anchor="middle" letter-spacing="2">${tx.cadaPago}</text><ellipse cx="386" cy="408" rx="30" ry="14" fill="#fff" fill-opacity=".12" transform="rotate(-30 386 408)"/></g>
  <circle cx="410" cy="432" r="64" fill="none" stroke="url(#${p}g)" stroke-width="12"/>
  <path d="M456 480 L520 544" stroke="url(#${p}g)" stroke-width="18" stroke-linecap="round"/>
  ${polaroid(p + 'q', 'foto-scout.webp', 474, 190, 172, 6, tx.foto)}
  <rect x="504" y="82" width="12" height="64" rx="6" fill="none" stroke="${A}" stroke-width="3" transform="rotate(6 510 114)" opacity=".9"/>
  ${sello(n, y, A)}`
}

// ============ 11 · Roast Pitch · fotocopia punk, cinco ojos y una diapositiva en llamas ============
const arte11: Arte = (p, n, y, { roast: tx }) => {
  let ojos = ''
  for (let i = 0; i < 5; i++) {
    const x = 76 + i * 112
    const dx = (2 - i) * -1.6
    ojos += `<g transform="translate(${x} 128)">
      <path d="M-46 4 Q0 -34 46 4 Q0 38 -46 4 Z" fill="#F3F4F7" stroke="${A}" stroke-width="1.5"/>
      <circle cx="${f(dx)}" cy="8" r="18" fill="${P}"/><circle cx="${f(dx)}" cy="8" r="7.5" fill="${G}"/>
      <path d="M-54 ${i < 2 ? -22 : -6} L54 ${i < 2 ? -6 : -22}" stroke="${A}" stroke-width="7" stroke-linecap="round" ${i === 2 ? 'transform="rotate(0)"' : ''}/>
    </g>`
  }
  // letras tipo recorte de revista
  const rec = (txt: string, x: number, yy: number, s: number) => {
    let o = ''
    let cx = x
    const cols: [string, string][] = [[A, G], [P, G], [G, A], [O, G], [A, P], [G, O]]
    txt.split('').forEach((ch, i) => {
      const [bg, fg] = cols[(i * 5 + txt.length) % cols.length]
      const w = s * 0.62
      const rot = ((i * 37) % 9) - 4
      o += `<g transform="translate(${f(cx)} ${yy}) rotate(${rot})"><rect x="-4" y="${-s * 0.86}" width="${f(w + 8)}" height="${f(s * 1.04)}" fill="${bg}"/><text x="${f(w / 2)}" y="0" font-family="${F_I}" font-size="${s}" fill="${fg}" text-anchor="middle">${ch}</text></g>`
      cx += w + 9
    })
    return o
  }
  let llamas = ''
  const r = rng(51)
  for (let i = 0; i < 9; i++) {
    const x = 120 + i * 40 + r() * 12
    const h = 70 + r() * 90
    llamas += `<path d="M${f(x - 28)} 440 Q${f(x - 22)} ${f(440 - h * 0.5)} ${f(x)} ${f(440 - h)} Q${f(x + 6)} ${f(440 - h * 0.45)} ${f(x + 28)} 440 Z" fill="url(#${p}f)"/>`
  }
  let puntos = ''
  for (let a = 0; a < 20; a++) for (let b = 0; b < 8; b++) puntos += `<circle cx="${a * 8 + (b % 2) * 4}" cy="${b * 8}" r="${f(1 + b * 0.25)}"/>`
  return `<defs>${lin(p + 'f', O, P, 0, 1, 0, 0)}
    <filter id="${p}r"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="2"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter>
    <filter id="${p}n"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="6"/><feColorMatrix type="saturate" values="0"/></filter></defs>
  <rect width="600" height="600" fill="#0e0f13"/>
  <g filter="url(#${p}r)">
  ${ojos}
  <g transform="rotate(-5 300 300)"><rect x="110" y="204" width="380" height="238" fill="${A}"/>
    <rect x="132" y="228" width="170" height="16" fill="${G}"/><rect x="132" y="258" width="250" height="9" fill="${G}" fill-opacity=".5"/><rect x="132" y="276" width="210" height="9" fill="${G}" fill-opacity=".5"/>
    <rect x="132" y="304" width="96" height="76" fill="${G}" fill-opacity=".18"/><rect x="244" y="304" width="96" height="76" fill="${G}" fill-opacity=".18"/><rect x="356" y="304" width="96" height="76" fill="${G}" fill-opacity=".18"/>
    ${llamas}
    <rect x="100" y="438" width="400" height="14" fill="${O}"/></g>
  <g transform="translate(40 500)" fill="${A}" fill-opacity=".14">${puntos}</g>
  ${rec('ROAST', 36, 546, 76)}${rec('PITCH', 318, 580, 56)}
  </g>
  <text x="300" y="190" font-family="${F_M}" font-size="11" font-weight="800" fill="${A}" text-anchor="middle" letter-spacing="3">${tx.sub}</text>
  ${polaroid(p + 'q', 'foto-roast.webp', 520, 466, 100, 8, tx.foto)}
  <rect width="600" height="600" filter="url(#${p}n)" opacity=".13" style="mix-blend-mode:screen"/>
  ${sello(n, y, A)}`
}

// ============ 12 · Hive Protocol · panal hexagonal ============
const arte12: Arte = (p, n, y, { hive: tx }) => {
  const r = rng(12)
  const s = 36
  const w = Math.sqrt(3) * s
  const hex = (cx: number, cy: number, k = s - 2) => {
    let d = ''
    for (let i = 0; i < 6; i++) {
      const a = ((60 * i + 30) * Math.PI) / 180
      d += `${i ? 'L' : 'M'}${f(cx + k * Math.cos(a))},${f(cy + k * Math.sin(a))}`
    }
    return d + 'Z'
  }
  let celdas = ''
  const centros: [number, number][] = []
  for (let row = -1; row < 12; row++) {
    for (let col = -1; col < 11; col++) {
      const cx = col * w + (row % 2 ? w / 2 : 0)
      const cy = 60 + row * 1.5 * s
      centros.push([cx, cy])
      const dist = Math.hypot(cx - 300, cy - 270)
      const v = r()
      let fill = 'none'
      if (v > 0.86) fill = `url(#${p}h)`
      else if (v > 0.7) fill = H
      const op = fill === H ? 0.1 + 0.2 * r() : 1
      celdas += `<path d="${hex(cx, cy)}" fill="${fill}" fill-opacity="${op}" stroke="${H}" stroke-opacity="${f(Math.max(0.1, 0.55 - dist / 700))}" stroke-width="1.5"/>`
    }
  }
  const cerca = (x: number, yy: number) => centros.reduce((b, c) => (Math.hypot(c[0] - x, c[1] - yy) < Math.hypot(b[0] - x, b[1] - yy) ? c : b))
  const ag = [cerca(300, 150), cerca(196, 300), cerca(404, 300)]
  const nombres = ['P', 'E', 'V']
  let agentes = `<polygon points="${ag.map((a) => a.join(',')).join(' ')}" fill="${H}" fill-opacity=".07" stroke="${H}" stroke-width="2" stroke-dasharray="4 5"/>`
  ag.forEach((a, i) => {
    agentes += `<path d="${hex(a[0], a[1], s + 6)}" fill="${G}" stroke="${H}" stroke-width="4"/><path d="${hex(a[0], a[1], s - 8)}" fill="${H}"/><text x="${f(a[0])}" y="${f(a[1] + 8)}" font-family="${F_T}" font-size="24" font-weight="800" fill="${G}" text-anchor="middle">${nombres[i]}</text>`
  })
  return `<defs>${lin(p + 'h', O, P)}<linearGradient id="${p}v" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="${G}" stop-opacity="0"/><stop offset=".78" stop-color="${G}"/></linearGradient>
    <linearGradient id="${p}t" x1="0" y1="0" x2="0" y2="1"><stop offset=".4" stop-color="${G}"/><stop offset="1" stop-color="${G}" stop-opacity="0"/></linearGradient><radialGradient id="${p}gl" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="${H}" stop-opacity=".22"/><stop offset="1" stop-color="${H}" stop-opacity="0"/></radialGradient></defs>
  <rect width="600" height="600" fill="${G}"/>
  <rect width="600" height="600" fill="url(#${p}gl)"/>
  ${celdas}${agentes}
  <rect width="600" height="600" fill="url(#${p}v)"/>
  <rect width="600" height="80" fill="url(#${p}t)"/>
  <text x="26" y="562" font-family="${F_T}" font-size="168" font-weight="800" fill="none" stroke="${A}" stroke-width="2.4" textLength="340" lengthAdjust="spacingAndGlyphs" letter-spacing="-4">HIVE</text>
  <text x="30" y="586" font-family="${F_M}" font-size="11.5" font-weight="800" fill="${H}" letter-spacing="2.6">${tx.sub}</text>
  ${polaroid(p, 'foto-hive.webp', 484, 484, 164, 5, tx.foto)}
  ${sello(n, y, A)}`
}

// ============ 13 · VerifiChain Visual · el visor ocupa toda la carátula ============
const arte13: Arte = (p, n, y, { verifichain: tx }) => {
  const r = rng(13)
  let granos = ''
  for (let i = 0; i < 420; i++) granos += `<circle cx="${f(300 + r() * 300)}" cy="${f(r() * 440)}" r="${f(0.7 + r() * 2)}" fill="${G}" fill-opacity="${f(0.12 + r() * 0.3)}"/>`
  const esq = (x: number, yy: number, w: number, h: number, c: string, k: number, sw: number) =>
    `<path d="M${x} ${yy + k} V${yy} H${x + k} M${x + w - k} ${yy} H${x + w} V${yy + k} M${x + w} ${yy + h - k} V${yy + h} H${x + w - k} M${x + k} ${yy + h} H${x} V${yy + h - k}" fill="none" stroke="${c}" stroke-width="${sw}"/>`
  const grieta = 'M476,0 L488,44 L462,98 L494,152 L470,206 L500,262 L478,330 L510,396 L496,440'
  return `<defs>${lin(p + 'a', '#F4F6FA', '#8F99AB', 0, 0, 0, 1)}${lin(p + 'h', '#C9D0DC', '#6C7689', 0, 0, 1, 0)}
    <linearGradient id="${p}fo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121722" stop-opacity="0"/><stop offset="1" stop-color="#121722"/></linearGradient>
    <radialGradient id="${p}vg" cx=".5" cy=".42" r=".72"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>
    <filter id="${p}gl"><feGaussianBlur stdDeviation="5"/></filter>
    <pattern id="${p}pa" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="${A}" stroke-opacity=".08"/></pattern>
    <pattern id="${p}pb" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M100 0H0V100" fill="none" stroke="${A}" stroke-opacity=".18"/></pattern></defs>
  <rect width="600" height="600" fill="#121722"/>
  <rect width="600" height="450" fill="url(#${p}pa)"/><rect width="600" height="450" fill="url(#${p}pb)"/>
  <rect x="300" y="0" width="300" height="440" fill="#8892A4"/>${granos}
  <path d="${grieta}" fill="none" stroke="${P}" stroke-width="16" stroke-opacity=".55" filter="url(#${p}gl)"/>
  <path d="${grieta}" fill="none" stroke="${G}" stroke-width="5" stroke-linejoin="round"/>
  <polyline points="462,98 420,120 404,168" fill="none" stroke="${G}" stroke-width="3" stroke-linejoin="round"/>
  <polyline points="470,206 520,222 548,262" fill="none" stroke="${G}" stroke-width="3" stroke-linejoin="round"/>
  <polyline points="478,330 436,350 428,392" fill="none" stroke="${G}" stroke-width="2.6" stroke-linejoin="round"/>
  <rect x="300" y="0" width="300" height="440" fill="url(#${p}vg)"/>
  <g>
    <rect x="36" y="118" width="250" height="48" fill="url(#${p}a)"/><rect x="36" y="364" width="250" height="48" fill="url(#${p}a)"/><rect x="126" y="166" width="70" height="198" fill="url(#${p}h)"/>
    <path d="M36 118 H286 V166 H196 V364 H286 V412 H36 V364 H126 V166 H36 Z" fill="none" stroke="${G}" stroke-width="3"/>
    <circle cx="62" cy="142" r="7" fill="${G}"/><circle cx="260" cy="142" r="7" fill="${G}"/><circle cx="62" cy="388" r="7" fill="${G}"/><circle cx="260" cy="388" r="7" fill="${G}"/>
  </g>
  <rect x="0" y="300" width="600" height="140" fill="url(#${p}fo)"/>
  <rect x="0" y="268" width="600" height="3" fill="${H}" fill-opacity=".8"/><rect x="0" y="256" width="600" height="27" fill="${H}" fill-opacity=".1"/>
  ${esq(20, 92, 282, 336, H, 34, 5)}
  <rect x="20" y="62" width="142" height="26" fill="${H}"/><text x="30" y="80" font-family="${F_M}" font-size="14" font-weight="800" fill="${G}" letter-spacing="1.2">${tx.acero}</text>
  ${esq(340, 118, 240, 310, P, 34, 5)}
  <rect x="340" y="88" width="190" height="26" fill="${P}"/><text x="350" y="106" font-family="${F_M}" font-size="14" font-weight="800" fill="${G}" letter-spacing="1.2">${tx.concreto}</text>
  <g stroke="${A}" stroke-width="2" fill="none"><circle cx="300" cy="270" r="30" stroke-opacity=".8"/><path d="M300 224 V250 M300 290 V316 M254 270 H280 M320 270 H346" stroke-opacity=".9"/></g>
  <circle cx="300" cy="270" r="4" fill="${P}"/>
  ${esq(8, 8, 584, 584, H, 78, 6)}
  <rect x="430" y="20" width="150" height="32" fill="#121722" fill-opacity=".78"/>
  <circle cx="548" cy="70" r="6" fill="${P}"/><text x="560" y="74" font-family="${F_M}" font-size="10" font-weight="800" fill="${A}" letter-spacing="1.4">REC</text>
  <text x="26" y="508" font-family="${F_M}" font-size="64" font-weight="800" fill="${A}" letter-spacing="-1">VERIFICHAIN</text>
  <text x="28" y="556" font-family="${F_T}" font-size="42" font-weight="800" fill="none" stroke="${A}" stroke-width="1.6" letter-spacing="10">VISUAL</text>
  <text x="566" y="548" font-family="${F_M}" font-size="11" font-weight="800" fill="${H}" text-anchor="end" letter-spacing="1.6">${tx.veredicto}</text>
  <text x="566" y="566" font-family="${F_M}" font-size="10" fill="${A}" fill-opacity=".7" text-anchor="end">0x9f3c…e1a7</text>
  <circle cx="34" cy="578" r="4.5" fill="${P}"/><text x="46" y="582" font-family="${F_M}" font-size="10" font-weight="700" fill="${A}" letter-spacing="2">${tx.vision}</text>
  ${sello(n, y, A)}`
}

// ============ 14 · x402 Guard · billete con guilloché y escudo ============
const arte14: Arte = (p, n, y) => {
  const rosa = (cx: number, cy: number, R: number, k: number, amp: number, nn: number, c: string, op: number) => {
    let o = ''
    for (let j = 0; j < nn; j++) {
      let d = ''
      for (let t = 0; t <= 360; t += 2) {
        const th = (t * Math.PI) / 180
        const rr = R + amp * Math.sin(k * th + (j * Math.PI * 2) / nn * 3)
        d += `${t ? 'L' : 'M'}${f(cx + rr * Math.cos(th))},${f(cy + rr * Math.sin(th))}`
      }
      o += `<path d="${d}Z" fill="none" stroke="${c}" stroke-opacity="${op}" stroke-width=".8"/>`
    }
    return o
  }
  let ondas = ''
  for (let i = 0; i < 9; i++) {
    let d = ''
    for (let x = 0; x <= 600; x += 6) d += `${x ? 'L' : 'M'}${x},${f(i * 4 + Math.sin(x / 26 + i * 0.4) * 5)}`
    ondas += `<path d="${d}" fill="none" stroke="${H}" stroke-opacity=".4" stroke-width=".9"/>`
  }
  return `<defs><linearGradient id="${p}e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#58F0B0"/><stop offset="1" stop-color="#0F8F5D"/></linearGradient>
    <clipPath id="${p}c"><rect x="26" y="26" width="548" height="548"/></clipPath>
    <path id="${p}cinta" d="M110 440 Q300 468 490 440"/></defs>
  <rect width="600" height="600" fill="#0f1a1c"/>
  <g clip-path="url(#${p}c)">${rosa(300, 290, 250, 14, 22, 26, H, 0.22)}${rosa(300, 290, 170, 9, 14, 18, A, 0.16)}
    <g transform="translate(0 40)">${ondas}</g><g transform="translate(0 524)">${ondas}</g></g>
  <rect x="22" y="22" width="556" height="556" fill="none" stroke="${H}" stroke-width="3"/><rect x="32" y="32" width="536" height="536" fill="none" stroke="${H}" stroke-opacity=".6" stroke-width="1"/>
  <path d="M300 118 H442 V282 C442 360 384 410 300 442 C216 410 158 360 158 282 V118 Z" fill="${G}" stroke="${H}" stroke-width="6"/>
  <path d="M300 136 H426 V282 C426 348 374 392 300 420 C226 392 174 348 174 282 V136 Z" fill="url(#${p}e)"/>
  <path d="M300 136 V420" stroke="${G}" stroke-opacity=".25" stroke-width="2"/>
  <text x="300" y="196" font-family="${F_M}" font-size="17" font-weight="800" fill="${G}" text-anchor="middle" letter-spacing="6">HTTP</text>
  <text x="300" y="320" font-family="${F_G}" font-size="116" font-weight="700" fill="${G}" text-anchor="middle" letter-spacing="-2">402</text>
  <path d="M96 436 L520 436 L504 462 L520 488 L96 488 L112 462 Z" fill="${G}" stroke="${A}" stroke-width="2" transform="translate(-4 0)"/>
  <text x="298" y="470" font-family="${F_M}" font-size="14" font-weight="800" fill="${A}" text-anchor="middle" letter-spacing="5">PAYMENT REQUIRED</text>
  <text x="300" y="546" font-family="${F_G}" font-size="40" font-weight="700" fill="${A}" text-anchor="middle" letter-spacing="9">x402 GUARD</text>
  ${sello(n, y, A, 54)}`
}


/** Datos fijos de cada disco (no dependen del idioma): lado, año de catálogo (solo etiqueta de sello), acento y portada. */
export const PORTADAS: Record<IdDisco, { lado: 'A' | 'B' | 'S'; anio: number; acento: string; arte: Arte }> = {
  calidad: { lado: 'A', anio: 2025, acento: O, arte: arte1 },
  preoperacionales: { lado: 'A', anio: 2025, acento: O, arte: arte2 },
  expedientes: { lado: 'A', anio: 2025, acento: O, arte: arte3 },
  migracion: { lado: 'A', anio: 2025, acento: P, arte: arte4 },
  mcp: { lado: 'B', anio: 2026, acento: O, arte: arte5 },
  tacano: { lado: 'B', anio: 2026, acento: P, arte: arte6 },
  asistente: { lado: 'B', anio: 2026, acento: P, arte: arte7 },
  willys: { lado: 'S', anio: 2026, acento: O, arte: arte8 },
  pulso: { lado: 'S', anio: 2026, acento: O, arte: arte9 },
  scoutbrief: { lado: 'S', anio: 2026, acento: H, arte: arte10 },
  roast: { lado: 'S', anio: 2026, acento: P, arte: arte11 },
  hive: { lado: 'S', anio: 2026, acento: H, arte: arte12 },
  verifichain: { lado: 'S', anio: 2026, acento: H, arte: arte13 },
  x402: { lado: 'S', anio: 2026, acento: H, arte: arte14 },
}
