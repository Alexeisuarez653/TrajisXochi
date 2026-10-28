import {
  loadConfig,
  getRuta,
  getTrajinera,
  getTarifa,
  precioDesde,
} from '../core/data.js';
import { calcQuote, formatMXN } from '../core/pricing.js';
import {
  isServiceDate,
  getSlots,
  hasConflict,
  availableTrajineras,
  getAlternativeSlots,
  toISODate,
} from '../core/availability.js';
import { validatePassengers, validateContact } from '../core/validation.js';
import { createFolio } from '../core/folio.js';
import {
  getReservations,
  getReservation,
  addReservation,
  getProfile,
  getDraft,
  saveDraft,
  clearDraft,
  logNotification,
} from '../core/reservation-store.js';
import {
  escapeHTML,
  formatDateLong,
  formatDateShort,
  getParam,
  setFieldError,
  showToast,
  scrollToId,
} from '../ui.js';

const config = loadConfig();
const MAX_PASSENGERS = 30;
const MAX_LOOKAHEAD_DAYS = 90;
const DEMO_NOTE = config.meta.nota;

const STEP_TITLES = ['Ruta y fecha', 'Trajinera', 'Contacto', 'Confirmación'];

const state = {
  step: 1,
  rutaId: '',
  trajineraId: '',
  fecha: '',
  hora: '',
  pasajeros: '2',
  servicios: [],
  contacto: { nombre: '', telefono: '', correo: '' },
  condiciones: false,
  submitting: false,
};

let preferredTrajineraId = '';
let preferenceApplied = false;

const routeOptions = document.getElementById('route-options');
const fechaInput = document.getElementById('fecha');
const paxInput = document.getElementById('pasajeros');
const slotGrid = document.getElementById('slot-grid');
const slotNotices = document.getElementById('slot-notices');
const trajineraOptions = document.getElementById('trajinera-options');
const trajineraEmpty = document.getElementById('trajinera-empty');
const extrasSection = document.getElementById('extras-section');
const stepTwoQuote = document.getElementById('step-2-quote');
const reviewHost = document.getElementById('review-summary');
const asideHost = document.getElementById('aside-summary');
const wizardMessage = document.getElementById('wizard-message');
const stepAnnouncer = document.getElementById('step-announcer');
const nombreInput = document.getElementById('nombre');
const telefonoInput = document.getElementById('telefono');
const correoInput = document.getElementById('correo');
const condicionesInput = document.getElementById('condiciones');
const policiesNotice = document.getElementById('policies-notice');
const conditionsList = document.getElementById('conditions-list');
const confirmButton = document.getElementById('confirm-button');

const contactInputs = {
  nombre: nombreInput,
  telefono: telefonoInput,
  correo: correoInput,
};

function addDays(date, days) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function today() {
  return new Date();
}

function nextServiceDate(from = new Date()) {
  for (let i = 0; i <= MAX_LOOKAHEAD_DAYS; i += 1) {
    const iso = toISODate(addDays(from, i));
    if (isServiceDate(iso, { today: today(), config })) return iso;
  }
  return toISODate(from);
}

function upcomingServiceDates(fromIso, count = 3) {
  const base = fromIso ? new Date(`${fromIso}T12:00:00`) : new Date();
  const out = [];
  for (let i = 1; i <= MAX_LOOKAHEAD_DAYS && out.length < count; i += 1) {
    const iso = toISODate(addDays(base, i));
    if (isServiceDate(iso, { today: today(), config })) out.push(iso);
  }
  return out;
}

function isIsoDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function summaryLine(label, value) {
  return `<div class="summary__line"><span>${escapeHTML(label)}</span><span>${escapeHTML(value)}</span></div>`;
}

function totalLine(label, value) {
  return `<div class="summary__line summary__line--total"><span>${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong></div>`;
}

function setGroupError(id, message) {
  const element = document.getElementById(id);
  if (element) element.textContent = message || '';
}

function setWizardMessage(message, type = 'danger') {
  if (!wizardMessage) return;
  wizardMessage.innerHTML = message
    ? `<div class="notice notice--${type}"><span>${escapeHTML(message)}</span></div>`
    : '';
}

function currentQuote() {
  const trajinera = getTrajinera(state.trajineraId, config);
  if (!trajinera || !state.rutaId) return null;
  return calcQuote({
    trajinera,
    rutaId: state.rutaId,
    serviciosSeleccionados: state.servicios,
    config,
  });
}

function serviceIdsFor(trajinera) {
  if (!trajinera) return new Set();
  return new Set(trajinera.serviciosAdicionales.map((s) => s.id));
}

function pruneServices() {
  const trajinera = getTrajinera(state.trajineraId, config);
  if (!trajinera) {
    state.servicios = [];
    return;
  }
  const valid = serviceIdsFor(trajinera);
  state.servicios = state.servicios.filter((id) => valid.has(id));
}

