/* =============================================================
   utils.js — Funciones compartidas de Conecta Ayotlán
   -------------------------------------------------------------
   Aquí viven las cosas que usan TODAS las páginas:
   configuración, carga de datos, horarios, WhatsApp, etc.
   Este archivo debe cargarse ANTES que app.js o negocio.js.
   ============================================================= */


/* -------------------------------------------------------------
   1. CONFIGURACIÓN (cambia estos valores a tu gusto)
   ------------------------------------------------------------- */

// Tu número de WhatsApp a 10 dígitos (sin +52). Aquí llegan las
// solicitudes de "¿Tienes un negocio? Súmate a Conecta Ayotlán".
const WHATSAPP_ADMIN = '3326352862';

// Clave de país de México para los enlaces de WhatsApp y llamadas.
const CLAVE_PAIS = '52';

// Mensaje que se prellena cuando un cliente escribe a un negocio.
const MENSAJE_CLIENTE = 'Hola, te encontré en Conecta Ayotlán';

// Mensaje que se prellena cuando alguien quiere registrar su negocio.
const MENSAJE_REGISTRO = 'Hola, me interesa registrar mi negocio en Conecta Ayotlán';

// Ruta del archivo con los negocios (en la Fase 2 será Supabase).
const RUTA_DATOS = 'data/negocios.json';

// Imagen que se muestra si la foto de un negocio no carga.
const IMAGEN_RESPALDO = 'img/placeholder.svg';


/* -------------------------------------------------------------
   2. CATEGORÍAS Y DÍAS
   ------------------------------------------------------------- */

// Lista de categorías. El "id" es el que se usa en negocios.json.
// "tipos" (opcional) divide una categoría en secciones: al tocar la categoría
// aparece una fila de botones para elegir el tipo. En negocios.json el negocio
// lleva "tipo" con el id, ej. "tipo": "ferreteria". Los tipos se muestran
// aunque todavía no tengan negocios.
const CATEGORIAS = [
  { id: 'comida',     nombre: 'Comida',     emoji: '🌮', tipos: [
    { id: 'antojitos',     nombre: 'Tacos y antojitos', emoji: '🌮' },
    { id: 'fondas',        nombre: 'Fondas',            emoji: '🍲' },
    { id: 'comida-rapida', nombre: 'Comida rápida',     emoji: '🍕' },
    { id: 'mariscos',      nombre: 'Mariscos',          emoji: '🦐' },
    { id: 'panaderia',     nombre: 'Panaderías',        emoji: '🥖' },
    { id: 'postres',       nombre: 'Postres y café',    emoji: '🍦' }
  ] },
  { id: 'salud',      nombre: 'Salud',      emoji: '🩺' },
  { id: 'mascotas',   nombre: 'Mascotas',   emoji: '🐾' },
  { id: 'oficios',    nombre: 'Oficios',    emoji: '🔧' },
  { id: 'belleza',    nombre: 'Belleza',    emoji: '💇' },
  { id: 'tiendas',    nombre: 'Tiendas',    emoji: '🛒', tipos: [
    { id: 'ferreteria', nombre: 'Ferretería', emoji: '🔨' },
    { id: 'abarrotes',  nombre: 'Abarrotes',  emoji: '🥫' },
    { id: 'farmacia',   nombre: 'Farmacia',   emoji: '💊' },
    { id: 'papeleria',  nombre: 'Papelería',  emoji: '✏️' }
  ] },
  { id: 'eventos',    nombre: 'Eventos',    emoji: '🎉' },
  { id: 'transporte', nombre: 'Transporte', emoji: '🚕' },
  { id: 'educacion',  nombre: 'Educación',  emoji: '📚' },
  { id: 'profesionales', nombre: 'Profesionales', emoji: '💼' },
  { id: 'materiales', nombre: 'Materiales', emoji: '🧱' }
];

// Días en el MISMO orden que devuelve Date.getDay() (0 = domingo).
// Ojo: las claves van sin acento para evitar errores al escribir el JSON.
const DIAS_SEMANA = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];

// Orden en que mostramos el horario en pantalla (lunes primero).
const ORDEN_DIAS = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];

// Nombre bonito de cada día para mostrar al usuario.
const NOMBRES_DIAS = {
  lunes: 'Lunes',
  martes: 'Martes',
  miercoles: 'Miércoles',
  jueves: 'Jueves',
  viernes: 'Viernes',
  sabado: 'Sábado',
  domingo: 'Domingo'
};


