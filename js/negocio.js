/* =============================================================
   negocio.js — Lógica de la página de detalle (negocio.html)
   -------------------------------------------------------------
   Lee el id de la dirección (negocio.html?id=tacos-el-desvelado),
   busca ese negocio y pinta toda su información.
   Necesita que utils.js esté cargado antes.
   ============================================================= */

const contenedorDetalle = document.getElementById('detalle');


/* -------------------------------------------------------------
   LEER EL ID DE LA DIRECCIÓN
   ------------------------------------------------------------- */

/**
 * Regresa el valor de ?id= de la URL, o null si no viene.
 */
function obtenerIdDeLaURL() {
  const parametros = new URLSearchParams(window.location.search);
  return parametros.get('id');
}


/* =============================================================
   SECCIONES DE LA PÁGINA (cada función regresa un pedazo de HTML)
   ============================================================= */

/**
 * Foto de portada que se desliza con el dedo, con contador "1 / 3".
 */
function crearGaleria(negocio) {
  const fotos = negocio.fotos && negocio.fotos.length ? negocio.fotos : [IMAGEN_RESPALDO];
  const nombre = escaparHTML(negocio.nombre);

  const imagenes = fotos.map((foto, indice) => `
    <img src="${escaparHTML(foto)}"
         alt="Foto ${indice + 1} de ${fotos.length} de ${nombre}"
         width="800" height="450"
         ${indice === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}
         decoding="async"
         class="aspect-[16/9] w-full shrink-0 bg-stone-100 object-cover md:aspect-[21/8]"
         ${atributoImagenRespaldo()}>
  `).join('');

  const contador = fotos.length > 1
    ? `<span id="contador-fotos" class="absolute bottom-3 right-3 rounded-full bg-stone-900/75 px-3 py-1 text-xs font-bold text-white">1 / ${fotos.length}</span>`
    : '';

  return `
    <section class="relative -mx-4 md:mx-0" aria-label="Galería de fotos${fotos.length > 1 ? ', desliza para ver más' : ''}">
      <div id="galeria" class="galeria flex overflow-x-auto border-b border-stone-200 md:rounded-3xl md:border" tabindex="0">
        ${imagenes}
      </div>
      ${contador}
    </section>`;
}

/**
 * Nombre, categoría, estado (abierto/cerrado) y píldoras.
 */
function crearEncabezado(negocio) {
  const categoria = obtenerCategoria(negocio.categoria);
  const pildoras = [
    crearEtiquetaDomicilio(negocio),
    negocio.urgencias ? crearPildora('🚨', 'Urgencias', 'bg-red-100 text-red-800') : '',
    negocio.destacado ? crearPildora('⭐', 'Destacado', 'bg-orange-100 text-orange-900') : ''
  ].join('');

  // Si el negocio tiene logo, sale en un círculo encimado sobre la portada.
  const logo = negocio.logo ? `
      <img src="${escaparHTML(negocio.logo)}" alt="Logo de ${escaparHTML(negocio.nombre)}"
           width="96" height="96" decoding="async"
           class="relative z-10 -mt-12 mb-3 h-20 w-20 rounded-full border-4 border-white bg-white object-cover shadow-md md:-mt-14 md:h-24 md:w-24"
           ${atributoImagenRespaldo()}>` : '';

  return `
    <section class="mt-5">
      ${logo}
      <p class="text-sm font-bold text-stone-500">
        <span aria-hidden="true">${categoria.emoji}</span>
        ${escaparHTML(categoria.nombre)} · ${escaparHTML(negocio.subcategoria)}
      </p>
      <h1 class="mt-1 text-3xl font-extrabold leading-tight tracking-tight md:text-4xl">${escaparHTML(negocio.nombre)}</h1>
      <p class="mt-2">${crearLineaEstado(negocio)}</p>
      ${pildoras ? `<div class="mt-3 flex flex-wrap gap-2">${pildoras}</div>` : ''}
    </section>`;
}

/**
 * Enlace "Cómo llegar" (abre Google Maps con la ruta).
 */
function crearUrlComoLlegar(negocio) {
  return 'https://www.google.com/maps/dir/?api=1&destination=' + negocio.lat + ',' + negocio.lng;
}

/**
 * Botones de WhatsApp y Llamar. Con "conComoLlegar" también agrega Cómo llegar.
 */