function availableForSelection() {
  if (!state.fecha || !state.hora) return [];
  if (!isServiceDate(state.fecha, { today: today(), config })) return [];
  return availableTrajineras(config, getReservations(), {
    fecha: state.fecha,
    hora: state.hora,
    pasajeros: state.pasajeros,
  });
}

function clearSelectedTrajinera() {
  state.trajineraId = '';
  state.servicios = [];
}

function ensureSelectionIsValid() {
  if (!state.trajineraId) return;
  const disponibles = availableForSelection();
  if (!disponibles.some((t) => t.id === state.trajineraId)) clearSelectedTrajinera();
}

function syncContactFromInputs() {
  state.contacto = {
    nombre: nombreInput.value.trim(),
    telefono: telefonoInput.value.trim(),
    correo: correoInput.value.trim(),
  };
  state.condiciones = condicionesInput.checked;
}

function persistDraft() {
  saveDraft({
    rutaId: state.rutaId,
    trajineraId: state.trajineraId,
    fecha: state.fecha,
    hora: state.hora,
    pasajeros: state.pasajeros,
    servicios: [...state.servicios],
    contacto: { ...state.contacto },
    condiciones: state.condiciones,
  });
}

function hydrateDraft() {
  const draft = getDraft();
  if (!draft || typeof draft !== 'object') return;

  if (getRuta(draft.rutaId, config)) state.rutaId = draft.rutaId;

  if (!validatePassengers(draft.pasajeros, MAX_PASSENGERS)) {
    state.pasajeros = String(Number(draft.pasajeros));
  }

  if (isIsoDate(draft.fecha) && isServiceDate(draft.fecha, { today: today(), config })) {
    state.fecha = draft.fecha;
  }

  const slots = state.fecha ? getSlots(state.fecha, { today: today(), config }) : [];
  if (typeof draft.hora === 'string' && slots.some((slot) => slot.hora === draft.hora)) {
    state.hora = draft.hora;
  }

  if (Array.isArray(draft.servicios)) {
    state.servicios = draft.servicios.filter((id) => typeof id === 'string');
  }

  if (draft.contacto && typeof draft.contacto === 'object') {
    state.contacto = {
      nombre: typeof draft.contacto.nombre === 'string' ? draft.contacto.nombre : '',
      telefono: typeof draft.contacto.telefono === 'string' ? draft.contacto.telefono : '',
      correo: typeof draft.contacto.correo === 'string' ? draft.contacto.correo : '',
    };
  }

  state.condiciones = draft.condiciones === true;

  if (typeof draft.trajineraId === 'string' && state.fecha && state.hora) {
    const disponibles = availableTrajineras(config, getReservations(), {
      fecha: state.fecha,
      hora: state.hora,
      pasajeros: state.pasajeros,
    });
    if (disponibles.some((t) => t.id === draft.trajineraId)) {
      state.trajineraId = draft.trajineraId;
    }
  }
}

function applyQueryPrefill() {
  const routeParam = getParam('ruta');
  if (routeParam && getRuta(routeParam, config)) state.rutaId = routeParam;

  const dateParam = getParam('fecha');
  if (isIsoDate(dateParam)) state.fecha = dateParam;

  const paxParam = getParam('pasajeros');
  if (paxParam && !validatePassengers(paxParam, MAX_PASSENGERS)) {
    state.pasajeros = String(Number(paxParam));
  }

  const slots = state.fecha ? getSlots(state.fecha, { today: today(), config }) : [];
  const hourParam = getParam('hora');
  if (hourParam) {
    state.hora = slots.some((slot) => slot.hora === hourParam) ? hourParam : '';
  }

  const trajineraParam = getParam('trajinera');
  if (trajineraParam && getTrajinera(trajineraParam, config)) {
    preferredTrajineraId = trajineraParam;
    state.trajineraId = '';
  }
}

function applyProfileDefaults() {
  const profile = getProfile();
  if (!profile || typeof profile !== 'object') return;
  if (!state.contacto.nombre) {
    const name = profile.nombre || profile.nombreResponsable;
    if (typeof name === 'string') state.contacto.nombre = name;
  }
  if (!state.contacto.telefono && typeof profile.telefono === 'string') {
    state.contacto.telefono = profile.telefono;
  }
  if (!state.contacto.correo && typeof profile.correo === 'string') {
    state.contacto.correo = profile.correo;
  }
}

function syncInputs() {
  fechaInput.value = state.fecha;
  paxInput.value = state.pasajeros;
  nombreInput.value = state.contacto.nombre;
  telefonoInput.value = state.contacto.telefono;
  correoInput.value = state.contacto.correo;
  condicionesInput.checked = state.condiciones;
}

