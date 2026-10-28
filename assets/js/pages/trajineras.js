import { loadConfig, getTarifa } from '../core/data.js';
import { formatMXN } from '../core/pricing.js';
import {
  isServiceDate,
  getSlots,
  hasConflict,
  availableTrajineras,
  getAlternativeSlots,
  toISODate,
} from '../core/availability.js';
import { getReservations } from '../core/reservation-store.js';
import { validatePassengers } from '../core/validation.js';
import { escapeHTML, showToast, formatDateLong, setFieldError, getParam } from '../ui.js';

const config = loadConfig();
const form = document.getElementById('availability-form');
const rutaSelect = document.getElementById('filter-ruta');
const fechaInput = document.getElementById('filter-fecha');
const horaSelect = document.getElementById('filter-hora');
const paxInput = document.getElementById('filter-pasajeros');
const grid = document.getElementById('catalog-grid');
const countEl = document.getElementById('result-count');
const contextEl = document.getElementById('result-context');
const noticeHost = document.getElementById('catalog-notices');
const reserveLink = document.getElementById('reserve-link');

let reservations = getReservations();

function nextServiceDate(from = new Date()) {
  for (let i = 0; i < 90; i += 1) {
    const d = new Date(from);
    d.setDate(d.getDate() + i);
    const iso = toISODate(d);
    if (isServiceDate(iso)) return iso;
  }
  return toISODate(from);
}

function fillRoutes() {
  rutaSelect.innerHTML = config.rutas
    .map((r) => `<option value="${r.id}">${escapeHTML(r.nombre)}</option>`)
    .join('');
  const requested = getParam('ruta');
  if (config.rutas.some((r) => r.id === requested)) rutaSelect.value = requested;
}

function fillSlots() {
  const iso = fechaInput.value;
  const slots = getSlots(iso);
  const previous = horaSelect.value;
  if (!slots.length) {
    horaSelect.innerHTML = '<option value="">Sin servicio</option>';
    horaSelect.disabled = true;
    return;
  }
  horaSelect.disabled = false;
  horaSelect.innerHTML = slots
    .map((s) => `<option value="${s.hora}">${s.etiqueta}</option>`)
    .join('');
  if (slots.some((s) => s.hora === previous)) horaSelect.value = previous;
}

function serviceCard(t, rutaId, fecha, hora, pax) {
  const paxNumber = Number(pax);
  const conflict = hasConflict(reservations, { trajineraId: t.id, fecha, hora });
  const capacityOk = t.capacidadMaxima >= paxNumber;
  const available = capacityOk && !conflict && isServiceDate(fecha);
  const price = formatMXN(getTarifa(t, rutaId));
  const status = available
    ? '<span class="badge badge--ok">Disponible</span>'
    : !capacityOk
      ? `<span class="badge badge--danger">Capacidad máxima ${t.capacidadMaxima}</span>`
      : !isServiceDate(fecha)
        ? '<span class="badge badge--warn">Fecha sin servicio</span>'
        : '<span class="badge badge--danger">Ocupada en este horario</span>';

  const reserveHref = `reservar.html?ruta=${encodeURIComponent(rutaId)}&trajinera=${encodeURIComponent(t.id)}&fecha=${encodeURIComponent(fecha)}&hora=${encodeURIComponent(hora)}&pasajeros=${encodeURIComponent(pax)}`;

  return `
    <article class="card trajinera-card" id="${t.id}">
      <div class="card__media">
        <img src="${t.imagen}" alt="Ilustración de la trajinera ${escapeHTML(t.nombre)}" loading="lazy">
        <span class="badge badge--solid trajinera-card__capacity">${t.capacidadMaxima} personas</span>
        <span class="trajinera-card__price price">${price} <small>por recorrido</small></span>
      </div>
      <div class="card__body">
        <div class="card__meta">${status}<span class="badge">${escapeHTML(t.unidadTarifa)}</span></div>
        <h2 class="card__title">${escapeHTML(t.nombre)}</h2>
        <div class="chips">
          ${t.serviciosIncluidos.slice(0, 3).map((s) => `<span class="chip">${escapeHTML(s)}</span>`).join('')}
          ${t.serviciosIncluidos.length > 3 ? `<span class="chip">+${t.serviciosIncluidos.length - 3}</span>` : ''}
        </div>
        <button class="details-toggle" type="button" aria-expanded="false" data-toggle="${t.id}">
          Ver servicios, accesibilidad y reglas
        </button>
        <div class="trajinera-details" id="details-${t.id}">
          <div>
            <p class="tiny muted">Servicios incluidos</p>
            <ul class="service-list">${t.serviciosIncluidos.map((s) => `<li>${escapeHTML(s)}</li>`).join('')}</ul>
          </div>
          <div>
            <p class="tiny muted">Servicios adicionales</p>
            <ul class="service-list service-list--extra">
              ${t.serviciosAdicionales
                .map((s) => `<li>${escapeHTML(s.nombre)} · ${formatMXN(s.costo)}</li>`)
                .join('')}
            </ul>
          </div>
          <div>
            <p class="tiny muted">Accesibilidad</p>
            <p class="small">${escapeHTML(t.accesibilidad)}</p>
          </div>
          <div>
            <p class="tiny muted">Reglas de uso</p>
            <ul class="service-list">${t.reglasUso.map((r) => `<li>${escapeHTML(r)}</li>`).join('')}</ul>
          </div>
        </div>
        <div class="card__foot">
          <span class="tiny muted">${escapeHTML(t.notaValidacion)}</span>
          ${available
            ? `<a class="btn btn--primary btn--sm" href="${reserveHref}">Reservar</a>`
            : `<button class="btn btn--ghost btn--sm" type="button" disabled>No disponible</button>`}
        </div>
      </div>
    </article>`;
}

