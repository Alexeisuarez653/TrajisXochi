# Contrato de frontend — Día de Muertos en trajineras (web)

Lee también `odd/tasks/dia-muertos-trajineras-web.md` (specs S1–S14) y revisa
`index.html`, `rutas.html`, `ruta.html` y `trajineras.html` como referencia de estilo.

## Reglas generales

- HTML, CSS y JavaScript puros. Sin frameworks, sin dependencias externas, sin backend ni base de datos.
- Textos de interfaz en **español neutro**. Código, nombres de variables y comentarios en **inglés**.
- No modifiques archivos compartidos: `assets/css/*`, `assets/js/ui.js`, `assets/js/core/*`, páginas ya existentes.
- Si necesitas un ajuste visual puntual, agrega como máximo un bloque `<style>` de 15 líneas al final del `<head>` de tu propia página, comentado con el nombre de la página.
- No agregues imágenes externas ni fotografías. Usa solo `assets/img/*.svg` existentes.
- Toda página debe incluir el aviso: `Datos ilustrativos para demostración; confirmar con el operador.`
- La reserva es de demostración: nunca afirmes pago verificado, disponibilidad real ni envío real de correo.
- No modifiques `odd/tasks/dia-muertos-trajineras-web.md`, `docs/CONTRACT.md`, `tests/` ni `package.json`.

## Shell HTML obligatorio

Cada página debe seguir esta estructura (rutas relativas desde la raíz del sitio):

```html
<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>… · Día de Muertos en trajineras</title>
    <meta name="description" content="…">
    <meta name="theme-color" content="#0d0710">
    <link rel="icon" href="assets/img/logo-calavera.svg" type="image/svg+xml">
    <link rel="stylesheet" href="assets/css/tokens.css">
    <link rel="stylesheet" href="assets/css/base.css">
    <link rel="stylesheet" href="assets/css/components.css">
    <link rel="stylesheet" href="assets/css/pages.css">
    <link rel="stylesheet" href="assets/css/responsive.css">
  </head>
  <body>
    <a class="skip-link" href="#main">Saltar al contenido</a>
    <div id="site-header"></div>
    <main id="main">…</main>
    <div id="site-footer"></div>
    <script type="module" src="assets/js/ui.js"></script>
    <script type="module" src="assets/js/pages/<pagina>.js"></script>
  </body>
</html>
```

`ui.js` inyecta header, footer, navegación móvil y utilidades. No dupliques el header/footer.

## Clases CSS disponibles (no inventes un sistema nuevo)

- Layout: `.container`, `.section`, `.section--tight`, `.section-head`, `.page-hero`, `.page-hero--center`, `.split`, `.grid`, `.grid--2/3/4/auto/wide`, `.stack`, `.row`, `.breadcrumb`.
- Cabecera de sección: `.eyebrow`, `.lead`, `.muted`, `.small`, `.tiny`, `.demo-note`, `.quote`, `.cta-panel`.
- Tarjetas: `.card`, `.card--flat`, `.card--interactive`, `.card__media`, `.card__body`, `.card__meta`, `.card__title`, `.card__foot`.
- Botones: `.btn`, `.btn--primary`, `.btn--secondary`, `.btn--ghost`, `.btn--danger`, `.btn--sm`, `.btn--lg`, `.btn--block`, `.btn-row`, `.text-link`.
- Etiquetas: `.badge`, `.badge--ok/warn/info/danger/solid`, `.chips`, `.chip`, `.chip--accent`.
- Formularios: `.form-grid`, `.form-grid--2`, `.field`, `.input`, `.select`, `.textarea`, `.hint`, `.error`, `.check`, `.option`, `.option-grid`, `.option__body`, `.option__title`, `.option__meta`, `fieldset`.
- Flujo: `.stepper`, `.stepper__item`, `.is-active`, `.is-done`, `.wizard-layout`, `.wizard-step`, `.wizard-actions`, `.aside-summary`, `.route-choice`, `.slot-grid`, `.slot`, `.summary`, `.summary__line`, `.summary__line--total`, `.price`.
- Estados: `.notice`, `.notice--warn/info/danger`, `.empty-state`, `.toast-stack`, `.toast`.
- Tablas: `.table-wrap`, `.table`, `.kv`.
- Específicas: `.ticket`, `.ticket__top`, `.ticket__folio`, `.ticket__body`, `.ticket__grid`, `.ticket__perforation`, `.ticket__actions`, `.qr-demo`, `.reservation-item`, `.reservation-item__head/__folio/__meta/__actions`, `.modify-panel`, `.filters`, `.result-bar`, `.result-count`, `.trajinera-card`, `.trajinera-details`, `.details-toggle`, `.timeline`, `.gallery`, `.map-figure`, `.map-pin`, `.profile-layout`, `.danger-zone`, `.legal-note`, `.admin-gate`, `.admin-section`, `.admin-route`, `.admin-price-grid`, `.hours-editor`.

## Módulos compartidos (importaciones relativas desde `assets/js/pages/`)

### `../ui.js`

```js
mountChrome()                       // ya se ejecuta al importar
getParam(name, fallback = '')       // query string
escapeHTML(value)
formatDateLong('2026-11-04')        // "miércoles 4 de noviembre de 2026"
formatDateShort(iso)
showToast(message, type = 'info', timeout = 4200) // type: info | ok | warn | error
setFieldError(inputEl, message)
clearFieldErrors(scope = document)
hashString(value)
buildQrDemo(seed, size = 9)         // HTML del código visual demostrativo
scrollToId(id)
```

