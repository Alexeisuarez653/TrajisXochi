import { loadConfig } from '../core/data.js';
import { formatMXN } from '../core/pricing.js';
import {
  getSlots,
  isServiceDate,
  hasConflict,
  getAlternativeSlots,
  toISODate,
} from '../core/availability.js';
import {
  canCancel,
  canModify,
  cancelReservation,
  applyModification,
  reservationStatusLabel,
  paymentStatusLabel,
} from '../core/reservations.js';
import {
  getReservations,
  replaceReservations,
  getNotifications,
} from '../core/reservation-store.js';
import {
  escapeHTML,
  formatDateLong,
  formatDateShort,
  showToast,
} from '../ui.js';

const config = loadConfig();
const listEl = document.getElementById('reservations-list');
const countEl = document.getElementById('filter-count');
const policyHost = document.getElementById('policy-notice');
const notificationsHost = document.getElementById('notifications-list');
const filterButtons = [...document.querySelectorAll('#reservation-filters [data-filter]')];

const FILTER_LABELS = {
  todas: 'todas',
  confirmadas: 'confirmadas',
  canceladas: 'canceladas',
};

const NOTIFICATION_KIND_LABELS = {
  confirmacion: 'Confirmación',
  recordatorio: 'Recordatorio',
};

let activeFilter = 'todas';

function safeId(value) {
  return String(value ?? '').replace(/[^a-zA-Z0-9_-]/g, '-');
}

function isCancelled(reservation) {
  return reservation?.estado === 'cancelada';
}

function sortNewestFirst(list) {
  return [...list].sort((a, b) => {
    const timeA = Date.parse(a?.fechaCreacion || '') || 0;
    const timeB = Date.parse(b?.fechaCreacion || '') || 0;
    return timeB - timeA;
  });
}

function matchesFilter(reservation, filter) {
  if (filter === 'canceladas') return isCancelled(reservation);
  if (filter === 'confirmadas') return !isCancelled(reservation);
  return true;
}

function findReservation(folio) {
  return getReservations().find((reservation) => reservation.folio === folio) || null;
}

function moneyOrPending(value) {
  return value === undefined || value === null ? 'Por confirmar' : formatMXN(value);
}

function routeName(reservation) {
  const ruta = config.rutas.find((item) => item.id === reservation.rutaId);
  return reservation.rutaNombre || ruta?.nombre || 'Por confirmar';
}

function trajineraName(reservation) {
  const trajinera = config.trajineras.find((item) => item.id === reservation.trajineraId);
  return reservation.trajineraNombre || trajinera?.nombre || 'Por confirmar';
}

function formatNotificationDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value || 'Fecha no disponible');
  return date.toLocaleString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function buildSlotOptions(reservation, iso, selectedHora, now = new Date()) {
  const slots = getSlots(iso, { today: now, config });
  if (!slots.length) {
    const html = '<option value="">Sin servicio</option>';
    return { html, empty: true };
  }
  const reservations = getReservations();
  const html = slots
    .map((slot) => {
      const occupied = hasConflict(reservations, {
        trajineraId: reservation.trajineraId,
        fecha: iso,
        hora: slot.hora,
        ignoreFolio: reservation.folio,
      });
      const label = occupied ? `${slot.etiqueta} · ocupado` : slot.etiqueta;
      const selected = slot.hora === selectedHora ? ' selected' : '';
      return `<option value="${escapeHTML(slot.hora)}"${selected}>${escapeHTML(label)}</option>`;
    })
    .join('');
  return { html, empty: false };
}

function modifyPanelMarkup(reservation, now) {
  const folio = String(reservation.folio);
  const id = safeId(folio);
  const slots = buildSlotOptions(reservation, reservation.fecha, reservation.hora, now);

  return `
    <div class="modify-panel" id="modify-${id}" role="group" aria-label="Modificar la reservación ${escapeHTML(folio)}">
      <div class="form-grid form-grid--2">
        <div class="field">
          <label for="mod-fecha-${id}">Nueva fecha</label>
          <input class="input" type="date" id="mod-fecha-${id}" data-field="fecha" min="${toISODate(now)}" value="${escapeHTML(reservation.fecha || '')}" aria-describedby="mod-fecha-hint-${id} mod-error-${id}">
          <p class="hint" id="mod-fecha-hint-${id}">Miércoles a domingo, dentro de los próximos 90 días.</p>
        </div>
        <div class="field">
          <label for="mod-hora-${id}">Nuevo horario</label>
          <select class="select" id="mod-hora-${id}" data-field="hora" aria-describedby="mod-error-${id}"${slots.empty ? ' disabled' : ''}>
            ${slots.html}
          </select>
        </div>
      </div>
      <p class="error" id="mod-error-${id}" role="alert"></p>
      <div class="stack stack--sm" data-role="alternatives"></div>
      <p class="tiny muted">
        Los pasajeros y la capacidad no cambian con este ajuste. Solo se permite un cambio por
        reservación en esta demostración.
      </p>
      <div class="btn-row">
        <button class="btn btn--primary btn--sm" type="button" data-action="save-modify" data-folio="${escapeHTML(folio)}">Guardar cambio</button>
        <button class="btn btn--ghost btn--sm" type="button" data-action="close-modify" data-folio="${escapeHTML(folio)}">Cerrar</button>
      </div>
    </div>`;
}