function renderAlternatives() {
  if (!noticeHost) return;
  const fecha = fechaInput.value;
  const hora = horaSelect.value;
  const pax = paxInput.value;
  const alts = getAlternativeSlots(config, reservations, { fecha, hora, pasajeros: pax, max: 6 });
  if (!alts.length) {
    noticeHost.innerHTML = `<div class="notice notice--danger"><span>No hay alternativas cercanas con los datos actuales. Prueba otra fecha o un grupo más pequeño.</span></div>`;
    return;
  }
  noticeHost.innerHTML = `
    <div class="notice notice--warn">
      <span>
        Sin disponibilidad para esa selección. Alternativas cercanas:
        ${alts
          .map(
            (a) =>
              `<button class="btn btn--ghost btn--sm" type="button" data-alt="${a.fecha}|${a.hora}">${formatDateLong(a.fecha)} · ${a.hora} (${a.disponibles})</button>`,
          )
          .join(' ')}
      </span>
    </div>`;
  noticeHost.querySelectorAll('[data-alt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [f, h] = btn.dataset.alt.split('|');
      fechaInput.value = f;
      fillSlots();
      horaSelect.value = h;
      render();
    });
  });
}

function render() {
  const rutaId = rutaSelect.value;
  const fecha = fechaInput.value;
  const hora = horaSelect.value;
  const pax = paxInput.value;
  reservations = getReservations();

  const paxError = validatePassengers(pax, 30);
  setFieldError(paxInput, paxError);
  if (paxError || !fecha) {
    countEl.textContent = 'Completa fecha, horario y pasajeros.';
    contextEl.textContent = '';
    grid.innerHTML = '';
    noticeHost.innerHTML = '';
    return;
  }

  if (!isServiceDate(fecha)) {
    countEl.textContent = 'La fecha seleccionada no tiene servicio.';
    contextEl.textContent = 'Horarios ilustrativos: miércoles a domingo, dentro de los próximos 90 días.';
    grid.innerHTML = '';
    noticeHost.innerHTML = `
      <div class="notice notice--warn">
        <span>Esa fecha no está habilitada. Elige otra fecha de servicio para ver trajineras disponibles.</span>
      </div>`;
    renderAlternatives();
    return;
  }

  if (!hora) {
    countEl.textContent = 'Completa fecha, horario y pasajeros.';
    contextEl.textContent = '';
    grid.innerHTML = '';
    noticeHost.innerHTML = '';
    return;
  }

  noticeHost.innerHTML = '';
  const ruta = config.rutas.find((r) => r.id === rutaId);
  const disponibles = availableTrajineras(config, reservations, { fecha, hora, pasajeros: pax });
  countEl.textContent = `${disponibles.length} de ${config.trajineras.length} trajineras disponibles`;
  contextEl.textContent = `${ruta ? ruta.nombre : 'Ruta'} · ${formatDateLong(fecha)} · ${hora} · ${pax} pasajeros`;

  grid.innerHTML = config.trajineras
    .map((t) => serviceCard(t, rutaId, fecha, hora, pax))
    .join('');

  grid.querySelectorAll('[data-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const panel = document.getElementById(`details-${btn.dataset.toggle}`);
      const open = panel.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  if (!disponibles.length) renderAlternatives();
}

function syncQuery() {
  const params = new URLSearchParams({
    ruta: rutaSelect.value,
    fecha: fechaInput.value,
    hora: horaSelect.value,
    pasajeros: paxInput.value,
  });
  if (reserveLink) reserveLink.href = `reservar.html?${params.toString()}`;
}

fillRoutes();
fechaInput.value = nextServiceDate();
fechaInput.min = toISODate(new Date());
const requestedDate = getParam('fecha');
if (requestedDate) fechaInput.value = requestedDate;
fillSlots();
const requestedHour = getParam('hora');
if (requestedHour && [...horaSelect.options].some((o) => o.value === requestedHour)) {
  horaSelect.value = requestedHour;
}
const requestedPax = getParam('pasajeros');
if (requestedPax) paxInput.value = requestedPax;

form.addEventListener('submit', (event) => {
  event.preventDefault();
  render();
  syncQuery();
});

fechaInput.addEventListener('change', () => {
  fillSlots();
  render();
  syncQuery();
});

[rutaSelect, horaSelect, paxInput].forEach((control) => {
  control.addEventListener('change', () => {
    render();
    syncQuery();
  });
});

paxInput.addEventListener('input', () => {
  const error = validatePassengers(paxInput.value, 30);
  setFieldError(paxInput, error);
});

render();
syncQuery();

if (getParam('fecha') && !isServiceDate(getParam('fecha'))) {
  showToast('La fecha del enlace no está habilitada; ajusta la búsqueda.', 'warn');
}