function crearBotonesContacto(negocio, conComoLlegar = false) {
  const nombre = escaparHTML(negocio.nombre);
  const comoLlegar = conComoLlegar && tieneUbicacion(negocio) ? `
    <a href="${crearUrlComoLlegar(negocio)}" target="_blank" rel="noopener"
       class="boton-tactil flex items-center justify-center gap-2 rounded-full bg-stone-100 px-5 font-bold hover:bg-stone-200">
      <span aria-hidden="true">🧭</span> Cómo llegar
    </a>` : '';

  // Sin WhatsApp, "Llamar" pasa a ser el botón principal (verde).
  const whatsapp = tieneWhatsApp(negocio) ? `
    <a href="${crearEnlaceWhatsApp(negocio.whatsapp)}" target="_blank" rel="noopener"
       class="boton-tactil flex flex-1 items-center justify-center gap-2 rounded-full bg-green-700 px-5 font-bold text-white hover:bg-green-800 sm:flex-none"
       aria-label="Escribir por WhatsApp a ${nombre}">
      ${ICONO_WHATSAPP} WhatsApp
    </a>` : '';
  const colorLlamar = tieneWhatsApp(negocio) ? 'bg-stone-900 hover:bg-stone-700' : 'bg-green-700 hover:bg-green-800';
  const llamar = negocio.telefono ? `
    <a href="${crearEnlaceLlamada(negocio.telefono)}"
       class="boton-tactil flex flex-1 items-center justify-center gap-2 rounded-full ${colorLlamar} px-5 font-bold text-white sm:flex-none"
       aria-label="Llamar a ${nombre}">
      <span aria-hidden="true">📞</span> Llamar
    </a>` : '';

  return whatsapp + llamar + comoLlegar;
}

/**
 * Descripción del negocio.
 */
function crearDescripcion(negocio) {
  return `
    <section>
      <h2 class="text-xl font-extrabold tracking-tight">Acerca de</h2>
      <p class="mt-2 whitespace-pre-line leading-relaxed text-stone-600">${escaparHTML(negocio.descripcion)}</p>
    </section>`;
}

/**
 * Menú o lista de precios en tarjetas. Cada producto tiene un botón "+"
 * que abre WhatsApp con el producto ya escrito en el mensaje.
 */
function crearMenu(negocio) {
  if (!negocio.menu || negocio.menu.length === 0) return '';

  // Título: "Menú" para comida; "Servicios" si nada tiene precio; si no, "Precios".
  const conPrecios = negocio.menu.some(item => item.precio != null);
  const titulo = negocio.categoria === 'comida' ? 'Menú' : conPrecios ? 'Precios' : 'Servicios';
  // Si los productos traen "grupo" (ej. "Faciales", "Corporales"), los separamos con subtítulos.
  const grupos = agruparMenu(negocio.menu);
  const contenido = grupos.map(({ nombre, items }) => `
      ${nombre ? `<h3 class="mt-6 text-base font-extrabold text-stone-800">${escaparHTML(nombre)}</h3>` : ''}
      <ul class="mt-3 grid gap-3 sm:grid-cols-2">${items.map(item => crearTarjetaMenu(negocio, item)).join('')}</ul>`
  ).join('');

  return `
    <section class="mt-10">
      <h2 class="text-xl font-extrabold tracking-tight">${titulo}</h2>
      <p class="text-sm text-stone-500">Toca + para pedir o preguntar por WhatsApp</p>
      ${contenido}
      ${conPrecios ? '<p class="mt-3 text-xs text-stone-500">Precios de referencia, pueden cambiar. Confirma con el negocio.</p>' : ''}
    </section>`;
}

/**
 * Agrupa los productos del menú por su campo "grupo", respetando el orden.
 * Los que no tienen grupo quedan en un grupo sin nombre.
 */
function agruparMenu(menu) {
  const grupos = [];
  for (const item of menu) {
    const nombre = item.grupo || '';
    let grupo = grupos.find(g => g.nombre === nombre);
    if (!grupo) {
      grupo = { nombre, items: [] };
      grupos.push(grupo);
    }
    grupo.items.push(item);
  }
  return grupos;
}

/**
 * Tarjeta de un producto o servicio del menú, con botón "+" a WhatsApp.
 */
