/* Datos de BarberShop (negocio ficticio). Todo lo editable vive aquí. */
var DATOS = {
  negocio: {
    nombre: "BarberShop",
    zona: "America/Costa_Rica",
    apertura: 9 * 60,   /* minutos desde medianoche */
    cierre: 19 * 60,
    bloque: 30,         /* minutos entre horas de cita */
    margenHoy: 30       /* hoy solo horas posteriores a ahora + 30 min */
  },

  servicios: [
    { id: "corte-clasico", nombre: "Corte clásico", descripcion: "Tijera y máquina, lavado y peinado", duracion: 40, precio: 7000 },
    { id: "fade", nombre: "Fade o degradado", descripcion: "Degradado a navaja con acabado en producto", duracion: 45, precio: 8500 },
    { id: "arreglo-barba", nombre: "Arreglo de barba", descripcion: "Perfilado, recorte y aceite", duracion: 30, precio: 5000 },
    { id: "afeitado", nombre: "Afeitado con toalla caliente", descripcion: "Navaja y toallas calientes", duracion: 30, precio: 6500 },
    { id: "cejas", nombre: "Cejas", descripcion: "Perfilado con navaja", duracion: 10, precio: 2000 },
    { id: "limpieza", nombre: "Limpieza facial express", descripcion: "Exfoliación y mascarilla", duracion: 20, precio: 4500 },
    { id: "corte-infantil", nombre: "Corte infantil", descripcion: "Hasta 12 años", duracion: 30, precio: 5500 }
  ],

  /* Combo: cada grupo de "requiere" es una lista "alguno de"; hacen falta todos los grupos. */
  combos: [
    {
      id: "corte-barba",
      etiqueta: "Combo corte + barba",
      condicion: "un corte (clásico o fade) y arreglo de barba",
      requiere: [["corte-clasico", "fade"], ["arreglo-barba"]],
      descuento: 1500
    }
  ],

  barberos: [
    { id: "sebastian", nombre: "Sebastián Araya", corto: "Sebastián", rol: "Fundador",
      especialidad: "Cortes clásicos y afeitado con toalla caliente",
      frase: "Cada corte empieza escuchando.", iniciales: "SA", icono: "peine",
      anos: 12, top: ["corte-clasico", "afeitado"], retrato: "ret-sebastian" },
    { id: "mateo", nombre: "Mateo Brenes", corto: "Mateo", rol: "Barbero",
      especialidad: "Fade, degradados y diseños",
      frase: "Un buen degradado es pura paciencia.", iniciales: "MB", icono: "maquina",
      anos: 8, top: ["fade", "corte-infantil"], retrato: "ret-mateo" },
    { id: "daniel", nombre: "Daniel Corrales", corto: "Daniel", rol: "Barbero",
      especialidad: "Barba y cuidado facial",
      frase: "La barba bien cuidada habla por usted.", iniciales: "DC", icono: "navaja",
      anos: 6, top: ["arreglo-barba", "limpieza"], retrato: "ret-daniel" }
  ],
  cualquiera: { id: "cualquiera", nombre: "Cualquiera disponible", corto: "Cualquiera disponible" },

  /* Fichas de la sección Estilos (duración y precio salen de "servicios") */
  estilos: [
    { id: "fade", servicio: "fade", variantes: ["Bajo", "Medio", "Alto"],
      ideal: "Cabello grueso o con volumen; rostros ovalados y cuadrados",
      mantenimiento: "Cada 2–3 semanas",
      incluye: "Degradado a navaja, perfilado de contorno, acabado con producto",
      consejo: "Pida el largo de arriba que le resulte práctico; el degradado se ajusta." },
    { id: "barba", servicio: "arreglo-barba",
      ideal: "Rostros redondos o cuadrados que buscan definición",
      mantenimiento: "Cada 2–4 semanas",
      incluye: "Perfilado de mejillas y cuello, recorte a largo parejo, aceite hidratante",
      consejo: "Deje crecer cuatro semanas antes de la primera cita para definir la forma." },
    { id: "clasico", servicio: "corte-clasico",
      ideal: "Cabello liso u ondulado; ambiente de oficina; rostros alargados",
      mantenimiento: "Cada 3–4 semanas",
      incluye: "Tijera y máquina, lavado y peinado, acabado",
      consejo: "Lleve una foto de referencia; vale más que mil palabras." }
  ],

  /* "¿Qué estilo me conviene?" (recomendaciones de ejemplo) */
  rostros: [
    { id: "ovalado", nombre: "Ovalado", servicio: "fade", boton: "Reservar fade",
      texto: "Casi cualquier estilo le favorece. Pruebe un fade medio o un clásico." },
    { id: "redondo", nombre: "Redondo", servicio: "fade", boton: "Reservar fade",
      texto: "Un fade alto con volumen arriba alarga el rostro; combine con barba perfilada." },
    { id: "cuadrado", nombre: "Cuadrado", servicio: "corte-clasico", boton: "Reservar corte clásico",
      texto: "Un clásico con raya al lado o un fade bajo suavizan la mandíbula; barba corta." },
    { id: "alargado", nombre: "Alargado", servicio: "corte-clasico", boton: "Reservar corte clásico",
      texto: "Un clásico con volumen a los lados equilibra; evite demasiada altura arriba." }
  ],

  /* Nombres escritos a mano (no se depende de toLocaleDateString). Índice 0 = domingo. */
  dias: ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"],
  diasCorto: ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"],
  meses: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
  mesesCorto: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "set", "oct", "nov", "dic"],

  /* Horario por día de la semana (0 = domingo). null = cerrado. */
  horario: [null, [540, 1140], [540, 1140], [540, 1140], [540, 1140], [540, 1140], [540, 1140]],

  opiniones: [
    { texto: "Puntuales y muy profesionales. Mi fade siempre queda parejo.", nombre: "Rodrigo" },
    { texto: "Reservé por WhatsApp en un minuto y la cita se cumplió a la hora.", nombre: "Esteban" },
    { texto: "El afeitado con toalla caliente es un lujo accesible.", nombre: "Luis" }
  ],

  pagos: [
    { id: "sinpe", nombre: "SINPE Móvil" },
    { id: "tarjeta", nombre: "Tarjeta" },
    { id: "efectivo", nombre: "Efectivo" }
  ],

  /* Imágenes: mientras "src" sea null se muestra la ilustración propia en SVG.
     Las del hero y la galería están generadas con IA ("ia"): por eso no llevan crédito individual
     (autor, sitio, enlace y licencia en null). Si se usa una foto real, rellene esos cuatro campos y el pie los muestra solo.
     "pos" es el object-position de cada imagen; "forma" dice si su celda es alta o ancha. */
  fotos: {
    hero: { src: "img/hero-barberia-1400.webp", ancho: 1920, alto: 1080, alt: "Interior de barbería en blanco y negro: tres sillones de cuero negro frente a espejos con luz de fondo, lámparas colgantes y piso de madera en espiga", ia: "Figma AI", autor: null, sitio: null, enlace: null, licencia: null },
    galeria: [
      { ilustracion: "silla", src: "img/galeria-1-corte-tijera-1000.webp", src600: "img/galeria-1-corte-tijera-600.webp", pie: "Corte con tijera", forma: "alta", pos: "38% 50%", ancho: 1000, alto: 667, alt: "Barbero con guantes negros peinando y cortando con tijera el cabello de un cliente visto de espaldas, en un salón oscuro con espejos iluminados", altIlustracion: "Ilustración de un sillón de barbero", ia: "Canva IA", autor: null, sitio: null, enlace: null, licencia: null },
      { ilustracion: "fade", src: "img/galeria-2-texturizado-1000.webp", src600: "img/galeria-2-texturizado-600.webp", pie: "Texturizado", forma: "alta", pos: "42% 50%", ancho: 1000, alto: 667, alt: "Barbero con guantes negros usando una tijera de entresacar y un peine sobre el cabello de un cliente visto de espaldas", altIlustracion: "Ilustración de una máquina de cortar con un degradado", ia: "Canva IA", autor: null, sitio: null, enlace: null, licencia: null },
      { ilustracion: "barba", src: "img/galeria-3-perfilado-barba-1000.webp", src600: "img/galeria-3-perfilado-barba-600.webp", pie: "Perfilado de barba", forma: "ancha", pos: "50% 47%", ancho: 1000, alto: 667, alt: "Cliente recostado en el sillón con los ojos cerrados mientras un barbero con guantes negros le perfila la barba con una máquina", altIlustracion: "Ilustración de peine y tijera para barba", ia: "Canva IA", autor: null, sitio: null, enlace: null, licencia: null },
      { ilustracion: "navaja", src: "img/galeria-4-sillon-clasico-1000.webp", src600: "img/galeria-4-sillon-clasico-600.webp", pie: "Sillón clásico", forma: "alta", pos: "37% 50%", ancho: 1000, alto: 667, alt: "Sillón de barbero de cuero negro y cromo, visto desde atrás, frente a espejos iluminados y con una fila de sillones al fondo", altIlustracion: "Ilustración de una navaja recta abierta", ia: "Canva IA", autor: null, sitio: null, enlace: null, licencia: null },
      { ilustracion: "toalla", src: "img/galeria-5-salon-1000.webp", src600: "img/galeria-5-salon-600.webp", pie: "El salón", forma: "alta", pos: "50% 50%", ancho: 1000, alto: 667, alt: "Salón de barbería con dos filas de sillones de cuero negro frente a espejos iluminados, lámparas colgantes y un pasillo de madera en espiga al centro", altIlustracion: "Ilustración de una toalla caliente con vapor", ia: "Canva IA", autor: null, sitio: null, enlace: null, licencia: null },
      { ilustracion: "poste", src: "img/galeria-6-fade-medio-1000.webp", src600: "img/galeria-6-fade-medio-600.webp", pie: "Fade medio", forma: "ancha", pos: "50% 36%", ancho: 1000, alto: 667, alt: "Barbero con guantes negros haciendo un degradado con máquina y peine en la nuca de un cliente visto de espaldas", altIlustracion: "Ilustración de un poste de barbero", ia: "Canva IA", autor: null, sitio: null, enlace: null, licencia: null }
    ]
  }
};
