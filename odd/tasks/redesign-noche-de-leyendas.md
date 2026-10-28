# Rediseño: Noche de leyendas en el canal

Sitio estático de trajineras de Día de Muertos. Rama `feature/dia-muertos-trajineras-web`. Runner: `node --test`. Sin build. Skill: impeccable (dirección asignada por sorteo).

## Specs

- **S1** · Refinamiento del usuario (verbatim): «me gusta el sorteo, pero agrega distintivos del día de muertos mexicanos, algunas calaveras, flores de sempasuchil, velas que estén iluminando el lugar y que se vea que esa parte es afectada por la luz, que las trajineras se vean de primera y el botón de reservar sea puesto después de las trajineras, y que al ver las rutas también tenga temática de día de muertos, en general todo».
- **S2** · Restricción (verbatim): «conservando las mismas funciones que ya tenemos, solo cambiando el estilo». Nada de ids funcionales, lógica, flujos ni tests cambia; el cambio es de piel.
- **S3** · Mundo: canal a oscuras; velas/veladoras que iluminan de verdad (charcos de luz visibles sobre las superficies que tocan); calaveras y cempasúchil como motivos; línea de agua continua que enciende las paradas del recorrido.
- **S4** · Portada: las trajineras se ven de primera; el botón de reservar se coloca después de las trajineras.
- **S5** · Las 13 vistas comparten la temática de Día de Muertos.
- **S6** · `node --test` 26/26 en verde tras el cambio; Playwright 390×844 y 1440×900 sin overflow ni errores de consola.
- **S7** · Contrato de dirección en `.impeccable/surfaces/index-html.md` (seed:24124cd9a497df61); FINISH: «unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance».

## Tasks

- [x] T1 · Tokens y luz (inline): sistema de veladora (charcos de luz, halos), motivos calavera/cempasúchil, línea de agua; `tokens.css` + clases de luz en `components.css`. `S3` — tokens recalibrados al mundo nocturno (--bg #140a12, --line-strong veladora, --shadow-vela, --vela-pool); primitivas `.vela`, `.escena-vela`, `.canal-line`, `.parada`, `.papel-picado`, `.motivo-*` en components.css.
- [x] T2 · Portada (inline): composición nocturna del hero, trajineras de primera, placa de reserva después de las trajineras, paradas encendidas. `S1, S4` — hero con letrero 3 líneas + retrato en arco con viñeta cálida; foto de día cerrada a noche con overlay; paradas dentro del hero con línea de agua y encendido por IntersectionObserver (`.is-lit`, home.js); placa «¿Listo para subir a bordo?» con veladora justo tras el grid de trajineras. Evidencia: 26/26 tests, overflow 0 y sin errores de consola a 1440 y 390, capturas fold-v3/cta-v3/fold-v3-mobile.
- [ ] T3 · Rutas (inline): `rutas.html` y `ruta.html` con temática de Día de Muertos. `S1, S5`
- [ ] T4 · Trajineras (inline): catálogo y fichas al frente de la luz. `S1, S5`
- [ ] T5 · Reservación (inline): wizard, confirmación y mis reservas con la misma piel. `S5`
- [ ] T6 · Secundarias (inline): tradiciones, cómo llegar, seguridad, privacidad, perfil, admin. `S5`
- [ ] T7 · Cierre (inline): detector, Playwright 390/1440, tests 26/26, DESIGN.md nuevo mundo, commits por unidad. `S6, S7`

## Log

- **L1** · Usuario: «buenos dias, segui» — reanudar la ronda de diseño pendiente.
- **L2** · Elección del usuario (pregunta estructurada + página de decisión cerrada sin respuesta): tomó la asignada «Noche de leyendas en el canal» con el refinamiento verbatim de S1. Telemetría registrada (`choice recorded`). Brief de superficie escrito en `.impeccable/surfaces/index-html.md`.
- **L3** · T1+T2 hechos. Gotcha encontrado: `text-wrap: balance` en headings estruja la caja del h1 (387px) y fuerza 4 líneas aunque quepan; en letreros con quiebre intencional, desactivarlo (`text-wrap: initial`). Otro: `escena-vela` y `.hero` compiten por el mismo `::after` — una escena de luz por elemento y pseudo. La foto hero real es de día: se cerró a noche con overlay (`.home-hero::after`) y filtro en el retrato. Pendiente: temas `theme-color` de las otras 12 páginas en sus tareas.