function crearTarjetaMenu(negocio, item) {
  const producto = escaparHTML(item.producto);
  const mensaje = MENSAJE_CLIENTE + '. Me interesa: ' + item.producto;
  return `
    <li class="flex items-center justify-between gap-3 rounded-2xl border border-stone-200 p-4">
      <div class="min-w-0">
        <p class="font-bold leading-snug">${producto}</p>
        ${item.descripcion ? `<p class="mt-0.5 text-sm text-stone-600">${escaparHTML(item.descripcion)}</p>` : ''}
        ${item.precio != null || !item.descripcion
          ? `<p class="mt-0.5 text-sm font-medium text-stone-500">${item.precio != null ? formatearPrecio(item.precio) : 'Pregunta el precio'}</p>`
          : ''}
      </div>
      ${crearBotonMas(negocio, mensaje, 'Pedir ' + producto + ' por WhatsApp',
        'flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-stone-100 text-xl font-bold hover:bg-stone-900 hover:text-white')}
    </li>`;
}

/**
 * Tabla con el horario de lunes a domingo, con el día de hoy resaltado.
 */
function crearHorario(negocio) {
  if (!tieneHorario(negocio)) {
    return `
      <h3 class="font-extrabold">Horario</h3>
      <p class="mt-1 text-sm text-stone-600">Horario por confirmar. Pregúntalo por WhatsApp.</p>`;
  }
  const hoy = obtenerDiaActual();
  const horario = negocio.horario || {};

  const filas = ORDEN_DIAS.map(dia => {
    const esHoy = dia === hoy;
    const turnos = turnosDelDia(horario, dia);
    const claseFila = esHoy ? 'font-extrabold' : '';
    const claseHora = turnos.length ? 'text-stone-900' : 'text-stone-400';
    // Horario partido: cada turno en su propio renglón
    const textoHorario = turnos.length ? turnos.map(formatearTurno).join('<br>') : 'Cerrado';
    const textoHoy = esHoy ? ' <span class="ml-1 rounded-full bg-stone-900 px-2 py-0.5 text-[10px] font-bold uppercase text-white">Hoy</span>' : '';
    return `
      <tr class="${claseFila}">
        <th scope="row" class="py-1.5 pr-3 text-left align-top font-[inherit]">${NOMBRES_DIAS[dia]}${textoHoy}</th>
        <td class="py-1.5 text-right align-top ${claseHora}">${textoHorario}</td>
      </tr>`;
  }).join('');

  return `
    <h3 class="font-extrabold">Horario</h3>
    <table class="mt-2 w-full text-sm">
      <caption class="sr-only">Horario por día de ${escaparHTML(negocio.nombre)}</caption>
      <tbody>${filas}</tbody>
    </table>`;
}

/**
 * Tarjeta lateral con mapa, dirección y horario
 * (en computadora queda fija a la derecha mientras haces scroll).
 */
function crearTarjetaUbicacion(negocio) {
  const conMapa = tieneUbicacion(negocio);
  const mapa = conMapa ? `
        <iframe id="mapa" src="${crearUrlMapaGoogle(negocio)}"
                class="block w-full border-0 bg-stone-100" loading="lazy"
                referrerpolicy="no-referrer-when-downgrade" allowfullscreen
                title="Mapa de Google con la ubicación de ${escaparHTML(negocio.nombre)}"></iframe>` : '';
  const comoLlegar = conMapa ? `
          <a href="${crearUrlComoLlegar(negocio)}" target="_blank" rel="noopener"
             class="mt-2 inline-flex items-center gap-1 text-sm font-bold text-green-700 hover:underline">
            Cómo llegar <span aria-hidden="true">→</span>
          </a>` : '';
  const direccion = negocio.direccion ? escaparHTML(negocio.direccion) : 'Dirección por confirmar. Pregúntala por WhatsApp.';

  return `
    <aside class="mt-10 lg:sticky lg:top-24 lg:mt-0 lg:self-start" aria-labelledby="titulo-ubicacion">
      <div class="overflow-hidden rounded-2xl border border-stone-200">
        ${mapa}
        <div class="p-5">
          <h2 id="titulo-ubicacion" class="font-extrabold">Ubicación</h2>
          <p class="mt-1 text-sm text-stone-600">${direccion}</p>
          ${comoLlegar}
          ${crearRedesSociales(negocio)}
          <hr class="my-4 border-stone-200">
          ${crearHorario(negocio)}
        </div>
      </div>
    </aside>`;
}

/**
 * Enlaces a Facebook e Instagram, si el negocio los tiene.
 */
