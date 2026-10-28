import { loadConfig, precioDesde } from '../core/data.js';
import { formatMXN } from '../core/pricing.js';
import { escapeHTML } from '../ui.js';

const config = loadConfig();
const routesEl = document.getElementById('home-routes');
const trajinerasEl = document.getElementById('home-trajineras');
const statsEl = document.getElementById('home-stats');

function routeCard(ruta) {
  const desde = formatMXN(precioDesde(config, ruta.id));
  return `
    <article class="card card--interactive home-route">
      <a class="card__media" href="ruta.html?id=${encodeURIComponent(ruta.id)}" aria-label="Ver detalle de ${escapeHTML(ruta.nombre)}">
        <img src="${ruta.imagen}" alt="Fotografía de la ruta ${escapeHTML(ruta.nombre)}" loading="lazy">
        <div class="home-route__overlay">
          <h3>${escapeHTML(ruta.nombre)}</h3>
          <p>${escapeHTML(ruta.concepto)}</p>
        </div>
      </a>
      <div class="card__body">
        <div class="card__meta">
          <span class="badge">${ruta.duracionMin} min</span>
          <span class="badge badge--solid">Desde ${desde} por trajinera</span>
          <span class="badge">${ruta.itinerario.length} paradas</span>
        </div>
        <p class="muted small">${escapeHTML(ruta.descripcion)}</p>
        <div class="chips">
          ${ruta.incluye.slice(0, 3).map((i) => `<span class="chip">${escapeHTML(i)}</span>`).join('')}
        </div>
        <div class="card__foot">
          <span class="tiny muted">Salida: Embarcadero Las Flores</span>
          <a class="btn btn--primary btn--sm" href="reservar.html?ruta=${encodeURIComponent(ruta.id)}">Reservar esta ruta</a>
        </div>
      </div>
    </article>`;
}

function trajineraCard(t) {
  const tarifa = formatMXN(Math.min(...Object.values(t.tarifas)));
  return `
    <article class="card card--interactive trajinera-card" id="${t.id}">
      <div class="card__media">
        <img src="${t.imagen}" alt="Fotografía de la trajinera ${escapeHTML(t.nombre)}" loading="lazy">
        <span class="badge badge--solid trajinera-card__capacity">${t.capacidadMaxima} personas</span>
        <span class="trajinera-card__price price">${tarifa} <small>${escapeHTML(t.unidadTarifa)}</small></span>
      </div>
      <div class="card__body">
        <h3 class="card__title">${escapeHTML(t.nombre)}</h3>
        <div class="chips">
          ${t.serviciosIncluidos.slice(0, 3).map((s) => `<span class="chip">${escapeHTML(s)}</span>`).join('')}
        </div>
        <div class="card__foot">
          <span class="tiny muted">Precio desde · según ruta</span>
          <a class="btn btn--ghost btn--sm" href="trajineras.html#${t.id}">Ver ficha</a>
        </div>
      </div>
    </article>`;
}

if (routesEl) routesEl.innerHTML = config.rutas.map(routeCard).join('');
if (trajinerasEl) trajinerasEl.innerHTML = config.trajineras.slice(0, 3).map(trajineraCard).join('');

if (statsEl) {
  const precios = config.rutas.map((ruta) => precioDesde(config, ruta.id)).filter((precio) => precio > 0);
  const duraciones = config.rutas.map((ruta) => ruta.duracionMin);
  const capacidades = config.trajineras.map((trajinera) => trajinera.capacidadMaxima);
  const minPrecio = precios.length ? Math.min(...precios) : 0;
  const minDuracion = Math.min(...duraciones);
  const maxDuracion = Math.max(...duraciones);
  const minCapacidad = Math.min(...capacidades);
  const maxCapacidad = Math.max(...capacidades);

  statsEl.innerHTML = `
    <div class="stat"><strong>Desde ${formatMXN(minPrecio)}</strong><span>por trajinera · capacidades de ${minCapacidad} a ${maxCapacidad}</span></div>
    <div class="stat"><strong>${minDuracion}–${maxDuracion} min</strong><span>según ruta</span></div>
    <div class="stat"><strong>Mié–dom</strong><span>Embarcadero Las Flores</span></div>`;
}

// Noche de leyendas: la línea de agua y sus paradas se encienden al entrar
// en el encuadre. Solo presentación; no cambia ningún dato ni acción.
const paradasEl = document.getElementById('paradas-recorrido');
if (paradasEl && typeof IntersectionObserver !== 'undefined') {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          paradasEl.classList.add('is-lit');
          io.disconnect();
        }
      }
    },
    { threshold: 0.3 },
  );
  io.observe(paradasEl);
} else if (paradasEl) {
  paradasEl.classList.add('is-lit');
}
