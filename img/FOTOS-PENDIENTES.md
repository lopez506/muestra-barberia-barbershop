# Imágenes: estado

No hay nada pendiente. Hero y galería son imágenes generadas con IA (hero: Figma AI; galería: Canva IA), convertidas a blanco y negro al procesar el archivo. No se usa ningún filtro CSS. Detalles en `img/PROMPTS-IA.md` y `CREDITOS.md`.

| Uso | Archivo | Tamaño | Peso |
|---|---|---|---|
| Hero | `img/hero-barberia-800.webp` | 800 × 450 | 22 KB |
| Hero | `img/hero-barberia-1400.webp` | 1400 × 788 | 61 KB |
| Hero | `img/hero-barberia-1920.webp` | 1920 × 1080 | 204 KB |
| Galería 1–6 | `img/galeria-N-nombre-1000.webp` | 1000 × 667 | 40–78 KB |
| Galería 1–6 | `img/galeria-N-nombre-600.webp` | 600 × 400 | 18–32 KB |

## Reglas para reemplazar imágenes

- Mismo tratamiento en blanco y negro para todas.
- Galería: 90 KB como máximo cada una (versión de 1000 px). Peso total de la página menor a 1 MB.
- Si se usa una foto real, rellenar `autor`, `sitio`, `enlace` y `licencia` en `js/datos.js`; el pie muestra "Foto: autor en sitio".
- Si la imagen es de IA, dejar esos campos en `null` y poner `ia` con la herramienta usada.