/* -------------------------------------------------------------
   3. CARGA DE DATOS
   -------------------------------------------------------------
   ⚠️ IMPORTANTE PARA LA FASE 2:
   Esta es la ÚNICA función que sabe de dónde vienen los datos.
   Cuando pasemos a Supabase, solo hay que cambiar lo de adentro
   de cargarNegocios(); el resto del sitio seguirá funcionando
   igual mientras regrese un arreglo de negocios con el mismo formato.
   ------------------------------------------------------------- */

// Guardamos los negocios ya cargados para no pedirlos dos veces.
let negociosEnMemoria = null;

/**
 * Carga todos los negocios y los regresa ordenados
 * (los destacados primero).
 * @returns {Promise<Array>} arreglo de negocios
 */
async function cargarNegocios() {
  if (negociosEnMemoria) {
    return negociosEnMemoria;
  }

  const respuesta = await fetch(RUTA_DATOS);
  if (!respuesta.ok) {
    throw new Error('No se pudo cargar ' + RUTA_DATOS + ' (código ' + respuesta.status + ')');
  }

  const negocios = await respuesta.json();
  negociosEnMemoria = ordenarPorDestacado(negocios);
  return negociosEnMemoria;

  /* Ejemplo de cómo podría verse en la Fase 2 con Supabase:
     const { data, error } = await supabase.from('negocios').select('*');
     if (error) throw error;
     negociosEnMemoria = ordenarPorDestacado(data);
     return negociosEnMemoria;
  */
}

/**
 * Busca un negocio por su id.
 * @param {string} id
 * @returns {Promise<Object|undefined>} el negocio o undefined si no existe
 */
async function obtenerNegocioPorId(id) {
  const negocios = await cargarNegocios();
  return negocios.find(negocio => String(negocio.id) === String(id));
}

/**
 * Ordena los negocios: primero los destacados y luego por nombre (A-Z).
 * No modifica el arreglo original, regresa uno nuevo.
 */
function ordenarPorDestacado(negocios) {
  return [...negocios].sort((a, b) => {
    if (a.destacado !== b.destacado) {
      return a.destacado ? -1 : 1;
    }
    return a.nombre.localeCompare(b.nombre, 'es');
  });
}


/* -------------------------------------------------------------
   4. HORARIOS
   -------------------------------------------------------------
   Formato en el JSON:  "lunes": { "abre": "19:00", "cierra": "02:00" }
   - Si "cierra" es menor o igual que "abre", el turno cruza la
     medianoche (ej. tacos de 19:00 a 02:00).
   - Para abierto 24 horas usa { "abre": "00:00", "cierra": "24:00" }.
   - Si ese día no abre, pon null.
   - Horario partido (cierra a mediodía): usa una lista de turnos, ej.
     "lunes": [ { "abre": "09:00", "cierra": "15:00" }, { "abre": "16:00", "cierra": "19:00" } ]
   ------------------------------------------------------------- */

/**
 * Convierte "19:30" en minutos desde la medianoche (1170).
 */
function horaAMinutos(hora) {
  const [horas, minutos] = hora.split(':').map(Number);
  return horas * 60 + minutos;
}

/**
 * ¿Este turno termina después de la medianoche?
 */
function cruzaMedianoche(turno) {
  return horaAMinutos(turno.cierra) <= horaAMinutos(turno.abre);
}

/**
 * Revisa si el turno de HOY ya abrió y sigue abierto.
 */
function abiertoEnTurnoDeHoy(turno, minutosAhora) {
  if (!turno) return false;

  const abre = horaAMinutos(turno.abre);
  const cierra = horaAMinutos(turno.cierra);

  if (cruzaMedianoche(turno)) {
    // Ej. 19:00 a 02:00: hoy está abierto desde las 19:00 hasta las 23:59.
    return minutosAhora >= abre;
  }
  return minutosAhora >= abre && minutosAhora < cierra;
}

/**
 * Revisa si el turno de AYER se extendió hasta la madrugada de hoy.
 * Ej. son las 01:00 del martes y el lunes abrieron de 19:00 a 02:00.
 */
function abiertoPorTurnoDeAyer(turno, minutosAhora) {
  if (!turno || !cruzaMedianoche(turno)) return false;
  return minutosAhora < horaAMinutos(turno.cierra);
}

