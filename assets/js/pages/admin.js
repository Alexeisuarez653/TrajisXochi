import { clearConfig, loadConfig, saveConfig } from '../core/data.js';
import { formatMXN } from '../core/pricing.js';
import { escapeHTML, setFieldError, showToast } from '../ui.js';

const ACCESS_PIN = '2468';
const HOURS = ['16:30', '18:00', '19:30', '21:00', '22:00'];

const ROUTE_IMAGES = [
  { value: 'assets/img/photos/ruta-sendero-animas.webp', label: 'Sendero de las Ánimas' },
  { value: 'assets/img/photos/ruta-fiesta-cempasuchil.webp', label: 'Fiesta de Cempasúchil' },
];

const TRAJINERA_IMAGES = [
  { value: 'assets/img/photos/trajinera-hannah.webp', label: 'La Catrina Alegre' },
  { value: 'assets/img/photos/ruta-fiesta-cempasuchil.webp', label: 'El Laurel del Brujo' },
  { value: 'assets/img/photos/trajinera-la-mas-perra.webp', label: 'Cempasúchil de Fuego' },
  { value: 'assets/img/photos/trajineras-canal.webp', label: 'Remo del Susurro' },
  { value: 'assets/img/photos/ruta-sendero-animas.webp', label: 'Ofrenda Flotante' },
];

const config = loadConfig();

const gate = document.getElementById('admin-gate');
const panel = document.getElementById('admin-panel');
const loginForm = document.getElementById('admin-login-form');
const pinInput = document.getElementById('admin-pin');
const adminForm = document.getElementById('admin-form');
const statusEl = document.getElementById('admin-status');

function optionsMarkup(options, selected) {
  const list = [...options];
  if (selected && !list.some((option) => option.value === selected)) {
    list.push({ value: selected, label: selected });
  }
  return list
    .map(
      (option) =>
        `<option value="${escapeHTML(option.value)}"${option.value === selected ? ' selected' : ''}>${escapeHTML(option.label)}</option>`,
    )
    .join('');
}

function routeFields(ruta) {
  const base = `ruta-${ruta.id}`;
  return `
    <div class="admin-route">
      <h3>${escapeHTML(ruta.nombre)}</h3>
      <div class="form-grid">
        <div class="field">
          <label for="${base}-nombre">Nombre de la ruta</label>
          <input class="input" id="${base}-nombre" name="${base}-nombre" type="text" maxlength="80" value="${escapeHTML(ruta.nombre)}" aria-describedby="${base}-nombre-error" required>
          <p class="error" id="${base}-nombre-error"></p>
        </div>
        <div class="field">
          <label for="${base}-descripcion">Descripción</label>
          <textarea class="textarea" id="${base}-descripcion" name="${base}-descripcion" rows="4" aria-describedby="${base}-descripcion-hint ${base}-descripcion-error">${escapeHTML(ruta.descripcion)}</textarea>
          <p class="hint" id="${base}-descripcion-hint">Mínimo 20 caracteres. Se muestra en el catálogo de rutas.</p>
          <p class="error" id="${base}-descripcion-error"></p>
        </div>
        <div class="form-grid form-grid--2">
          <div class="field">
            <label for="${base}-duracionMin">Duración (minutos)</label>
            <input class="input" id="${base}-duracionMin" name="${base}-duracionMin" type="number" min="30" max="240" step="1" inputmode="numeric" value="${escapeHTML(String(ruta.duracionMin))}" aria-describedby="${base}-duracionMin-error" required>
            <p class="error" id="${base}-duracionMin-error"></p>
          </div>
          <div class="field">
            <label for="${base}-imagen">Imagen</label>
            <select class="select" id="${base}-imagen" name="${base}-imagen">
              ${optionsMarkup(ROUTE_IMAGES, ruta.imagen)}
            </select>
          </div>
        </div>
      </div>
    </div>`;
}

