const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_RE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]{3,80}$/;

export function validateName(value) {
  const name = String(value ?? '').trim();
  if (!name) return 'Escribe el nombre del responsable.';
  if (name.length < 3) return 'El nombre debe tener al menos 3 caracteres.';
  if (!NAME_RE.test(name)) return 'Usa solo letras, espacios, punto, guion o apóstrofo.';
  return null;
}

export function validatePhone(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return 'Escribe un teléfono de contacto.';
  const digits = raw.replace(/[^\d]/g, '');
  if (digits.length < 10 || digits.length > 13) return 'El teléfono debe tener entre 10 y 13 dígitos.';
  if (!/^[+\d\s().-]+$/.test(raw)) return 'El teléfono contiene caracteres no válidos.';
  return null;
}

export function validateEmail(value) {
  const email = String(value ?? '').trim();
  if (!email) return 'Escribe un correo electrónico.';
  if (!EMAIL_RE.test(email)) return 'Escribe un correo con formato válido, por ejemplo nombre@dominio.com.';
  return null;
}

export function validatePassengers(value, capacidad) {
  const raw = String(value ?? '').trim();
  if (!raw) return 'Indica el número de pasajeros.';
  if (!/^\d+$/.test(raw)) return 'El número de pasajeros debe ser un entero positivo.';
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) return 'El número de pasajeros debe ser mayor que cero.';
  if (Number.isFinite(Number(capacidad)) && n > Number(capacidad)) {
    return `La embarcación admite como máximo ${capacidad} pasajeros.`;
  }
  return null;
}

export function validateContact({ nombre, telefono, correo }) {
  const errors = {};
  const nameError = validateName(nombre);
  const phoneError = validatePhone(telefono);
  const emailError = validateEmail(correo);
  if (nameError) errors.nombre = nameError;
  if (phoneError) errors.telefono = phoneError;
  if (emailError) errors.correo = emailError;
  return errors;
}

export function validateReservation({
  rutaId,
  trajineraId,
  fecha,
  hora,
  pasajeros,
  contacto = {},
  capacidad,
}) {
  const errors = {};
  if (!rutaId) errors.rutaId = 'Selecciona una ruta.';
  if (!trajineraId) errors.trajineraId = 'Selecciona una trajinera.';
  if (!fecha) errors.fecha = 'Selecciona una fecha de servicio.';
  if (!hora) errors.hora = 'Selecciona un horario disponible.';
  const paxError = validatePassengers(pasajeros, capacidad);
  if (paxError) errors.pasajeros = paxError;
  Object.assign(errors, validateContact(contacto));
  return errors;
}

export function hasErrors(errors) {
  return Boolean(errors) && Object.keys(errors).length > 0;
}