function routeCard(ruta) {
  const desde = precioDesde(config, ruta.id);
  const selected = state.rutaId === ruta.id ? ' checked' : '';
  return `
    <label class="option">
      <input type="radio" name="ruta" value="${escapeHTML(ruta.id)}"${selected}>
      <span class="option__body">
        <img src="${escapeHTML(ruta.imagen)}" alt="Ilustración de la ruta ${escapeHTML(ruta.nombre)}">
        <span class="option__title">${escapeHTML(ruta.nombre)}</span>
        <span class="option__meta">${escapeHTML(ruta.concepto)}</span>
        <span class="option__meta">Duración: ${escapeHTML(String(ruta.duracionMin))} minutos · desde ${escapeHTML(formatMXN(desde))} por recorrido</span>
        <span class="price">${escapeHTML(formatMXN(desde))} <small>desde · por recorrido</small></span>
        <span class="tiny muted">Precio ilustrativo; el total se calcula con la trajinera elegida.</span>
      </span>
    </label>`;
}

function renderRoutes() {
  routeOptions.innerHTML = config.rutas.map(routeCard).join('');
}

function renderSlots() {
  const slots = state.fecha ? getSlots(state.fecha, { today: today(), config }) : [];

  if (!slots.length) {
    state.hora = '';
    slotGrid.innerHTML = '';
    const nextDates = upcomingServiceDates(state.fecha, 3);
    const buttons = nextDates
      .map(
        (iso) =>
          `<button class="btn btn--ghost btn--sm" type="button" data-next-date="${escapeHTML(iso)}">${escapeHTML(formatDateShort(iso))}</button>`,
      )
      .join(' ');
    slotNotices.innerHTML = `
      <div class="notice notice--warn">
        <div>
          <p>La fecha seleccionada no tiene servicio. Elige una fecha habilitada para ver horarios.</p>
          ${buttons ? `<div class="btn-row">${buttons}</div>` : '<p class="small">No hay fechas alternativas dentro de los próximos 90 días.</p>'}
        </div>
      </div>`;
    return;
  }

  if (state.hora && !slots.some((slot) => slot.hora === state.hora)) state.hora = '';
  slotNotices.innerHTML = '';
  slotGrid.innerHTML = slots
    .map((slot) => {
      const checked = state.hora === slot.hora ? ' checked' : '';
      return `<label class="slot">
        <input type="radio" name="hora" value="${escapeHTML(slot.hora)}"${checked}>
        <span>${escapeHTML(slot.etiqueta)}</span>
      </label>`;
    })
    .join('');
}

function trajineraCard(trajinera) {
  const price = formatMXN(getTarifa(trajinera, state.rutaId));
  const selected = state.trajineraId === trajinera.id ? ' checked' : '';
  const included = trajinera.serviciosIncluidos
    .map((service) => `<span class="chip">${escapeHTML(service)}</span>`)
    .join('');
  return `
    <label class="option">
      <input type="radio" name="trajinera" value="${escapeHTML(trajinera.id)}"${selected}>
      <img class="option__thumb" src="${escapeHTML(trajinera.imagen)}" alt="Ilustración de la trajinera ${escapeHTML(trajinera.nombre)}">
      <span class="option__body">
        <span class="option__title">${escapeHTML(trajinera.nombre)}</span>
        <span class="option__meta">Capacidad máxima: ${escapeHTML(String(trajinera.capacidadMaxima))} personas</span>
        <span class="price">${escapeHTML(price)} <small>por recorrido</small></span>
        <span class="chips">${included}</span>
        <span class="option__meta">Accesibilidad: ${escapeHTML(trajinera.accesibilidad)}</span>
      </span>
    </label>`;
}

