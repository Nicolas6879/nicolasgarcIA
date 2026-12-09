# Capturas reales de los sistemas

Mientras una captura no exista, el sitio muestra una **recreación** (dibujada por código) con el sello
«Recreación — datos ilustrativos» / «Recreation — illustrative data». En cuanto pongas aquí un archivo con
el nombre exacto, el sitio lo usa en su lugar (la recreación y el sello desaparecen) al volver a construir
(`npm run build`; en desarrollo basta con recargar). No hay que tocar código.

## Nombres de archivo exactos

| Archivo | Qué mostrar |
|---|---|
| `calidad.webp` | Sistema de calidad ISO 9001: la lista de documentos o el tablero de indicadores |
| `preoperacionales.webp` | Una lista de chequeo de un equipo (si puedes, con el aviso de «sin conexión») |
| `expedientes.webp` | Un expediente digital con sus PDFs |
| `migracion.webp` | Cualquier pantalla del sistema migrado desde C# |

Los nombres salen de `sistemas.items[].captura` en `src/content/en.ts` y `es.ts`. Si cambias uno allí, cambia el archivo.

## Formato

- **1600 × 1000 px** (proporción 16:10), formato **WebP** (calidad ~80), idealmente menos de 200 KB.
- Ventana del navegador recortada: sin barras, pestañas ni escritorio alrededor.
- Una sola imagen para los dos idiomas y los dos temas: elige una captura sobria, con texto legible a 800 px de ancho.
- El efecto «captura → código» la usa tal cual; no pongas marcos ni sombras.

## Anonimizar (obligatorio antes de publicar)

Antes de tomarlas o de exportarlas, sin excepciones:

- **Sin nombres de personas**: ni empleados, ni clientes, ni el tuyo en la barra de usuario. Usa «Usuario de prueba».
- **Sin logos** ni marcas de la empresa (cabecera, pie, marca de agua, favicon, título de la pestaña).
- **Sin el nombre de la empresa**: en el sitio solo se dice «una empresa industrial en Colombia».
- **Sin NIT, cédulas, direcciones, teléfonos ni correos**.
- **Sin datos reales**: cifras internas, códigos de documentos, placas de equipos, nombres de sedes. Cambia o tapa
  todo con datos de prueba coherentes.
- Revisa también la URL, el nombre del servidor y las notificaciones del sistema operativo si salen en pantalla.
- Si algo no se puede quitar, no publiques esa captura: deja la recreación hasta tener otra limpia.

## Otros archivos de esta carpeta

Los `placeholder-*.svg` son restos de una versión anterior y el sitio ya no los usa.
