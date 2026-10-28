import {
  clearAllDemoData,
  getProfile,
  getReservations,
  saveProfile,
} from '../core/reservation-store.js';
import { validateContact } from '../core/validation.js';
import { setFieldError, showToast } from '../ui.js';

const form = document.getElementById('profile-form');
const nombreInput = document.getElementById('profile-nombre');
const telefonoInput = document.getElementById('profile-telefono');
const correoInput = document.getElementById('profile-correo');
const notificacionesInput = document.getElementById('profile-notificaciones');
const idiomaSelect = document.getElementById('profile-idioma');
const statusEl = document.getElementById('profile-status');
const deleteStatus = document.getElementById('profile-delete-status');
const deleteButton = document.getElementById('profile-delete');
const countEl = document.getElementById('profile-reservation-count');
const folioEl = document.getElementById('profile-last-folio');

const fields = {
  nombre: nombreInput,
  telefono: telefonoInput,
  correo: correoInput,
};

function stringValue(profile, key) {
  return typeof profile[key] === 'string' ? profile[key] : '';
}

function renderSummary() {
  const reservations = getReservations();
  if (countEl) countEl.textContent = String(reservations.length);
  if (folioEl) folioEl.textContent = reservations[0]?.folio || 'Sin reservaciones';
}

const profile = getProfile();

if (nombreInput) nombreInput.value = stringValue(profile, 'nombre');
if (telefonoInput) telefonoInput.value = stringValue(profile, 'telefono');
if (correoInput) correoInput.value = stringValue(profile, 'correo');
if (notificacionesInput) notificacionesInput.checked = Boolean(profile.notificaciones);
if (idiomaSelect) idiomaSelect.value = 'es';

renderSummary();

Object.values(fields).forEach((input) => {
  input?.addEventListener('input', () => {
    setFieldError(input, '');
    if (statusEl) statusEl.textContent = '';
  });
});

if (form) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const values = {
      nombre: nombreInput?.value.trim() ?? '',
      telefono: telefonoInput?.value.trim() ?? '',
      correo: correoInput?.value.trim() ?? '',
    };
    const hasAny = Boolean(values.nombre || values.telefono || values.correo);
    const errors = hasAny ? validateContact(values) : {};

    Object.entries(fields).forEach(([key, input]) => {
      setFieldError(input, errors[key] || '');
    });

    if (Object.keys(errors).length) {
      if (statusEl) {
        statusEl.textContent = 'Revisa los datos de contacto marcados en el formulario.';
      }
      showToast('Hay campos por corregir.', 'error');
      const firstInvalid = Object.values(fields).find(
        (input) => input?.getAttribute('aria-invalid') === 'true',
      );
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    saveProfile({
      ...getProfile(),
      nombre: values.nombre,
      telefono: values.telefono,
      correo: values.correo,
      notificaciones: Boolean(notificacionesInput?.checked),
      idioma: 'es',
    });

    if (statusEl) {
      statusEl.textContent = hasAny
        ? 'Perfil guardado en este navegador. No se envió ningún dato a un servidor.'
        : 'Preferencias guardadas sin datos de contacto.';
    }
    showToast('Perfil guardado en este navegador.', 'ok');
  });
}

if (deleteButton) {
  deleteButton.addEventListener('click', () => {
    const confirmed = window.confirm(
      '¿Eliminar las reservaciones, el perfil, el borrador y las notificaciones simuladas de este navegador? Esta acción no se puede deshacer.',
    );
    if (!confirmed) return;

    clearAllDemoData();
    deleteButton.disabled = true;
    if (deleteStatus) {
      deleteStatus.textContent =
        'Datos de demostración eliminados de este navegador. Recargando la página…';
    }
    showToast('Datos de demostración eliminados.', 'ok');
    window.setTimeout(() => window.location.reload(), 900);
  });
}