function renderTrajineraEmpty(disponibles) {
  const pax = escapeHTML(state.pasajeros);
  const alts = getAlternativeSlots(config, getReservations(), {
    fecha: state.fecha,
    hora: state.hora,
    pasajeros: state.pasajeros,
    max: 4,
  });
  const altButtons = alts
    .map(
      (alt) =>
        `<button class="btn btn--ghost btn--sm" type="button" data-alt-fecha="${escapeHTML(alt.fecha)}" data-alt-hora="${escapeHTML(alt.hora)}">${escapeHTML(formatDateLong(alt.fecha))} · ${escapeHTML(alt.hora)} (${escapeHTML(String(alt.disponibles))} disponibles)</button>`,
    )
    .join(' ');

  if (!state.fecha || !state.hora) {
    trajineraEmpty.innerHTML = `
      <div class="empty-state">
        <img src="assets/img/empty-ofrenda.svg" alt="">
        <h3>Falta fecha u horario</h3>
        <p>Vuelve al paso 1 para elegir una fecha de servicio y un horario.</p>
        <button class="btn btn--ghost" type="button" data-alt-back="1">Volver al paso 1</button>
      </div>`;
    return;
  }

  if (!isServiceDate(state.fecha, { today: today(), config })) {
    trajineraEmpty.innerHTML = `
      <div class="empty-state">
        <img src="assets/img/empty-ofrenda.svg" alt="">
        <h3>Fecha sin servicio</h3>
        <p>La fecha elegida dejó de estar habilitada. Selecciona otra fecha de servicio.</p>
        <button class="btn btn--ghost" type="button" data-alt-back="1">Volver al paso 1</button>
      </div>`;
    return;
  }

  const reason = disponibles.length === 0
    ? 'No hay embarcaciones con capacidad suficiente o libres en ese horario.'
    : 'La trajinera elegida ya no está disponible.';
  trajineraEmpty.innerHTML = `
    <div class="empty-state">
      <img src="assets/img/empty-ofrenda.svg" alt="">
      <h3>Sin trajinera disponible</h3>
      <p>${escapeHTML(reason)} Grupo de ${pax} pasajeros para ${escapeHTML(formatDateLong(state.fecha))} a las ${escapeHTML(state.hora)}.</p>
      ${altButtons ? `<div class="btn-row">${altButtons}</div>` : '<p class="small muted">No hay alternativas cercanas con esos datos.</p>'}
      <button class="btn btn--ghost" type="button" data-alt-back="1">Volver al paso 1</button>
    </div>`;
}

function renderTrajineras() {
  const disponibles = availableForSelection();

  if (
    !preferenceApplied &&
    !state.trajineraId &&
    preferredTrajineraId &&
    state.fecha &&
    state.hora &&
    disponibles.some((t) => t.id === preferredTrajineraId)
  ) {
    state.trajineraId = preferredTrajineraId;
    preferenceApplied = true;
  }

  if (state.trajineraId && !disponibles.some((t) => t.id === state.trajineraId)) {
    clearSelectedTrajinera();
  }

  pruneServices();

  if (!disponibles.length) {
    trajineraOptions.innerHTML = '';
    renderTrajineraEmpty(disponibles);
    return;
  }

  trajineraEmpty.innerHTML = '';
  trajineraOptions.innerHTML = disponibles.map(trajineraCard).join('');
}

function renderExtras() {
  const trajinera = getTrajinera(state.trajineraId, config);
  if (!trajinera) {
    extrasSection.innerHTML = '';
    return;
  }

  const options = trajinera.serviciosAdicionales
    .map((servicio) => {
      const checked = state.servicios.includes(servicio.id) ? ' checked' : '';
      return `
        <label class="option">
          <input type="checkbox" name="servicio" value="${escapeHTML(servicio.id)}"${checked}>
          <span class="option__body">
            <span class="option__title">${escapeHTML(servicio.nombre)} · ${escapeHTML(formatMXN(servicio.costo))}</span>
            <span class="option__meta">${escapeHTML(servicio.detalle)}</span>
          </span>
        </label>`;
    })
    .join('');

  extrasSection.innerHTML = `
    <div class="card card--flat">
      <h3>Servicios adicionales</h3>
      <p class="small muted">Opcionales. El costo se suma al total y se muestra en la cotización.</p>
      <div class="option-grid">${options}</div>
      <p class="tiny muted">${escapeHTML(DEMO_NOTE)}</p>
    </div>`;
}

function quoteSummary(quote) {
  return [
    summaryLine('Tarifa base', formatMXN(quote.tarifaBase)),
    ...quote.servicios.map((servicio) => summaryLine(servicio.nombre, formatMXN(servicio.costo))),
    summaryLine('Subtotal', formatMXN(quote.subtotal)),
    summaryLine(`Anticipo (${quote.anticipoPct}%)`, formatMXN(quote.anticipo)),
    summaryLine('Saldo', formatMXN(quote.saldo)),
    totalLine('Total', formatMXN(quote.total)),
  ].join('');
}

function renderStepTwoQuote() {
  const quote = currentQuote();
  if (!quote) {
    stepTwoQuote.innerHTML = '<p class="muted">Selecciona una trajinera para ver la cotización.</p>';
    return;
  }
  stepTwoQuote.innerHTML = `${quoteSummary(quote)}<p class="tiny muted">${escapeHTML(DEMO_NOTE)}</p>`;
}

function renderStepTwo() {
  renderTrajineras();
  renderExtras();
  renderStepTwoQuote();
}