function crearRedesSociales(negocio) {
  const redes = [
    { url: negocio.facebook,  nombre: 'Facebook',  color: 'bg-[#1877F2] hover:bg-[#0f65d6]' },
    { url: negocio.instagram, nombre: 'Instagram', color: 'bg-gradient-to-r from-[#f58529] via-[#dd2a7b] to-[#8134af] hover:opacity-90' },
  ].filter(red => red.url && red.url.startsWith('https://'));
  if (redes.length === 0) return '';
  return `
          <div class="mt-4 flex flex-wrap gap-2">
            ${redes.map(red => `
            <a href="${escaparHTML(red.url)}" target="_blank" rel="noopener"
               class="inline-flex items-center rounded-full ${red.color} px-4 py-2 text-sm font-bold text-white">${red.nombre}</a>`).join('')}
          </div>`;
}

/**
 * Barra fija abajo en el celular con WhatsApp y Llamar,
 * para que siempre estén a la mano mientras se hace scroll.
 */
function crearBarraContactoFija(negocio) {
  return `
    <div class="fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-white p-3 sm:hidden">
      <div class="flex gap-2">${crearBotonesContacto(negocio)}</div>
    </div>`;
}

/**
 * Mensaje cuando el id no existe o no viene en la URL.
 */
function crearMensajeNoEncontrado() {
  return `
    <div class="py-20 text-center">
      <p class="text-6xl" aria-hidden="true">🔎</p>
      <h1 class="mt-4 text-2xl font-extrabold">No encontramos este negocio</h1>
      <p class="mt-2 text-stone-500">Puede que el enlace esté mal escrito o que el negocio ya no esté en el directorio.</p>
      <a href="./" class="boton-tactil mt-6 inline-flex items-center rounded-full bg-stone-900 px-6 font-bold text-white hover:bg-stone-700">
        Ver todos los negocios
      </a>
    </div>`;
}


/* =============================================================
   CATÁLOGO DE PRODUCTOS (para tiendas y servicios)
   -------------------------------------------------------------
   En el JSON:
     "catalogo": [
       { "grupo": "Tablaroca", "portada": "img/.../portada.webp",
         "productos": [ { "nombre": "Poste", "foto": "img/.../poste.webp", "precio": 85 } ] }
     ]
   "portada" y "precio" son opcionales.
   Con varios grupos la sección se llama "Productos"; para otro nombre
   (ej. "Galería" en un salón) agrega "tituloCatalogo": "Galería" al negocio.
   ============================================================= */

/**
 * Chip para filtrar el catálogo por grupo. "valor" = 'todos' o el número de grupo.
 */
function crearChipGrupo(valor, texto, portada) {
  const activo = valor === 'todos';
  const imagen = portada
    ? `<img src="${escaparHTML(portada)}" alt="" width="28" height="28" loading="lazy" class="h-7 w-7 rounded-full object-cover">`
    : '';
  const espacioIzquierdo = portada ? 'pl-1.5' : 'pl-4'; // menos espacio si lleva imagen
  return `
    <button type="button" data-grupo="${valor}" aria-pressed="${activo}"
            class="chip-grupo boton-tactil flex shrink-0 items-center gap-2 rounded-full py-1 pr-4 text-sm font-bold ${espacioIzquierdo}
                   ${activo ? 'bg-stone-900 text-white' : 'bg-stone-100 hover:bg-stone-200'}">
      ${imagen}${escaparHTML(texto)}
    </button>`;
}

/**
 * Tarjeta de un producto: foto cuadrada (se abre en grande), nombre y botón "+".
 */
function crearTarjetaProducto(negocio, producto, indiceGrupo) {
  const nombre = escaparHTML(producto.nombre);
  const mensaje = MENSAJE_CLIENTE + '. Me interesa: ' + producto.nombre;
  const precio = producto.precio != null
    ? `<p class="text-sm font-medium text-stone-500">${formatearPrecio(producto.precio)}</p>`
    : '';

  return `
    <li data-grupo="${indiceGrupo}" class="producto">
      <button type="button" class="ver-foto block w-full overflow-hidden rounded-2xl bg-stone-100"
              data-foto="${escaparHTML(producto.foto)}" data-nombre="${nombre}"
              aria-label="Ver foto grande de ${nombre}">
        <img src="${escaparHTML(producto.foto)}" alt="${nombre}" width="360" height="360" loading="lazy" decoding="async"
             class="aspect-square w-full object-cover transition duration-300 hover:scale-105" ${atributoImagenRespaldo()}>
      </button>
      <div class="mt-2 flex items-start justify-between gap-2">
        <div class="min-w-0">
          <p class="text-sm font-bold leading-snug">${nombre}</p>
          ${precio}
        </div>
        ${crearBotonMas(negocio, mensaje, 'Preguntar por ' + nombre + ' por WhatsApp',
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone-100 text-lg font-bold hover:bg-stone-900 hover:text-white')}
      </div>
    </li>`;
}

