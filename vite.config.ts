import { defineConfig, type Plugin } from 'vite'
import { resolve, sep } from 'node:path'
import { rmSync } from 'node:fs'
import { renderPagina } from './src/plantillas/pagina.ts'
import { renderCabeza } from './src/plantillas/cabeza.ts'
import { es } from './src/contenido/es.ts'
import { en } from './src/contenido/en.ts'

// Sitio bilingüe con dos páginas: index.html (inglés, en /) y es/index.html (español, en /es/).
// Este plugin inserta en cada una el <head> (título, descripción, canonical, hreflang, Open Graph) y el HTML de todas
// las secciones, generados desde el diccionario del idioma, para que el texto llegue sin depender de JavaScript.
// SITE_URL cambia el dominio de las URLs absolutas; por defecto es el de producción.
function paginaEstatica(): Plugin {
  const esPaginaEs = (filename: string) => filename.split(sep).join('/').endsWith('/es/index.html')
  return {
    name: 'pagina-estatica',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const c = esPaginaEs(ctx.filename) ? es : en
        return html.replace('<!--head-->', renderCabeza(c, es, en, process.env.SITE_URL)).replace('<!--app-->', renderPagina(c))
      },
    },
  }
}

export default defineConfig({
  plugins: [
    paginaEstatica(),
    {
      // El GLB sin comprimir es solo un intermedio del pipeline: no debe publicarse.
      name: 'sin-modelo-raw',
      apply: 'build',
      closeBundle() {
        rmSync(resolve(import.meta.dirname, 'dist/models/laptop-raw.glb'), { force: true })
      },
    },
  ],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        es: resolve(import.meta.dirname, 'es/index.html'),
      },
    },
  },
})
