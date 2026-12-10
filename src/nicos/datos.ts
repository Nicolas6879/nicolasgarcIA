// Datos de nicOS: salen del diccionario del idioma de la página (contenido/es.ts o en.ts), sin duplicar textos.
import type { Contenido, Disco, IdDisco, Idioma } from '../contenido/tipos'

export type VentanaId = 'leeme' | 'proyectos' | 'terminal' | 'correo' | 'cv'

export interface DatosNicos {
  lang: Idioma
  t: Contenido['nicos']
  bio: { nombre: string; eyebrow: string; frase: string; ubicacion: string; cifras: { cifra: string; texto: string }[]; ensenanzaTitulo: string; ensenanza: string }
  sistemas: { nombre: string; resultado: string }[]
  proyectos: { nombre: string; texto: string; demo?: string; repo?: string }[]
  contacto: { texto: string; email: string; linkedin: string; github: string }
  cv: { propio: { href: string; etiqueta: string }; otro: { href: string; etiqueta: string } }
  /** Página en el otro idioma. */
  idiomaHref: string
}

/** Discos de la discografía que son sistemas en producción (Lado A); el resto son proyectos propios. */
const SISTEMAS: IdDisco[] = ['calidad', 'preoperacionales', 'expedientes', 'migracion']
const PROPIOS: IdDisco[] = ['tacano', 'willys', 'pulso', 'scoutbrief', 'roast', 'hive', 'verifichain', 'x402']

export function datosNicos(c: Contenido): DatosNicos {
  const d = c.discografia
  const es = c.lang === 'es'
  const disco = (id: IdDisco): Disco => d.discos.find((x) => x.id === id)!
  const enlace = (x: Disco, etiqueta: string) => x.enlaces.find((e) => e.texto === etiqueta)?.url
  return {
    lang: c.lang,
    t: c.nicos,
    bio: {
      nombre: c.inicio.nombre,
      eyebrow: c.nicos.bio.eyebrow,
      frase: c.nicos.bio.frase,
      ubicacion: c.nicos.bio.ubicacion,
      cifras: c.nicos.bio.cifras,
      ensenanzaTitulo: c.nicos.ensenanzaTitulo,
      ensenanza: c.sobreMi.ensenanza.texto,
    },
    sistemas: SISTEMAS.map((id) => ({ nombre: disco(id).titulo, resultado: disco(id).hit })),
    proyectos: PROPIOS.map((id) => {
      const x = disco(id)
      return { nombre: x.titulo, texto: x.hit, demo: enlace(x, d.verEnlaces.demo), repo: enlace(x, d.verEnlaces.repositorio) }
    }),
    contacto: { texto: c.nicos.contactoTexto, email: c.autor.email, linkedin: c.autor.linkedin, github: c.autor.github },
    cv: {
      propio: { href: `/cv/Juan-Nicolas-Garcia-CV-${es ? 'ES' : 'EN'}.pdf`, etiqueta: c.nicos.cvPropio },
      otro: { href: `/cv/Juan-Nicolas-Garcia-CV-${es ? 'EN' : 'ES'}.pdf`, etiqueta: c.nicos.cvOtro },
    },
    idiomaHref: es ? '/' : '/es/',
  }
}