/**
 * Sección "Productos" con chips por grupo y cuadrícula de fotos.
 */
function crearCatalogo(negocio) {
  if (!negocio.catalogo || negocio.catalogo.length === 0) return '';

  const chips = crearChipGrupo('todos', 'Todos')
    + negocio.catalogo.map((grupo, indice) => crearChipGrupo(String(indice), grupo.grupo, grupo.portada)).join('');

  const tarjetas = negocio.catalogo
    .flatMap((grupo, indice) => grupo.productos.map(producto => crearTarjetaProducto(negocio, producto, indice)))
    .join('');

  return `
    <section class="mt-10" aria-labelledby="titulo-productos">
      <h2 id="titulo-productos" class="text-xl font-extrabold tracking-tight">${escaparHTML(negocio.tituloCatalogo || (negocio.catalogo.length > 1 ? 'Productos' : negocio.catalogo[0].grupo))}</h2>
      <p class="text-sm text-stone-500">Toca una foto para verla en grande, o + para preguntar por WhatsApp</p>
      <!-- Los chips solo se muestran si hay más de un grupo -->
      <div id="chips-grupos" class="sin-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0 ${negocio.catalogo.length > 1 ? '' : 'hidden'}"
           role="group" aria-label="Filtrar productos por tipo">${chips}</div>
      <ul id="lista-productos" class="mt-4 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3">${tarjetas}</ul>
    </section>`;
}

/**
 * Ventana para ver una foto en grande (usa el elemento <dialog> del navegador).
 */
function crearVisorFotos() {
  return `
    <dialog id="visor" class="m-auto w-[min(92vw,640px)] overflow-hidden rounded-2xl p-0 backdrop:bg-black/80">
      <img id="visor-foto" src="" alt="" class="block aspect-square w-full bg-stone-100 object-contain">
      <div class="flex items-center justify-between gap-3 p-4">
        <p id="visor-nombre" class="font-extrabold leading-snug"></p>
        <a id="visor-whatsapp" href="#" target="_blank" rel="noopener"
           class="boton-tactil flex shrink-0 items-center gap-2 rounded-full bg-green-700 px-4 text-sm font-bold text-white hover:bg-green-800">
          ${ICONO_WHATSAPP} Preguntar
        </a>
      </div>
      <button id="visor-cerrar" type="button" aria-label="Cerrar foto"
              class="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-lg font-bold shadow hover:bg-white">✕</button>
    </dialog>`;
}


/* =============================================================
   COMPORTAMIENTO
   ============================================================= */

/**
 * Filtra las tarjetas del catálogo por grupo y marca el chip activo.
 */
function filtrarCatalogo(valor) {
  document.querySelectorAll('.chip-grupo').forEach(chip => {
    const activo = chip.dataset.grupo === valor;
    chip.setAttribute('aria-pressed', activo);
    chip.classList.toggle('bg-stone-900', activo);
    chip.classList.toggle('text-white', activo);
    chip.classList.toggle('bg-stone-100', !activo);
    chip.classList.toggle('hover:bg-stone-200', !activo);
  });
  document.querySelectorAll('.producto').forEach(producto => {
    producto.hidden = valor !== 'todos' && producto.dataset.grupo !== valor;
  });
}

/**
 * Abre el visor con la foto y el nombre del producto.
 */
function abrirVisor(negocio, foto, nombre) {
  const visor = document.getElementById('visor');
  document.getElementById('visor-foto').src = foto;
  document.getElementById('visor-foto').alt = nombre;
  document.getElementById('visor-nombre').textContent = nombre;
  // Sin WhatsApp, el visor no muestra el botón "Preguntar".
  document.getElementById('visor-whatsapp').style.display = tieneWhatsApp(negocio) ? '' : 'none';
  document.getElementById('visor-whatsapp').href =
    crearEnlaceWhatsApp(negocio.whatsapp, MENSAJE_CLIENTE + '. Me interesa: ' + nombre);
  visor.showModal();
}

