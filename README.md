# 📍 Conecta Ayotlán

**Todo Ayotlán en un solo lugar.**

Conecta Ayotlán es un directorio web de negocios y servicios de Ayotlán, Jalisco. Su meta es que cualquier persona del pueblo pueda entrar desde su celular, encontrar rápido qué comer, un doctor, un veterinario o cualquier otro servicio, y contactarlo por WhatsApp con un solo toque.

Esta es la **Fase 1**: una página estática sin usuarios ni base de datos. Los negocios se guardan en un archivo JSON.

---

## ✨ Qué incluye

- Buscador por nombre, categoría o palabra clave ("tacos", "dentista", "pozole"…). No importan los acentos.
- Botón **"¿Qué se te antoja hoy?"**, que muestra solo la comida abierta en este momento.
- 11 categorías: Comida, Salud, Mascotas, Oficios, Belleza, Tiendas, Eventos, Transporte, Educación, Profesionales y Materiales.
- Sección de **Urgencias** con botón para llamar.
- Etiqueta "Abierto ahora" o "Cerrado" calculada con la hora actual. Funciona con horarios que pasan de la medianoche (ej. tacos de 7 p.m. a 2 a.m.).
- Página de detalle con portada, logo, horario por día, mapa de Google Maps, menú o precios, y botones de WhatsApp, llamar y "Cómo llegar".
- Botón para que los negocios pidan información para registrarse por WhatsApp.

## 🧰 Tecnologías

