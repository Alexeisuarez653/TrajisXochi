import { loadConfig } from '../core/data.js';
import { escapeHTML } from '../ui.js';

const config = loadConfig();
const tradiciones = Array.isArray(config.contenido?.tradiciones) ? config.contenido.tradiciones : [];
const rutas = Array.isArray(config.rutas) ? config.rutas : [];

function hasItems(value) {
  return Array.isArray(value) && value.length > 0;
}

function renderTradiciones() {
  const host = document.getElementById('tradiciones-list');
  if (!host) return;

  if (!tradiciones.length) {
    host.innerHTML = `<div class="notice notice--info"><span>El contenido cultural está por confirmar con el operador.</span></div>`;
    return;
  }

  host.innerHTML = tradiciones
    .map(
      (item) => `<article class="card card--flat">
        <h3>${escapeHTML(item.titulo)}</h3>
        <p class="muted">${escapeHTML(item.texto)}</p>
      </article>`,
    )
    .join('');
}

function routeHighlights(ruta) {
  if (hasItems(ruta.leyendas)) {
    return `<h4>Leyendas que se narran</h4>
      <ul class="service-list">
        ${ruta.leyendas.map((leyenda) => `<li>${escapeHTML(leyenda.titulo)}</li>`).join('')}
      </ul>`;
  }

  if (hasItems(ruta.actividades)) {
    return `<h4>Música y actividades</h4>
      <ul class="service-list">
        ${ruta.actividades.map((actividad) => `<li>${escapeHTML(actividad)}</li>`).join('')}
      </ul>`;
  }

  return `<p class="small muted">El contenido cultural de esta ruta está por confirmar con el operador.</p>`;
}

function renderRutas() {
  const host = document.getElementById('tradiciones-rutas');
  const intro = document.getElementById('tradiciones-rutas-intro');
  if (!host) return;

  if (!rutas.length) {
    host.innerHTML = `<div class="notice notice--info"><span>No hay rutas publicadas por el momento.</span></div>`;
    return;
  }

  const rutaLeyendas = rutas.find((ruta) => hasItems(ruta.leyendas));
  const rutaFiesta = rutas.find((ruta) => hasItems(ruta.actividades));

  if (intro) {
    intro.textContent =
      rutaLeyendas && rutaFiesta
        ? `Las leyendas se narran principalmente en "${rutaLeyendas.nombre}"; la música y las actividades culturales corresponden a "${rutaFiesta.nombre}".`
        : 'Cada ruta integra su propio contenido cultural; revisa el detalle antes de reservar.';
  }

  host.innerHTML = rutas
    .map((ruta) => {
      const eyebrow = hasItems(ruta.leyendas) ? 'Leyendas y narración' : 'Música y actividades';
      return `<article class="card">
        <p class="eyebrow">${escapeHTML(eyebrow)}</p>
        <h3>${escapeHTML(ruta.nombre)}</h3>
        <p class="muted">${escapeHTML(ruta.concepto || ruta.descripcion)}</p>
        ${routeHighlights(ruta)}
        <div class="card__foot">
          <a class="text-link" href="ruta.html?id=${encodeURIComponent(ruta.id)}">Ver el detalle de ${escapeHTML(ruta.nombre)}</a>
        </div>
      </article>`;
    })
    .join('');
}

renderTradiciones();
renderRutas();
