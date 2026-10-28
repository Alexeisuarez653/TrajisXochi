import { createStore } from './storage.js';
import { STORAGE_KEYS } from './data.js';

const store = createStore();

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

export function getReservations() {
  return asArray(store.read(STORAGE_KEYS.reservations, [])).filter(
    (r) => r && typeof r === 'object' && r.folio,
  );
}

export function saveReservations(list) {
  return store.write(STORAGE_KEYS.reservations, asArray(list));
}

export function addReservation(reservation) {
  const list = getReservations();
  list.unshift(reservation);
  saveReservations(list);
  return reservation;
}

export function getReservation(folio) {
  return getReservations().find((r) => r.folio === folio) || null;
}

export function updateReservation(folio, patch) {
  const list = getReservations().map((r) => (r.folio === folio ? { ...r, ...patch } : r));
  saveReservations(list);
  return list.find((r) => r.folio === folio) || null;
}

export function replaceReservations(list) {
  saveReservations(list);
  return getReservations();
}

export function clearReservations() {
  store.remove(STORAGE_KEYS.reservations);
}

export function getProfile() {
  const value = store.read(STORAGE_KEYS.profile, {});
  return value && typeof value === 'object' ? value : {};
}

export function saveProfile(profile) {
  return store.write(STORAGE_KEYS.profile, profile);
}

export function clearProfile() {
  store.remove(STORAGE_KEYS.profile);
}

export function getDraft() {
  const value = store.read(STORAGE_KEYS.session, {});
  return value && typeof value === 'object' ? value : {};
}

export function saveDraft(draft) {
  return store.write(STORAGE_KEYS.session, draft);
}

export function clearDraft() {
  store.remove(STORAGE_KEYS.session);
}

export function getNotifications() {
  return asArray(store.read(STORAGE_KEYS.notifications, []));
}

export function logNotification(reservation, kind = 'confirmacion') {
  const list = getNotifications();
  list.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    folio: reservation.folio,
    kind,
    destino: reservation.correo,
    fecha: new Date().toISOString(),
    estado: 'simulada',
    mensaje:
      kind === 'recordatorio'
        ? 'Recordatorio simulado del recorrido. No se envió ningún correo real.'
        : 'Confirmación simulada de la reservación. No se envió ningún correo real.',
  });
  store.write(STORAGE_KEYS.notifications, list.slice(0, 20));
  return list[0];
}

export function clearAllDemoData() {
  clearReservations();
  clearProfile();
  clearDraft();
  store.remove(STORAGE_KEYS.notifications);
  return true;
}
