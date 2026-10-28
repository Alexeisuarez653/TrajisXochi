import { CONFIG, getTarifa } from './data.js';

export function getServicio(trajinera, id) {
  if (!trajinera || !Array.isArray(trajinera.serviciosAdicionales)) return null;
  return trajinera.serviciosAdicionales.find((s) => s.id === id) || null;
}

export function calcQuote({ trajinera, rutaId, serviciosSeleccionados = [], config = CONFIG }) {
  const tarifaBase = getTarifa(trajinera, rutaId);
  const seleccion = Array.isArray(serviciosSeleccionados) ? serviciosSeleccionados : [];
  const servicios = seleccion
    .map((id) => getServicio(trajinera, id))
    .filter(Boolean)
    .map((s) => ({ id: s.id, nombre: s.nombre, costo: Number(s.costo) || 0 }));

  const totalServicios = servicios.reduce((sum, s) => sum + s.costo, 0);
  const subtotal = tarifaBase + totalServicios;
  const anticipoPct = Number(config?.politicas?.anticipoPct) || 0;
  const anticipo = Math.round((subtotal * anticipoPct) / 100);
  const moneda = config?.meta?.moneda || 'MXN';

  return {
    tarifaBase,
    servicios,
    totalServicios,
    subtotal,
    total: subtotal,
    anticipoPct,
    anticipo,
    saldo: subtotal - anticipo,
    moneda,
  };
}

export function formatMXN(amount) {
  const value = Number(amount) || 0;
  try {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `$${value.toFixed(0)} MXN`;
  }
}
