import { loadConfig, precioDesde, getTarifa } from '../core/data.js';
import { formatMXN } from '../core/pricing.js';
import { escapeHTML } from '../ui.js';

const config = loadConfig();
const list = document.getElementById('routes-list');
const compare = document.getElementById('routes-compare');

function routeCard(ruta) {
  const desde = formatMXN(precioDesde(config, ruta.id));
  return `
    <article class="card">
      <div class="card__media">
        <img src="${ruta.imagen}" alt="Ilustración de la ruta ${escapeHTML(ruta.nombre)}">
      </div>
      <div class="card__body">
        <div class="card__meta">
          <span class="badge">${ruta.duracionMin} min</span>
          <span class="badge badge--solid">Desde ${desde}</span>
        </div>
        <h2 class="card__title">${escapeHTML(ruta.nombre)}</h2>
        <p class="muted">${escapeHTML(ruta.concepto)}</p>
        <p class="small">${escapeHTML(ruta.descripcion)}</p>
        <div class="chips">
          ${ruta.incluye.map((i) => `<span class="chip">${escapeHTML(i)}</span>`).join('')}
        </div>
        <dl class="kv">
          <dt>Salida</dt><dd>${escapeHTML(ruta.salida)}</dd>
          <dt>Paradas</dt><dd>${ruta.itinerario.length} estaciones ilustrativas</dd>
          <dt>Duración</dt><dd>${ruta.duracionMin} minutos</dd>
        </dl>
        <div class="btn-row">
          <a class="btn btn--primary" href="ruta.html?id=${encodeURIComponent(ruta.id)}">Ver detalle</a>
          <a class="btn btn--ghost" href="reservar.html?ruta=${encodeURIComponent(ruta.id)}">Reservar</a>
        </div>
        <p class="tiny muted">${escapeHTML(ruta.notaValidacion)}</p>
      </div>
    </article>`;
}

function row(label, a, b, highlight = false) {
  return `<tr class="${highlight ? 'compare-highlight' : ''}"><th scope="row">${label}</th><td>${a}</td><td>${b}</td></tr>`;
}

function compareTable() {
  const [a, b] = config.rutas;
  const capacity = config.trajineras.map((t) => t.capacidadMaxima);
  const capText = `${Math.min(...capacity)} a ${Math.max(...capacity)} personas según trajinera`;
  const extras = (ruta) =>
    ruta.actividades?.length
      ? ruta.actividades.slice(0, 2).map(escapeHTML).join(' · ')
      : ruta.leyendas?.length
        ? `${ruta.leyendas.length} leyendas narradas`
        : 'Por confirmar';

  compare.innerHTML = `
    <thead>
      <tr>
        <th scope="col">Característica</th>
        <th scope="col">${escapeHTML(a.nombre)}</th>
        <th scope="col">${escapeHTML(b.nombre)}</th>
      </tr>
    </thead>
    <tbody>
      ${row('Concepto', escapeHTML(a.concepto), escapeHTML(b.concepto))}
      ${row('Duración', `${a.duracionMin} min`, `${b.duracionMin} min`)}
      ${row('Itinerario', `${a.itinerario.length} paradas`, `${b.itinerario.length} paradas`)}
      ${row('Contenido distintivo', extras(a), extras(b))}
      ${row('Precio desde (por trajinera)', formatMXN(precioDesde(config, a.id)), formatMXN(precioDesde(config, b.id)), true)}
      ${row('Capacidad', capText, capText)}
      ${row('Punto de salida', escapeHTML(a.salida), escapeHTML(b.salida))}
      ${row('Horarios', config.horarios.join(' · '), config.horarios.join(' · '))}
      ${row('Servicios adicionales', 'Música, fotografía, alimentos y altar (costos configurables)', 'Música, fotografía, alimentos y altar (costos configurables)')}
      ${row('Validación', escapeHTML(a.notaValidacion), escapeHTML(b.notaValidacion))}
    </tbody>`;
}

if (list) list.innerHTML = config.rutas.map(routeCard).join('');
if (compare) compareTable();

const tarifas = config.trajineras
  .map((t) => `${t.nombre}: ${formatMXN(getTarifa(t, config.rutas[0].id))}`)
  .join(' · ');
if (list) list.dataset.tarifas = tarifas;
