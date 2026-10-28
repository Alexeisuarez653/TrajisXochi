import { loadConfig, getRuta, getTarifa } from '../core/data.js';
import { formatMXN } from '../core/pricing.js';
import { getParam, escapeHTML, showToast } from '../ui.js';

const config = loadConfig();
const id = getParam('id');
const ruta = id ? getRuta(id, config) : null;
const host = document.getElementById('route-detail');
const crumb = document.getElementById('breadcrumb-current');

function notFound() {
  if (crumb) crumb.textContent = 'Ruta no encontrada';
  host.innerHTML = `
    <div class="container section">
      <div class="empty-state">
        <img src="assets/img/empty-ofrenda.svg" alt="">
        <h2>No encontramos esa ruta</h2>
        <p>El enlace no corresponde a una de las dos rutas disponibles. Consulta el catálogo para elegir una.</p>
        <a class="btn btn--primary" href="rutas.html">Ver rutas disponibles</a>
      </div>
    </div>`;
}

if (!ruta) {
  notFound();
} else {
  document.title = `${ruta.nombre} · Día de Muertos en trajineras`;
  if (crumb) crumb.textContent = ruta.nombre;

  const distinct =
    ruta.leyendas.length > 0
      ? `<h2>Leyendas que se narran</h2>
         <div class="grid grid--3">
           ${ruta.leyendas
             .map(
               (l) => `<article class="card card--flat">
                 <h3>${escapeHTML(l.titulo)}</h3>
                 <p class="small muted">${escapeHTML(l.texto)}</p>
               </article>`,
             )
             .join('')}
         </div>`
      : `<h2>Actividades culturales</h2>
         <div class="grid grid--3">
           ${(ruta.actividades || [])
             .map(
               (a, i) => `<article class="card card--flat">
                 <p class="eyebrow">Actividad ${i + 1}</p>
                 <p>${escapeHTML(a)}</p>
               </article>`,
             )
             .join('')}
         </div>`;

  const photoStops =
    ruta.paradasFoto?.length
      ? `<p class="small muted">Paradas para fotografías en lugares permitidos: ${ruta.paradasFoto
          .map(escapeHTML)
          .join(' · ')}. Su autorización está por confirmar.</p>`
      : '';

  const food = ruta.alimentos ? `<div class="notice notice--info"><span>${escapeHTML(ruta.alimentos)}</span></div>` : '';

  const priceRows = config.trajineras
    .map((t) => {
      const link = `reservar.html?ruta=${encodeURIComponent(ruta.id)}&trajinera=${encodeURIComponent(t.id)}`;
      return `<tr id="precio-${t.id}">
        <td><strong>${escapeHTML(t.nombre)}</strong><br><span class="tiny muted">${escapeHTML(t.accesibilidad)}</span></td>
        <td>${t.capacidadMaxima} personas</td>
        <td><strong>${formatMXN(getTarifa(t, ruta.id))}</strong><br><span class="tiny muted">por recorrido</span></td>
        <td><a class="btn btn--ghost btn--sm" href="${link}">Elegir</a></td>
      </tr>`;
    })
    .join('');

  host.innerHTML = `
    <section class="container section">
      <div class="route-hero">
        <div>
          <p class="eyebrow">${escapeHTML(ruta.concepto)}</p>
          <h1>${escapeHTML(ruta.nombre)}</h1>
          <p class="lead">${escapeHTML(ruta.descripcion)}</p>
          <div class="route-facts">
            <div class="route-fact"><span>Duración</span><strong>${ruta.duracionMin} minutos</strong></div>
            <div class="route-fact"><span>Precio desde</span><strong>${formatMXN(
              Math.min(...config.trajineras.map((t) => getTarifa(t, ruta.id))),
            )} por trajinera</strong></div>
            <div class="route-fact"><span>Salida</span><strong>${escapeHTML(ruta.salida)}</strong></div>
            <div class="route-fact"><span>Paradas</span><strong>${ruta.itinerario.length} ilustrativas</strong></div>
          </div>
          <div class="btn-row">
            <a class="btn btn--primary" href="reservar.html?ruta=${encodeURIComponent(ruta.id)}">Reservar esta ruta</a>
            <a class="btn btn--ghost" href="rutas.html">Comparar con la otra ruta</a>
          </div>
          <p class="tiny muted" style="margin-top: 1rem;">${escapeHTML(ruta.notaValidacion)}</p>
        </div>
        <div class="route-hero__media">
          <img src="${ruta.imagen}" alt="Ilustración de la ruta ${escapeHTML(ruta.nombre)}">
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container grid grid--2">
        <div class="card">
          <p class="eyebrow">Itinerario</p>
          <h2>Paradas del recorrido</h2>
          <ol class="timeline">
            ${ruta.itinerario
              .map(
                (stop, i) => `<li>
                  <span class="timeline__dot">${i + 1}</span>
                  <span class="timeline__body">
                    <strong>${escapeHTML(stop.lugar)}</strong>
                    <span>${escapeHTML(stop.detalle)}</span>
                  </span>
                </li>`,
              )
              .join('')}
          </ol>
          <p class="tiny muted">Los nombres y la autorización de las paradas están pendientes de confirmar con el operador.</p>
        </div>
        <div class="stack">
          <div class="card">
            <p class="eyebrow">Incluye</p>
            <h3>Servicios de la experiencia</h3>
            <ul class="service-list">
              ${ruta.incluye.map((i) => `<li>${escapeHTML(i)}</li>`).join('')}
            </ul>
            ${food}
          </div>
          <div class="card">
            <p class="eyebrow">Recomendaciones</p>
            <h3>Antes de abordar</h3>
            <ul class="service-list">
              ${ruta.recomendaciones.map((r) => `<li>${escapeHTML(r)}</li>`).join('')}
            </ul>
            <a class="text-link" href="seguridad.html">Ver seguridad y preguntas frecuentes</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        ${distinct}
        ${photoStops}
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <p class="eyebrow">Tarifas por trajinera</p>
            <h2>Elige la embarcación para esta ruta</h2>
            <p class="muted">Precio base por recorrido. Los servicios adicionales se eligen en el siguiente paso.</p>
          </div>
        </div>
        <div class="table-wrap">
          <table class="table">
            <caption class="sr-only">Tarifas de trajineras para ${escapeHTML(ruta.nombre)}</caption>
            <thead>
              <tr><th scope="col">Trajinera</th><th scope="col">Capacidad</th><th scope="col">Tarifa</th><th scope="col">Acción</th></tr>
            </thead>
            <tbody>${priceRows}</tbody>
          </table>
        </div>
        <div class="notice notice--warn" style="margin-top: 1.2rem;">
          <span>Tarifas ilustrativas. El precio final debe mostrarse antes de confirmar y validarse con el operador.</span>
        </div>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        <div class="cta-panel">
          <p class="eyebrow">Reserva de demostración</p>
          <h2>Continúa con fecha, horario y pasajeros</h2>
          <p>Consulta únicamente horarios habilitados y embarcaciones con capacidad suficiente para tu grupo.</p>
          <div class="btn-row">
            <a class="btn btn--primary btn--lg" href="reservar.html?ruta=${encodeURIComponent(ruta.id)}">Reservar ${escapeHTML(ruta.nombre)}</a>
            <a class="btn btn--ghost btn--lg" href="mis-reservas.html">Mis reservaciones</a>
          </div>
        </div>
      </div>
    </section>`;
}

window.addEventListener('error', () => {
  showToast('Ocurrió un error al mostrar la ruta. Recarga la página.', 'error');
});
