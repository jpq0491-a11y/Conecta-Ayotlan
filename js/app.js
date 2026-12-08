/* =============================================================
   app.js — Lógica de la página principal (index.html)
   -------------------------------------------------------------
   Necesita que utils.js esté cargado antes.

   La página tiene dos "vistas":
     • Vista INICIO: saludo, banners, carruseles y todos los negocios.
       Se muestra cuando no hay búsqueda ni filtros.
     • Vista RESULTADOS: solo la cuadrícula con lo que coincide.
       Se muestra en cuanto el usuario busca o filtra algo.
   ============================================================= */


/* -------------------------------------------------------------
   ESTADO DE LA PÁGINA
   Guarda lo que el usuario eligió. Todo lo que se ve en pantalla
   se calcula a partir de estos valores.
   ------------------------------------------------------------- */
const estado = {
  categoria: null,       // id de categoría seleccionada, o null
  tipo: null,            // id del tipo dentro de la categoría (ej. "abarrotes"), o null
  texto: '',             // lo que se escribió en el buscador
  soloAbiertos: false,   // filtro "Abierto ahora"
  soloDomicilio: false,  // filtro "A domicilio"
  soloDestacados: false, // filtro "Destacados"
  soloUrgencias: false   // banner "Urgencias" (no tiene botón en la fila de filtros)
};

// Aquí guardamos todos los negocios una vez cargados.
let todosLosNegocios = [];

// Carruseles de la vista inicio: título y qué negocios incluye cada uno.
const CARRUSELES = [
  { id: 'destacados', titulo: 'Destacados en Ayotlán', subtitulo: 'Los favoritos del pueblo', incluir: negocio => negocio.destacado },
  { id: 'abiertos',   titulo: 'Abiertos ahora',        subtitulo: 'Listos para atenderte',   incluir: negocio => estaAbierto(negocio) },
  { id: 'domicilio',  titulo: 'Te lo llevan a domicilio', subtitulo: 'Sin salir de casa',   incluir: negocio => negocio.aDomicilio }
];


/* -------------------------------------------------------------
   ELEMENTOS DEL HTML que vamos a usar
   ------------------------------------------------------------- */
const elementos = {
  formBusqueda: document.getElementById('form-busqueda'),
  buscador: document.getElementById('buscador'),
  filaCategorias: document.getElementById('fila-categorias'),
  filaTipos: document.getElementById('fila-tipos'),
  botonesFiltro: document.querySelectorAll('.filtro'),
  botonLimpiar: document.getElementById('boton-limpiar'),
  botonAntojo: document.getElementById('boton-antojo'),
  botonUrgencias: document.getElementById('boton-urgencias'),
  saludo: document.getElementById('saludo'),
  vistaInicio: document.getElementById('vista-inicio'),
  carruseles: document.getElementById('carruseles'),
  listaTodos: document.getElementById('lista-todos'),
  vistaResultados: document.getElementById('vista-resultados'),
  tituloResultados: document.getElementById('titulo-resultados'),
  contador: document.getElementById('contador-resultados'),
  listaResultados: document.getElementById('lista-resultados'),
  botonRegistro: document.getElementById('boton-registro'),
  iconoRegistro: document.getElementById('icono-registro'),
  anioActual: document.getElementById('anio-actual')
};


/* =============================================================
   BÚSQUEDA Y FILTROS
   ============================================================= */

/**
 * Junta en un solo texto todo lo que se puede buscar de un negocio:
 * nombre, categoría, subcategoría, descripción y productos del menú.
 */
function crearTextoBuscable(negocio) {
  const categoria = obtenerCategoria(negocio.categoria);
  const tipo = obtenerTipo(negocio.categoria, negocio.tipo);
  const productos = [
    ...(negocio.menu || []).map(item => item.producto),
    // Catálogo: nombres de grupos y productos (ej. "tablaroca", "carretilla")
    ...(negocio.catalogo || []).flatMap(grupo => [grupo.grupo, ...grupo.productos.map(p => p.nombre)])
  ].join(' ');
  return normalizarTexto([
    negocio.nombre,
    categoria.nombre,
    tipo ? tipo.nombre : '',
    negocio.subcategoria,
    negocio.descripcion,
    productos
  ].join(' '));
}

