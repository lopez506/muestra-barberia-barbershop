# Imágenes generadas con IA

## Hero (`img/hero-barberia-800.webp`, `-1400.webp`, `-1920.webp`)

- **Herramienta:** Figma AI (generación de imágenes en Figma). El nombre exacto del modelo no está anotado.
- **Fecha:** 20 de diciembre de 2026.
- **Tamaño del archivo recibido:** 1456 × 819 px (JPEG). Se había indicado 1536 × 864 px; el archivo real es más pequeño, así que la ampliación a 1920 px es de ×1,32.
- **Prompt usado:** `[pendiente: anotar aquí el prompt que se escribió en Figma]`
- **Variantes descartadas:** `[pendiente: no se recibió ninguna carpeta de variantes ni se indicó cuántas hubo]`. Si se guardan, anotar aquí cuántas fueron y por qué se descartaron.

### Procesamiento
1. Conversión a escala de grises pura (el original tenía una diferencia de color de 2 niveles como máximo, casi nula).
2. Contraste +8 % y brillo −5 %.
3. Ampliación a 1920 × 1080 con Lanczos, sin máscara de enfoque.
4. Grano monocromo, fino y estático, de 2,5 % (desviación de unos 6 niveles de 255), aplicado sobre la versión de 1920.
5. Las versiones de 1400 y 800 px salen de la de 1920 (con grano), reducidas con Lanczos.
6. WebP: 1920 px = 204 KB (calidad 72); 1400 px = 61 KB; 800 px = 22 KB.

### Revisión
- Esquinas revisadas con contraste realzado: sin marca de agua visible.
- Una marca de agua invisible, si existe, no se puede comprobar aquí.
- La pared oscura ocupa el 41 % izquierdo de la imagen: es la zona del título. En la página se coloca con `object-position` (52 % en celular, 35 % en tablet, 10 % en escritorio).


## Galería (`img/galeria-*-600.webp` y `-1000.webp`)

- **Herramienta:** Canva IA.
- **Fecha:** 23 de diciembre de 2026.
- **Archivos recibidos:** 6 imágenes PNG de 1536 × 1024 px, en blanco y negro (con un leve tinte de color que se eliminó al convertir a gris puro).
- **Prompts usados:** `[pendiente: no se entregaron; anotar aquí el prompt de cada imagen si se desea]`
- **Variantes descartadas:** `[pendiente: no se indicaron]`

| Orden en la galería | Pie de foto | Contenido | Archivos |
|---|---|---|---|
| 1 | Corte con tijera | Barbero con guantes cortando con tijera y peine, cliente de espaldas | `galeria-1-corte-tijera-*` |
| 2 | Texturizado | Barbero con tijera de entresacar, cliente de espaldas | `galeria-2-texturizado-*` |
| 3 | Perfilado de barba | Cliente recostado, barbero perfilando la barba con máquina | `galeria-3-perfilado-barba-*` |
| 4 | Sillón clásico | Sillón de cuero negro y cromo visto desde atrás, espejos iluminados | `galeria-4-sillon-clasico-*` |
| 5 | El salón | Salón con dos filas de sillones, lámparas colgantes y piso en espiga | `galeria-5-salon-*` |
| 6 | Fade medio | Barbero haciendo degradado con máquina y peine | `galeria-6-fade-medio-*` |

Correspondencia con el orden en que se recibieron: imagen 1 → Fade medio, 2 → El salón, 3 → Sillón clásico, 4 → Perfilado de barba, 5 → Texturizado, 6 → Corte con tijera.

### Procesamiento
1. Conversión a escala de grises pura.
2. Reducción con Lanczos a 1000 × 667 px y 600 × 400 px.
3. WebP calidad 86: las de 1000 px pesan 40–78 KB (límite 90 KB) y las de 600 px 18–32 KB.
4. En la página se usan con `srcset` (600w y 1000w), `width`/`height`, `loading="lazy"` y `decoding="async"`. Cada una lleva su `object-position` en `js/datos.js` (campo `pos`) para que las celdas altas recorten sin cortar la herramienta ni la cabeza.
