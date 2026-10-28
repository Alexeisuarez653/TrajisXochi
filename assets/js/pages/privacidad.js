import { loadConfig } from '../core/data.js';
import { clearAllDemoData } from '../core/reservation-store.js';
import { escapeHTML, showToast } from '../ui.js';

const config = loadConfig();
const host = document.getElementById('privacy-content');
const updatedEl = document.getElementById('privacy-updated');
const deleteButton = document.getElementById('privacy-delete');
const statusEl = document.getElementById('privacy-status');

const items = Array.isArray(config?.contenido?.privacidad) ? config.contenido.privacidad : [];

function itemText(index) {
  const value = items[index];
  return typeof value === 'string' && value.trim() ? `<p>${escapeHTML(value)}</p>` : '';
}

function section(title, body) {
  return `<section><h2>${escapeHTML(title)}</h2>${body}</section>`;
}

if (host) {
  host.innerHTML = `
    ${section(
      'Datos recopilados',
      `${itemText(0)}${itemText(2)}`,
    )}

    ${section(
      'Finalidad',
      '<p>Los datos de contacto se usan únicamente para identificar y mostrar la reservación de demostración en este navegador. No se usan para publicidad, perfilado ni para enviar comunicaciones reales.</p>',
    )}

    ${section(
      'Almacenamiento local',
      `${itemText(1)}<p>La información permanece en el almacenamiento local del navegador hasta que la elimines manualmente.</p>`,
    )}

    ${section(
      'No transferencia a servidores',
      '<p>El sitio no tiene backend ni base de datos. La información no se transmite, vende ni comparte con terceros.</p>',
    )}

    ${section(
      'Reservaciones de demostración',
      `${itemText(4)}<p>El folio de una reservación es de demostración: no garantiza un lugar real, no confirma disponibilidad y no constituye un comprobante de pago.</p>`,
    )}

    ${section(
      'Derechos y eliminación',
      `${itemText(3)}<p>La eliminación es inmediata en este navegador y no se puede deshacer.</p>`,
    )}

    ${section(
      'Contacto',
      '<p>Contacto del operador: por confirmar con el operador. Esta demostración no ofrece atención por correo ni envía notificaciones reales.</p>',
    )}`;
}

if (updatedEl) {
  const formatted = new Date().toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  updatedEl.textContent = `Última actualización: ${formatted}.`;
}

if (deleteButton) {
  deleteButton.addEventListener('click', () => {
    const confirmed = window.confirm(
      '¿Eliminar las reservaciones, el perfil, el borrador y las notificaciones simuladas guardadas en este navegador? Esta acción no se puede deshacer.',
    );
    if (!confirmed) return;

    clearAllDemoData();
    deleteButton.disabled = true;
    if (statusEl) {
      statusEl.textContent =
        'Datos locales eliminados de este navegador. El contenido del panel de administración no se modificó.';
    }
    showToast('Datos locales eliminados.', 'ok');
  });
}