function trajineraFields(trajinera) {
  const base = `trajinera-${trajinera.id}`;
  const tarifas = config.rutas
    .map((ruta) => {
      const fieldId = `${base}-tarifa-${ruta.id}`;
      const value = trajinera.tarifas?.[ruta.id] ?? '';
      return `
        <div class="field">
          <label for="${fieldId}">${escapeHTML(ruta.nombre)} (MXN)</label>
          <input class="input" id="${fieldId}" name="${fieldId}" type="number" min="1" step="1" inputmode="numeric" value="${escapeHTML(String(value))}" aria-describedby="${fieldId}-error" required>
          <p class="error" id="${fieldId}-error"></p>
        </div>`;
    })
    .join('');

  return `
    <div class="admin-route">
      <h3>${escapeHTML(trajinera.nombre)} <span class="badge">${escapeHTML(String(trajinera.capacidadMaxima))} personas</span></h3>
      <div class="form-grid">
        <div class="field">
          <label for="${base}-imagen">Imagen</label>
          <select class="select" id="${base}-imagen" name="${base}-imagen">
            ${optionsMarkup(TRAJINERA_IMAGES, trajinera.imagen)}
          </select>
        </div>
        <div class="admin-price-grid">${tarifas}</div>
      </div>
    </div>`;
}

function renderHours() {
  const host = document.getElementById('admin-hours');
  if (!host) return;
  host.innerHTML = HOURS.map((hora) => {
    const id = `hora-${hora.replace(':', '')}`;
    return `<label for="${id}"><input id="${id}" type="checkbox" name="horarios" value="${hora}"${config.horarios.includes(hora) ? ' checked' : ''}><span>${hora}</span></label>`;
  }).join('');
}

function inputValue(id) {
  return document.getElementById(id)?.value ?? '';
}

function updatePreview() {
  const preview = document.getElementById('admin-preview');
  const hoursNote = document.getElementById('admin-preview-hours');
  if (!preview) return;

  const lines = config.rutas.map((ruta) => {
    const name = inputValue(`ruta-${ruta.id}-nombre`).trim() || ruta.nombre;
    const prices = config.trajineras
      .map((trajinera) => Number(inputValue(`trajinera-${trajinera.id}-tarifa-${ruta.id}`)))
      .filter((price) => Number.isFinite(price) && price > 0);
    const from = prices.length ? `Desde ${formatMXN(Math.min(...prices))}` : 'Precio por definir';
    return `<div class="summary__line"><span>${escapeHTML(name)}</span><strong>${escapeHTML(from)}</strong></div>`;
  });

  preview.innerHTML = `<div class="summary">${lines.join('')}</div>`;

  if (hoursNote) {
    const enabled = [...document.querySelectorAll('#admin-hours input[type="checkbox"]:checked')].map(
      (input) => input.value,
    );
    hoursNote.textContent = enabled.length
      ? `Horarios habilitados: ${enabled.join(' · ')}.`
      : 'Sin horarios habilitados: guarda al menos uno para que el sitio muestre disponibilidad.';
  }
}

function renderAdmin() {
  const routesHost = document.getElementById('admin-rutas');
  const trajinerasHost = document.getElementById('admin-trajineras');
  if (routesHost) routesHost.innerHTML = config.rutas.map(routeFields).join('');
  if (trajinerasHost) trajinerasHost.innerHTML = config.trajineras.map(trajineraFields).join('');
  renderHours();
  updatePreview();
}

function adminSessionActive() {
  try {
    return sessionStorage.getItem('dm_admin_ok') === '1';
  } catch {
    return false;
  }
}

function setAdminSession(active) {
  try {
    if (active) sessionStorage.setItem('dm_admin_ok', '1');
    else sessionStorage.removeItem('dm_admin_ok');
  } catch {
    // The gate still works on this page; the session flag is only a convenience.
  }
}

function showPanel() {
  if (gate) gate.hidden = true;
  if (panel) panel.hidden = false;
  if (panel && panel.dataset.rendered !== 'true') {
    renderAdmin();
    panel.dataset.rendered = 'true';
  }
  updatePreview();
  const title = document.getElementById('admin-panel-title');
  if (title) title.focus();
}

function clearAdminErrors() {
  document.querySelectorAll('#admin-form .field.has-error').forEach((field) => {
    field.classList.remove('has-error');
    field.querySelectorAll('input, select, textarea').forEach((input) => {
      input.removeAttribute('aria-invalid');
    });
    const error = field.querySelector('.error');
    if (error) error.textContent = '';
  });
}

