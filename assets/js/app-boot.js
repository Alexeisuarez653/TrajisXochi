/*
 * App boot guard (classic script, no modules).
 * The site is built with ES modules, which browsers block when the page is
 * opened directly from the file system (file://). When that happens no page
 * script runs and the UI looks frozen: no routes, no horarios, buttons that
 * "do nothing". This guard detects that situation and explains how to open
 * the site properly. It stays silent whenever the app boots over HTTP(S).
 */
(function () {
  'use strict';

  window.__DM_APP_READY = false;

  function showBanner() {
    if (window.__DM_APP_READY || window.__DM_BOOT_BANNER) return;
    var openedAsFile = window.location.protocol === 'file:';
    var banner = document.createElement('aside');
    banner.className = 'app-boot-banner';
    banner.setAttribute('role', 'status');
    banner.setAttribute('aria-live', 'polite');
    banner.innerHTML =
      '<strong>' +
      (openedAsFile
        ? 'Abre el sitio con un servidor local, no como archivo'
        : 'El sitio no se pudo cargar por completo') +
      '</strong>' +
      '<p>' +
      (openedAsFile
        ? 'Este proyecto usa módulos de JavaScript y los navegadores los bloquean al abrir el HTML directamente. Inicia un servidor en la carpeta del proyecto y entra por http://localhost.'
        : 'Algunos recursos no cargaron. Recarga la página con un servidor local activo.') +
      '</p>' +
      '<p>Ejemplos: <code>npx serve .</code> · <code>python3 -m http.server 4173</code></p>';
    (document.body || document.documentElement).appendChild(banner);
    window.__DM_BOOT_BANNER = banner;
  }

  function arm() {
    window.setTimeout(showBanner, 400);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', arm, { once: true });
  } else {
    arm();
  }
})();
