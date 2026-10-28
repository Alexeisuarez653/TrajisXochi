import { CONFIG } from './data.js';
import { isActive } from './availability.js';

export function activeReservations(list) {
  if (!Array.isArray(list)) return [];
  return list.filter(isActive);
}

export function reservationStart(reservation) {
  if (!reservation || !reservation.fecha || !reservation.hora) return null;
  const date = new Date(`${reservation.fecha}T${reservation.hora}:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function hoursUntil(reservation, now = new Date()) {
  const start = reservationStart(reservation);
  if (!start) return NaN;
  return (start.getTime() - new Date(now).getTime()) / 36e5;
}

export function canCancel(reservation, now = new Date(), politicas = CONFIG.politicas) {
  if (!reservation) return { allowed: false, reembolsoPct: 0, mensaje: 'No se encontró la reservación.' };
  if (reservation.estado === 'cancelada') {
    return { allowed: false, reembolsoPct: 0, mensaje: 'La reservación ya está cancelada.' };
  }

  const hours = hoursUntil(reservation, now);
  if (!Number.isFinite(hours) || hours <= 0) {
    return { allowed: false, reembolsoPct: 0, mensaje: 'El recorrido ya comenzó o la fecha no es válida.' };
  }

  const { cancelacionHoras, modificacionHoras } = politicas;
  if (hours >= cancelacionHoras) {
    return {
      allowed: true,
      reembolsoPct: 100,
      mensaje: `Cancelación sin costo: se reconocería el 100% del anticipo (${cancelacionHoras} horas o más antes).`,
    };
  }
  if (hours >= modificacionHoras) {
    return {
      allowed: true,
      reembolsoPct: 50,
      mensaje: 'Cancelación con 50% del anticipo: faltan entre 48 y 24 horas para el recorrido.',
    };
  }
  return {
    allowed: false,
    reembolsoPct: 0,
    mensaje: `No es posible cancelar con menos de ${modificacionHoras} horas de anticipación. Contacta al operador.`,
  };
}

export function canModify(reservation, now = new Date(), politicas = CONFIG.politicas) {
  if (!reservation) return { allowed: false, mensaje: 'No se encontró la reservación.' };
  if (reservation.estado === 'cancelada') {
    return { allowed: false, mensaje: 'Una reservación cancelada no puede modificarse.' };
  }
  const hours = hoursUntil(reservation, now);
  if (!Number.isFinite(hours) || hours <= 0) {
    return { allowed: false, mensaje: 'El recorrido ya comenzó o la fecha no es válida.' };
  }
  if (hours < politicas.modificacionHoras) {
    return {
      allowed: false,
      mensaje: `El cambio solo se permite hasta ${politicas.modificacionHoras} horas antes del recorrido.`,
    };
  }
  return { allowed: true, mensaje: 'Puedes solicitar un cambio de fecha u horario sujeto a disponibilidad.' };
}

export function cancelReservation(list, folio, now = new Date(), politicas = CONFIG.politicas) {
  const reservations = Array.isArray(list) ? list : [];
  return reservations.map((r) => {
    if (r.folio !== folio) return r;
    const verdict = canCancel(r, now, politicas);
    if (!verdict.allowed) return r;
    return {
      ...r,
      estado: 'cancelada',
      estadoPago: 'no_aplica',
      reembolsoPct: verdict.reembolsoPct,
      fechaCancelacion: new Date(now).toISOString(),
    };
  });
}

export function applyModification(list, folio, changes, now = new Date(), politicas = CONFIG.politicas) {
  const reservations = Array.isArray(list) ? list : [];
  return reservations.map((r) => {
    if (r.folio !== folio) return r;
    if (!canModify(r, now, politicas).allowed) return r;
    return {
      ...r,
      ...changes,
      modificadaEn: new Date(now).toISOString(),
      cambios: (r.cambios || 0) + 1,
    };
  });
}

export function reservationStatusLabel(reservation) {
  if (!reservation) return 'Sin estado';
  if (reservation.estado === 'cancelada') return 'Cancelada';
  if (reservation.estado === 'pendiente_pago') return 'Pendiente de pago (demostración)';
  return 'Confirmada (demostración)';
}

export function paymentStatusLabel(reservation) {
  if (!reservation) return 'No aplica';
  if (reservation.estadoPago === 'pendiente_verificacion') return 'Pendiente de verificación';
  return 'No aplica (demostración)';
}
