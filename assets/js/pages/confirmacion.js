import { loadConfig, getRuta } from '../core/data.js';
import { formatMXN } from '../core/pricing.js';
import { reservationStatusLabel, paymentStatusLabel } from '../core/reservations.js';
import { getReservation } from '../core/reservation-store.js';
import {
  escapeHTML,
  formatDateLong,
  getParam,
  buildQrDemo,
} from '../ui.js';

const config = loadConfig();
const folio = getParam('folio');
const reservation = folio ? getReservation(folio) : null;
const content = document.getElementById('confirmation-content');
const heading = document.getElementById('confirmation-heading');
const lead = document.getElementById('confirmation-lead');

function line(label, value) {
  return `<div class="summary__line"><span>${escapeHTML(label)}</span><span>${escapeHTML(value)}</span></div>`;
}

function totalLine(label, value) {
  return `<div class="summary__line summary__line--total"><span>${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong></div>`;
}

function renderMissing() {
  document.title = 'Reservación no encontrada · Día de Muertos en trajineras';
  if (heading) heading.textContent = 'No encontramos esa reservación';
  if (lead) {
    lead.textContent =
      'El folio no existe en este navegador. Las reservaciones de demostración se guardan solo en el almacenamiento local.';
  }

  content.innerHTML = `
    <div class="empty-state">
      <img src="assets/img/empty-ofrenda.svg" alt="">
      <h2>Folio no disponible</h2>
      <p>
        Revisa que el enlace incluya un folio válido o consulta la lista de reservaciones guardadas
        en este navegador.
      </p>
      <div class="btn-row">
        <a class="btn btn--primary" href="mis-reservas.html">Mis reservaciones</a>
        <a class="btn btn--ghost" href="reservar.html">Hacer una reservación</a>
      </div>
    </div>`;
}

function normalizeBreakdown(item) {
  const desglose = item.desglose && typeof item.desglose === 'object' ? item.desglose : null;
  const servicios = Array.isArray(desglose?.servicios) ? desglose.servicios : [];
  const tarifaBase = Number(desglose?.tarifaBase ?? item.tarifaBase) || 0;
  const totalServicios = Number(
    desglose?.totalServicios ?? servicios.reduce((sum, service) => sum + (Number(service.costo) || 0), 0),
  ) || 0;
  const subtotal = Number(desglose?.subtotal ?? tarifaBase + totalServicios) || 0;
  const total = Number(desglose?.total ?? item.total ?? subtotal) || 0;
  const anticipoPct = Number(desglose?.anticipoPct) || 0;
  const anticipo = Number(desglose?.anticipo ?? item.anticipo) || 0;
  const saldo = Number(desglose?.saldo ?? Math.max(total - anticipo, 0)) || 0;
  return { servicios, tarifaBase, totalServicios, subtotal, total, anticipoPct, anticipo, saldo };
}