function validateAdmin() {
  const errors = {};

  config.rutas.forEach((ruta) => {
    const base = `ruta-${ruta.id}`;
    const nombre = inputValue(`${base}-nombre`).trim();
    if (!nombre) errors[`${base}-nombre`] = 'Escribe el nombre de la ruta.';

    const descripcion = inputValue(`${base}-descripcion`).trim();
    if (descripcion.length < 20) {
      errors[`${base}-descripcion`] = 'La descripción debe tener al menos 20 caracteres.';
    }

    const duracionRaw = inputValue(`${base}-duracionMin`).trim();
    const duracion = Number(duracionRaw);
    if (!/^\d+$/.test(duracionRaw) || duracion < 30 || duracion > 240) {
      errors[`${base}-duracionMin`] = 'La duración debe ser un número entero entre 30 y 240 minutos.';
    }
  });

  config.trajineras.forEach((trajinera) => {
    const base = `trajinera-${trajinera.id}`;
    config.rutas.forEach((ruta) => {
      const id = `${base}-tarifa-${ruta.id}`;
      const raw = inputValue(id).trim();
      const price = Number(raw);
      if (!raw || !Number.isFinite(price) || price <= 0) {
        errors[id] = 'Escribe una tarifa mayor que cero (MXN).';
      }
    });
  });

  if (!document.querySelector('#admin-hours input[type="checkbox"]:checked')) {
    errors['admin-hours'] = 'Selecciona al menos un horario.';
  }

  return errors;
}

function showAdminErrors(errors) {
  clearAdminErrors();
  Object.entries(errors).forEach(([id, message]) => {
    if (id === 'admin-hours') {
      const fieldset = document.getElementById('admin-hours-fieldset');
      if (fieldset) fieldset.classList.add('has-error');
      const error = document.getElementById('admin-hours-error');
      if (error) error.textContent = message;
      return;
    }
    const input = document.getElementById(id);
    if (input) setFieldError(input, message);
  });

  const first = document.querySelector(
    '#admin-form .field.has-error input, #admin-form .field.has-error select, #admin-form .field.has-error textarea',
  );
  if (first) first.focus();
}

function collectOverrides() {
  const horarios = [...document.querySelectorAll('#admin-hours input[type="checkbox"]:checked')]
    .map((input) => input.value)
    .sort((a, b) => HOURS.indexOf(a) - HOURS.indexOf(b));

  return {
    rutas: config.rutas.map((ruta) => ({
      id: ruta.id,
      nombre: inputValue(`ruta-${ruta.id}-nombre`).trim(),
      descripcion: inputValue(`ruta-${ruta.id}-descripcion`).trim(),
      duracionMin: Number(inputValue(`ruta-${ruta.id}-duracionMin`)),
      imagen: inputValue(`ruta-${ruta.id}-imagen`),
    })),
    trajineras: config.trajineras.map((trajinera) => ({
      id: trajinera.id,
      imagen: inputValue(`trajinera-${trajinera.id}-imagen`),
      tarifas: Object.fromEntries(
        config.rutas.map((ruta) => [
          ruta.id,
          Number(inputValue(`trajinera-${trajinera.id}-tarifa-${ruta.id}`)),
        ]),
      ),
    })),
    horarios,
  };
}

if (loginForm) {
  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const pin = pinInput ? pinInput.value.trim() : '';
    if (pin === ACCESS_PIN) {
      setFieldError(pinInput, '');
      setAdminSession(true);
      showPanel();
      showToast('Acceso concedido.', 'ok');
    } else {
      setFieldError(pinInput, 'PIN incorrecto.');
      if (pinInput) pinInput.select();
    }
  });
}

document.getElementById('admin-exit')?.addEventListener('click', () => {
  setAdminSession(false);
  window.location.reload();
});

document.getElementById('admin-restore')?.addEventListener('click', () => {
  const confirmed = window.confirm(
    '¿Restaurar el contenido original? Se eliminarán los cambios guardados en este navegador.',
  );
  if (!confirmed) return;
  clearConfig();
  showToast('Contenido original restaurado. Recargando…', 'ok');
  window.setTimeout(() => window.location.reload(), 700);
});

if (adminForm) {
  adminForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const errors = validateAdmin();

    if (Object.keys(errors).length) {
      showAdminErrors(errors);
      if (statusEl) statusEl.textContent = 'Revisa los campos marcados antes de guardar.';
      showToast('Hay campos por corregir en el panel.', 'error');
      return;
    }

    clearAdminErrors();
    saveConfig(collectOverrides());
    updatePreview();
    if (statusEl) {
      statusEl.textContent =
        'Cambios guardados. Se aplicarán al recargar las páginas públicas y solo en este navegador.';
    }
    showToast('Contenido guardado. Recarga para ver los cambios.', 'ok');
  });

  adminForm.addEventListener('input', updatePreview);
  adminForm.addEventListener('change', updatePreview);
}

if (adminSessionActive()) showPanel();