/**
 * Revisa si una palabra aparece en el texto. También acepta el
 * singular: buscar "tacos" encuentra "taco" y viceversa.
 */
function contienePalabra(texto, palabra) {
  if (texto.includes(palabra)) return true;
  if (palabra.length > 3 && palabra.endsWith('s')) {
    return texto.includes(palabra.slice(0, -1));
  }
  return false;
}

/**
 * ¿El negocio coincide con lo que se escribió en el buscador?
 * Todas las palabras escritas deben aparecer (ej. "tacos pastor").
 */
function coincideConBusqueda(negocio, texto) {
  const palabras = normalizarTexto(texto).split(/\s+/).filter(Boolean);
  if (palabras.length === 0) return true;

  const textoBuscable = crearTextoBuscable(negocio);
  return palabras.every(palabra => contienePalabra(textoBuscable, palabra));
}

/**
 * Aplica todos los filtros del estado y regresa los negocios que pasan.
 */
function filtrarNegocios(negocios) {
  return negocios.filter(negocio => {
    if (estado.categoria && !perteneceACategoria(negocio, estado.categoria)) return false;
    if (estado.tipo && negocio.tipo !== estado.tipo) return false;
    if (estado.soloAbiertos && !estaAbierto(negocio)) return false;
    if (estado.soloDomicilio && !negocio.aDomicilio) return false;
    if (estado.soloDestacados && !negocio.destacado) return false;
    if (estado.soloUrgencias && !negocio.urgencias) return false;
    return coincideConBusqueda(negocio, estado.texto);
  });
}

/**
 * ¿Hay alguna búsqueda o filtro activo?
 */
function hayFiltrosActivos() {
  return Boolean(
    estado.categoria || estado.texto.trim() ||
    estado.soloAbiertos || estado.soloDomicilio || estado.soloDestacados || estado.soloUrgencias
  );
}


/* =============================================================
   CREACIÓN DE HTML
   ============================================================= */

/**
 * Tarjeta de un negocio (estilo app de comida: foto grande e info abajo).
 * Toda la tarjeta lleva a "Ver más"; el botón redondo abre WhatsApp.
 */
