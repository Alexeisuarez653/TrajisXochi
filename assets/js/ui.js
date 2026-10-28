// Set by app-boot.js to false; a successful module load means the app runs
// over HTTP(S) and the file:// fallback banner must never appear.
window.__DM_APP_READY = true;

const NAV_ITEMS = [
  { key: 'inicio', label: 'Inicio', href: 'index.html' },
  { key: 'rutas', label: 'Rutas', href: 'rutas.html' },
  { key: 'trajineras', label: 'Trajineras', href: 'trajineras.html' },
];

const MORE_ITEMS = [
  { key: 'tradiciones', label: 'Tradiciones y leyendas', href: 'tradiciones.html' },
  { key: 'como-llegar', label: 'Cómo llegar', href: 'como-llegar.html' },
  { key: 'seguridad', label: 'Seguridad y FAQ', href: 'seguridad.html' },
  { key: 'privacidad', label: 'Aviso de privacidad', href: 'privacidad.html' },
  { key: 'perfil', label: 'Perfil y preferencias', href: 'perfil.html' },
  { key: 'admin', label: 'Administración', href: 'admin.html' },
];

const BOOKING_BAR_PAGES = new Set([
  'index.html',
  'rutas.html',
  'ruta.html',
  'trajineras.html',
  'tradiciones.html',
  'como-llegar.html',
  'seguridad.html',
]);

function activeKey() {
  const file = window.location.pathname.split('/').pop() || 'index.html';
  if (file === 'index.html' || file === '') return 'inicio';
  if (file === 'rutas.html' || file === 'ruta.html') return 'rutas';
  if (file === 'trajineras.html') return 'trajineras';
  if (file === 'reservar.html' || file === 'confirmacion.html') return 'reservar';
  if (file === 'mis-reservas.html') return 'mis-reservas';
  return MORE_ITEMS.find((i) => i.href === file)?.key || '';
}

function link(item, active) {
  return `<a href="${item.href}"${item.key === active ? ' aria-current="page"' : ''}>${item.label}</a>`;
}

function headerMarkup() {
  const active = activeKey();
  const moreActive = MORE_ITEMS.some((i) => i.key === active);
  return `
    <header class="site-header" id="siteHeader">
      <div class="container site-header__inner">
        <a class="brand" href="index.html" aria-label="Día de Muertos en trajineras, ir al inicio">
          <img src="assets/img/logo-calavera.svg" alt="" width="42" height="42">
          <span class="brand__text">
            <span class="brand__title">Trajineras</span>
            <span class="brand__sub">Día de Muertos</span>
          </span>
        </a>
        <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="mainNav" aria-label="Abrir menú de navegación" data-nav-toggle>
          <span></span>
        </button>
        <nav class="nav" id="mainNav" aria-label="Navegación principal">
          ${NAV_ITEMS.map((i) => link(i, active)).join('')}
          <details class="nav-more">
            <summary${moreActive ? ' class="is-active"' : ''}>Más</summary>
            <div class="nav-more__menu">
              ${MORE_ITEMS.map((i) => link(i, active)).join('')}
            </div>
          </details>
          <a href="mis-reservas.html"${active === 'mis-reservas' ? ' aria-current="page"' : ''}>Mis reservas</a>
          <a class="nav__reserve" href="reservar.html"${active === 'reservar' ? ' aria-current="page"' : ''}>Reservar recorrido</a>
        </nav>
        <div class="header-actions">
          <a class="btn btn--primary btn--sm btn--reserve" href="reservar.html">Reservar</a>
        </div>
      </div>
    </header>`;
}

function mobileBookingBarMarkup() {
  return `
    <a class="mobile-booking-bar" href="reservar.html" data-mobile-booking-bar>
      <span class="mobile-booking-bar__label">Reservar recorrido</span>
      <span class="mobile-booking-bar__meta">Miércoles a domingo · Embarcadero Las Flores</span>
    </a>`;
}

