// <head> de cada idioma: título, descripción, canonical, hreflang, Open Graph, Twitter card y JSON-LD.
// Todas las URLs son absolutas (hreflang y og:image las exigen). El dominio sale de SITE_URL, con el de producción por defecto.
import type { Contenido } from '../contenido/tipos.ts'
import { e } from './util.ts'

export const SITIO_POR_DEFECTO = 'https://nicolasgarcia-dev.vercel.app'

const jsonLd = (d: unknown): string => JSON.stringify(d).replace(/</g, '\u003c').replace(/&/g, '\u0026')

export const urlDe = (sitio: string, ruta: string): string => `${sitio}/${ruta}`

export function renderCabeza(c: Contenido, es: Contenido, en: Contenido, sitioEnv = ''): string {
  const sitio = (sitioEnv || SITIO_POR_DEFECTO).replace(/\/+$/, '')
  const m = c.meta
  const url = urlDe(sitio, m.ruta)
  const imagen = `${sitio}/og.png`
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: c.autor.nombre,
    jobTitle: m.puesto,
    description: m.descripcion,
    url,
    image: imagen,
    sameAs: [c.autor.linkedin, c.autor.github],
    address: { '@type': 'PostalAddress', addressLocality: 'Bucaramanga', addressCountry: 'CO' },
  }
  return [
    `<title>${e(m.titulo)}</title>`,
    `<meta name="description" content="${e(m.descripcion)}" />`,
    `<meta name="author" content="${e(c.autor.nombre)}" />`,
    `<meta name="theme-color" content="#161B26" />`,
    `<meta name="color-scheme" content="dark" />`,
    `<link rel="canonical" href="${e(url)}" />`,
    `<link rel="alternate" hreflang="en" href="${e(urlDe(sitio, en.meta.ruta))}" />`,
    `<link rel="alternate" hreflang="es" href="${e(urlDe(sitio, es.meta.ruta))}" />`,
    `<link rel="alternate" hreflang="x-default" href="${e(urlDe(sitio, en.meta.ruta))}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${e(c.autor.nombre)}" />`,
    `<meta property="og:title" content="${e(m.titulo)}" />`,
    `<meta property="og:description" content="${e(m.descripcion)}" />`,
    `<meta property="og:url" content="${e(url)}" />`,
    `<meta property="og:locale" content="${m.ogLocale}" />`,
    `<meta property="og:locale:alternate" content="${m.ogLocaleAlterno}" />`,
    `<meta property="og:image" content="${e(imagen)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${e(m.titulo)}" />`,
    `<meta name="twitter:description" content="${e(m.descripcion)}" />`,
    `<meta name="twitter:image" content="${e(imagen)}" />`,
    `<script type="application/ld+json">${jsonLd(ld)}</script>`,
  ].join('\n    ')
}