- HTML + [Tailwind CSS](https://tailwindcss.com) (compilado en `css/tailwind.css`)
- JavaScript puro, sin frameworks
- Google Maps incrustado para los mapas (no necesita clave de API)

## 📁 Estructura

```
├── index.html          Página principal
├── negocio.html        Detalle de un negocio (negocio.html?id=...)
├── 404.html            Página para direcciones que no existen
├── css/tailwind.css    Tailwind compilado (no se edita a mano, ver "Estilos")
├── css/estilos.css     Estilos extra que Tailwind no cubre
├── js/utils.js         Configuración y funciones compartidas (horarios, WhatsApp, carga de datos)
├── js/app.js           Lógica de la página principal
├── js/negocio.js       Lógica de la página de detalle
├── data/negocios.json  Lista de negocios
├── img/                Placeholders SVG por categoría y una carpeta por negocio (img/ferreteria_relco/…)
├── serve.json          Configuración para probar con `npx serve`
├── robots.txt          Indica a Google dónde está el mapa del sitio
├── scripts/generar-sitemap.js   Crea sitemap.xml en cada deploy
└── scripts/tailwind.*  Configuración para compilar Tailwind
```

---

## 🚀 Cómo correrlo en tu computadora

> ⚠️ Si abres `index.html` con doble clic, **no van a aparecer los negocios**. Por seguridad, el navegador no deja leer `negocios.json` desde una página abierta como archivo (`file://`). Necesitas un servidor local; cualquiera de estas dos opciones sirve.

### Opción A: Live Server (VS Code)

1. Abre la carpeta del proyecto en VS Code.
2. Instala la extensión **Live Server** (de Ritwick Dey) desde el panel de extensiones.
3. Haz clic derecho sobre `index.html` y elige **"Open with Live Server"**.
4. Se abrirá en `http://127.0.0.1:5500`. Cada vez que guardes un archivo, la página se recarga sola.

### Opción B: `npx serve` (necesita Node.js)

```bash
npx serve
```

Abre la dirección que aparece (normalmente `http://localhost:3000`).

> El archivo `serve.json` evita que `serve` quite el `.html` de las direcciones, porque al hacerlo se perdería el `?id=` de la página de detalle.

### Ver cómo se ve en celular

- En Chrome o Edge presiona `F12` y luego el ícono de celular (o `Ctrl + Shift + M`).
- Para probar en tu celular real, conéctalo a la misma red Wi-Fi y abre la dirección **Network** que muestra `npx serve` (algo como `http://192.168.1.50:3000`).

---

## ➕ Cómo agregar un negocio

Solo hay que **agregar un objeto al arreglo** de `data/negocios.json`. Copia uno existente, pégalo al final (no olvides la coma `,` entre objetos) y cambia los datos:

```json
{
  "id": "nieves-la-michoacana-demo",
  "nombre": "Nieves La Michoacana Demo",
  "categoria": "comida",
  "subcategoria": "Nieves y paletas",
  "descripcion": "Nieves de garrafa, paletas de agua y de leche, aguas frescas.",
  "telefono": "3910000016",
  "whatsapp": "3910000016",
  "direccion": "Calle Ejemplo #1, Centro, Ayotlán, Jal.",
  "lat": 20.5330,
  "lng": -102.3360,
  "logo": "img/nieves_la_michoacana/logo.jpg",
  "fotos": ["img/nieves_la_michoacana/fondo.jpg", "img/nieves_la_michoacana/local.jpg"],
  "aDomicilio": false,
  "urgencias": false,
  "destacado": false,
  "horario": {
    "lunes":     { "abre": "11:00", "cierra": "21:00" },
    "martes":    { "abre": "11:00", "cierra": "21:00" },
    "miercoles": { "abre": "11:00", "cierra": "21:00" },
    "jueves":    { "abre": "11:00", "cierra": "21:00" },
    "viernes":   { "abre": "11:00", "cierra": "22:00" },
    "sabado":    { "abre": "11:00", "cierra": "22:00" },
    "domingo":   null
  },
  "menu": [
    { "producto": "Nieve sencilla", "precio": 30 },
    { "producto": "Paleta de agua", "precio": 20 }
  ]
}
```

### Reglas de cada campo

| Campo | Qué poner |
|---|---|
| `id` | Texto único, en minúsculas, sin espacios ni acentos (se usa en la dirección: `negocio.html?id=...`). |
| `categoria` | Una de estas: `comida`, `salud`, `mascotas`, `oficios`, `belleza`, `tiendas`, `eventos`, `transporte`, `educacion`, `profesionales`, `materiales`. |
| `tipo` | Opcional. Sección dentro de su categoría. Para `tiendas`: `ferreteria`, `abarrotes`, `farmacia` o `papeleria`. Para `comida`: `antojitos`, `fondas`, `comida-rapida`, `mariscos`, `panaderia` o `postres`. Los tipos se definen en `CATEGORIAS` (`js/utils.js`). |
| `otrasCategorias` | Opcional. Lista de categorías extra donde también aparece, ej. `["materiales"]`. |
| `facebook`, `instagram` | Opcionales. Enlace completo (https://...) a sus redes; salen como botones junto a la ubicación. |
| `telefono` / `whatsapp` | 10 dígitos, sin +52 (se agrega solo). Si no tiene WhatsApp, omite `whatsapp`: el botón principal será "Llamar". |
| `lat` / `lng` | Coordenadas. En Google Maps, haz clic derecho sobre el lugar y copia los números que aparecen. |
| `logo` | Opcional. Imagen cuadrada del logo; se muestra en un círculo junto al nombre. |
| `fotos` | Lista de rutas de imágenes. La primera es la portada (tarjeta y página del negocio). |
| `aDomicilio` | `true` si hace envíos o va a domicilio. |
| `urgencias` | `true` para que aparezca en la sección de Urgencias. |
| `destacado` | `true` para que aparezca primero en el listado. |
| `horario` | Un objeto por día **sin acentos** (`miercoles`, `sabado`) con `abre` y `cierra` en formato 24 h. `null` si ese día no abre. |
| `menu` | Opcional. Lista de `{ "producto", "precio" }`. |
| `catalogo` | Opcional (ideal para tiendas). Productos con foto agrupados; ver abajo. |

**Casos especiales de horario:**

- **Pasa de la medianoche:** `{ "abre": "19:00", "cierra": "02:00" }`. El sitio entiende que cierra a las 2 a.m. del día siguiente.
- **Abierto 24 horas:** `{ "abre": "00:00", "cierra": "24:00" }`.
- **Horario partido** (cierra a mediodía): una lista de turnos, ej. `"lunes": [{ "abre": "09:00", "cierra": "15:00" }, { "abre": "16:00", "cierra": "19:00" }]`.
- **Sin horario conocido:** omite el campo `horario` y la página dirá "Pregunta su horario por WhatsApp".

**Catálogo de productos con foto** (como el de Ferretería Relco): se muestra como una sección "Productos" con un filtro por grupo; cada foto se abre en grande y tiene un botón + para preguntar por WhatsApp.

```json
"catalogo": [
  {
    "grupo": "Tablaroca",
    "portada": "img/ferreteria_relco/productos/tablaroca/portada.webp",
    "productos": [
      { "nombre": "Poste para tablaroca", "foto": "img/ferreteria_relco/productos/tablaroca/poste-tablaroca.webp", "precio": 85 }
    ]
  }
]
```

`portada` (imagen pequeña del filtro) y `precio` son opcionales. Las fotos van en `img/<negocio>/productos/<grupo>/`.

**Carpeta de fotos:** cada negocio tiene su propia carpeta dentro de `img/` (ej. `img/ferreteria_relco/`) con su `logo` y sus fotos.

**Consejos para las fotos:** usa formato `.webp` o `.jpg` de unos **800 px de ancho** y menos de 150 KB para que carguen rápido con internet lento. Puedes comprimirlas gratis en [squoosh.app](https://squoosh.app).

> 💡 Si después de editar el JSON no aparece nada, seguramente hay un error de formato (una coma de más o de menos). Pega el contenido en [jsonlint.com](https://jsonlint.com) para encontrarlo.

### Cambiar tu número de WhatsApp

En `js/utils.js`, al inicio, cambia:

```js
const WHATSAPP_ADMIN = '3910000000';
```

Ahí también puedes cambiar los mensajes prellenados y la lista de categorías.

---

## 🎨 Estilos (Tailwind)

Las clases de Tailwind (`bg-stone-900`, `rounded-full`, etc.) vienen de `css/tailwind.css`, que solo incluye las clases que el sitio usa. **Si agregas o cambias clases** en los `.html` o en `js/`, vuelve a generarlo desde la carpeta del proyecto y súbelo junto con tus cambios:

```bash
npx tailwindcss@3.4.17 -c scripts/tailwind.config.js -i scripts/tailwind.css -o css/tailwind.css --minify
```

Agregar negocios en `data/negocios.json` **no** requiere este paso.

---

## 🌐 Dónde vive el sitio (Cloudflare Pages, gratis)

- El sitio vive en **https://www.conecta-ayotlan.com**, publicado con **Cloudflare Pages** (proyecto `conecta-ayotlan`, conectado a GitHub).
- Para publicar cambios: `git add -A`, `git commit -m "..."` y `git push`. Cloudflare publica solo en 1–2 minutos.
- Configuración del proyecto en Cloudflare: *Build command* `node scripts/generar-sitemap.js`, *Build output directory* `/`.
- En cada publicación se genera `sitemap.xml` con una página por negocio. No hay que editarlo a mano.
- En esa misma publicación se quitan `README.md`, `serve.json`, `.gitignore` y `scripts/`, para que no queden visibles en el sitio (solo pasa en Cloudflare, en tu computadora no se borra nada).
- Las páginas usan `<base href="/">`, así que las rutas (`css/`, `js/`, `img/`, `data/`) siempre se buscan desde la raíz del sitio.
- Las páginas de negocio usan direcciones limpias: `/negocio?id=...`. Los enlaces viejos `negocio.html?id=...` redirigen solos.

### El dominio
- `conecta-ayotlan.com` se compró en Netlify, así que su DNS se administra en Netlify (**Domains → conecta-ayotlan.com → DNS records**).
- El registro `www` es un CNAME a `conecta-ayotlan.pages.dev`.
- `conecta-ayotlan.com` (sin www) y `conecta-ayotlan.netlify.app` siguen en Netlify solo para redirigir a www. Las publicaciones automáticas de Netlify están detenidas; **no las reactives**, porque reemplazarían esa redirección.
- No borres el registro TXT `google-site-verification`: es el que mantiene verificado el sitio en Google Search Console.
- Mapa del sitio en Search Console: `https://www.conecta-ayotlan.com/sitemap.xml`.

---

Hecho con 💚🧡 para Ayotlán, Jalisco.