function reservationItemMarkup(reservation, now) {
  const folio = String(reservation.folio);
  const id = safeId(folio);
  const cancelled = isCancelled(reservation);
  const statusClass = cancelled ? 'badge badge--danger' : 'badge badge--ok';
  const paymentClass = reservation.estadoPago === 'pendiente_verificacion' ? 'badge badge--warn' : 'badge';
  const refundPct = reservation.reembolsoPct;
  const showRefund = cancelled && refundPct !== null && refundPct !== undefined && Number.isFinite(Number(refundPct));
  const passengers = Number(reservation.numeroPasajeros) || 0;
  const confirmHref = `confirmacion.html?folio=${encodeURIComponent(folio)}`;

  return `
    <article class="reservation-item" data-folio="${escapeHTML(folio)}">
      <div>
        <div class="reservation-item__head">
          <span class="reservation-item__folio">${escapeHTML(folio)}</span>
          <span class="${statusClass}">${escapeHTML(reservationStatusLabel(reservation))}</span>
          <span class="${paymentClass}">${escapeHTML(paymentStatusLabel(reservation))}</span>
          ${showRefund ? `<span class="badge badge--info">Reembolso simulado: ${Number(refundPct)}%</span>` : ''}
        </div>
        <div class="reservation-item__meta">
          <span><span class="tiny muted">Ruta:</span> ${escapeHTML(routeName(reservation))}</span>
          <span><span class="tiny muted">Trajinera:</span> ${escapeHTML(trajineraName(reservation))}</span>
          <span><span class="tiny muted">Fecha:</span> ${escapeHTML(formatDateLong(reservation.fecha))}</span>
          <span><span class="tiny muted">Horario:</span> ${escapeHTML(reservation.hora || 'Por confirmar')} h</span>
          <span><span class="tiny muted">Pasajeros:</span> ${passengers}</span>
          <span><span class="tiny muted">Total:</span> ${escapeHTML(moneyOrPending(reservation.total ?? reservation.desglose?.total))}</span>
          <span><span class="tiny muted">Anticipo:</span> ${escapeHTML(moneyOrPending(reservation.anticipo ?? reservation.desglose?.anticipo))}</span>
        </div>
        ${modifyPanelMarkup(reservation, now)}
      </div>
      <div class="reservation-item__actions">
        <a class="btn btn--secondary btn--sm" href="${confirmHref}">Ver comprobante</a>
        <button class="btn btn--ghost btn--sm" type="button" data-action="modify" data-folio="${escapeHTML(folio)}" aria-expanded="false" aria-controls="modify-${id}">Modificar</button>
        <button class="btn btn--danger btn--sm" type="button" data-action="cancel" data-folio="${escapeHTML(folio)}">Cancelar</button>
      </div>
    </article>`;
}

function emptyStateMarkup({ filtered }) {
  if (filtered) {
    return `
      <div class="empty-state">
        <h3>No hay reservaciones con este filtro</h3>
        <p>Cambia el filtro para consultar las reservaciones guardadas en este navegador.</p>
        <button class="btn btn--secondary btn--sm" type="button" data-action="reset-filter">Ver todas</button>
      </div>`;
  }
  return `
    <div class="empty-state">
      <img src="assets/img/empty-ofrenda.svg" alt="" aria-hidden="true">
      <h3>Aún no hay reservaciones guardadas</h3>
      <p>
        Las reservaciones de demostración viven solo en este navegador. Crea una o consulta las
        rutas disponibles antes de comenzar.
      </p>
      <div class="btn-row">
        <a class="btn btn--primary" href="reservar.html">Reservar un recorrido</a>
        <a class="btn btn--ghost" href="rutas.html">Consultar rutas</a>
      </div>
    </div>`;
}