function crearTarjetaNegocio(negocio) {
  const categoria = obtenerCategoria(negocio.categoria);
  const foto = (negocio.fotos && negocio.fotos[0]) || IMAGEN_RESPALDO;
  const urlDetalle = 'negocio?id=' + encodeURIComponent(negocio.id);
  const nombre = escaparHTML(negocio.nombre);
  const cerrado = tieneHorario(negocio) && !estaAbierto(negocio); // foto apagada solo si sabemos que cerró

  const etiquetas = [
    negocio.destacado ? crearPildora('⭐', 'Destacado', 'bg-orange-500 text-stone-950 shadow') : '',
    negocio.aDomicilio ? crearPildora('🛵', 'A domicilio', 'bg-white text-stone-900 shadow') : ''
  ].join('');

  // Logo redondo junto al nombre (solo si el negocio tiene uno).
  const logo = negocio.logo
    ? `<img src="${escaparHTML(negocio.logo)}" alt="" width="44" height="44" loading="lazy" decoding="async"
            class="h-11 w-11 shrink-0 rounded-full border border-stone-200 object-cover" ${atributoImagenRespaldo()}>`
    : '';

  return `
    <article class="tarjeta group relative">
      <div class="relative overflow-hidden rounded-2xl bg-stone-100 ring-1 ring-black/10">
        <img src="${escaparHTML(foto)}" alt="Foto de ${nombre}" loading="lazy" decoding="async"
             width="800" height="450"
             class="aspect-[16/9] w-full object-cover transition duration-300 group-hover:scale-105 ${cerrado ? 'foto-cerrado' : ''}"
             ${atributoImagenRespaldo()}>
        <div class="absolute left-3 top-3 flex flex-wrap gap-1.5">${etiquetas}</div>
        ${tieneWhatsApp(negocio) ? `
        <a href="${crearEnlaceWhatsApp(negocio.whatsapp)}" target="_blank" rel="noopener"
           class="absolute bottom-3 right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white text-green-700 shadow-md transition hover:scale-110"
           aria-label="Escribir por WhatsApp a ${nombre}">
          ${ICONO_WHATSAPP}
        </a>` : negocio.telefono ? `
        <a href="${crearEnlaceLlamada(negocio.telefono)}"
           class="absolute bottom-3 right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl shadow-md transition hover:scale-110"
           aria-label="Llamar a ${nombre}"><span aria-hidden="true">📞</span></a>` : ''}
      </div>
      <div class="mt-2.5 flex items-start gap-3">
        ${logo}
        <div class="min-w-0 flex-1">
          <h3 class="truncate text-base font-extrabold">
            <!-- El ::after de este enlace cubre toda la tarjeta para que sea clicable -->
            <a href="${urlDetalle}" class="after:absolute after:inset-0 after:rounded-2xl focus:outline-none">${nombre}</a>
          </h3>
          <p class="truncate text-sm text-stone-500">
            <span aria-hidden="true">${categoria.emoji}</span> ${escaparHTML(negocio.subcategoria)}
          </p>
          <p class="mt-0.5 truncate">${crearLineaEstado(negocio)}</p>
        </div>
      </div>
    </article>`;
}

/**
 * Tarjeta compacta para el carrusel de Urgencias, con botón de llamar.
 */
function crearTarjetaUrgencia(negocio) {
  const categoria = obtenerCategoria(negocio.categoria);
  const nombre = escaparHTML(negocio.nombre);
  const urlDetalle = 'negocio?id=' + encodeURIComponent(negocio.id);

  return `
    <article class="flex h-full flex-col gap-3 rounded-2xl border border-stone-200 p-4">
      <div class="flex items-start gap-3">
        <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-50 text-2xl" aria-hidden="true">${categoria.emoji}</span>
        <div class="min-w-0 flex-1">
          <h3 class="font-extrabold leading-snug"><a href="${urlDetalle}" class="hover:underline">${nombre}</a></h3>
          <p class="text-sm text-stone-500">${escaparHTML(negocio.subcategoria)}</p>
          <p class="mt-0.5">${crearLineaEstado(negocio)}</p>
        </div>
      </div>
      <a href="${crearEnlaceLlamada(negocio.telefono)}"
         class="boton-tactil mt-auto flex items-center justify-center gap-2 rounded-full bg-red-700 px-4 font-bold text-white hover:bg-red-800"
         aria-label="Llamar a ${nombre}">
        <span aria-hidden="true">📞</span> Llamar
      </a>
    </article>`;
}

/**
 * Un carrusel horizontal con título y flechas (las flechas solo en pantallas grandes).
 */
function crearCarrusel({ id, titulo, subtitulo, tarjetasHTML, anchoTarjeta }) {
  const tarjetas = tarjetasHTML.map(html => `<div class="${anchoTarjeta} shrink-0">${html}</div>`).join('');
  return `
    <section id="seccion-${id}" class="mt-10 scroll-mt-40" aria-labelledby="titulo-${id}">
      <div class="flex items-end justify-between gap-3">
        <div>
          <h2 id="titulo-${id}" class="text-xl font-extrabold tracking-tight md:text-2xl">${titulo}</h2>
          <p class="text-sm text-stone-500">${subtitulo}</p>
        </div>
        <div class="hidden gap-2 sm:flex">
          <button type="button" class="flecha" data-carrusel="${id}" data-direccion="-1" aria-label="Ver anteriores de ${titulo}">‹</button>
          <button type="button" class="flecha" data-carrusel="${id}" data-direccion="1" aria-label="Ver siguientes de ${titulo}">›</button>
        </div>
      </div>
      <div id="pista-${id}" class="carrusel sin-scrollbar -mx-4 mt-4 flex gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">
        ${tarjetas}
      </div>
    </section>`;
}

