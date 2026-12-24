/* BarberShop — muestra de portafolio (negocio ficticio). Sin frameworks. */
(function () {
  "use strict";
  var D = window.DATOS;
  if (!D) { return; }

  var CLAVE = "barbershop-muestra-cita-v1";
  var NOMBRES_PASO = ["", "Servicios", "Barbero", "Día y hora", "Confirmar"];

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* ---------- Formatos ---------- */
  function precio(n) { return "₡" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function horaTxt(min) {
    var h = Math.floor(min / 60), m = min % 60;
    return (h % 12 || 12) + ":" + pad(m) + " " + (h >= 12 ? "p.m." : "a.m.");
  }
  function diaTxt(d) { return D.dias[d.wd] + " " + d.d + " de " + D.meses[d.m - 1]; }
  function clave(d) { return d.y + "-" + pad(d.m) + "-" + pad(d.d); }

  /* ---------- Hora de Costa Rica (America/Costa_Rica, sin horario de verano: UTC-6) ---------- */
  function armar(y, m, d, h, mi) {
    return { y: y, m: m, d: d, h: h, mi: mi, min: h * 60 + mi, wd: new Date(Date.UTC(y, m - 1, d)).getUTCDay() };
  }
  function ahoraCR() {
    var f = new Date();
    try {
      var partes = new Intl.DateTimeFormat("en-US", {
        timeZone: D.negocio.zona, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric"
      }).formatToParts(f);
      var o = {};
      partes.forEach(function (p) { o[p.type] = p.value; });
      return armar(+o.year, +o.month, +o.day, (+o.hour) % 24, +o.minute);
    } catch (e) {
      var t = new Date(f.getTime() - 6 * 3600000);
      return armar(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), t.getUTCHours(), t.getUTCMinutes());
    }
  }

  /* ---------- Estado ---------- */
  var estado = { servicios: [], barbero: "cualquiera", dia: null, hora: null, nombre: "", nota: "", paso: 1 };
  var vis = { hero: true, reserva: false };
  var temporizadores = {};

  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { /* sin almacenamiento */ }
  }
  function cargar() {
    try {
      var s = JSON.parse(localStorage.getItem(CLAVE) || "null");
      if (!s || typeof s !== "object") { return; }
      var ids = D.servicios.map(function (x) { return x.id; });
      estado.servicios = (Array.isArray(s.servicios) ? s.servicios : []).filter(function (id) { return ids.indexOf(id) > -1; });
      var bs = D.barberos.map(function (b) { return b.id; }).concat("cualquiera");
      estado.barbero = bs.indexOf(s.barbero) > -1 ? s.barbero : "cualquiera";
      estado.dia = typeof s.dia === "string" ? s.dia : null;
      estado.hora = typeof s.hora === "number" ? s.hora : null;
      estado.nombre = typeof s.nombre === "string" ? s.nombre.slice(0, 60) : "";
      estado.nota = typeof s.nota === "string" ? s.nota.slice(0, 120) : "";
      estado.paso = (s.paso >= 1 && s.paso <= 4) ? s.paso : 1;
    } catch (e) { /* datos dañados: se ignoran */ }
  }

  /* ---------- Anuncios (único role="status" de la página) ---------- */
  function anunciar(msg) {
    var el = $("#anuncios");
    clearTimeout(temporizadores.anuncio);
    el.textContent = "";
    temporizadores.anuncio = setTimeout(function () { el.textContent = msg; }, 60);
  }

  /* ---------- Totales y combos ---------- */
  function totales() {
    var sel = D.servicios.filter(function (s) { return estado.servicios.indexOf(s.id) > -1; });
    var sub = 0, dur = 0;
    sel.forEach(function (s) { sub += s.precio; dur += s.duracion; });
    var combos = D.combos.filter(function (c) {
      return c.requiere.every(function (grupo) {
        return grupo.some(function (id) { return estado.servicios.indexOf(id) > -1; });
      });
    });
    var desc = 0;
    combos.forEach(function (c) { desc += c.descuento; });
    var b = D.negocio.bloque;
    return { sel: sel, sub: sub, dur: dur, combos: combos, desc: desc, total: sub - desc, durRed: Math.ceil(dur / b) * b };
  }
  function barberoPorId(id) {
    for (var i = 0; i < D.barberos.length; i++) { if (D.barberos[i].id === id) { return D.barberos[i]; } }
    return D.cualquiera;
  }

  /* ---------- Disponibilidad ---------- */
  function listaDias(ahora) {
    var out = [], i = 0, hoyK = clave(ahora);
    while (out.length < 6 && i < 21) {
      var t = new Date(Date.UTC(ahora.y, ahora.m - 1, ahora.d + i));
      var d = { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), wd: t.getUTCDay() };
      d.hoy = clave(d) === hoyK;
      i++;
      var h = D.horario[d.wd];
      if (!h) { continue; }
      if (d.hoy && !horasDelDia(d, ahora, D.negocio.bloque, "cualquiera").length) { continue; }
      out.push(d);
    }
    return out;
  }
  function hash(txt) {
    var h = 2166136261;
    for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  function bloqueOcupado(k, id, min) {
    if (id === "cualquiera") {
      return D.barberos.every(function (b) { return bloqueOcupado(k, b.id, min); });
    }
    return hash(k + "|" + id + "|" + min) % 100 < 24;
  }
  function ocupado(d, id, ini, dur) {
    var k = clave(d);
    for (var m = ini; m < ini + dur; m += D.negocio.bloque) { if (bloqueOcupado(k, id, m)) { return true; } }
    return false;
  }
  function horasDelDia(d, ahora, durRed, id) {
    var h = D.horario[d.wd], out = [];
    if (!h) { return out; }
    var hoy = clave(d) === clave(ahora);
    for (var t = h[0]; t + durRed <= h[1]; t += D.negocio.bloque) {
      if (hoy && !(t > ahora.min + D.negocio.margenHoy)) { continue; }
      out.push({ min: t, ocupado: ocupado(d, id, t, durRed) });
    }
    return out;
  }
  function diaPorClave(k, ahora) {
    var l = listaDias(ahora);
    for (var i = 0; i < l.length; i++) { if (clave(l[i]) === k) { return l[i]; } }
    return null;
  }

  /* ---------- Mensaje de WhatsApp ---------- */
  function mensaje() {
    var t = totales(), ahora = ahoraCR();
    var l = ["¡Hola, BarberShop! Quiero reservar una cita:"];
    t.sel.forEach(function (s) { l.push("• " + s.nombre + " — " + precio(s.precio)); });
    t.combos.forEach(function (c) { l.push(c.etiqueta + ": −" + precio(c.descuento)); });
    l.push("Total: " + precio(t.total) + " (duración aprox. " + t.dur + " min)");
    l.push("Barbero: " + barberoPorId(estado.barbero).nombre);
    var d = estado.dia ? diaPorClave(estado.dia, ahora) : null;
    l.push("Día: " + (d ? diaTxt(d) : ""));
    l.push("Hora: " + (estado.hora != null ? horaTxt(estado.hora) : ""));
    l.push("Nombre: " + estado.nombre.trim());
    if (estado.nota.trim()) { l.push("Nota: " + estado.nota.trim()); }
    return l.join("\n");
  }
  function actualizarEnlace() {
    $("#enviar").setAttribute("href", "https://wa.me/?text=" + encodeURIComponent(mensaje()));
  }

  /* ---------- Render: servicios ---------- */
  function servicioPorId(id) { return D.servicios.filter(function (x) { return x.id === id; })[0]; }
  function renderServicios() {
    $("#lista-servicios").innerHTML = D.servicios.map(function (s, i) {
      return '<li class="serv reveal">' +
        '<span class="serv-num" aria-hidden="true">' + pad(i + 1) + '</span>' +
        '<div class="serv-linea"><h3>' + esc(s.nombre) + '</h3><span class="puntos" aria-hidden="true"></span><span class="precio">' + precio(s.precio) + '</span></div>' +
        '<p class="serv-desc">' + esc(s.descripcion) + '</p>' +
        '<p class="serv-dur num-t">' + s.duracion + ' min</p>' +
        '<button type="button" class="btn btn-sec btn-agregar" data-serv="' + s.id + '" aria-pressed="false"></button>' +
        '</li>';
    }).join("");

    $("#paso-servicios").innerHTML = D.servicios.map(function (s) {
      return '<label class="opcion"><input type="checkbox" name="servicio" value="' + s.id + '">' +
        '<span class="opcion-t"><strong>' + esc(s.nombre) + '</strong><span class="num-t">' + s.duracion + ' min · ' + esc(s.descripcion) + '</span></span>' +
        '<span class="precio">' + precio(s.precio) + '</span></label>';
    }).join("");

    var c = D.combos[0];
    if (c) {
      $("#nota-combo").innerHTML = '<div class="envoltura combo-in"><p class="combo-t">' + esc(c.etiqueta) + '</p>' +
        '<p class="combo-d">Al elegir ' + esc(c.condicion) + ', el descuento se aplica solo en su cita.</p>' +
        '<p class="combo-v num-t" aria-label="Descuento de ' + precio(c.descuento) + '">−' + precio(c.descuento) + '</p></div>';
    }
    etiquetarBotones();
  }
  /* El nombre accesible empieza con el texto visible y agrega el servicio (WCAG 2.5.3) */
  function etiquetarBotones() {
    $$("[data-serv]").forEach(function (b) {
      if (b.querySelector(".bt")) { return; }
      var s = servicioPorId(b.getAttribute("data-serv"));
      if (!s) { return; }
      if (!b.hasAttribute("data-off")) { b.setAttribute("data-off", "Agregar a mi cita"); }
      if (!b.hasAttribute("data-on")) { b.setAttribute("data-on", "✓ Agregado"); }
      b.innerHTML = '<span class="bt">' + esc(b.getAttribute("data-off")) + '</span><span class="sr-only">: ' + esc(s.nombre) + '</span>';
    });
  }
  function sincronizarServicios() {
    $$("[data-serv]").forEach(function (b) {
      var on = estado.servicios.indexOf(b.getAttribute("data-serv")) > -1;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      var bt = b.querySelector(".bt");
      if (bt) { bt.textContent = b.getAttribute(on ? "data-on" : "data-off"); }
    });
    $$('input[name="servicio"]').forEach(function (i) { i.checked = estado.servicios.indexOf(i.value) > -1; });
  }
  function alternarServicio(id, desdeTarjeta) {
    var i = estado.servicios.indexOf(id), s = D.servicios.filter(function (x) { return x.id === id; })[0];
    if (i > -1) { estado.servicios.splice(i, 1); } else { estado.servicios.push(id); }
    estado.servicios.sort(function (a, b) {
      var ia = 0, ib = 0;
      D.servicios.forEach(function (x, n) { if (x.id === a) { ia = n; } if (x.id === b) { ib = n; } });
      return ia - ib;
    });
    limpiarError("err-servicios");
    cambio();
    anunciar((i > -1 ? "Quitado: " : "Agregado: ") + s.nombre + ". Total " + precio(totales().total) + ".");
  }

  /* ---------- Render: barberos (paso 2) y equipo ---------- */
  function renderBarberos() {
    var lista = D.barberos.concat([D.cualquiera]);
    $("#paso-barberos").innerHTML = lista.map(function (b) {
      var sub = b.especialidad ? esc(b.especialidad) : "Se le asigna quien tenga la hora libre";
      return '<label class="opcion"><input type="radio" name="barbero" value="' + b.id + '">' +
        '<span class="opcion-t"><strong>' + esc(b.nombre) + '</strong><span>' + sub + '</span></span></label>';
    }).join("");
  }
  function renderEquipo() {
    $("#lista-equipo").innerHTML = D.barberos.map(function (b, i) {
      var top = b.top.map(function (id) { return servicioPorId(id).nombre; }).join(" · ");
      return '<article class="barbero reveal">' +
        '<div class="retrato-caja"><span class="retrato-num" aria-hidden="true">' + pad(i + 1) + '</span>' +
        '<svg class="retrato" viewBox="0 0 200 240" role="img" aria-label="Retrato ilustrado de ' + esc(b.corto) + '"><use href="#' + b.retrato + '"/></svg></div>' +
        '<div><p class="barbero-rol">' + esc(b.rol) + '</p><h3>' + esc(b.nombre) + '</h3>' +
        '<p class="barbero-esp">' + esc(b.especialidad) + '</p>' +
        '<dl class="barbero-datos"><div><dt>Experiencia</dt><dd class="num-t">' + b.anos + ' años</dd></div>' +
        '<div class="apilado"><dt>Lo que más hace</dt><dd>' + esc(top) + '</dd></div></dl>' +
        '<p class="barbero-frase">“' + esc(b.frase) + '”</p>' +
        '<button type="button" class="btn btn-sec" data-barbero="' + b.id + '">Reservar con ' + esc(b.corto) + '</button></div></article>';
    }).join("");
  }

  /* ---------- Render: fichas de estilos y "¿Qué estilo me conviene?" ---------- */
  function renderFichas() {
    D.estilos.forEach(function (e) {
      var s = servicioPorId(e.servicio), cont = $('.ficha[data-estilo="' + e.id + '"]');
      if (!s || !cont) { return; }
      var nombre = { fade: "Fade", barba: "Barba", clasico: "Clásico" }[e.id];
      cont.innerHTML = '<h3>' + nombre + '</h3><p class="ficha-lead">' + esc(s.descripcion) + '.</p>' +
        (e.variantes ? '<p class="variantes"><span>Variantes</span>' + e.variantes.map(function (v) { return '<span class="chip-info">' + esc(v) + '</span>'; }).join("") + '</p>' : "") +
        '<dl class="ficha-datos">' +
        '<div><dt>Ideal para</dt><dd>' + esc(e.ideal) + '</dd></div>' +
        '<div><dt>Duración</dt><dd class="grande num-t">' + s.duracion + ' min</dd></div>' +
        '<div><dt>Mantenimiento</dt><dd>' + esc(e.mantenimiento) + '</dd></div>' +
        '<div><dt>Incluye</dt><dd>' + esc(e.incluye) + '</dd></div>' +
        '<div><dt>Precio</dt><dd class="grande precio">' + precio(s.precio) + '</dd></div></dl>' +
        '<div class="consejo"><p>Consejo del barbero</p><blockquote><p>“' + esc(e.consejo) + '”</p></blockquote></div>' +
        '<button type="button" class="btn btn-pri btn-agregar" data-serv="' + s.id + '" data-off="Reservar este estilo" data-on="✓ En su cita" aria-pressed="false"></button>';
    });
  }
  function renderRostros() {
    $("#rostro-botones").innerHTML = D.rostros.map(function (r) {
      return '<button type="button" class="rostro-btn" data-rostro="' + r.id + '" aria-pressed="false">' +
        '<svg viewBox="0 0 32 40" aria-hidden="true"><use href="#rostro-' + r.id + '"/></svg>' + esc(r.nombre) + '</button>';
    }).join("");
    $("#rostro-botones").addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-rostro]");
      if (!b) { return; }
      var r = D.rostros.filter(function (x) { return x.id === b.getAttribute("data-rostro"); })[0];
      $$("[data-rostro]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      var res = $("#rostro-res");
      res.innerHTML = '<p>' + esc(r.texto) + '</p>' +
        '<button type="button" class="btn btn-pri btn-agregar" data-serv="' + r.servicio + '" data-off="' + esc(r.boton) + '" data-on="✓ En su cita" aria-pressed="false"></button>';
      res.hidden = false;
      etiquetarBotones();
      sincronizarServicios();
      anunciar("Rostro " + r.nombre.toLowerCase() + ": " + r.texto);
    });
  }

  /* ---------- Render: días y horas (paso 3) ---------- */
  function renderDias() {
    var ahora = ahoraCR(), dias = listaDias(ahora);
    if (estado.dia && !dias.some(function (d) { return clave(d) === estado.dia; })) { estado.dia = null; estado.hora = null; }
    $("#paso-dias").innerHTML = dias.map(function (d) {
      var k = clave(d);
      return '<label class="chip"><input type="radio" name="dia" value="' + k + '" aria-label="' + (d.hoy ? "Hoy, " : "") + diaTxt(d) + '"' + (estado.dia === k ? " checked" : "") + '>' +
        '<span class="chip-a">' + (d.hoy ? "Hoy" : D.diasCorto[d.wd]) + '</span><span class="chip-b">' + d.d + '</span><span class="chip-c">' + D.mesesCorto[d.m - 1] + '</span></label>';
    }).join("");
  }
  function renderHoras() {
    var cont = $("#paso-horas"), t = totales(), ahora = ahoraCR();
    if (!t.sel.length) {
      cont.innerHTML = '<p class="vacio">Elija primero sus servicios para ver las horas que caben. <button type="button" class="btn-texto" data-ir="1">Elegir servicios</button></p>';
      return;
    }
    var d = estado.dia ? diaPorClave(estado.dia, ahora) : null;
    if (!d) { cont.innerHTML = '<p class="vacio">Elija un día para ver las horas.</p>'; return; }
    var hs = horasDelDia(d, ahora, t.durRed, estado.barbero);
    var valida = hs.some(function (h) { return h.min === estado.hora && !h.ocupado; });
    if (estado.hora != null && !valida) { estado.hora = null; guardar(); anunciar("La hora elegida ya no está disponible. Elija otra."); }
    if (!hs.length) { cont.innerHTML = '<p class="vacio">Ya no quedan horas ese día para la duración elegida. Pruebe con otro día.</p>'; return; }
    cont.innerHTML = hs.map(function (h) {
      var txt = horaTxt(h.min);
      return '<label class="chip"><input type="radio" name="hora" value="' + h.min + '" aria-label="' + txt + (h.ocupado ? ", ocupado" : "") + '"' +
        (h.ocupado ? " disabled" : "") + (estado.hora === h.min ? " checked" : "") + '>' +
        '<span class="chip-b hora">' + txt + '</span>' + (h.ocupado ? '<span class="chip-c">Ocupado</span>' : "") + '</label>';
    }).join("");
  }

  /* ---------- Resumen "Tu cita" ---------- */
  var totalAnterior = null;
  function renderResumen() {
    var t = totales(), c = $("#resumen-cont"), ahora = ahoraCR();
    if (!t.sel.length) {
      c.innerHTML = '<p class="res-vacio">Todavía no ha elegido servicios.</p>';
    } else {
      var d = estado.dia ? diaPorClave(estado.dia, ahora) : null;
      var html = '<ul class="res-lista">';
      t.sel.forEach(function (s) { html += '<li><span>' + esc(s.nombre) + '</span><span class="precio">' + precio(s.precio) + '</span></li>'; });
      t.combos.forEach(function (x) { html += '<li class="res-combo"><span>' + esc(x.etiqueta) + '</span><span class="precio">−' + precio(x.descuento) + '</span></li>'; });
      html += '</ul><div class="res-total"><span>Total</span><strong id="res-total-n">' + precio(t.total) + '</strong></div>' +
        '<p class="res-dur num-t">Duración aprox. ' + t.dur + ' min</p>' +
        '<dl class="res-datos"><div><dt>Barbero</dt><dd>' + esc(barberoPorId(estado.barbero).nombre) + '</dd></div>' +
        '<div><dt>Día</dt><dd>' + (d ? esc(diaTxt(d)) : "Sin elegir") + '</dd></div>' +
        '<div><dt>Hora</dt><dd class="num-t">' + (estado.hora != null ? horaTxt(estado.hora) : "Sin elegir") + '</dd></div></dl>';
      c.innerHTML = html;
    }
    var texto = precio(t.total);
    $("#barra-total").textContent = texto;
    if (totalAnterior !== null && totalAnterior !== t.total) {
      [$("#res-total-n"), $("#barra-total")].forEach(function (el) {
        if (!el) { return; }
        el.classList.remove("pulso");
        void el.offsetWidth;
        el.classList.add("pulso");
      });
    }
    totalAnterior = t.total;
  }

  /* ---------- Barra inferior (celular) y botón de la barra superior ---------- */
  function esMovil() { return window.matchMedia("(max-width: 1023px)").matches; }
  function actualizarBarra() {
    var t = totales();
    var mostrar = t.sel.length > 0 && !(vis.reserva && estado.paso === 4);
    $("#barra-cita").hidden = !mostrar;
    document.body.classList.toggle("con-barra", mostrar);
    document.documentElement.classList.toggle("con-barra", mostrar);
    actualizarCTA(mostrar && esMovil());
  }
  function actualizarCTA(barraVisible) {
    var primario = !vis.hero && !vis.reserva && !barraVisible;
    $("#cta-barra").classList.toggle("pri", primario);
    $("#cta-barra").classList.toggle("btn-sec", !primario);
  }

  /* ---------- Pasos ---------- */
  function irAPaso(n, foco) {
    estado.paso = n;
    $$(".paso").forEach(function (p) { p.hidden = +p.getAttribute("data-paso") !== n; });
    $$(".paso-btn").forEach(function (b) {
      var k = +b.getAttribute("data-paso");
      if (k === n) { b.setAttribute("aria-current", "step"); } else { b.removeAttribute("aria-current"); }
      b.classList.toggle("hecho", k < n);
    });
    $("#atras").hidden = n === 1;
    $("#siguiente").hidden = n === 4;
    if (n === 3) { renderDias(); renderHoras(); }
    if (n === 4) { actualizarEnlace(); }
    actualizarBarra();
    guardar();
    if (foco) {
      var lg = $('.paso[data-paso="' + n + '"] > legend');
      lg.focus();
      anunciar("Paso " + n + " de 4: " + NOMBRES_PASO[n] + ".");
    }
  }

  function mostrarError(id, msg) {
    var el = $("#" + id);
    el.textContent = msg;
    el.hidden = false;
    anunciar(msg);
  }
  function limpiarError(id) {
    var el = $("#" + id);
    if (el) { el.hidden = true; el.textContent = ""; }
    if (id === "err-nombre") { $("#nombre").removeAttribute("aria-invalid"); }
  }

  function primerFalta() {
    if (!estado.servicios.length) {
      return { paso: 1, err: "err-servicios", msg: "Elija al menos un servicio.", foco: function () { return $('input[name="servicio"]'); } };
    }
    if (!estado.dia) {
      return { paso: 3, err: "err-dia", msg: "Elija un día para su cita.", foco: function () { return $('input[name="dia"]'); } };
    }
    if (estado.hora == null) {
      var hay = $('input[name="hora"]:not(:disabled)');
      return {
        paso: 3, err: "err-hora",
        msg: hay ? "Elija una hora para su cita." : "No hay horas libres ese día. Elija otro día.",
        foco: function () { return $('input[name="hora"]:not(:disabled)') || $('input[name="dia"]:checked') || $('input[name="dia"]'); }
      };
    }
    if (!estado.nombre.trim()) {
      return { paso: 4, err: "err-nombre", msg: "Escriba su nombre para enviar la cita.", foco: function () { return $("#nombre"); }, nombre: true };
    }
    return null;
  }

  function mostrarFalta(f) {
    irAPaso(f.paso, false);
    if (f.paso === 3) { renderHoras(); }
    mostrarError(f.err, f.msg);
    if (f.nombre) { $("#nombre").setAttribute("aria-invalid", "true"); }
    var el = f.foco();
    if (el) { el.focus(); }
  }

  function siguiente() {
    var n = estado.paso;
    if (n === 1 && !estado.servicios.length) { return mostrarFalta(primerFalta()); }
    if (n === 3) {
      var f = primerFalta();
      if (f && f.paso === 3) { return mostrarFalta(f); }
    }
    if (n < 4) { irAPaso(n + 1, true); }
  }

  /* ---------- Reinicio con confirmación de dos toques ---------- */
  function reiniciar() {
    var b = $("#reiniciar");
    if (!b.classList.contains("confirmar")) {
      b.classList.add("confirmar");
      b.textContent = "Toque otra vez para reiniciar";
      anunciar("Toque otra vez para reiniciar la cita.");
      clearTimeout(temporizadores.reinicio);
      temporizadores.reinicio = setTimeout(restaurarBotonReinicio, 4000);
      return;
    }
    restaurarBotonReinicio();
    estado = { servicios: [], barbero: "cualquiera", dia: null, hora: null, nombre: "", nota: "", paso: 1 };
    try { localStorage.removeItem(CLAVE); } catch (e) { /* nada */ }
    sincronizarTodo();
    irAPaso(1, false);
    anunciar("Cita reiniciada.");
  }
  function restaurarBotonReinicio() {
    var b = $("#reiniciar");
    clearTimeout(temporizadores.reinicio);
    b.classList.remove("confirmar");
    b.textContent = "Reiniciar cita";
  }

  /* ---------- Sincronización general ---------- */
  function sincronizarTodo() {
    sincronizarServicios();
    $$('input[name="barbero"]').forEach(function (i) { i.checked = i.value === estado.barbero; });
    $("#nombre").value = estado.nombre;
    $("#nota").value = estado.nota;
    ["err-servicios", "err-dia", "err-hora", "err-nombre"].forEach(limpiarError);
    renderResumen();
    actualizarEnlace();
    actualizarBarra();
  }
  function cambio() {
    sincronizarServicios();
    renderResumen();
    actualizarEnlace();
    actualizarBarra();
    guardar();
  }

  /* ---------- Insignia Abierto / Cerrado ---------- */
  function actualizarInsignia() {
    var a = ahoraCR(), h = D.horario[a.wd], txt, abierto = false;
    if (h && a.min >= h[0] && a.min < h[1]) {
      abierto = true;
      txt = "Abierto ahora · cierra a las " + horaTxt(h[1]);
    } else {
      var cuando = null, apertura = 0;
      if (h && a.min < h[0]) { cuando = "hoy"; apertura = h[0]; }
      else {
        for (var k = 1; k <= 7; k++) {
          var wd = (a.wd + k) % 7;
          if (D.horario[wd]) {
            apertura = D.horario[wd][0];
            cuando = (k === 1 && h) ? "mañana" : "el " + D.dias[wd];
            break;
          }
        }
      }
      txt = "Cerrado · abrimos " + cuando + " a las " + horaTxt(apertura);
    }
    var el = $("#insignia");
    $("#insignia-texto").textContent = txt;
    el.classList.toggle("abierto", abierto);
    el.hidden = false;
  }

  /* ---------- Horario, pagos, opiniones, galería, pie ---------- */
  function renderHorario() {
    var a = ahoraCR(), orden = [1, 2, 3, 4, 5, 6, 0];
    $("#tabla-horario").innerHTML = orden.map(function (wd) {
      var h = D.horario[wd], hoy = wd === a.wd;
      var th = D.dias[wd] + (hoy ? '<span class="etq-hoy">Hoy</span>' : "");
      var td = h ? horaTxt(h[0]) + " a " + horaTxt(h[1]) : "Cerrado";
      return '<tr class="' + (hoy ? "hoy" : "") + (h ? "" : " cerrado") + '"' + (hoy ? ' aria-current="date"' : "") + '><th scope="row">' + th + '</th><td>' + td + '</td></tr>';
    }).join("");
  }
  function renderPagos() {
    var ic = { sinpe: "pago-sinpe", tarjeta: "pago-tarjeta", efectivo: "pago-efectivo" };
    $("#lista-pagos").innerHTML = D.pagos.map(function (p) {
      return '<li><svg class="ill" viewBox="0 0 32 32" aria-hidden="true"><use href="#' + ic[p.id] + '"/></svg>' + esc(p.nombre) + '</li>';
    }).join("");
  }
  function renderOpiniones() {
    var o = D.opiniones;
    var grande = '<figure class="cita-grande reveal"><blockquote><p>' + esc(o[0].texto) + '</p></blockquote><figcaption>' + esc(o[0].nombre) + '</figcaption></figure>';
    var menores = o.slice(1).map(function (x) {
      return '<figure class="cita-menor reveal"><blockquote><p>' + esc(x.texto) + '</p></blockquote><figcaption>' + esc(x.nombre) + '</figcaption></figure>';
    }).join("");
    $("#lista-opiniones").innerHTML = grande + '<div class="citas-menores">' + menores + '</div>';
  }
  function renderGaleria() {
    var f = D.fotos;
    $("#galeria").innerHTML = f.galeria.map(function (g, i) {
      var tamanos = g.forma === "ancha" ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 55vw, 125vw";
      var cuerpo = g.src
        ? '<img src="' + esc(g.src) + '"' + (g.src600 ? ' srcset="' + esc(g.src600) + ' 600w, ' + esc(g.src) + ' 1000w" sizes="' + tamanos + '"' : "") +
          ' width="' + g.ancho + '" height="' + g.alto + '" alt="' + esc(g.alt) + '"' + (g.pos ? ' style="object-position:' + esc(g.pos) + '"' : "") + ' loading="lazy" decoding="async">'
        : '<svg class="ill" viewBox="0 0 200 150" role="img" aria-label="' + esc(g.altIlustracion) + '"><use href="#ill-' + g.ilustracion + '"/></svg>';
      return '<li class="g' + (i + 1) + ' reveal"><figure>' + cuerpo + (g.pie ? '<figcaption>' + esc(g.pie) + '</figcaption>' : "") + '</figure></li>';
    }).join("");
    var conIA = f.galeria.filter(function (x) { return x.src && x.ia; });
    $("#pie-galeria").textContent = conIA.length ? "Imágenes generadas con IA (" + conIA[0].ia + "). No son fotografías reales." : "";
    var partes = [];
    if (f.hero.ia && conIA.length) {
      partes.push(esc("Imágenes del hero y de la galería generadas con IA (hero: " + f.hero.ia + "; galería: " + conIA[0].ia + "). No son fotografías reales."));
    } else if (f.hero.ia) {
      partes.push(esc("Imagen del hero generada con IA (" + f.hero.ia + "). No es una fotografía real."));
    }
    f.galeria.concat([f.hero]).filter(function (x) { return x.src && x.autor; }).forEach(function (x) {
      var enlace = x.enlace ? '<a href="' + esc(x.enlace) + '" target="_blank" rel="noopener">' + esc(x.autor) + '</a>' : esc(x.autor);
      partes.push('Foto: ' + enlace + (x.sitio ? ' en ' + esc(x.sitio) : ""));
    });
    $("#pie-fotos").innerHTML = partes.join(" · ");
  }
  function renderPie() {
    $("#pie-horario").innerHTML = '<li>Lunes a sábado: ' + horaTxt(D.horario[1][0]) + ' a ' + horaTxt(D.horario[1][1]) + '</li><li>Domingo: cerrado</li>';
    $("#pie-pagos").innerHTML = D.pagos.map(function (p) { return '<li>' + esc(p.nombre) + '</li>'; }).join("");
  }

  /* ---------- Menú móvil ---------- */
  function iniciarMenu() {
    var btn = $("#menu-btn"), lista = $("#menu-nav");
    function abrir(si, devolverFoco) {
      lista.classList.toggle("abierto", si);
      btn.setAttribute("aria-expanded", si ? "true" : "false");
      if (si) { var a = $("a", lista); if (a) { a.focus(); } }
      else if (devolverFoco) { btn.focus(); }
    }
    btn.addEventListener("click", function () { abrir(btn.getAttribute("aria-expanded") !== "true", false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") { abrir(false, true); }
    });
    lista.addEventListener("click", function (e) { if (e.target.closest("a")) { abrir(false, false); } });
    document.addEventListener("click", function (e) {
      if (btn.getAttribute("aria-expanded") === "true" && !e.target.closest(".barra-in")) { abrir(false, false); }
    });
    window.matchMedia("(min-width: 768px)").addEventListener("change", function () { abrir(false, false); });
  }

  /* ---------- Comparador antes / después ---------- */
  function iniciarComparador() {
    $$(".pestana").forEach(function (b) {
      b.addEventListener("click", function () {
        $$(".pestana").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        $$(".cmp-panel").forEach(function (p) { p.hidden = p.getAttribute("data-panel") !== b.getAttribute("data-cmp"); });
      });
    });
    $$(".cmp-rango").forEach(function (r) {
      function mover() {
        r.parentNode.style.setProperty("--pos", r.value + "%");
        r.setAttribute("aria-valuetext", "Se muestra el antes hasta el " + r.value + " %");
      }
      r.addEventListener("input", mover);
      mover();
    });
  }

  /* ---------- Observadores (aparición, barra sólida, botón principal) ---------- */
  function iniciarObservadores() {
    var revelar = $$(".reveal");
    if ("IntersectionObserver" in window) {
      var ioR = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visible"); ioR.unobserve(e.target); } });
      }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
      revelar.forEach(function (el) { ioR.observe(el); });

      new IntersectionObserver(function (es) {
        $("#cabecera").classList.toggle("solida", !es[0].isIntersecting);
      }).observe($("#tope"));

      new IntersectionObserver(function (es) {
        vis.hero = es[0].isIntersecting;
        actualizarBarra();
      }, { rootMargin: "-90px 0px 0px 0px" }).observe($("#cta-hero"));

      new IntersectionObserver(function (es) {
        vis.reserva = es[0].isIntersecting;
        actualizarBarra();
      }, { rootMargin: "-90px 0px -10% 0px" }).observe($("#reservar"));
    } else {
      revelar.forEach(function (el) { el.classList.add("visible"); });
      $("#cabecera").classList.add("solida");
    }
  }

  /* ---------- Eventos de la reserva ---------- */
  function iniciarEventos() {
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-serv]");
      if (b) { alternarServicio(b.getAttribute("data-serv"), true); }
    });
    $("#paso-servicios").addEventListener("change", function (e) {
      if (e.target.name === "servicio") { alternarServicio(e.target.value, false); }
    });
    $("#paso-barberos").addEventListener("change", function (e) {
      if (e.target.name === "barbero") {
        estado.barbero = e.target.value;
        renderResumen(); actualizarEnlace(); guardar();
        anunciar("Barbero: " + barberoPorId(estado.barbero).nombre + ".");
      }
    });
    $("#paso-dias").addEventListener("change", function (e) {
      if (e.target.name === "dia") {
        estado.dia = e.target.value;
        limpiarError("err-dia");
        renderHoras();
        renderResumen(); actualizarEnlace(); guardar();
        anunciar("Día: " + diaTxt(diaPorClave(estado.dia, ahoraCR())) + ".");
      }
    });
    $("#paso-horas").addEventListener("change", function (e) {
      if (e.target.name === "hora") {
        estado.hora = +e.target.value;
        limpiarError("err-hora");
        renderResumen(); actualizarEnlace(); guardar();
        anunciar("Hora: " + horaTxt(estado.hora) + ".");
      }
    });
    $("#paso-horas").addEventListener("click", function (e) {
      var b = e.target.closest("[data-ir]");
      if (b) { irAPaso(+b.getAttribute("data-ir"), true); }
    });
    $("#nombre").addEventListener("input", function (e) {
      estado.nombre = e.target.value;
      if (estado.nombre.trim()) { limpiarError("err-nombre"); }
      actualizarEnlace(); guardar();
    });
    $("#nota").addEventListener("input", function (e) {
      estado.nota = e.target.value;
      actualizarEnlace(); guardar();
    });

    $("#atras").addEventListener("click", function () { if (estado.paso > 1) { irAPaso(estado.paso - 1, true); } });
    $("#siguiente").addEventListener("click", siguiente);
    $$(".paso-btn").forEach(function (b) {
      b.addEventListener("click", function () { irAPaso(+b.getAttribute("data-paso"), true); });
    });
    $("#form-reserva").addEventListener("submit", function (e) { e.preventDefault(); });
    $("#reiniciar").addEventListener("click", reiniciar);

    /* El enlace de WhatsApp se abre con el clic normal; solo se frena si falta un dato obligatorio. */
    $("#enviar").addEventListener("click", function (e) {
      var f = primerFalta();
      if (f) { e.preventDefault(); mostrarFalta(f); }
    });

    $("#lista-equipo").addEventListener("click", function (e) {
      var b = e.target.closest("[data-barbero]");
      if (!b) { return; }
      estado.barbero = b.getAttribute("data-barbero");
      $$('input[name="barbero"]').forEach(function (i) { i.checked = i.value === estado.barbero; });
      renderResumen(); actualizarEnlace(); guardar();
      document.getElementById("reservar").scrollIntoView();
      irAPaso(estado.servicios.length ? 3 : 1, true);
      setTimeout(function () { anunciar("Barbero elegido: " + barberoPorId(estado.barbero).nombre + "."); }, 700);
    });

    $("#barra-continuar").addEventListener("click", function () {
      if (!vis.reserva) {
        document.getElementById("reservar").scrollIntoView();
        irAPaso(estado.paso === 1 && estado.servicios.length ? 2 : estado.paso, true);
      } else {
        siguiente();
      }
    });
    window.matchMedia("(max-width: 1023px)").addEventListener("change", actualizarBarra);
  }

  /* ---------- Inicio ---------- */
  function iniciar() {
    cargar();
    renderServicios();
    renderBarberos();
    renderEquipo();
    renderHorario();
    renderPagos();
    renderOpiniones();
    renderGaleria();
    renderPie();
    renderFichas();
    renderRostros();
    etiquetarBotones();
    iniciarMenu();
    iniciarComparador();
    iniciarEventos();
    if (estado.paso > 1 && !estado.servicios.length) { estado.paso = 1; }
    sincronizarTodo();
    irAPaso(estado.paso, false);
    actualizarInsignia();
    iniciarObservadores();
    setInterval(function () { actualizarInsignia(); renderHorario(); }, 60000);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) { actualizarInsignia(); renderHorario(); }
    });
  }
  iniciar();
})();