function renderAside() {
  const ruta = getRuta(state.rutaId, config);
  const trajinera = getTrajinera(state.trajineraId, config);
  const quote = currentQuote();

  let thumb;
  if (trajinera) {
    thumb = `<img src="${escapeHTML(trajinera.imagen)}" alt="Ilustración de la trajinera ${escapeHTML(trajinera.nombre)}">`;
  } else if (ruta) {
    thumb = `<img src="${escapeHTML(ruta.imagen)}" alt="Ilustración de la ruta ${escapeHTML(ruta.nombre)}">`;
  } else {
    thumb = '<div class="summary-thumb-empty">Aún no eliges ruta ni trajinera</div>';
  }

  const lines = [
    summaryLine('Ruta', ruta ? ruta.nombre : 'Por elegir'),
    summaryLine('Trajinera', trajinera ? trajinera.nombre : 'Por elegir'),
    summaryLine('Fecha', state.fecha ? formatDateLong(state.fecha) : 'Por elegir'),
    summaryLine('Horario', state.hora || 'Por elegir'),
    summaryLine('Pasajeros', state.pasajeros || 'Por definir'),
  ];

  if (quote) {
    lines.push(summaryLine('Tarifa base', formatMXN(quote.tarifaBase)));
    quote.servicios.forEach((servicio) => {
      lines.push(summaryLine(servicio.nombre, formatMXN(servicio.costo)));
    });
    lines.push(summaryLine('Subtotal', formatMXN(quote.subtotal)));
    lines.push(summaryLine(`Anticipo (${quote.anticipoPct}%)`, formatMXN(quote.anticipo)));
    lines.push(summaryLine('Saldo', formatMXN(quote.saldo)));
    lines.push(totalLine('Total', formatMXN(quote.total)));
  } else if (ruta) {
    lines.push(summaryLine('Desde', formatMXN(precioDesde(config, ruta.id))));
  }

  const emptyHint = !ruta && !trajinera
    ? '<p class="small muted">Elige una ruta para ver la tarifa y el desglose.</p>'
    : '';

  asideHost.innerHTML = `
    <p class="eyebrow">Tu selección</p>
    <h2 class="card__title">Resumen</h2>
    ${thumb}
    <div class="summary">${lines.join('')}</div>
    ${emptyHint}
    <p class="tiny muted">${escapeHTML(DEMO_NOTE)}</p>`;
}

function renderReview() {
  const ruta = getRuta(state.rutaId, config);
  const trajinera = getTrajinera(state.trajineraId, config);
  const quote = currentQuote();

  if (!ruta || !trajinera || !quote) {
    reviewHost.innerHTML = `
      <div class="empty-state">
        <img src="assets/img/empty-ofrenda.svg" alt="">
        <h3>Faltan datos de la reservación</h3>
        <p>Completa ruta, fecha, horario y trajinera antes de confirmar.</p>
        <button class="btn btn--ghost" type="button" data-alt-back="1">Volver al paso 1</button>
      </div>`;
    return;
  }

  const services = quote.servicios.length
    ? `<ul class="service-list service-list--extra">${quote.servicios
        .map((servicio) => `<li>${escapeHTML(servicio.nombre)} · ${escapeHTML(formatMXN(servicio.costo))}</li>`)
        .join('')}</ul>`
    : '<p class="small muted">Sin servicios adicionales.</p>';

  reviewHost.innerHTML = `
    <div class="card">
      <h3>Resumen de la reservación</h3>
      <div class="summary">
        ${summaryLine('Ruta', ruta.nombre)}
        ${summaryLine('Trajinera', trajinera.nombre)}
        ${summaryLine('Fecha', formatDateLong(state.fecha))}
        ${summaryLine('Horario', state.hora)}
        ${summaryLine('Pasajeros', state.pasajeros)}
        ${summaryLine('Duración', `${ruta.duracionMin} minutos`)}
      </div>
      <h4>Servicios adicionales</h4>
      ${services}
      <h4>Desglose del costo</h4>
      <div class="summary">${quoteSummary(quote)}</div>
      <p class="price">${escapeHTML(formatMXN(quote.total))} <small>total ilustrativo por recorrido</small></p>
      <p class="tiny muted">${escapeHTML(DEMO_NOTE)}</p>
    </div>

    <div class="card card--flat">
      <h3>Datos de contacto</h3>
      <div class="summary">
        ${summaryLine('Nombre', state.contacto.nombre)}
        ${summaryLine('Teléfono', state.contacto.telefono)}
        ${summaryLine('Correo', state.contacto.correo)}
      </div>
    </div>

    <div class="card card--flat">
      <h3>Condiciones de cancelación y modificación</h3>
      <ul class="service-list">
        ${[...config.politicas.cancelacion, ...config.politicas.modificacion]
          .map((item) => `<li>${escapeHTML(item)}</li>`)
          .join('')}
      </ul>
      <a class="text-link" href="privacidad.html">Consultar el aviso de privacidad</a>
    </div>

    <div class="notice notice--info">
      <span>${escapeHTML(config.politicas.pago)}</span>
    </div>`;
}

function renderStepper() {
  for (let step = 1; step <= STEP_TITLES.length; step += 1) {
    const item = document.getElementById(`stepper-${step}`);
    if (!item) continue;
    item.classList.toggle('is-active', step === state.step);
    item.classList.toggle('is-done', step < state.step);
    if (step === state.step) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
  }
}