/**
 * ¿El negocio está abierto en este momento (o en la fecha indicada)?
 * @param {Object} negocio
 * @param {Date} [fecha] por defecto, la fecha y hora actual
 * @returns {boolean}
 */
function estaAbierto(negocio, fecha = new Date()) {
  const horario = negocio.horario || {};
  const minutosAhora = fecha.getHours() * 60 + fecha.getMinutes();
  const hoy = DIAS_SEMANA[fecha.getDay()];
  const ayer = DIAS_SEMANA[(fecha.getDay() + 6) % 7];

  return turnosDelDia(horario, hoy).some(turno => abiertoEnTurnoDeHoy(turno, minutosAhora))
      || turnosDelDia(horario, ayer).some(turno => abiertoPorTurnoDeAyer(turno, minutosAhora));
}

/**
 * Regresa siempre una LISTA de turnos para un día, ordenada por hora:
 *   null                       -> []
 *   { abre, cierra }           -> [ { abre, cierra } ]
 *   [ {...}, {...} ] (partido) -> la misma lista
 */
function turnosDelDia(horario, dia) {
  const valor = horario[dia];
  if (!valor) return [];
  const turnos = Array.isArray(valor) ? valor : [valor];
  return [...turnos].sort((a, b) => horaAMinutos(a.abre) - horaAMinutos(b.abre));
}

/**
 * Regresa la clave del día de hoy, ej. "miercoles".
 */
function obtenerDiaActual(fecha = new Date()) {
  return DIAS_SEMANA[fecha.getDay()];
}

/**
 * Convierte "19:00" en "7:00 p.m." (formato que se usa en México).
 */
function formatearHora(hora) {
  let [horas, minutos] = hora.split(':').map(Number);
  horas = horas % 24; // "24:00" se muestra como medianoche
  const sufijo = horas < 12 ? 'a.m.' : 'p.m.';
  const horas12 = horas % 12 === 0 ? 12 : horas % 12;
  return horas12 + ':' + String(minutos).padStart(2, '0') + ' ' + sufijo;
}

/**
 * ¿El negocio tiene horario registrado? (al menos un día con horas)
 * Si no tiene, en pantalla se invita a preguntar por WhatsApp.
 */
function tieneHorario(negocio) {
  return Boolean(negocio.horario) && DIAS_SEMANA.some(dia => turnosDelDia(negocio.horario, dia).length > 0);
}

/**
 * ¿El negocio tiene ubicación en el mapa?
 */
function tieneUbicacion(negocio) {
  return typeof negocio.lat === 'number' && typeof negocio.lng === 'number';
}

/**
 * ¿Este turno es de 24 horas?
 */
function esTurno24Horas(turno) {
  return Boolean(turno) && turno.abre === '00:00' && turno.cierra === '24:00';
}

/**
 * Texto del horario de un día: "Cerrado", "Abierto 24 horas"
 * o "7:00 p.m. – 2:00 a.m.".
 */
function formatearHorarioDia(valor) {
  const turnos = turnosDelDia({ dia: valor }, 'dia');
  if (turnos.length === 0) return 'Cerrado';
  return turnos.map(formatearTurno).join(' y ');
}

/**
 * Texto de un solo turno: "9:00 a.m. – 3:00 p.m." o "Abierto 24 horas".
 */
function formatearTurno(turno) {
  if (esTurno24Horas(turno)) return 'Abierto 24 horas';
  return formatearHora(turno.abre) + ' – ' + formatearHora(turno.cierra);
}

/**
 * "a las 7:00 p.m." o "a la 1:00 a.m." (en español la 1 va en singular).
 */
function horaConPreposicion(hora) {
  const textoHora = formatearHora(hora);
  return (textoHora.startsWith('1:') ? 'a la ' : 'a las ') + textoHora;
}

/**
 * Si está abierto: a qué hora cierra. Ej. "Cierra a las 2:00 a.m."
 */