function renderFound(item) {
  const ruta = getRuta(item.rutaId, config);
  const breakdown = normalizeBreakdown(item);
  const statusLabel = reservationStatusLabel(item);
  const paymentLabel = paymentStatusLabel(item);
  const statusClass = item.estado === 'cancelada' ? 'badge--danger' : 'badge--ok';
  const paymentClass = item.estadoPago === 'pendiente_verificacion' ? 'badge--warn' : 'badge--info';
  const puntoEncuentro =
    ruta?.puntoEncuentro || ruta?.salida || 'Por confirmar con el operador';
  const rutaNombre = item.rutaNombre || ruta?.nombre || 'Ruta por confirmar';
  const trajineraNombre = item.trajineraNombre || 'Trajinera por confirmar';

  const servicesList = breakdown.servicios.length
    ? `<ul class="service-list service-list--extra">${breakdown.servicios
        .map(
          (service) =>
            `<li>${escapeHTML(service.nombre || 'Servicio adicional')} · ${escapeHTML(formatMXN(service.costo))}</li>`,
        )
        .join('')}</ul>`
    : '<p class="small muted">Sin servicios adicionales.</p>';

  const breakdownLines = [
    line('Tarifa base', formatMXN(breakdown.tarifaBase)),
    ...breakdown.servicios.map((service) => line(service.nombre || 'Servicio adicional', formatMXN(service.costo))),
  ];
  if (breakdown.servicios.length) {
    breakdownLines.push(line('Total de servicios adicionales', formatMXN(breakdown.totalServicios)));
  }
  breakdownLines.push(line('Subtotal', formatMXN(breakdown.subtotal)));
  breakdownLines.push(
    line(
      breakdown.anticipoPct ? `Anticipo (${breakdown.anticipoPct}%)` : 'Anticipo',
      formatMXN(breakdown.anticipo),
    ),
  );
  breakdownLines.push(line('Saldo', formatMXN(breakdown.saldo)));
  breakdownLines.push(totalLine('Total', formatMXN(breakdown.total)));

  document.title = `Reservación ${item.folio} · Día de Muertos en trajineras`;
  if (heading) heading.textContent = 'Tu reservación quedó registrada';
  if (lead) {
    lead.textContent =
      'Guarda el folio para consultar esta reservación de demostración en el mismo navegador.';
  }

  content.innerHTML = `
    <article class="ticket">
      <div class="ticket__top">
        <p class="eyebrow">Reservación de demostración</p>
        <h2>Comprobante de reservación</h2>
        <p class="muted">Folio generado en este navegador. No garantiza un lugar real.</p>
        <p class="ticket__folio">${escapeHTML(item.folio)}</p>
        <div class="chips">
          <span class="badge ${statusClass}">${escapeHTML(statusLabel)}</span>
          <span class="badge ${paymentClass}">${escapeHTML(paymentLabel)}</span>
        </div>
      </div>

      <div class="ticket__perforation" aria-hidden="true"></div>

      <div class="ticket__body">
        <div class="ticket__grid">
          <div><span>Ruta</span><strong>${escapeHTML(rutaNombre)}</strong></div>
          <div><span>Trajinera</span><strong>${escapeHTML(trajineraNombre)}</strong></div>
          <div><span>Fecha</span><strong>${escapeHTML(formatDateLong(item.fecha))}</strong></div>
          <div><span>Horario</span><strong>${escapeHTML(item.hora || 'Por confirmar')}</strong></div>
          <div><span>Pasajeros</span><strong>${escapeHTML(String(item.numeroPasajeros ?? 'Por confirmar'))}</strong></div>
          <div><span>Punto de encuentro</span><strong>${escapeHTML(puntoEncuentro)}</strong></div>
          <div><span>Total</span><strong>${escapeHTML(formatMXN(breakdown.total))}</strong></div>
          <div><span>Anticipo</span><strong>${escapeHTML(formatMXN(breakdown.anticipo))}</strong></div>
          <div><span>Estado del pago</span><strong>${escapeHTML(paymentLabel)}</strong></div>
        </div>

        <h3>Servicios adicionales</h3>
        ${servicesList}

        <h3>Desglose del costo</h3>
        <div class="summary">${breakdownLines.join('')}</div>
        <p class="tiny muted">
          Datos ilustrativos para demostración; confirmar con el operador. El anticipo es
          informativo y no se procesó ningún cobro.
        </p>

        <h3>Condiciones de cancelación</h3>
        <ul class="service-list">
          ${config.politicas.cancelacion.map((condition) => `<li>${escapeHTML(condition)}</li>`).join('')}
        </ul>

        <div class="stack">
          ${buildQrDemo(item.folio)}
          <p class="tiny muted">Código visual de demostración</p>
        </div>

        <div class="notice notice--warn">
          <span>
            Esta es una reservación de demostración: no garantiza un lugar real y el pago
            permanece pendiente de verificación. Notificación simulada: no se envió ningún correo real.
          </span>
        </div>

        <div class="ticket__actions">
          <button class="btn btn--secondary" type="button" id="print-ticket">Imprimir comprobante</button>
          <a class="btn btn--ghost" href="mis-reservas.html">Mis reservaciones</a>
          <a class="btn btn--ghost" href="index.html">Volver al inicio</a>
        </div>
      </div>
    </article>`;

  const printButton = document.getElementById('print-ticket');
  if (printButton) {
    printButton.addEventListener('click', () => window.print());
  }
}

if (!reservation) {
  renderMissing();
} else {
  renderFound(reservation);
}
