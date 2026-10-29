import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { CONFIG, getTarifa, getRuta, getTrajinera, mergeConfig } from '../assets/js/core/data.js';
import { calcQuote, formatMXN } from '../assets/js/core/pricing.js';
import {
  isServiceDate,
  getSlots,
  hasConflict,
  availableTrajineras,
  getAlternativeSlots,
} from '../assets/js/core/availability.js';
import { validateContact, validatePassengers, validateReservation } from '../assets/js/core/validation.js';
import { createFolio } from '../assets/js/core/folio.js';
import { canCancel, canModify, cancelReservation, activeReservations } from '../assets/js/core/reservations.js';
import { createStore } from '../assets/js/core/storage.js';

const T0 = new Date('2026-10-27T12:00:00');
const readRepoFile = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

function fakeStore() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

test('data exposes the two thematic routes and their differentiating content', () => {
  assert.equal(CONFIG.rutas.length, 2);
  const animas = getRuta('sendero-animas');
  const fiesta = getRuta('fiesta-cempasuchil');
  assert.equal(animas.nombre, 'Sendero de las Ánimas');
  assert.equal(fiesta.nombre, 'Fiesta de Cempasúchil');
  assert.ok(animas.itinerario.length >= 3);
  assert.ok(fiesta.itinerario.length >= 3);
  assert.ok(animas.leyendas.length >= 1);
  assert.ok(fiesta.actividades.length >= 1);
  assert.notDeepEqual(animas.itinerario, fiesta.itinerario);
  assert.equal(animas.duracionMin, 90);
  assert.equal(fiesta.duracionMin, 120);
});

test('routes and trajineras use real photos and a concrete departure point', () => {
  for (const ruta of CONFIG.rutas) {
    assert.match(ruta.imagen, /^assets\/img\/photos\/.+\.webp$/);
    assert.match(ruta.salida, /Embarcadero Las Flores/);
  }
  for (const t of CONFIG.trajineras) {
    assert.match(t.imagen, /^assets\/img\/photos\/.+\.webp$/);
  }
});

test('public content avoids demo and operator-confirmation language', () => {
  const content = JSON.stringify(CONFIG.contenido).toLowerCase();
  assert.doesNotMatch(content, /demostr|ilustrativ|confirmar con el operador/);
});

test('pricing uses the trajinera tariff for the selected route plus selected services', () => {
  const trajinera = getTrajinera('catrina-alegre');
  const quote = calcQuote({
    trajinera,
    rutaId: 'sendero-animas',
    serviciosSeleccionados: ['musica-vivo', 'fotografia'],
    config: CONFIG,
  });
  assert.equal(quote.tarifaBase, getTarifa(trajinera, 'sendero-animas'));
  assert.equal(quote.servicios.length, 2);
  assert.equal(quote.subtotal, quote.tarifaBase + quote.servicios.reduce((s, x) => s + x.costo, 0));
  assert.equal(quote.total, quote.subtotal);
  assert.equal(quote.moneda, 'MXN');
  assert.ok(quote.anticipo > 0 && quote.anticipo < quote.total);
});

test('pricing ignores unknown services and never returns NaN', () => {
  const trajinera = getTrajinera('catrina-alegre');
  const quote = calcQuote({ trajinera, rutaId: 'fiesta-cempasuchil', serviciosSeleccionados: ['nope'], config: CONFIG });
  assert.equal(quote.servicios.length, 0);
  assert.equal(quote.total, getTarifa(trajinera, 'fiesta-cempasuchil'));
  assert.ok(Number.isFinite(quote.total));
});

test('pricing formats MXN currency', () => {
  const text = formatMXN(1200);
  assert.match(text, /1,200/);
  assert.match(text, /\$/);
});

test('service dates reject past dates, blocked dates and non-service weekdays', () => {
  assert.equal(isServiceDate('2026-11-04', { today: T0 }), true, 'Wednesday is a service day');
  assert.equal(isServiceDate('2026-11-02', { today: T0 }), false, 'blocked date');
  assert.equal(isServiceDate('2026-10-26', { today: T0 }), false, 'past date');
  assert.equal(isServiceDate('2026-11-03', { today: T0 }), false, 'Tuesday is not a service day');
  assert.equal(isServiceDate('not-a-date', { today: T0 }), false);
});

test('slots only exist for serviceable dates', () => {
  assert.deepEqual(getSlots('2026-11-02', { today: T0 }), []);
  assert.ok(getSlots('2026-11-04', { today: T0 }).length > 0);
});

test('a trajinera conflict only counts active reservations in the same interval', () => {
  const reservations = [
    { folio: 'DM-2026-AAAA', trajineraId: 'catrina-alegre', fecha: '2026-11-04', hora: '18:30', estado: 'confirmada' },
    { folio: 'DM-2026-BBBB', trajineraId: 'catrina-alegre', fecha: '2026-11-04', hora: '20:00', estado: 'cancelada' },
  ];
  assert.equal(hasConflict(reservations, { trajineraId: 'catrina-alegre', fecha: '2026-11-04', hora: '18:30' }), true);
  assert.equal(hasConflict(reservations, { trajineraId: 'catrina-alegre', fecha: '2026-11-04', hora: '20:00' }), false);
  assert.equal(hasConflict(reservations, { trajineraId: 'catrina-alegre', fecha: '2026-11-05', hora: '18:30' }), false);
  assert.equal(hasConflict(reservations, { trajineraId: 'otra', fecha: '2026-11-04', hora: '18:30' }), false);
});

