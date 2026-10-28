import { CONFIG } from './data.js';

export const ACTIVE_STATES = ['confirmada', 'pendiente_pago'];
const MAX_LOOKAHEAD_DAYS = 90;
const DAY_MS = 24 * 60 * 60 * 1000;

export function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function parseISODate(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d, 12, 0, 0, 0);
  if (Number.isNaN(date.getTime())) return null;
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  return date;
}

export function toISODate(date) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function isServiceDate(iso, { today = new Date(), config = CONFIG } = {}) {
  const date = parseISODate(iso);
  if (!date) return false;

  const start = startOfDay(today);
  const candidate = startOfDay(date);
  const limit = new Date(start.getTime() + MAX_LOOKAHEAD_DAYS * DAY_MS);
  if (candidate < start || candidate > limit) return false;

  if (config.fechasBloqueadas.includes(iso)) return false;
  return config.diasServicio.includes(date.getDay());
}

export function getSlots(iso, { today = new Date(), config = CONFIG } = {}) {
  if (!isServiceDate(iso, { today, config })) return [];
  return config.horarios.map((hora) => ({ hora, etiqueta: hora, disponible: true }));
}

export function isActive(reservation) {
  return Boolean(reservation) && ACTIVE_STATES.includes(reservation.estado);
}

export function hasConflict(reservations, { trajineraId, fecha, hora, ignoreFolio = null }) {
  if (!Array.isArray(reservations)) return false;
  return reservations.some(
    (r) =>
      isActive(r) &&
      r.trajineraId === trajineraId &&
      r.fecha === fecha &&
      r.hora === hora &&
      r.folio !== ignoreFolio,
  );
}

export function availableTrajineras(config, reservations, { fecha, hora, pasajeros }) {
  const pax = Number(pasajeros);
  if (!Number.isInteger(pax) || pax <= 0) return [];
  return config.trajineras.filter(
    (t) => t.capacidadMaxima >= pax && !hasConflict(reservations, { trajineraId: t.id, fecha, hora }),
  );
}

function serviceDatesFrom(iso, config, today, limitDays = 21) {
  const base = parseISODate(iso) || startOfDay(today);
  const out = [];
  for (let i = 1; i <= limitDays && out.length < 7; i += 1) {
    const d = new Date(base.getTime() + i * DAY_MS);
    const candidate = toISODate(d);
    if (isServiceDate(candidate, { today, config })) out.push(candidate);
  }
  return out;
}

export function getAlternativeSlots(
  config,
  reservations,
  { fecha, hora, pasajeros, today = new Date(), max = 4 },
) {
  const results = [];
  const push = (f, h) => {
    if (!isServiceDate(f, { today, config })) return;
    if (f === fecha && h === hora) return;
    if (results.some((r) => r.fecha === f && r.hora === h)) return;
    const disponibles = availableTrajineras(config, reservations, { fecha: f, hora: h, pasajeros });
    if (disponibles.length > 0) results.push({ fecha: f, hora: h, disponibles: disponibles.length });
  };

  for (const h of config.horarios) push(fecha, h);
  for (const f of serviceDatesFrom(fecha, config, today)) {
    for (const h of config.horarios) {
      if (results.length >= max) break;
      push(f, h);
    }
    if (results.length >= max) break;
  }
  return results.slice(0, max);
}