/**
 * Botón redondo de categoría (fila de arriba).
 */
function crearBotonCategoria(categoria) {
  const activa = estado.categoria === categoria.id;
  const claseCirculo = activa ? 'bg-stone-900 ring-2 ring-stone-900 ring-offset-2' : 'bg-stone-100 group-hover:bg-stone-200';
  const claseTexto = activa ? 'text-stone-900' : 'text-stone-600';
  return `
    <button type="button" data-categoria="${categoria.id}" aria-pressed="${activa}"
            class="group flex w-[84px] shrink-0 flex-col items-center gap-1.5 rounded-2xl py-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900">
      <span class="flex h-14 w-14 items-center justify-center rounded-full text-3xl transition ${claseCirculo}" aria-hidden="true">${categoria.emoji}</span>
      <span class="text-xs font-bold ${claseTexto}">${categoria.nombre}</span>
    </button>`;
}

/**
 * Botón de un tipo dentro de la categoría (ej. "🥫 Abarrotes").
 * Mismo estilo que los filtros en píldora.
 */
function crearBotonTipo(valor, texto) {
  const activo = (estado.tipo || 'todos') === valor;
  const clases = activo ? 'bg-stone-900 text-white hover:bg-stone-700' : 'bg-stone-100 hover:bg-stone-200';
  return `
    <button type="button" data-tipo="${valor}" aria-pressed="${activo}"
            class="boton-tactil shrink-0 rounded-full px-4 text-sm font-bold ${clases}">${texto}</button>`;
}

/**
 * Mensaje cuando un tipo todavía no tiene negocios, ej. "Abarrotes".
 * Invita a registrarse por WhatsApp.
 */
function crearMensajeTipoVacio(tipo) {
  return crearMensajeSeccionVacia(tipo.emoji, 'Todavía no hay negocios de ' + tipo.nombre, tipo.nombre);
}

/**
 * Mensaje de sección vacía con botón para registrarse por WhatsApp.
 * "etiqueta" va en el mensaje prellenado, ej. "(Abarrotes)".
 */
function crearMensajeSeccionVacia(emoji, titulo, etiqueta) {
  const mensaje = 'Hola, me interesa registrar mi negocio (' + etiqueta + ') en Conecta Ayotlán';
  return `
    <div class="col-span-full rounded-2xl bg-stone-50 px-6 py-12 text-center">
      <p class="text-5xl" aria-hidden="true">${emoji}</p>
      <p class="mt-3 text-lg font-extrabold">${titulo}</p>
      <p class="mt-1 text-stone-500">¿Tienes uno? Súmalo a Conecta Ayotlán para que todo el pueblo te encuentre.</p>
      <a href="${crearEnlaceWhatsApp(WHATSAPP_ADMIN, mensaje)}" target="_blank" rel="noopener"
         class="mt-5 inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-3 font-bold text-white hover:bg-stone-700">
        <span class="text-green-500">${ICONO_WHATSAPP}</span> Registrar mi negocio
      </a>
    </div>`;
}

/**
 * Mensaje cuando ningún negocio coincide con los filtros.
 */
