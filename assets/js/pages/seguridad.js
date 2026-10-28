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
  listMarkup(seguridad, 'seguridad-list', 'Las recomendaciones de seguridad están por confirmar con el operador.');

  const reglas = uniqueList(trajineras.flatMap((trajinera) => (Array.isArray(trajinera.reglasUso) ? trajinera.reglasUso : [])));
  listMarkup(reglas, 'seguridad-reglas', 'Las reglas de uso están por confirmar con el operador.');
}

function renderPoliticas() {
  listMarkup(
    toList(politicas.cancelacion),
    'politica-cancelacion',
    'La política de cancelación está por confirmar con el operador.',
  );
  listMarkup(
    toList(politicas.modificacion),
    'politica-modificacion',
    'La política de modificación está por confirmar con el operador.',
  );

  const pagoHost = document.getElementById('politica-pago');
  if (pagoHost) {
    const pago = typeof politicas.pago === 'string' ? politicas.pago.trim() : '';
    pagoHost.innerHTML = pago
      ? `<p class="muted">${escapeHTML(pago)}</p>
         <p class="small muted">El estado visible es “Pendiente de verificación”; nunca se marca un pago como verificado.</p>`
      : `<p class="small muted">Las condiciones de pago están por confirmar con el operador.</p>`;
  }
}

function renderFaq() {
  const host = document.getElementById('faq-list');
  if (!host) return;

  if (!faq.length) {
    host.innerHTML = `<div class="notice notice--info"><span>Las preguntas frecuentes están por confirmar con el operador.</span></div>`;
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