/**
 * Conecta los chips, las fotos y el visor del catálogo.
 */
function conectarCatalogo(negocio) {
  const chips = document.getElementById('chips-grupos');
  const lista = document.getElementById('lista-productos');
  const visor = document.getElementById('visor');
  if (!chips || !lista) return;

  chips.addEventListener('click', evento => {
    const chip = evento.target.closest('[data-grupo]');
    if (chip) filtrarCatalogo(chip.dataset.grupo);
  });

  lista.addEventListener('click', evento => {
    const boton = evento.target.closest('.ver-foto');
    // dataset ya regresa el texto sin escapar, listo para usar con textContent
    if (boton) abrirVisor(negocio, boton.dataset.foto, boton.dataset.nombre);
  });

  // Cerrar con el botón ✕ o tocando fuera de la foto (Esc ya lo cierra el navegador)
  document.getElementById('visor-cerrar').addEventListener('click', () => visor.close());
  visor.addEventListener('click', evento => {
    if (evento.target === visor) visor.close();
  });
}

/**
 * Actualiza el contador "2 / 3" de la galería al deslizar.
 */
function conectarContadorFotos() {
  const galeria = document.getElementById('galeria');
  const contador = document.getElementById('contador-fotos');
  if (!galeria || !contador) return;

  const total = galeria.children.length;
  galeria.addEventListener('scroll', () => {
    const actual = Math.round(galeria.scrollLeft / galeria.clientWidth) + 1;
    contador.textContent = actual + ' / ' + total;
  }, { passive: true });
}

/**
 * Dirección del mapa de Google Maps para incrustar (no necesita clave de API).
 * z = zoom (17 se ven bien las calles del pueblo), hl = idioma.
 */
function crearUrlMapaGoogle(negocio) {
  return 'https://www.google.com/maps?q=' + negocio.lat + ',' + negocio.lng + '&z=17&hl=es&output=embed';
}


/* =============================================================
   INICIO
   ============================================================= */

/**
 * Ajusta la dirección oficial (canonical) y la descripción de la página
 * con los datos del negocio, para que Google muestre bien cada uno.
 */
function actualizarEtiquetasSEO(negocio) {
  const url = 'https://www.conecta-ayotlan.com/negocio?id=' + encodeURIComponent(negocio.id);
  const descripcion = negocio.nombre + ' en Ayotlán, Jalisco. ' + negocio.subcategoria + '. Horario, servicios y contacto por WhatsApp.';
  document.querySelector('link[rel="canonical"]').href = url;
  document.querySelector('meta[name="description"]').content = descripcion;
  document.querySelector('meta[property="og:url"]').content = url;
  document.querySelector('meta[property="og:title"]').content = negocio.nombre + ' · Conecta Ayotlán';
}

function pintarNegocio(negocio) {
  document.title = negocio.nombre + ' · Conecta Ayotlán';
  actualizarEtiquetasSEO(negocio);

  contenedorDetalle.innerHTML = `
    ${crearGaleria(negocio)}
    ${crearEncabezado(negocio)}
    <div class="mt-5 hidden flex-wrap gap-2 sm:flex">${crearBotonesContacto(negocio, true)}</div>
    <div class="mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
      <div>
        ${crearDescripcion(negocio)}
        ${crearCatalogo(negocio)}
        ${crearMenu(negocio)}
      </div>
      ${crearTarjetaUbicacion(negocio)}
    </div>
    ${crearBarraContactoFija(negocio)}
    ${crearVisorFotos()}
  `;

  conectarContadorFotos();
  conectarCatalogo(negocio);
}

async function iniciar() {
  const id = obtenerIdDeLaURL();

  let negocio;
  try {
    negocio = id ? await obtenerNegocioPorId(id) : undefined;
  } catch (error) {
    console.error(error);
    contenedorDetalle.innerHTML = '<div class="py-10">' + crearMensajeErrorCarga() + '</div>';
    return;
  }

  if (!negocio) {
    document.title = 'Negocio no encontrado · Conecta Ayotlán';
    contenedorDetalle.innerHTML = crearMensajeNoEncontrado();
    return;
  }

  pintarNegocio(negocio);
}

iniciar();