test('available trajineras filter by capacity and conflicts', () => {
  const reservations = [
    { folio: 'DM-2026-AAAA', trajineraId: 'catrina-alegre', fecha: '2026-11-04', hora: '18:30', estado: 'confirmada' },
  ];
  const big = availableTrajineras(CONFIG, reservations, { fecha: '2026-11-04', hora: '18:30', pasajeros: 10 });
  assert.ok(big.every((t) => t.capacidadMaxima >= 10));
  assert.ok(!big.some((t) => t.id === 'catrina-alegre'));
  const huge = availableTrajineras(CONFIG, reservations, { fecha: '2026-11-04', hora: '18:30', pasajeros: 999 });
  assert.equal(huge.length, 0);
});

test('alternatives are offered when the requested slot has no availability', () => {
  const reservations = CONFIG.trajineras.map((t, i) => ({
    folio: `DM-2026-00${i}0`,
    trajineraId: t.id,
    fecha: '2026-11-04',
    hora: '18:30',
    estado: 'confirmada',
  }));
  const alts = getAlternativeSlots(CONFIG, reservations, { fecha: '2026-11-04', hora: '18:30', pasajeros: 4 });
  assert.ok(alts.length > 0);
  assert.ok(alts.every((a) => !(a.fecha === '2026-11-04' && a.hora === '18:30')));
});

test('alternatives never offer slots on a non-service date', () => {
  const alts = getAlternativeSlots(CONFIG, [], {
    fecha: '2026-11-03',
    hora: '18:30',
    pasajeros: 4,
    today: T0,
  });
  assert.ok(alts.length > 0);
  assert.ok(alts.every((a) => isServiceDate(a.fecha, { today: T0, config: CONFIG })));
  assert.ok(!alts.some((a) => a.fecha === '2026-11-03'));
});

test('contact validation rejects empty fields and bad formats', () => {
  assert.deepEqual(validateContact({ nombre: 'Ana María López', telefono: '5512345678', correo: 'ana@example.com' }), {});
  assert.ok(validateContact({ nombre: '', telefono: '', correo: '' }).nombre);
  assert.ok(validateContact({ nombre: 'A', telefono: '5512345678', correo: 'ana@example.com' }).nombre);
  assert.ok(validateContact({ nombre: 'Ana López', telefono: '123', correo: 'ana@example.com' }).telefono);
  assert.ok(validateContact({ nombre: 'Ana López', telefono: '5512345678', correo: 'ana.example.com' }).correo);
});

test('phone accepts spaces, dashes and country prefix', () => {
  assert.deepEqual(
    validateContact({ nombre: 'Ana López', telefono: '+52 55 1234 5678', correo: 'ana@example.com' }),
    {},
  );
  assert.deepEqual(
    validateContact({ nombre: 'Ana López', telefono: '55-1234-5678', correo: 'ana@example.com' }),
    {},
  );
});

test('passenger validation enforces integer and capacity limits', () => {
  assert.equal(validatePassengers('4', 10), null);
  assert.ok(validatePassengers('0', 10));
  assert.ok(validatePassengers('2.5', 10));
  assert.ok(validatePassengers('11', 10));
  assert.ok(validatePassengers('abc', 10));
});

test('reservation validation aggregates selection and contact errors', () => {
  const errors = validateReservation({
    rutaId: '',
    trajineraId: '',
    fecha: '',
    hora: '',
    pasajeros: '0',
    contacto: { nombre: '', telefono: '', correo: '' },
    capacidad: 10,
  });
  for (const key of ['rutaId', 'trajineraId', 'fecha', 'hora', 'pasajeros', 'nombre', 'telefono', 'correo']) {
    assert.ok(errors[key], `expected error for ${key}`);
  }
});

test('folios are unique, formatted and avoid collisions with existing ones', () => {
  const existing = ['DM-2026-ABCD'];
  const folio = createFolio(existing, T0, () => 0.1234);
  assert.match(folio, /^DM-\d{4}-[A-Z0-9]{4}$/);
  assert.ok(!existing.includes(folio));
  assert.equal(createFolio([], T0, () => 0.1234), createFolio([], T0, () => 0.1234));
});