function clearInlineError(article) {
  const panel = article.querySelector('.modify-panel');
  if (!panel) return;
  const error = panel.querySelector('.error');
  if (error) error.textContent = '';
  panel.querySelectorAll('.field').forEach((field) => field.classList.remove('has-error'));
  panel.querySelectorAll('input, select').forEach((control) => control.removeAttribute('aria-invalid'));
}

function setInlineError(article, message) {
  const panel = article.querySelector('.modify-panel');
  if (!panel) return;
  const error = panel.querySelector('.error');
  if (error) error.textContent = message;
  panel.querySelectorAll('.field').forEach((field) => field.classList.add('has-error'));
  panel.querySelectorAll('input, select').forEach((control) => control.setAttribute('aria-invalid', 'true'));
}

function clearAlternatives(article) {
  const host = article.querySelector('.modify-panel [data-role="alternatives"]');
  if (host) host.textContent = '';
}

function refreshSlots(article, reservation, iso) {
  const panel = article.querySelector('.modify-panel');
  if (!panel || !reservation) return;
  const select = panel.querySelector('select[data-field="hora"]');
  if (!select) return;
  const slots = buildSlotOptions(reservation, iso, reservation.hora);
  select.innerHTML = slots.html;
  select.disabled = slots.empty;
}

function renderAlternatives(article, reservation, { fecha, hora }) {
  const host = article.querySelector('.modify-panel [data-role="alternatives"]');
  if (!host) return;
  const passengers = Number(reservation.numeroPasajeros) || 0;
  const alternatives = getAlternativeSlots(config, getReservations(), {
    fecha,
    hora,
    pasajeros: reservation.numeroPasajeros,
  });

  if (!alternatives.length) {
    host.innerHTML = `
      <p class="small muted">
        No encontramos fechas u horarios alternativos con capacidad suficiente. Prueba otra
        combinación.
      </p>`;
    return;
  }

  host.innerHTML = `
    <p class="tiny muted">
      Alternativas con al menos una trajinera disponible para ${passengers} pasajeros. El cambio se
      valida de nuevo al guardar.
    </p>
    <div class="chips">
      ${alternatives
        .map(
          (alternative) => `
            <button class="chip chip--accent" type="button" data-action="use-alternative" data-fecha="${escapeHTML(alternative.fecha)}" data-hora="${escapeHTML(alternative.hora)}">
              ${escapeHTML(formatDateShort(alternative.fecha))} · ${escapeHTML(alternative.hora)}
            </button>`,
        )
        .join('')}
    </div>`;
}

function openModify(article, trigger, folio) {
  const panel = article.querySelector('.modify-panel');
  if (!panel) return;

  if (panel.classList.contains('is-open')) {
    panel.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    return;
  }

  const reservation = findReservation(folio);
  if (!reservation) {
    showToast('No se encontró la reservación en este navegador.', 'warn');
    return;
  }

  if ((Number(reservation.cambios) || 0) >= 1) {
    showToast('Solo se permite un cambio por reservación en esta demostración.', 'warn');
    return;
  }

  const verdict = canModify(reservation, new Date(), config.politicas);
  if (!verdict.allowed) {
    showToast(verdict.mensaje, 'warn');
    return;
  }

  clearInlineError(article);
  clearAlternatives(article);
  const dateInput = panel.querySelector('input[data-field="fecha"]');
  if (dateInput) dateInput.value = reservation.fecha || '';
  refreshSlots(article, reservation, reservation.fecha);

  panel.classList.add('is-open');
  trigger.setAttribute('aria-expanded', 'true');
  if (dateInput) dateInput.focus();
}

function closeModify(article) {
  const panel = article.querySelector('.modify-panel');
  if (!panel) return;
  panel.classList.remove('is-open');
  const trigger = article.querySelector('[data-action="modify"]');
  if (trigger) {
    trigger.setAttribute('aria-expanded', 'false');
    trigger.focus();
  }
}