function crearMensajeSinResultados() {
  // Tipo sin negocios (y sin otros filtros que lo expliquen): invitamos a registrarse.
  const tipo = estado.tipo && obtenerTipo(estado.categoria, estado.tipo);
  const soloTipo = !estado.texto.trim() && !estado.soloAbiertos && !estado.soloDomicilio && !estado.soloDestacados;
  if (tipo && soloTipo && !todosLosNegocios.some(negocio => negocio.tipo === estado.tipo)) {
    return crearMensajeTipoVacio(tipo);
  }
  // Urgencias sin negocios registrados todavía
  if (estado.soloUrgencias && !todosLosNegocios.some(negocio => negocio.urgencias)) {
    return crearMensajeSeccionVacia('🚨', 'Todavía no hay negocios de urgencias', 'Urgencias');
  }

  const consejo = estado.soloAbiertos
    ? 'Puede que a esta hora estén cerrados. Prueba quitando "Abierto ahora".'
    : 'Prueba con otra palabra o elige otra categoría.';
  return `
    <div class="col-span-full rounded-2xl bg-stone-50 px-6 py-12 text-center">
      <p class="text-5xl" aria-hidden="true">🤷</p>
      <p class="mt-3 text-lg font-extrabold">No encontramos negocios con esos filtros</p>
      <p class="mt-1 text-stone-500">${consejo}</p>
    </div>`;
}

/**
 * Título de la vista de resultados según lo que se esté filtrando.
 */
function crearTituloResultados() {
  const texto = estado.texto.trim();
  if (texto) return 'Resultados para “' + escaparHTML(texto) + '”';
  if (estado.soloUrgencias) return '🚨 Urgencias';
  if (estado.categoria === 'comida' && estado.soloAbiertos) return '😋 Comida abierta ahora';
  if (estado.categoria) {
    const categoria = obtenerCategoria(estado.categoria);
    const tipo = obtenerTipo(estado.categoria, estado.tipo);
    return tipo ? tipo.emoji + ' ' + tipo.nombre : categoria.emoji + ' ' + categoria.nombre;
  }
  return 'Resultados';
}

/**
 * Saludo según la hora del día.
 */
function crearSaludo() {
  const hora = new Date().getHours();
  const saludo = hora < 12 ? '¡Buenos días!' : hora < 19 ? '¡Buenas tardes!' : '¡Buenas noches!';
  return saludo + ' ¿Qué buscas hoy en Ayotlán?';
}


/* =============================================================
   PINTAR EN PANTALLA
   ============================================================= */

function pintarCategorias() {
  elementos.filaCategorias.innerHTML = CATEGORIAS.map(crearBotonCategoria).join('');
  pintarTipos();
}

/**
 * Fila de tipos ("Todas · Ferretería · Abarrotes…") debajo de las categorías.
 * Solo aparece si la categoría elegida tiene tipos.
 */
function pintarTipos() {
  const tipos = estado.categoria ? obtenerCategoria(estado.categoria).tipos || [] : [];
  elementos.filaTipos.classList.toggle('hidden', tipos.length === 0);
  elementos.filaTipos.classList.toggle('flex', tipos.length > 0);
  elementos.filaTipos.innerHTML = tipos.length === 0 ? '' :
    crearBotonTipo('todos', 'Todas') + tipos.map(tipo => crearBotonTipo(tipo.id, tipo.emoji + ' ' + tipo.nombre)).join('');
}

/**
 * Pinta los filtros en píldora como activos (negro) o inactivos (gris).
 */
function pintarFiltros() {
  elementos.botonesFiltro.forEach(boton => {
    const activo = estado[boton.dataset.filtro];
    boton.setAttribute('aria-pressed', activo);
    boton.classList.toggle('bg-stone-900', activo);
    boton.classList.toggle('text-white', activo);
    boton.classList.toggle('hover:bg-stone-700', activo);
    boton.classList.toggle('bg-stone-100', !activo);
    boton.classList.toggle('hover:bg-stone-200', !activo);
  });
  elementos.botonLimpiar.classList.toggle('hidden', !hayFiltrosActivos());
}

