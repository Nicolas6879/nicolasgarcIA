// Contenido del idioma de la página, para lo que se crea en tiempo de ejecución (avisos, lienzos, discografía, nicOS).
// El idioma sale de <html lang>; cada diccionario es un chunk aparte y solo se descarga el de la página.
import type { Contenido, Idioma } from './tipos'

export const idiomaActual = (): Idioma => (document.documentElement.lang === 'es' ? 'es' : 'en')

let cargado: Promise<Contenido> | null = null
export const contenidoActual = (): Promise<Contenido> =>
  (cargado ??= idiomaActual() === 'es' ? import('./es').then((m) => m.es) : import('./en').then((m) => m.en))
