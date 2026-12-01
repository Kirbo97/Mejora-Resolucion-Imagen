# MejoraImagen

Prototipo web de mejora de imágenes con HTML, CSS y JavaScript.

## Ejecutar
Abre `index.html` en un navegador moderno. No requiere instalación ni servidor.

## Publicar en GitHub Pages
1. Crea un repositorio en GitHub.
2. Sube `index.html`, `styles.css` y `app.js` a la raíz.
3. En Settings → Pages, selecciona la rama principal y la carpeta `/ (root)`.
4. Guarda y espera a que GitHub Pages publique el sitio.

## Qué hace esta versión
- Admite PNG, JPG y WEBP.
- Aplica suavizado ligero y enfoque configurable.
- Conserva exactamente las dimensiones en píxeles.
- Procesa la imagen localmente en el navegador.
- Descarga el resultado como PNG.

## Limitaciones
Este prototipo no es todavía un modelo de super-resolución por IA. Los filtros tradicionales pueden mejorar la apariencia, pero no recuperar detalles que ya no están presentes. Para una siguiente versión se puede integrar un modelo de restauración ejecutado localmente en el navegador, evaluando su fidelidad con ilustraciones y personajes.
