import { loadConfig } from '../core/data.js';
import { escapeHTML } from '../ui.js';

const config = loadConfig();
const politicas = config.politicas || {};
const seguridad = Array.isArray(config.contenido?.seguridad) ? config.contenido.seguridad : [];
const faq = Array.isArray(config.contenido?.faq) ? config.contenido.faq : [];
const trajineras = Array.isArray(config.trajineras) ? config.trajineras : [];

function toList(value) {
  return Array.isArray(value) ? value.filter((item) => typeof item === 'string' && item.trim() !== '') : [];
}

function uniqueList(values) {
  return [...new Set(toList(values).map((value) => value.trim()))];
}

function listMarkup(items, selector, fallback) {
  const host = document.getElementById(selector);
  if (!host) return;
  host.innerHTML = items.length
    ? items.map((item) => `<li>${escapeHTML(item)}</li>`).join('')
    : `<li class="muted">${escapeHTML(fallback)}</li>`;
}

function renderSeguridad() {
  listMarkup(seguridad, 'seguridad-list', 'Usa chaleco salvavidas y sigue las indicaciones del personal.');

  const reglas = uniqueList(trajineras.flatMap((trajinera) => (Array.isArray(trajinera.reglasUso) ? trajinera.reglasUso : [])));
  listMarkup(reglas, 'seguridad-reglas', 'Respeta la capacidad de la embarcación y las indicaciones del capitán.');
}

function renderPoliticas() {
  listMarkup(
    toList(politicas.cancelacion),
    'politica-cancelacion',
    'Consulta la política de cancelación antes de confirmar.',
  );
  listMarkup(
    toList(politicas.modificacion),
    'politica-modificacion',
    'Los cambios están sujetos a disponibilidad.',
  );

  const pagoHost = document.getElementById('politica-pago');
  if (pagoHost) {
    const pago = typeof politicas.pago === 'string' ? politicas.pago.trim() : '';
    pagoHost.innerHTML = pago
      ? `<p class="muted">${escapeHTML(pago)}</p>
         <p class="small muted">El anticipo aparece como pendiente hasta que el personal lo verifica en el embarcadero.</p>`
      : `<p class="small muted">El pago se realiza en el embarcadero.</p>`;
  }
}

function renderFaq() {
  const host = document.getElementById('faq-list');
  if (!host) return;

  if (!faq.length) {
    host.innerHTML = `<div class="notice notice--info"><span>Las preguntas frecuentes estarán disponibles próximamente.</span></div>`;
    return;
  }

  host.innerHTML = faq
    .map(
      (item, index) => `<details${index === 0 ? ' open' : ''}>
        <summary>${escapeHTML(item.pregunta)}</summary>
        <p>${escapeHTML(item.respuesta)}</p>
      </details>`,
    )
    .join('');
}

renderSeguridad();
renderPoliticas();
renderFaq();