function footerMarkup() {
  const year = new Date().getFullYear();
  return `
    <footer class="site-footer">
      <div class="container footer-grid">
        <div class="footer-col footer-brand">
          <a class="brand" href="index.html">
            <img src="assets/img/logo-calavera.svg" alt="" width="42" height="42">
            <span class="brand__text">
              <span class="brand__title">Trajineras</span>
              <span class="brand__sub">Día de Muertos</span>
            </span>
          </a>
          <p>Trajineras tradicionales en los canales de Xochimilco. Recorridos temáticos de Día de Muertos con música, gastronomía y narración en vivo.</p>
        </div>
        <div class="footer-col">
          <h4>Explora</h4>
          <ul>
            <li><a href="rutas.html">Las dos rutas</a></li>
            <li><a href="trajineras.html">Catálogo de trajineras</a></li>
            <li><a href="tradiciones.html">Tradiciones y leyendas</a></li>
            <li><a href="como-llegar.html">Cómo llegar</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Reserva</h4>
          <ul>
            <li><a href="reservar.html">Reservar ahora</a></li>
            <li><a href="mis-reservas.html">Mis reservaciones</a></li>
            <li><a href="seguridad.html">Seguridad y preguntas</a></li>
            <li><a href="perfil.html">Perfil y preferencias</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Legal y contenido</h4>
          <ul>
            <li><a href="privacidad.html">Aviso de privacidad</a></li>
            <li><a href="admin.html">Administración de contenido</a></li>
            <li><a href="seguridad.html#contacto">Contacto y ubicación</a></li>
          </ul>
        </div>
      </div>
      <div class="container footer-bottom">
        <span>© ${year} Día de Muertos en trajineras</span>
        <span>Embarcadero Las Flores, Xochimilco · Miércoles a domingo</span>
      </div>
    </footer>`;
}

export function mountChrome() {
  const header = document.getElementById('site-header');
  const footer = document.getElementById('site-footer');
  if (header) header.innerHTML = headerMarkup();
  if (footer) footer.innerHTML = footerMarkup();

  const pageFile = window.location.pathname.split('/').pop() || 'index.html';
  if (BOOKING_BAR_PAGES.has(pageFile) && !document.querySelector('[data-mobile-booking-bar]')) {
    document.body.insertAdjacentHTML('beforeend', mobileBookingBarMarkup());
    document.body.classList.add('has-mobile-booking-bar');
  }

  const toggle = document.querySelector('[data-nav-toggle]');
  const siteHeader = document.getElementById('siteHeader');
  if (toggle && siteHeader) {
    toggle.addEventListener('click', () => {
      const open = siteHeader.classList.toggle('is-open');
      document.body.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
    });
    siteHeader.addEventListener('click', (event) => {
      if (event.target.closest('.nav a')) {
        siteHeader.classList.remove('is-open');
        document.body.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && siteHeader.classList.contains('is-open')) {
        siteHeader.classList.remove('is-open');
        document.body.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }
}

export function getParam(name, fallback = '') {
  return new URLSearchParams(window.location.search).get(name) || fallback;
}

export function escapeHTML(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function formatDateLong(iso) {
  if (!iso) return 'Por definir';
  const date = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatDateShort(iso) {
  if (!iso) return 'Por definir';
  const date = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
}

let toastStack = null;

export function showToast(message, type = 'info', timeout = 4200) {
  if (!toastStack) {
    toastStack = document.createElement('div');
    toastStack.className = 'toast-stack';
    toastStack.setAttribute('role', 'status');
    toastStack.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastStack);
  }
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `<span>${escapeHTML(message)}</span><button class="toast__close" type="button" aria-label="Cerrar aviso">×</button>`;
  const remove = () => toast.remove();
  toast.querySelector('.toast__close').addEventListener('click', remove);
  toastStack.appendChild(toast);
  window.setTimeout(remove, timeout);
}

export function setFieldError(input, message) {
  if (!input) return;
  const field = input.closest('.field') || input.parentElement;
  if (!field) return;
  const error = field.querySelector('.error');
  field.classList.toggle('has-error', Boolean(message));
  if (error) error.textContent = message || '';
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  if (message && !input.getAttribute('aria-describedby') && error?.id) {
    input.setAttribute('aria-describedby', error.id);
  }
}

export function clearFieldErrors(scope = document) {
  scope.querySelectorAll('.field.has-error').forEach((field) => {
    field.classList.remove('has-error');
    const input = field.querySelector('input, select, textarea');
    if (input) input.removeAttribute('aria-invalid');
    const error = field.querySelector('.error');
    if (error) error.textContent = '';
  });
}

export function hashString(value) {
  let hash = 2166136261;
  const text = String(value ?? '');
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function buildQrCode(seed, size = 9) {
  const cells = size * size;
  let state = hashString(seed) || 12345;
  let html = '';
  for (let i = 0; i < cells; i += 1) {
    state = (state * 1664525 + 1013904223) >>> 0;
    const on = (state & 0x80000000) !== 0;
    html += `<i class="${on ? '' : 'is-off'}"></i>`;
  }
  return `<div class="qr-demo" role="img" aria-label="Código de reservación para el folio ${escapeHTML(seed)}">${html}</div>`;
}

export function scrollToId(id) {
  const target = document.getElementById(id);
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

mountChrome();
