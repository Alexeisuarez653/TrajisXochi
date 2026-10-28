import { loadConfig } from '../core/data.js';
import { escapeHTML } from '../ui.js';

const config = loadConfig();
const comoLlegar = config.contenido?.comoLlegar || {};
const rutas = Array.isArray(config.rutas) ? config.rutas : [];

const FALLBACK_MAPA_NOTA = 'Mapa ilustrativo sin dirección oficial; no usar para planear el traslado.';
const FALLBACK_CONTACTO = 'Por confirmar con el operador';

function toList(value) {
  return Array.isArray(value)
    ? value.filter((item) => typeof item === 'string' && item.trim() !== '').map((item) => item.trim())
    : [];
}

function uniqueList(values) {
  return [...new Set(values.filter((value) => typeof value === 'string' && value.trim() !== '').map((value) => value.trim()))];
}

function listMarkup(items, fallback) {
  if (!items.length) return `<p class="small muted">${escapeHTML(fallback)}</p>`;
  return `<ul class="service-list">${items.map((item) => `<li>${escapeHTML(item)}</li>`).join('')}</ul>`;
}

function routeField(field) {
  return uniqueList(rutas.map((ruta) => ruta[field]));
}

const referencias = toList(comoLlegar.referencias);
const direccion = typeof comoLlegar.direccion === 'string' ? comoLlegar.direccion.trim() : '';
const mapaNota =
  typeof comoLlegar.mapaNota === 'string' && comoLlegar.mapaNota.trim() ? comoLlegar.mapaNota.trim() : FALLBACK_MAPA_NOTA;

const recomendacionesRuta = uniqueList(
  rutas.flatMap((ruta) => (Array.isArray(ruta.recomendaciones) ? ruta.recomendaciones : [])),
);
const llegadaRecomendada = recomendacionesRuta.find((texto) => /20\s*minutos/i.test(texto)) || '';
const recomendaciones = recomendacionesRuta.filter((texto) => texto !== llegadaRecomendada);
const salidas = uniqueList([direccion, ...routeField('salida')]);
const encuentros = routeField('puntoEncuentro');

function renderMapaNota() {
  const host = document.getElementById('mapa-nota');
  if (!host) return;
  host.innerHTML = `<span>${escapeHTML(mapaNota)}</span>`;
}

function renderReferencias() {
  const host = document.getElementById('llegar-referencias');
  if (!host) return;
  host.innerHTML = listMarkup(referencias, 'Las referencias de traslado están por confirmar con el operador.');
}

function renderSalida() {
  const host = document.getElementById('llegar-salida');
  if (!host) return;
  host.innerHTML = listMarkup(salidas, `${FALLBACK_CONTACTO}: el embarcadero aún no está asignado.`);
}

function renderEncuentro() {
  const host = document.getElementById('llegar-encuentro');
  if (!host) return;
  host.innerHTML = listMarkup(encuentros, `${FALLBACK_CONTACTO}: el muelle se comunica al confirmar la reservación.`);
}

function renderAnticipacion() {
  const host = document.getElementById('llegar-anticipacion');
  if (!host) return;
  host.innerHTML = llegadaRecomendada
    ? `<p>${escapeHTML(llegadaRecomendada)}</p>
       <p class="small muted">La hora exacta del encuentro debe confirmarse con el operador.</p>`
    : `<p class="small muted">La anticipación recomendada está por confirmar con el operador.</p>`;
}

function renderRecomendaciones() {
  const host = document.getElementById('llegar-recomendaciones');
  if (!host) return;
  host.innerHTML = listMarkup(recomendaciones, 'Las recomendaciones de llegada están por confirmar con el operador.');
}

renderMapaNota();
renderReferencias();
renderSalida();
renderEncuentro();
renderAnticipacion();
renderRecomendaciones();