function showStep(step) {
  for (let index = 1; index <= STEP_TITLES.length; index += 1) {
    const panel = document.getElementById(`step-${index}`);
    if (!panel) continue;
    const active = index === step;
    panel.classList.toggle('is-active', active);
    if (active) panel.removeAttribute('aria-hidden');
    else panel.setAttribute('aria-hidden', 'true');
  }
  renderStepper();
  if (stepAnnouncer) {
    stepAnnouncer.textContent = `Paso ${step} de ${STEP_TITLES.length}: ${STEP_TITLES[step - 1]}`;
  }
}

function renderAll() {
  renderRoutes();
  renderSlots();
  renderStepTwo();
  renderReview();
  renderAside();
}

function goToStep(step) {
  syncContactFromInputs();
  persistDraft();
  state.step = step;
  setWizardMessage('');
  clearInlineErrors();
  renderAll();
  showStep(step);
  scrollToId('wizard');
}

function clearInlineErrors() {
  ['ruta-error', 'hora-error', 'trajinera-error'].forEach((id) => setGroupError(id, ''));
  setFieldError(fechaInput, '');
  setFieldError(paxInput, '');
  Object.values(contactInputs).forEach((input) => setFieldError(input, ''));
  setFieldError(condicionesInput, '');
}

function focusFirst(selector) {
  const element = document.querySelector(selector);
  if (element && typeof element.focus === 'function') element.focus();
}

function validateStepOne() {
  state.fecha = fechaInput.value;
  state.pasajeros = paxInput.value.trim();
  clearInlineErrors();
  let valid = true;

  if (!getRuta(state.rutaId, config)) {
    setGroupError('ruta-error', 'Selecciona una ruta temática.');
    valid = false;
  }

  if (!state.fecha) {
    setFieldError(fechaInput, 'Selecciona una fecha de servicio.');
    valid = false;
  } else if (!isServiceDate(state.fecha, { today: today(), config })) {
    setFieldError(fechaInput, 'Esa fecha no está habilitada. Elige una fecha de servicio o una alternativa.');
    valid = false;
  }

  const slots = state.fecha ? getSlots(state.fecha, { today: today(), config }) : [];
  if (!slots.length) {
    setGroupError('hora-error', 'Primero elige una fecha de servicio para ver horarios.');
    valid = false;
  } else if (!state.hora || !slots.some((slot) => slot.hora === state.hora)) {
    setGroupError('hora-error', 'Selecciona un horario disponible.');
    valid = false;
  }

  const paxError = validatePassengers(state.pasajeros, MAX_PASSENGERS);
  if (paxError) {
    setFieldError(paxInput, paxError);
    valid = false;
  }

  if (!valid) {
    setWizardMessage('Revisa los campos marcados para continuar.');
    if (!getRuta(state.rutaId, config)) focusFirst('#route-options input');
    else if (!state.fecha || !isServiceDate(state.fecha, { today: today(), config })) fechaInput.focus();
    else if (!state.hora) focusFirst('#slot-grid input');
    else paxInput.focus();
    return false;
  }

  return true;
}

function validateStepTwo() {
  setGroupError('trajinera-error', '');
  const disponibles = availableForSelection();
  const selected = disponibles.find((trajinera) => trajinera.id === state.trajineraId);

  if (!selected) {
    clearSelectedTrajinera();
    renderStepTwo();
    renderAside();
    setGroupError('trajinera-error', disponibles.length
      ? 'Selecciona una trajinera disponible.'
      : 'No hay trajineras disponibles para esa selección.');
    setWizardMessage('Elige una trajinera disponible o cambia fecha, horario o pasajeros.');
    focusFirst('#trajinera-options input');
    return false;
  }

  return true;
}

function validateStepThree() {
  syncContactFromInputs();
  const errors = validateContact(state.contacto);
  Object.entries(contactInputs).forEach(([field, input]) => {
    setFieldError(input, errors[field] || '');
  });

  if (!state.condiciones) {
    setFieldError(condicionesInput, 'Debes aceptar las condiciones y el aviso de privacidad.');
  } else {
    setFieldError(condicionesInput, '');
  }

  if (Object.keys(errors).length || !state.condiciones) {
    setWizardMessage('Revisa los datos de contacto y acepta las condiciones.');
    const firstField = Object.keys(contactInputs).find((field) => errors[field]);
    if (firstField) contactInputs[firstField].focus();
    else condicionesInput.focus();
    return false;
  }

  return true;
}

function showConfirmationError(message, step) {
  state.submitting = false;
  if (confirmButton) confirmButton.disabled = false;
  goToStep(step);
  setWizardMessage(message);
}

