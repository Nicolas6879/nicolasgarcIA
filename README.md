# nicolasgarcIA

Portfolio of Juan Nicolás García, full-stack, Web3 and AI developer from Bucaramanga, Colombia. English at `/`, Spanish at `/es/`.

- One scroll tells a story: a paper form becomes a system (a 3D laptop built in Blender), then Web3 on Hedera, a discography of projects and the contact section.
- At the end the laptop boots **nicOS**, a small desktop with a working terminal. `Ctrl + K` (or `⌘K`) opens it from anywhere.
- Without WebGL or with reduced motion the page is a static, complete layout.

## Stack

Vite + TypeScript (no framework), three.js, GSAP ScrollTrigger, Lenis. Static HTML for both languages is generated at build time from the typed dictionaries in `src/contenido/`; the 3D scene, the discography and nicOS are lazy-loaded.

## Structure

- `src/contenido/` dictionaries (`tipos.ts`, `es.ts`, `en.ts`); every visible text lives here.
- `src/plantillas/` HTML and `<head>` templates used by the Vite plugin.
- `src/escena/` three.js scene and canvases; `src/discos/` discography; `src/nicos/` nicOS.
- `public/` optimized images, model, CVs, `og.png`, `robots.txt`, `sitemap.xml`.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + output in dist/
npm run modelo   # rebuild the 3D model from blender/ (needs Blender)
```

`SITE_URL` sets the canonical domain used in canonical, hreflang and OG tags (default `https://nicolasgarcia-dev.vercel.app`).
`node herramientas/og.mjs` regenerates `public/og.png` (needs Edge and sharp).
