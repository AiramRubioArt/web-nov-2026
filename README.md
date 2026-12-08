# Portafolio de Airam Rubio Anadón

Abre `index.html` para ver Work, About y Contact. Cada tarjeta de Work abre una ficha HTML independiente en la misma carpeta.

## Añadir contenido

- Para sustituir la portada, cambia el elemento `span.placeholder.cover` de la tarjeta por un `img` con clase `cover`, dimensiones y texto alternativo según corresponda. Mantén el enlace que lo rodea apuntando a la ficha.
- En cada ficha, sustituye los marcadores de la galería por imágenes con texto alternativo y quita `aria-hidden="true"` de la galería. Las clases `wide`, `narrow` y `half` controlan el ancho en escritorio.
- Los créditos se editan en la lista `dl.credits`. Incluye siempre el campo Release. Usa la fecha conocida, Coming soon para estrenos pendientes o Date unavailable si falta la información. Para publicidad, usa los campos Productora y Dirección de arte. Para cine o series, añade IMDb cuando haya una ficha verificada. El enlace pequeño de IMDb en Work va separado del enlace de portada.
- Para añadir un proyecto, duplica una tarjeta y una ficha y vincúlalas con un nombre de archivo nuevo.

## GitHub Pages

Conserva `index.html`, las fichas, `styles.css` y `.nojekyll` en la raíz de la rama que sirva GitHub Pages.
