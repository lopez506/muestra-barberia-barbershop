# BarberShop · muestra de portafolio

Proyecto de muestra de portafolio. Negocio ficticio. Imágenes generadas con IA. Diseño y desarrollo: Fabián López.


> **Proyecto de muestra – negocio ficticio.** BarberShop no existe. Esta página es un ejercicio de diseño y desarrollo creado para portafolio por Fabián López. No contiene teléfonos, correos ni direcciones reales.

Vista previa: <https://lopez506.github.io/muestra-barberia-barbershop/>

## Qué muestra

Una página para una barbería moderna de San Pedro de Montes de Oca (San José, Costa Rica) pensada para que el visitante entienda en 5 segundos qué hace el negocio, vea los precios y arme su cita.

## Funciones principales

- **Insignia Abierto / Cerrado** calculada con la hora de Costa Rica (`America/Costa_Rica`).
- **Servicios en colones** con botón "Agregar a mi cita" (alterna a "✓ Agregado") y combo automático corte + barba (−₡1.500).
- **Reserva por 4 pasos** (servicios, barbero, día y hora, confirmar) con resumen "Tu cita" siempre a mano: columna lateral en escritorio y barra fija inferior en celular.
- **Días y horas reales**: los próximos 6 días de atención (sin domingos), horas cada 30 minutos que caben antes del cierre según la duración total, y hoy solo horas posteriores a "ahora + 30 min". Algunas horas aparecen "Ocupado" de forma determinista (disponibilidad de ejemplo).
- **Envío por WhatsApp** con `https://wa.me/?text=` (sin número). El enlace se abre con el clic normal; solo se frena si falta un dato obligatorio.
- **Comparador antes/después** (Fade, Barba, Clásico) con ilustraciones propias en SVG; funciona con teclado y con el dedo.
- Estado de la cita guardado en `localStorage`, con "Reiniciar cita" de dos toques.
- Accesible (WCAG 2.1 AA como meta): un solo `role="status"`, foco visible, navegación por teclado, `prefers-reduced-motion`.

## Tecnologías

HTML, CSS y JavaScript simples. Sin frameworks ni paso de compilación. Tipografías Cormorant Garamond y Manrope desde Google Fonts.

## Estructura

```
index.html
css/estilos.css
js/datos.js      ← servicios, barberos, combo, horario, opiniones y fotos
js/app.js        ← reserva, comparador, hora de Costa Rica, menú
img/             ← favicon.svg, og-image.png, hero (800/1400/1920) y galería (600/1000), más PROMPTS-IA.md
README.md
CREDITOS.md
img/PROMPTS-IA.md
img/FOTOS-PENDIENTES.md
```

Para cambiar precios, barberos, el combo o el horario, edite solo `js/datos.js`.

## Probar en local

```
python3 -m http.server 8000
```

y abra <http://localhost:8000>.

## Publicar gratis en GitHub Pages

1. Cree el repositorio público `muestra-barberia-barbershop` en GitHub y suba estos archivos a la rama `main`.
2. En **Settings → Pages**, elija **Deploy from a branch**, rama `main`, carpeta `/ (root)`.
3. La URL final queda en <https://lopez506.github.io/muestra-barberia-barbershop/> (puede tardar un par de minutos).

## Imágenes

El hero (Figma AI) y las 6 imágenes de la galería (Canva IA) están generadas con IA y se muestran en blanco y negro; el pie de la página lo dice: "No son fotografías reales". Por eso no tienen crédito individual. Para cambiarlas, reemplace los archivos de `img/` (mismo nombre) o edite `fotos` en `js/datos.js` (`src`, `src600`, `pos`, `alt`). Más datos en `img/FOTOS-PENDIENTES.md`, `img/PROMPTS-IA.md` y `CREDITOS.md`.

## Nota sobre `noindex`

El `<head>` incluye `<meta name="robots" content="noindex">` **a propósito**: es una muestra y no debe aparecer en buscadores. Por eso el puntaje de **SEO en Lighthouse sale cerca de 60** y es lo esperado.

Para medir el SEO real, quite esa línea un momento (o pruebe una copia local sin ella), ejecute Lighthouse y vuelva a ponerla antes de publicar.

## Créditos

Ver [CREDITOS.md](CREDITOS.md).