function confirmReservation() {
  if (state.submitting) return;
  syncContactFromInputs();

  const ruta = getRuta(state.rutaId, config);
  if (!ruta) {
    showConfirmationError('La ruta elegida ya no está disponible. Vuelve a seleccionarla.', 1);
    return;
  }

  if (!isServiceDate(state.fecha, { today: today(), config })) {
    showConfirmationError('La fecha ya no está habilitada. Elige una fecha de servicio.', 1);
    return;
  }

  const slots = getSlots(state.fecha, { today: today(), config });
  if (!state.hora || !slots.some((slot) => slot.hora === state.hora)) {
    showConfirmationError('El horario ya no está disponible. Elige otro horario.', 1);
    return;
  }

  const pax = Number(state.pasajeros);
  const trajinera = getTrajinera(state.trajineraId, config);
  if (!trajinera) {
    showConfirmationError('La trajinera elegida ya no está disponible. Elige otra.', 2);
    return;
  }

  if (trajinera.capacidadMaxima < pax) {
    showConfirmationError(`La trajinera admite como máximo ${trajinera.capacidadMaxima} pasajeros. Elige otra embarcación.`, 2);
    return;
  }

  const reservations = getReservations();
  if (hasConflict(reservations, { trajineraId: trajinera.id, fecha: state.fecha, hora: state.hora })) {
    showConfirmationError('Otra reservación ocupó esa trajinera en el mismo horario. Elige otra embarcación u horario.', 2);
    return;
  }

  const contactErrors = validateContact(state.contacto);
  if (Object.keys(contactErrors).length) {
    showConfirmationError('Revisa los datos de contacto antes de confirmar.', 3);
    return;
  }

  if (!state.condiciones) {
    showConfirmationError('Debes aceptar las condiciones y el aviso de privacidad.', 3);
    return;
  }

  state.submitting = true;
  if (confirmButton) confirmButton.disabled = true;
  const backButton = document.getElementById('step-4-back');
  if (backButton) backButton.disabled = true;

  try {
    const quote = calcQuote({
      trajinera,
      rutaId: ruta.id,
      serviciosSeleccionados: state.servicios,
      config,
    });
    const folio = createFolio(getReservations().map((reservation) => reservation.folio));
    const reservation = {
      folio,
      nombreResponsable: state.contacto.nombre,
      telefono: state.contacto.telefono,
      correo: state.contacto.correo,
      rutaId: ruta.id,
      rutaNombre: ruta.nombre,
      trajineraId: trajinera.id,
      trajineraNombre: trajinera.nombre,
      fecha: state.fecha,
      hora: state.hora,
      duracionMin: ruta.duracionMin,
      numeroPasajeros: pax,
      serviciosSeleccionados: [...state.servicios],
      desglose: quote,
      tarifaBase: quote.tarifaBase,
      total: quote.total,
      anticipo: quote.anticipo,
      estado: 'confirmada',
      estadoPago: 'pendiente_verificacion',
      reembolsoPct: null,
      fechaCreacion: new Date().toISOString(),
      condicionesAceptadas: true,
      notaDemostracion: 'Reservación de demostración sin base de datos; no garantiza un lugar real.',
    };

    addReservation(reservation);
    if (!getReservation(folio)) throw new Error('No se pudo guardar la reservación.');
    logNotification(reservation, 'confirmacion');
    clearDraft();
    window.location.href = `confirmacion.html?folio=${encodeURIComponent(folio)}`;
  } catch (error) {
    state.submitting = false;
    if (confirmButton) confirmButton.disabled = false;
    if (backButton) backButton.disabled = false;
    setWizardMessage('No fue posible guardar la reservación en este navegador. Intenta de nuevo.');
  }
}

function setupPolicies() {
  policiesNotice.innerHTML = `
    <div>
      <strong>Políticas comunicadas antes de reservar</strong>
      <ul class="service-list">
        ${config.politicas.cancelacion.map((item) => `<li>${escapeHTML(item)}</li>`).join('')}
        ${config.politicas.modificacion.map((item) => `<li>${escapeHTML(item)}</li>`).join('')}
      </ul>
      <a class="text-link" href="privacidad.html">Aviso de privacidad</a>
    </div>`;
  conditionsList.innerHTML = `
    <li>El folio es de demostración y no garantiza un lugar real.</li>
    <li>Los datos se guardan únicamente en este navegador.</li>
    <li>No se procesan pagos reales; el anticipo es informativo.</li>`;
}

