import { loadConfig } from '../core/data.js';
import { escapeHTML } from '../ui.js';

const config = loadConfig();
const comoLlegar = config.contenido?.comoLlegar || {};
const rutas = Array.isArray(config.rutas) ? config.rutas : [];

const FALLBACK_MAPA_NOTA = 'Usa el mapa de tu teléfono para llegar al Embarcadero Las Flores.';
const FALLBACK_CONTACTO = 'Atención en el Embarcadero Las Flores';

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
  host.innerHTML = listMarkup(referencias, 'Llega al Embarcadero Las Flores y busca el muelle principal.');
}

function renderSalida() {
  const host = document.getElementById('llegar-salida');
  if (!host) return;
  host.innerHTML = listMarkup(salidas, 'Embarcadero Las Flores, Xochimilco, Ciudad de México');
}

function renderEncuentro() {
  const host = document.getElementById('llegar-encuentro');
  if (!host) return;
  host.innerHTML = listMarkup(encuentros, 'Muelle principal, Embarcadero Las Flores');
}

function renderAnticipacion() {
  const host = document.getElementById('llegar-anticipacion');
  if (!host) return;
  host.innerHTML = llegadaRecomendada
    ? `<p>${escapeHTML(llegadaRecomendada)}</p>
       <p class="small muted">Preséntate en el muelle principal con tu folio.</p>`
    : `<p class="small muted">Llega 20 minutos antes del horario reservado.</p>`;
}

function renderRecomendaciones() {
  const host = document.getElementById('llegar-recomendaciones');
  if (!host) return;
  host.innerHTML = listMarkup(recomendaciones, 'Lleva tu folio y llega con 20 minutos de anticipación.');
}

renderMapaNota();
renderReferencias();
renderSalida();
renderEncuentro();
renderAnticipacion();
renderRecomendaciones();