function textoCierre(negocio, fecha) {
  const horario = negocio.horario || {};
  const minutosAhora = fecha.getHours() * 60 + fecha.getMinutes();
  const turnosAyer = turnosDelDia(horario, DIAS_SEMANA[(fecha.getDay() + 6) % 7]);
  const turnosHoy = turnosDelDia(horario, DIAS_SEMANA[fecha.getDay()]);

  // Si seguimos en un turno de ayer (madrugada), ese es el que cuenta;
  // si no, el turno de hoy que está abierto ahorita.
  const turno = turnosAyer.find(t => abiertoPorTurnoDeAyer(t, minutosAhora))
             || turnosHoy.find(t => abiertoEnTurnoDeHoy(t, minutosAhora));
  if (esTurno24Horas(turno)) return 'Abierto 24 horas';
  return 'Cierra ' + horaConPreposicion(turno.cierra);
}

/**
 * Si está cerrado: cuándo vuelve a abrir.
 * Ej. "Abre hoy a las 7:00 p.m.", "Abre mañana a las 8:00 a.m.",
 *     "Abre el jueves a las 9:00 a.m."
 */
function textoApertura(negocio, fecha) {
  const horario = negocio.horario || {};
  const minutosAhora = fecha.getHours() * 60 + fecha.getMinutes();
  // ¿Todavía falta algún turno hoy? (ej. horario partido: vuelve a las 4:00 p.m.)
  const siguienteHoy = turnosDelDia(horario, DIAS_SEMANA[fecha.getDay()])
    .find(turno => minutosAhora < horaAMinutos(turno.abre));
  if (siguienteHoy) {
    return 'Abre hoy ' + horaConPreposicion(siguienteHoy.abre);
  }

  // Buscamos el siguiente día que sí abra (máximo una semana).
  for (let diasAdelante = 1; diasAdelante <= 7; diasAdelante++) {
    const dia = DIAS_SEMANA[(fecha.getDay() + diasAdelante) % 7];
    const turno = turnosDelDia(horario, dia)[0]; // el primer turno de ese día
    if (!turno) continue;
    const cuando = diasAdelante === 1 ? 'mañana' : 'el ' + NOMBRES_DIAS[dia].toLowerCase();
    return 'Abre ' + cuando + ' ' + horaConPreposicion(turno.abre);
  }
  return 'Horario no disponible';
}

/**
 * Texto corto del próximo cambio de horario, abierto o cerrado.
 */
function textoProximoCambio(negocio, fecha = new Date()) {
  return estaAbierto(negocio, fecha) ? textoCierre(negocio, fecha) : textoApertura(negocio, fecha);
}


/* -------------------------------------------------------------
   5. WHATSAPP Y LLAMADAS
   ------------------------------------------------------------- */

/**
 * Deja solo los dígitos de un teléfono: "391 000 0001" -> "3910000001".
 */
function limpiarTelefono(telefono) {
  return String(telefono).replace(/\D/g, '');
}

/**
 * Arma el enlace de WhatsApp con mensaje prellenado.
 * Resultado: https://wa.me/523910000001?text=Hola...
 */
function crearEnlaceWhatsApp(numero, mensaje = MENSAJE_CLIENTE) {
  return 'https://wa.me/' + CLAVE_PAIS + limpiarTelefono(numero)
       + '?text=' + encodeURIComponent(mensaje);
}

/**
 * Arma el enlace para llamar desde el celular: tel:+523910000001
 */
/**
 * ¿El negocio tiene WhatsApp? Algunos solo tienen teléfono fijo.
 */
function tieneWhatsApp(negocio) {
  return Boolean(negocio.whatsapp);
}

/**
 * Botón "+" para pedir o preguntar por un producto: por WhatsApp si tiene,
 * si no, no se muestra (el botón "Llamar" de arriba ya cubre ese caso).
 */
function crearBotonMas(negocio, mensaje, etiqueta, clases) {
  if (!tieneWhatsApp(negocio)) return '';
  return `<a href="${crearEnlaceWhatsApp(negocio.whatsapp, mensaje)}" target="_blank" rel="noopener"
         class="${clases}" aria-label="${etiqueta}">+</a>`;
}

function crearEnlaceLlamada(telefono) {
  return 'tel:+' + CLAVE_PAIS + limpiarTelefono(telefono);
}


/* -------------------------------------------------------------
   6. TEXTO Y HTML
   ------------------------------------------------------------- */

/**
 * Pasa a minúsculas y quita acentos, para que buscar "panaderia"
 * encuentre "Panadería".
 */
