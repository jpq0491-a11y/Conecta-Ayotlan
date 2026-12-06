/* =============================================================
   generar-sitemap.js — Crea sitemap.xml para Google
   -------------------------------------------------------------
   Netlify lo ejecuta solo en cada deploy (ver netlify.toml).
   Para probarlo en tu computadora:  node scripts/generar-sitemap.js
   ============================================================= */

const fs = require('fs');
const path = require('path');

// Dominio del sitio (cámbialo aquí si algún día cambias de dominio)
const DOMINIO = 'https://conecta-ayotlan.com';

const raiz = path.join(__dirname, '..');
const negocios = JSON.parse(fs.readFileSync(path.join(raiz, 'data', 'negocios.json'), 'utf8'));
const hoy = new Date().toISOString().slice(0, 10); // ej. 2026-12-05

// Página principal + una página por negocio
const direcciones = [
  { url: DOMINIO + '/', prioridad: '1.0' },
  ...negocios.map(negocio => ({
    url: DOMINIO + '/negocio.html?id=' + encodeURIComponent(negocio.id),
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
