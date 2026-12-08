/* =============================================================
   generar-sitemap.js — Crea sitemap.xml para Google
   -------------------------------------------------------------
   Cloudflare Pages lo ejecuta solo en cada publicación.
   Para probarlo en tu computadora:  node scripts/generar-sitemap.js
   ============================================================= */

const fs = require('fs');
const path = require('path');

// Dominio del sitio (cámbialo aquí si algún día cambias de dominio)
const DOMINIO = 'https://www.conecta-ayotlan.com';

const raiz = path.join(__dirname, '..');
const negocios = JSON.parse(fs.readFileSync(path.join(raiz, 'data', 'negocios.json'), 'utf8'));
const hoy = new Date().toISOString().slice(0, 10); // ej. 2026-12-05

// Página principal + una página por negocio
const direcciones = [
  { url: DOMINIO + '/', prioridad: '1.0' },
  ...negocios.map(negocio => ({
    url: DOMINIO + '/negocio?id=' + encodeURIComponent(negocio.id),
    prioridad: '0.8'
  }))
];

const xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
  + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + direcciones.map(({ url, prioridad }) =>
      '  <url>\n'
    + '    <loc>' + url.replace(/&/g, '&amp;') + '</loc>\n'
    + '    <lastmod>' + hoy + '</lastmod>\n'
    + '    <priority>' + prioridad + '</priority>\n'
    + '  </url>'
  ).join('\n')
  + '\n</urlset>\n';

fs.writeFileSync(path.join(raiz, 'sitemap.xml'), xml);
console.log('sitemap.xml generado con ' + direcciones.length + ' páginas');

// En Cloudflare Pages se publica toda la carpeta del proyecto. Ahí (y solo
// ahí: Cloudflare define CF_PAGES=1) borramos los archivos internos para que
// no queden visibles en el sitio. En tu computadora no se borra nada.
if (process.env.CF_PAGES === '1') {
  const internos = ['README.md', 'serve.json', '.gitignore', 'scripts'];
  for (const nombre of internos) {
    fs.rmSync(path.join(raiz, nombre), { recursive: true, force: true });
  }
  console.log('Archivos internos quitados de la publicación: ' + internos.join(', '));
}