function normalizarTexto(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/['’]/g, ''); // "Lacho's" también se encuentra como "lachos"
}

/**
 * Escapa caracteres especiales antes de meter texto en el HTML.
 * Así, si algún dato trae "<script>", se muestra como texto y no
 * se ejecuta. Muy importante para la Fase 2, cuando los usuarios
 * escriban sus propios datos.
 */
function escaparHTML(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Busca la información de una categoría por su id.
 */
/**
 * ¿El negocio aparece en esta categoría? Cuenta la principal ("categoria")
 * y las extra de "otrasCategorias", ej. una ferretería que también vende materiales.
 */
function perteneceACategoria(negocio, idCategoria) {
  return negocio.categoria === idCategoria || (negocio.otrasCategorias || []).includes(idCategoria);
}

function obtenerCategoria(idCategoria) {
  return CATEGORIAS.find(cat => cat.id === idCategoria)
      || { id: idCategoria, nombre: idCategoria, emoji: '📍' };
}

/**
 * Busca un tipo (sección) dentro de una categoría, ej. "ferreteria" en "tiendas".
 * Regresa undefined si la categoría no tiene ese tipo.
 */
function obtenerTipo(idCategoria, idTipo) {
  return (obtenerCategoria(idCategoria).tipos || []).find(tipo => tipo.id === idTipo);
}

/**
 * Formatea un precio: 25 -> "$25", 12.5 -> "$12.50".
 */
function formatearPrecio(precio) {
  return Number(precio).toLocaleString('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: Number.isInteger(Number(precio)) ? 0 : 2
  });
}



/* -------------------------------------------------------------
   7. PEDACITOS DE HTML REUTILIZABLES
   ------------------------------------------------------------- */

// Ícono de WhatsApp en SVG (se pinta del color del texto: currentColor).
const ICONO_WHATSAPP = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" class="h-5 w-5 shrink-0">'
  + '<path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z"/>'
  + '<path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.54-3.7 8.24-8.24 8.24z"/>'
  + '</svg>';

/**
 * Línea de estado con puntito: "● Abierto · Cierra a las 2:00 a.m."
 * o "Cerrado · Abre hoy a las 7:00 p.m."
 */
function crearLineaEstado(negocio) {
  // Sin horario registrado no decimos "Cerrado": invitamos a preguntar.
  if (!tieneHorario(negocio)) {
    return '<span class="inline-flex items-center gap-1.5 text-sm text-stone-500">'
         + '<span aria-hidden="true">🕑</span>Pregunta su horario por WhatsApp</span>';
  }
  const abierto = estaAbierto(negocio);
  const colorPunto = abierto ? 'bg-green-600' : 'bg-stone-400';
  const colorTexto = abierto ? 'text-green-700' : 'text-stone-600';
  const estado = abierto ? 'Abierto' : 'Cerrado';
  return '<span class="inline-flex items-center gap-1.5 text-sm">'
       + '<span class="h-2 w-2 shrink-0 rounded-full ' + colorPunto + '" aria-hidden="true"></span>'
       + '<span class="font-bold ' + colorTexto + '">' + estado + '</span>'
       + '<span class="text-stone-500">· ' + textoProximoCambio(negocio) + '</span>'
       + '</span>';
}

/**
 * Píldora pequeña (para "A domicilio", "Urgencias", etc.).
 */
function crearPildora(emoji, texto, clasesColor = 'bg-stone-100 text-stone-800') {
  return '<span class="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ' + clasesColor + '">'
       + '<span aria-hidden="true">' + emoji + '</span>' + texto + '</span>';
}

/**
 * Píldora "A domicilio" (o texto vacío si no aplica).
 */
function crearEtiquetaDomicilio(negocio) {
  return negocio.aDomicilio ? crearPildora('🛵', 'A domicilio') : '';
}

/**
 * Atributo onerror para las imágenes: si la foto falla, pone la de respaldo.
 */
function atributoImagenRespaldo() {
  return 'onerror="this.onerror=null;this.src=\'' + IMAGEN_RESPALDO + '\'"';
}

/**
 * Mensaje de error amigable cuando no cargan los datos.
 */
function crearMensajeErrorCarga() {
  return '<div class="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-900" role="alert">'
       + '<p class="font-bold">No pudimos cargar los negocios 😕</p>'
       + '<p class="mt-1 text-sm">Revisa tu conexión e intenta de nuevo. '
       + 'Si estás probando en tu computadora, abre el sitio con un servidor local '
       + '(Live Server o <code>npx serve</code>), no con doble clic al archivo.</p>'
       + '</div>';
}