function pintarCarruseles() {
  const anchoNegocio = 'w-[80%] sm:w-[45%] lg:w-[31.5%] xl:w-[23.8%]';

  const carruselesNegocios = CARRUSELES.map(config => {
    const negocios = todosLosNegocios.filter(config.incluir);
    if (negocios.length === 0) return ''; // si no hay ninguno, no mostramos la sección
    return crearCarrusel({
      ...config,
      tarjetasHTML: negocios.map(crearTarjetaNegocio),
      anchoTarjeta: anchoNegocio
    });
  });

  const urgencias = todosLosNegocios.filter(negocio => negocio.urgencias);
  const carruselUrgencias = urgencias.length === 0 ? '' : crearCarrusel({
    id: 'urgencias',
    titulo: '🚨 Urgencias',
    subtitulo: 'Toca para llamar',
    tarjetasHTML: urgencias.map(crearTarjetaUrgencia),
    anchoTarjeta: 'w-[80%] sm:w-[45%] lg:w-[31.5%] xl:w-[23.8%]'
  });

  // Urgencias va después de "Destacados" para que se vea rápido.
  const [primero, ...resto] = carruselesNegocios;
  elementos.carruseles.innerHTML = [primero, carruselUrgencias, ...resto].join('');
}

function pintarTodos() {
  elementos.listaTodos.innerHTML = todosLosNegocios.map(crearTarjetaNegocio).join('');
}

function pintarResultados() {
  const resultado = filtrarNegocios(todosLosNegocios);
  elementos.tituloResultados.innerHTML = crearTituloResultados();
  elementos.contador.textContent = resultado.length + (resultado.length === 1 ? ' negocio' : ' negocios');
  elementos.listaResultados.innerHTML = resultado.length
    ? resultado.map(crearTarjetaNegocio).join('')
    : crearMensajeSinResultados();
}

/**
 * Decide qué vista mostrar y vuelve a pintar lo necesario.
 */
function actualizarVista() {
  pintarCategorias();
  pintarFiltros();

  const conFiltros = hayFiltrosActivos();
  elementos.vistaInicio.classList.toggle('hidden', conFiltros);
  elementos.vistaResultados.classList.toggle('hidden', !conFiltros);

  if (conFiltros) {
    pintarResultados();
  } else {
    pintarCarruseles();
    pintarTodos();
  }
}

function subirAlInicio() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}


/* =============================================================
   ACCIONES DEL USUARIO
   ============================================================= */

function alternarCategoria(idCategoria) {
  // Tocar la categoría que ya está activa la quita.
  estado.categoria = estado.categoria === idCategoria ? null : idCategoria;
  estado.tipo = null; // al cambiar de categoría se empieza en "Todas"
  actualizarVista();
  // Los botones se vuelven a crear; regresamos el foco al que se tocó.
  elementos.filaCategorias.querySelector('[data-categoria="' + idCategoria + '"]').focus();
}

function elegirTipo(idTipo) {
  estado.tipo = idTipo === 'todos' ? null : idTipo;
  actualizarVista();
  elementos.filaTipos.querySelector('[data-tipo="' + idTipo + '"]').focus();
}

function alternarFiltro(nombreFiltro) {
  estado[nombreFiltro] = !estado[nombreFiltro];
  actualizarVista();
}

function mostrarAntojos() {
  // "¿Qué se te antoja hoy?" = comida + abierta ahora
  limpiarEstado();
  estado.categoria = 'comida';
  estado.soloAbiertos = true;
  actualizarVista();
  subirAlInicio();
}

function mostrarUrgencias() {
  // "Urgencias" = negocios marcados con "urgencias": true (farmacia de guardia, grúa…)
  limpiarEstado();
  estado.soloUrgencias = true;
  actualizarVista();
  subirAlInicio();
}

function buscar(texto) {
  estado.texto = texto;
  actualizarVista();
}

function limpiarEstado() {
  estado.categoria = null;
  estado.tipo = null;
  estado.texto = '';
  estado.soloAbiertos = false;
  estado.soloDomicilio = false;
  estado.soloDestacados = false;
  estado.soloUrgencias = false;
  elementos.buscador.value = '';
}

function limpiarFiltros() {
  limpiarEstado();
  actualizarVista();
}