function requestCancellation(folio) {
  const reservation = findReservation(folio);
  if (!reservation) {
    showToast('No se encontró la reservación en este navegador.', 'warn');
    return;
  }

  const now = new Date();
  const verdict = canCancel(reservation, now, config.politicas);
  if (!verdict.allowed) {
    showToast(verdict.mensaje, 'warn');
    return;
  }

  const message = [
    `¿Cancelar la reservación ${folio}?`,
    `Ruta: ${routeName(reservation)} · ${formatDateLong(reservation.fecha)} · ${reservation.hora || 'horario por confirmar'} h`,
    verdict.mensaje,
    `Reembolso simulado: ${verdict.reembolsoPct}% del anticipo. No se procesa ningún pago real.`,
    'Al confirmar, el horario se liberará únicamente en este navegador.',
  ].join('\n\n');

  if (!window.confirm(message)) return;

  const updated = cancelReservation(getReservations(), folio, new Date(), config.politicas);
  replaceReservations(updated);

  const saved = findReservation(folio);
  if (!saved || saved.estado !== 'cancelada') {
    showToast('No fue posible cancelar la reservación. Recarga la página e inténtalo de nuevo.', 'error');
    return;
  }

  render();
  showToast(
    `Reservación ${folio} cancelada. El horario quedó liberado en este navegador y el reembolso (${verdict.reembolsoPct}%) es simulado.`,
    'ok',
  );
}

function saveModification(article, folio) {
  const reservation = findReservation(folio);
  if (!reservation) {
    showToast('No se encontró la reservación en este navegador.', 'warn');
    return;
  }

  const panel = article.querySelector('.modify-panel');
  const dateInput = panel?.querySelector('input[data-field="fecha"]');
  const hourSelect = panel?.querySelector('select[data-field="hora"]');
  if (!panel || !dateInput || !hourSelect) return;

  const now = new Date();
  const fecha = dateInput.value;
  const hora = hourSelect.value;

  if ((Number(reservation.cambios) || 0) >= 1) {
    setInlineError(article, 'Solo se permite un cambio por reservación en esta demostración.');
    return;
  }

  const verdict = canModify(reservation, now, config.politicas);
  if (!verdict.allowed) {
    setInlineError(article, verdict.mensaje);
    showToast(verdict.mensaje, 'warn');
    return;
  }

  clearAlternatives(article);

  if (!isServiceDate(fecha, { today: now, config })) {
    setInlineError(article, 'La fecha seleccionada no tiene servicio. Elige un día habilitado para el recorrido.');
    return;
  }

  const slots = getSlots(fecha, { today: now, config });
  if (!slots.length || !hora || !slots.some((slot) => slot.hora === hora)) {
    setInlineError(article, 'Selecciona una fecha de servicio y uno de los horarios disponibles.');
    return;
  }

  const conflict = hasConflict(getReservations(), {
    trajineraId: reservation.trajineraId,
    fecha,
    hora,
    ignoreFolio: folio,
  });
  if (conflict) {
    setInlineError(
      article,
      'Ese horario ya está ocupado para esta trajinera. Elige otra fecha u horario o una de las alternativas sugeridas.',
    );
    renderAlternatives(article, reservation, { fecha, hora });
    return;
  }

  const updated = applyModification(getReservations(), folio, { fecha, hora }, new Date(), config.politicas);
  replaceReservations(updated);

  const saved = findReservation(folio);
  if (!saved || (Number(saved.cambios) || 0) <= (Number(reservation.cambios) || 0)) {
    setInlineError(article, 'No fue posible aplicar el cambio. Recarga la página e inténtalo de nuevo.');
    showToast('No se aplicó el cambio de la reservación.', 'error');
    return;
  }

  render();
  showToast(
    `Reservación ${folio} actualizada a ${formatDateLong(fecha)} · ${hora} h. Revisa el comprobante actualizado.`,
    'ok',
  );
}

function useAlternative(trigger, article) {
  const reservation = findReservation(article.dataset.folio);
  const fecha = trigger.dataset.fecha || '';
  const hora = trigger.dataset.hora || '';
  const panel = article.querySelector('.modify-panel');
  const dateInput = panel?.querySelector('input[data-field="fecha"]');
  const hourSelect = panel?.querySelector('select[data-field="hora"]');
  if (!reservation || !dateInput || !hourSelect) return;

  dateInput.value = fecha;
  const slots = buildSlotOptions(reservation, fecha, hora);
  hourSelect.innerHTML = slots.html;
  hourSelect.disabled = slots.empty;
  clearInlineError(article);
  clearAlternatives(article);
  dateInput.focus();
  showToast(
    `Alternativa seleccionada: ${formatDateLong(fecha)} · ${hora} h. Revisa el horario y guarda el cambio.`,
    'info',
  );
}

function updateFilterButtons() {
  filterButtons.forEach((button) => {
    const active = button.dataset.filter === activeFilter;
    button.setAttribute('aria-pressed', String(active));
    button.classList.toggle('btn--secondary', active);
    button.classList.toggle('btn--ghost', !active);
  });
}