### `../core/data.js`

```js
CONFIG, STORAGE_KEYS
loadConfig()                        // CONFIG + overrides guardados por admin
saveConfig(overrides)               // guarda SOLO overrides en localStorage
clearConfig()
getRuta(id, config = CONFIG)        // { ...ruta } | null
getTrajinera(id, config = CONFIG)
getTarifa(trajinera, rutaId)        // number MXN
precioDesde(config, rutaId)
```

### `../core/pricing.js`

```js
calcQuote({ trajinera, rutaId, serviciosSeleccionados, config })
// -> { tarifaBase, servicios:[{id,nombre,costo}], totalServicios, subtotal,
//      total, anticipoPct, anticipo, saldo, moneda }
formatMXN(1200)                     // "$1,200"
```

### `../core/availability.js`

```js
isServiceDate(iso, { today, config })   // boolean
getSlots(iso, { today, config })        // [{ hora, etiqueta, disponible }]
hasConflict(reservations, { trajineraId, fecha, hora, ignoreFolio })
availableTrajineras(config, reservations, { fecha, hora, pasajeros })
getAlternativeSlots(config, reservations, { fecha, hora, pasajeros, max })
toISODate(date)                     // "YYYY-MM-DD"
```

### `../core/validation.js`

```js
validateName(value) -> string|null
validatePhone(value) -> string|null
validateEmail(value) -> string|null
validatePassengers(value, capacidad) -> string|null
validateContact({ nombre, telefono, correo }) -> { [campo]: mensaje }
validateReservation({ rutaId, trajineraId, fecha, hora, pasajeros, contacto, capacidad }) -> errors
```

### `../core/folio.js`

```js
createFolio(existingFolios, now = new Date(), rng = Math.random) // "DM-2026-AB12"
```

### `../core/reservations.js`

```js
activeReservations(list)
canCancel(reservation, now, politicas) -> { allowed, reembolsoPct, mensaje }
canModify(reservation, now, politicas) -> { allowed, mensaje }
cancelReservation(list, folio, now, politicas) -> nueva lista
applyModification(list, folio, changes, now, politicas) -> nueva lista
reservationStatusLabel(reservation)
paymentStatusLabel(reservation)
```

### `../core/reservation-store.js`

```js
getReservations(), saveReservations(list), addReservation(r), getReservation(folio),
updateReservation(folio, patch), replaceReservations(list), clearReservations(),
getProfile(), saveProfile(profile), clearProfile(),
getDraft(), saveDraft(draft), clearDraft(),
getNotifications(), logNotification(reservation, kind = 'confirmacion'),
clearAllDemoData()
```

## Modelo de reservación (contrato compartido)

```js
{
  folio: 'DM-2026-AB12',
  nombreResponsable, telefono, correo,
  rutaId, rutaNombre,
  trajineraId, trajineraNombre,
  fecha: '2026-11-04', hora: '18:30', duracionMin: 90,
  numeroPasajeros: 4,
  serviciosSeleccionados: ['musica-vivo'],
  desglose: { tarifaBase, servicios, totalServicios, subtotal, total, anticipoPct, anticipo, saldo, moneda },
  tarifaBase, total, anticipo,
  estado: 'confirmada',                    // confirmada | cancelada
  estadoPago: 'pendiente_verificacion',    // nunca 'pagado'
  reembolsoPct: null,
  fechaCreacion: new Date().toISOString(),
  condicionesAceptadas: true,
  notaDemostracion: 'Reservación de demostración sin base de datos; no garantiza un lugar real.'
}
```

Etiquetas visibles: `Confirmada (demostración)`, `Cancelada`, pago `Pendiente de verificación`,
`No aplica (demostración)`. Usa `reservationStatusLabel()` y `paymentStatusLabel()`.

## Contratos de URL

- `reservar.html?ruta=<id>&trajinera=<id>&fecha=YYYY-MM-DD&hora=HH:MM&pasajeros=<n>` — prellenar el flujo.
- Al confirmar: guardar con `addReservation()`, `logNotification()`, `clearDraft()` y redirigir a
  `confirmacion.html?folio=<folio>`.
- `confirmacion.html?folio=<folio>` — si no existe, estado vacío con enlace a `mis-reservas.html`.
- `ruta.html?id=<rutaId>` — ya implementado.

## Accesibilidad y validación

- Todo campo con `<label for>`, `aria-describedby` cuando haya error y mensajes en `.error`.
- Usa `novalidate` en formularios y valida con JS; conserva `type`, `min`, `max`, `inputmode`.
- Botones de acción con texto claro; no dependas solo del color.
- Estados vacíos con `.empty-state` y enlace de salida.
- Mensajes dinámicos en contenedores `aria-live="polite"`.

## Verificación mínima por página

```bash
node --check assets/js/pages/<pagina>.js
python3 -m http.server 4173 --bind 127.0.0.1   # solo si necesitas probar; hay uno corriendo en 4173
```

No hay runner de navegador para los workers: verifica sintaxis y coherencia de IDs/clases. Reporta
cualquier clase faltante en lugar de duplicar CSS.

## Cierre

Al terminar, incluye un bloque `## Key Learnings` con 1–5 aprendizajes reutilizables y guarda las
decisiones relevantes con `mem_save`.