/**
 * Mueve un carrusel a la izquierda (-1) o a la derecha (1).
 */
function moverCarrusel(idCarrusel, direccion) {
  const pista = document.getElementById('pista-' + idCarrusel);
  if (!pista) return;
  pista.scrollBy({ left: direccion * pista.clientWidth * 0.85, behavior: 'smooth' });
}

/**
 * Espera a que el usuario deje de escribir un momento antes de
 * ejecutar la función (para no filtrar con cada tecla).
 */
function esperarAntesDe(funcion, milisegundos) {
  let temporizador;
  return (...argumentos) => {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => funcion(...argumentos), milisegundos);
  };
}


/* =============================================================
   EVENTOS
   ============================================================= */

function conectarEventos() {
  // Buscar mientras se escribe
  const buscarConPausa = esperarAntesDe(buscar, 200);
  elementos.buscador.addEventListener('input', evento => buscarConPausa(evento.target.value));

  // Al dar Enter: buscar y cerrar el teclado del celular
  elementos.formBusqueda.addEventListener('submit', evento => {
    evento.preventDefault();
    buscar(elementos.buscador.value);
    elementos.buscador.blur();
  });

  // Fila de categorías
  elementos.filaCategorias.addEventListener('click', evento => {
    const boton = evento.target.closest('[data-categoria]');
    if (boton) alternarCategoria(boton.dataset.categoria);
  });

  // Fila de tipos (ej. Ferretería, Abarrotes dentro de Tiendas)
  elementos.filaTipos.addEventListener('click', evento => {
    const boton = evento.target.closest('[data-tipo]');
    if (boton) elegirTipo(boton.dataset.tipo);
  });

  // Filtros en píldora
  elementos.botonesFiltro.forEach(boton => {
    boton.addEventListener('click', () => alternarFiltro(boton.dataset.filtro));
  });
  elementos.botonLimpiar.addEventListener('click', limpiarFiltros);

  // Banner "¿Qué se te antoja hoy?"
  elementos.botonAntojo.addEventListener('click', mostrarAntojos);

  // Banner "Urgencias"
  elementos.botonUrgencias.addEventListener('click', mostrarUrgencias);

  // Flechas de los carruseles (se crean después, por eso escuchamos en el contenedor)
  elementos.carruseles.addEventListener('click', evento => {
    const flecha = evento.target.closest('[data-carrusel]');
    if (flecha) moverCarrusel(flecha.dataset.carrusel, Number(flecha.dataset.direccion));
  });
}


/* =============================================================
   INICIO
   ============================================================= */

async function iniciar() {
  // Cosas que no dependen de los datos
  elementos.saludo.textContent = crearSaludo();
  elementos.botonRegistro.href = crearEnlaceWhatsApp(WHATSAPP_ADMIN, MENSAJE_REGISTRO);
  elementos.iconoRegistro.innerHTML = ICONO_WHATSAPP;
  elementos.anioActual.textContent = new Date().getFullYear();
  pintarCategorias();
  conectarEventos();

  try {
    todosLosNegocios = await cargarNegocios();
  } catch (error) {
    console.error(error);
    elementos.listaTodos.innerHTML = '<div class="col-span-full">' + crearMensajeErrorCarga() + '</div>';
    return;
  }

  actualizarVista();

  // Cada minuto revisamos quién está abierto. Solo repintamos si algo
  // cambió, para no mover los carruseles mientras alguien los ve.
  let estadoHorarios = crearFirmaHorarios();
  setInterval(() => {
    const nuevoEstado = crearFirmaHorarios();
    if (nuevoEstado !== estadoHorarios) {
      estadoHorarios = nuevoEstado;
      actualizarVista();
    }
  }, 60 * 1000);
}

/**
 * Texto que resume quién está abierto (ej. "10010…"), para saber si cambió.
 */
function crearFirmaHorarios() {
  return todosLosNegocios.map(negocio => (estaAbierto(negocio) ? '1' : '0')).join('');
}

iniciar();