function bindEvents() {
  routeOptions.addEventListener('change', (event) => {
    const input = event.target.closest('input[name="ruta"]');
    if (!input) return;
    state.rutaId = input.value;
    setGroupError('ruta-error', '');
    persistDraft();
    renderStepTwo();
    renderReview();
    renderAside();
  });

  fechaInput.addEventListener('change', () => {
    state.fecha = fechaInput.value;
    state.hora = '';
    clearSelectedTrajinera();
    setFieldError(fechaInput, '');
    setGroupError('hora-error', '');
    persistDraft();
    renderSlots();
    renderStepTwo();
    renderReview();
    renderAside();
  });

  paxInput.addEventListener('input', () => {
    state.pasajeros = paxInput.value.trim();
    const error = validatePassengers(state.pasajeros, MAX_PASSENGERS);
    setFieldError(paxInput, error);
    if (!error) {
      ensureSelectionIsValid();
      renderAside();
    }
  });

  paxInput.addEventListener('change', () => {
    state.pasajeros = paxInput.value.trim();
    if (!validatePassengers(state.pasajeros, MAX_PASSENGERS)) {
      ensureSelectionIsValid();
      persistDraft();
      renderStepTwo();
      renderReview();
      renderAside();
    }
  });

  slotGrid.addEventListener('change', (event) => {
    const input = event.target.closest('input[name="hora"]');
    if (!input) return;
    state.hora = input.value;
    setGroupError('hora-error', '');
    ensureSelectionIsValid();
    persistDraft();
    renderStepTwo();
    renderReview();
    renderAside();
  });

  slotNotices.addEventListener('click', (event) => {
    const button = event.target.closest('[data-next-date]');
    if (!button) return;
    state.fecha = button.dataset.nextDate;
    state.hora = '';
    clearSelectedTrajinera();
    setFieldError(fechaInput, '');
    setGroupError('hora-error', '');
    syncInputs();
    persistDraft();
    renderSlots();
    renderStepTwo();
    renderReview();
    renderAside();
  });

  trajineraOptions.addEventListener('change', (event) => {
    const input = event.target.closest('input[name="trajinera"]');
    if (!input) return;
    state.trajineraId = input.value;
    pruneServices();
    setGroupError('trajinera-error', '');
    persistDraft();
    renderExtras();
    renderStepTwoQuote();
    renderReview();
    renderAside();
  });

  extrasSection.addEventListener('change', (event) => {
    const input = event.target.closest('input[name="servicio"]');
    if (!input) return;
    if (input.checked) {
      if (!state.servicios.includes(input.value)) state.servicios.push(input.value);
    } else {
      state.servicios = state.servicios.filter((id) => id !== input.value);
    }
    persistDraft();
    renderStepTwoQuote();
    renderReview();
    renderAside();
  });

  trajineraEmpty.addEventListener('click', (event) => {
    const back = event.target.closest('[data-alt-back]');
    if (back) {
      goToStep(1);
      return;
    }
    const alt = event.target.closest('[data-alt-fecha]');
    if (!alt) return;
    state.fecha = alt.dataset.altFecha;
    state.hora = alt.dataset.altHora;
    clearSelectedTrajinera();
    syncInputs();
    setFieldError(fechaInput, '');
    setGroupError('hora-error', '');
    setGroupError('trajinera-error', '');
    persistDraft();
    renderSlots();
    renderStepTwo();
    renderReview();
    renderAside();
    setWizardMessage('Actualizamos la fecha y el horario. Revisa las trajineras disponibles.', 'info');
  });

  reviewHost.addEventListener('click', (event) => {
    if (event.target.closest('[data-alt-back]')) goToStep(1);
  });

  document.getElementById('step-1-next').addEventListener('click', () => {
    if (!validateStepOne()) return;
    goToStep(2);
  });

  document.getElementById('step-2-back').addEventListener('click', () => goToStep(1));
  document.getElementById('step-2-next').addEventListener('click', () => {
    if (!validateStepTwo()) return;
    goToStep(3);
  });

  document.getElementById('step-3-back').addEventListener('click', () => goToStep(2));
  document.getElementById('step-3-next').addEventListener('click', () => {
    if (!validateStepThree()) return;
    goToStep(4);
  });

  document.getElementById('step-4-back').addEventListener('click', () => goToStep(3));

  if (confirmButton) confirmButton.addEventListener('click', confirmReservation);
}

function init() {
  const todayIso = toISODate(today());
  fechaInput.min = todayIso;
  fechaInput.max = toISODate(addDays(today(), MAX_LOOKAHEAD_DAYS));

  hydrateDraft();
  applyQueryPrefill();
  applyProfileDefaults();

  if (!state.fecha) state.fecha = nextServiceDate();
  if (state.fecha && !isServiceDate(state.fecha, { today: today(), config })) state.hora = '';

  syncInputs();
  setupPolicies();
  bindEvents();
  renderAll();
  showStep(1);

  const requestedDate = getParam('fecha');
  if (requestedDate && !isServiceDate(requestedDate, { today: today(), config })) {
    showToast('La fecha del enlace no está habilitada; elige una fecha de servicio.', 'warn');
  }
}

init();