test('cancellation policy: 100% at 48h, 50% at 24h, refused below 24h', () => {
  const base = { fecha: '2026-11-04', hora: '18:30', estado: 'confirmada' };
  const far = canCancel(base, new Date('2026-11-01T12:00:00'), CONFIG.politicas);
  assert.equal(far.allowed, true);
  assert.equal(far.reembolsoPct, 100);
  const mid = canCancel(base, new Date('2026-11-03T12:00:00'), CONFIG.politicas);
  assert.equal(mid.allowed, true);
  assert.equal(mid.reembolsoPct, 50);
  const near = canCancel(base, new Date('2026-11-04T10:00:00'), CONFIG.politicas);
  assert.equal(near.allowed, false);
  assert.match(near.mensaje, /24 horas/);
});

test('cancelled reservations stop blocking the slot', () => {
  const reservations = [
    { folio: 'DM-2026-AAAA', trajineraId: 'catrina-alegre', fecha: '2026-11-04', hora: '18:30', estado: 'confirmada' },
  ];
  const now = new Date('2026-11-01T12:00:00');
  const updated = cancelReservation(reservations, 'DM-2026-AAAA', now, CONFIG.politicas);
  assert.equal(updated[0].estado, 'cancelada');
  assert.equal(updated[0].reembolsoPct, 100);
  assert.equal(hasConflict(updated, { trajineraId: 'catrina-alegre', fecha: '2026-11-04', hora: '18:30' }), false);
  assert.equal(activeReservations(updated).length, 0);
});

test('modification is refused inside the 24 hour window', () => {
  const r = { fecha: '2026-11-04', hora: '18:30', estado: 'confirmada' };
  assert.equal(canModify(r, new Date('2026-11-01T12:00:00'), CONFIG.politicas).allowed, true);
  assert.equal(canModify(r, new Date('2026-11-04T10:00:00'), CONFIG.politicas).allowed, false);
});

test('storage adapter round-trips JSON and tolerates corrupt data', () => {
  const store = createStore(fakeStore());
  assert.deepEqual(store.read('x', { a: 1 }), { a: 1 });
  store.write('x', { a: 2 });
  assert.deepEqual(store.read('x', { a: 1 }), { a: 2 });
  store.backend.setItem('bad', '{not json');
  assert.deepEqual(store.read('bad', { ok: true }), { ok: true });
});

test('stale stored photo paths fall back to the bundled photos', () => {
  const merged = mergeConfig({
    trajineras: [
      { id: 'catrina-alegre', imagen: 'assets/img/photos/renamed-old-file.webp' },
    ],
    rutas: [
      { id: 'sendero-animas', imagen: 'assets/img/trajinera-catrina.svg' },
    ],
  });
  const catrina = merged.trajineras.find((t) => t.id === 'catrina-alegre');
  const animas = merged.rutas.find((r) => r.id === 'sendero-animas');
  assert.equal(catrina.imagen, 'assets/img/photos/trajinera-hannah.webp');
  assert.equal(animas.imagen, 'assets/img/photos/ruta-sendero-animas.webp');
});

test('homepage keeps its line and replaces itinerary labels with subtle canal atmosphere', () => {
  const html = readRepoFile('index.html');
  assert.match(html, /por trajinera/);
  assert.match(html, /Miércoles a domingo|Mié–dom/);
  assert.doesNotMatch(html, /Temporada de Día de Muertos/);
  assert.doesNotMatch(html, /El sistema impide/);
  assert.doesNotMatch(html, /Narración adaptada/);
  assert.match(html, /class="paradas__linea canal-line"/);
  assert.doesNotMatch(html, /Altar flotante|Puente del susurro|Isla de las leyendas/);
  assert.match(html, /class="home-hero__sail"/);
  assert.match(html, /class="home-page__rain"/);
  assert.equal(html.indexOf('class="home-page__rain"') < html.indexOf('<main id="main">'), true);
  const css = readRepoFile('assets/css/pages.css');
  assert.equal(css.match(/\.home-hero \.hero__bg\s*\{[^}]*\}/)?.[0].includes('display: none;'), true);
  assert.match(css, /@media \(min-width: 900px\)[\s\S]*?\.home-hero__retrato \{[\s\S]*?box-shadow: var\(--shadow-vela\);/);
  assert.equal(css.match(/\.home-page__rain\s*\{[^}]*\}/)?.[0].includes('position: fixed;'), true);
  assert.match(css, /home-rain-drift/);
  assert.match(css, /prefers-reduced-motion: no-preference/);
});

test('mobile chrome exposes a persistent booking path', () => {
  const ui = readRepoFile('assets/js/ui.js');
  const responsive = readRepoFile('assets/css/responsive.css');
  assert.match(ui, /nav__reserve/);
  assert.match(ui, /data-mobile-booking-bar/);
  assert.match(responsive, /\.mobile-booking-bar/);
  assert.match(responsive, /body\.nav-open \.mobile-booking-bar/);
});

test('trajinera tariffs declare the per-boat unit', () => {
  for (const trajinera of CONFIG.trajineras) {
    assert.equal(trajinera.unidadTarifa, 'por trajinera');
  }
});

test('hero badge keeps its small type scale under the hero paragraph rule', () => {
  const css = readRepoFile('assets/css/pages.css');
  assert.match(css, /\.hero \.home-hero__badge\s*\{[^}]*font-size:\s*0\.78rem/);
});