function renderCounters(reservations) {
  const cancelled = reservations.filter(isCancelled).length;
  const totalEl = document.getElementById('count-total');
  const confirmedEl = document.getElementById('count-confirmed');
  const cancelledEl = document.getElementById('count-cancelled');
  if (totalEl) totalEl.textContent = String(reservations.length);
  if (confirmedEl) confirmedEl.textContent = String(reservations.length - cancelled);
  if (cancelledEl) cancelledEl.textContent = String(cancelled);
}

function render() {
  const now = new Date();
  const all = sortNewestFirst(getReservations());
  const visible = all.filter((reservation) => matchesFilter(reservation, activeFilter));

  renderCounters(all);
  updateFilterButtons();

  if (!all.length) {
    countEl.textContent = 'Sin reservaciones guardadas. Crea la primera desde Reservar.';
    listEl.innerHTML = emptyStateMarkup({ filtered: false });
    return;
  }

  countEl.textContent = `Mostrando ${visible.length} de ${all.length} reservaciones · filtro: ${FILTER_LABELS[activeFilter]}.`;

  if (!visible.length) {
    listEl.innerHTML = emptyStateMarkup({ filtered: true });
    return;
  }

  listEl.innerHTML = visible.map((reservation) => reservationItemMarkup(reservation, now)).join('');
}

function renderPolicyNotice() {
  if (!policyHost) return;
  const cancelLines = (config.politicas.cancelacion || [])
    .map((line) => `<li>${escapeHTML(line)}</li>`)
    .join('');
  const modifyLines = (config.politicas.modificacion || [])
    .map((line) => `<li>${escapeHTML(line)}</li>`)
    .join('');

  policyHost.innerHTML = `
    <div class="notice notice--info">
      <div>
        <strong>Condiciones de esta demostración</strong>
        <ul>${cancelLines}${modifyLines}</ul>
        <p class="small">
          Ningún pago se marca como verificado y el reembolso mostrado es simulado.
        </p>
      </div>
    </div>`;
}

function renderNotifications() {
  if (!notificationsHost) return;
  const notifications = getNotifications().filter(
    (notification) => notification && typeof notification === 'object',
  );

  if (!notifications.length) {
    notificationsHost.innerHTML = `
      <p class="small muted">
        Todavía no hay notificaciones simuladas. Se registran al confirmar una reservación.
      </p>`;
    return;
  }

  notificationsHost.innerHTML = notifications
    .map((notification) => {
      const kind = NOTIFICATION_KIND_LABELS[notification.kind] || notification.kind || 'Notificación';
      return `
        <div class="card card--flat">
          <dl class="kv">
            <dt>Folio</dt>
            <dd>${escapeHTML(notification.folio || 'Sin folio')}</dd>
            <dt>Tipo</dt>
            <dd>${escapeHTML(kind)}</dd>
            <dt>Destino</dt>
            <dd>${escapeHTML(notification.destino || 'Destino no disponible')}</dd>
            <dt>Fecha</dt>
            <dd>${escapeHTML(formatNotificationDate(notification.fecha))}</dd>
            <dt>Estado</dt>
            <dd><span class="badge badge--info">${escapeHTML(notification.estado || 'simulada')}</span></dd>
            <dt>Mensaje</dt>
            <dd>${escapeHTML(notification.mensaje || 'Sin mensaje registrado.')}</dd>
          </dl>
        </div>`;
    })
    .join('');
}

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter || 'todas';
    render();
  });
});

listEl.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-action]');
  if (!trigger || !listEl.contains(trigger)) return;

  const action = trigger.dataset.action;
  if (action === 'reset-filter') {
    activeFilter = 'todas';
    render();
    return;
  }

  const article = trigger.closest('.reservation-item');
  const folio = article?.dataset.folio;
  if (!article || !folio) return;

  if (action === 'modify') openModify(article, trigger, folio);
  else if (action === 'close-modify') closeModify(article);
  else if (action === 'save-modify') saveModification(article, folio);
  else if (action === 'cancel') requestCancellation(folio);
  else if (action === 'use-alternative') useAlternative(trigger, article);
});

listEl.addEventListener('change', (event) => {
  const input = event.target;
  if (!input.matches || !input.matches('input[data-field="fecha"]')) return;

  const article = input.closest('.reservation-item');
  const folio = article?.dataset.folio;
  if (!article || !folio) return;

  const reservation = findReservation(folio);
  if (!reservation) return;

  refreshSlots(article, reservation, input.value);
  clearInlineError(article);
  clearAlternatives(article);
});

render();
renderPolicyNotice();
renderNotifications();
