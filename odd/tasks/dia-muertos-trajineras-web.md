# Día de Muertos en trajineras — versión web

Objetivo: plataforma turística y cultural demostrativa (Día de Muertos, Xochimilco) en HTML, CSS y JavaScript puros, multipágina, sin base de datos.
Branch: `feature/dia-muertos-trajineras-web` · Estrategia de entrega: `single-pr` (sitio estático). Runner: `node --test` (descubre `tests/*.test.mjs`) para lógica; verificación con Playwright para UI.

## Specs

- **S1.** Sitio estático multipágina con HTML, CSS y JS; sin backend ni base de datos (PDF: "Por el momento no usamos bases de datos eso lo dejamos para el tercer parcial.").
- **S2.** Inicio muestra nombre y logotipo, imagen temática, la frase "Navega entre leyendas y tradiciones", accesos para iniciar, reservar y consultar rutas. El selector de idioma es opcional y se declara fuera de alcance.
- **S3.** Catálogo de trajineras con nombre, imagen, capacidad máxima, precio, servicios incluidos y adicionales, disponibilidad por fecha/horario, reglas de uso y accesibilidad.
- **S4.** Dos rutas comparables, "Sendero de las Ánimas" y "Fiesta de Cempasúchil", diferenciadas por experiencia e itinerario: descripción, paradas, leyendas/actividades, duración, punto de salida, precio y recomendaciones.
- **S5.** Flujo de reservación: elegir ruta y trajinera, fecha y horario, número de pasajeros, costo total, datos de contacto, confirmación con folio único.
- **S6.** Requisitos funcionales RF-01 a RF-15 cubiertos: rutas, embarcaciones, selección de ruta/fecha/horario/trajinera, registro, costo, folio, consulta de reservas, cancelación/modificación, disponibilidad sin doble reserva, notificación simulada, administración de contenido y aviso de privacidad.
- **S7.** Reglas de negocio: (1) una trajinera no se reserva dos veces en el mismo intervalo; (2) pasajeros ≤ capacidad; (3) fecha y hora habilitadas; (4) precio visible antes de confirmar; (5) ningún pago se marca como verificado; (6) sin disponibilidad se ofrecen alternativas; (7) cancelación respeta las condiciones comunicadas antes de reservar.
- **S8.** No funcionales: navegación sencilla entre páginas HTML, diseño responsivo con media queries, validación de formularios con HTML y JavaScript, compatibilidad con navegadores modernos, privacidad de datos y código mantenible.
- **S9.** Todos los precios, capacidades, horarios, paradas y políticas se marcan como "Datos ilustrativos para demostración; confirmar con el operador".
- **S10.** Persistencia únicamente en `localStorage` (reservas, perfil, contenido administrable); opción para limpiar datos de demostración; sin contraseñas ni datos de pago.
- **S11.** Al menos 12 vistas: Inicio, Rutas, Detalle de ruta, Trajineras, Fecha y horario, Datos de reservación, Resumen, Confirmación, Mis reservaciones, Tradiciones y leyendas, Cómo llegar, Seguridad y FAQ, Privacidad, Perfil y Administración de contenido.
- **S12.** El cálculo del costo está centralizado, se actualiza con cada selección y se muestra desglosado antes de confirmar. Un pago solo puede figurar como "Pendiente de verificación" o "No aplica (demostración)".
- **S13.** La lógica de negocio (precios, disponibilidad, validación, folios, cancelación) tiene pruebas automatizadas con `node --test` y no depende del DOM.
- **S14.** El idioma principal de la interfaz es español; los artefactos técnicos y comentarios van en inglés.

## Convenciones de UI (para implementación)

- Tokens en `assets/css/tokens.css`; base y componentes en `base.css`, `components.css`, `pages.css`, `responsive.css`.
- Cada página incluye `<div id="site-header"></div>`, `<main>`, `<div id="site-footer"></div>` y carga `assets/js/ui.js` (módulo) que inyecta header/footer y estado activo.
- Clases reutilizables: `.btn`, `.btn--primary`, `.btn--ghost`, `.card`, `.badge`, `.field`, `.error`, `.stepper`, `.summary`, `.grid`, `.section`, `.notice`, `.price`, `.tag`.
- Datos y servicios en `assets/js/core/*.js` (ES modules, sin DOM). Páginas en `assets/js/pages/*.js`.
- Marcas visibles de demostración: `.demo-note` en header/footer y en cualquier dato no validado.

## Tasks

- [x] **T1** — Datos ilustrativos y capa de almacenamiento (`core/data.js`, `core/storage.js`). Ruta: inline.
- [x] **T2** — Servicios de negocio con pruebas primero: precios, disponibilidad/conflictos, validación, folios, cancelación (`core/*.js`, `tests/*.test.mjs`). Ruta: inline.
- [x] **T3** — Sistema de diseño: tokens, CSS, ilustraciones SVG, `ui.js` (header/footer/nav/toasts). Ruta: inline.
- [x] **T4** — Inicio (`index.html`). Ruta: inline.
- [x] **T5** — Rutas y detalle dinámico (`rutas.html`). Ruta: inline.
- [x] **T6** — Catálogo de trajineras (`trajineras.html`). Ruta: inline.
- [x] **T7** — Flujo de reservación multipaso (`reservar.html`, `pages/reservar.js`). Ruta: delegated.
- [x] **T8** — Confirmación con folio (`confirmacion.html`, `pages/confirmacion.js`). Ruta: delegated.
- [x] **T9** — Mis reservaciones, cancelación y modificación (`mis-reservas.html`, `pages/mis-reservas.js`). Ruta: delegated.
- [x] **T10** — Administración de contenido (`admin.html`, `pages/admin.js`). Ruta: delegated.
- [x] **T11** — Vistas informativas y perfil (`tradiciones.html`, `como-llegar.html`, `seguridad.html`, `privacidad.html`, `perfil.html`). Ruta: delegated.
- [x] **T12** — Verificación, README y cierre. Ruta: inline.

## Log

- **L1** — "quiero que te guies con el anterior proyecto de trajineras de app de kotlin multiplatform, pero ahora sera en la web con estos requerimientos del archivo /Users/christianalexeimaravillasuarez/Downloads/Practica_Trajineras_Web.pdf"
- **L2** — PDF extraído (4 páginas): flujo general, dos rutas, RF-01..RF-15, 7 reglas de negocio, no funcionales, evaluación centrada en diseño/creatividad, información de rutas, formulario de reservación y funcionamiento; sin base de datos.
- **L3** — Contexto del proyecto previo recuperado de Engram y de `contexto_app_dia_muertos_trajineras.md`; se conserva la dirección visual "Ofrenda de itinerarios" y el contenido/configuración ilustrativa.
- **L4** — El proyecto KMP completo en `Documents/trajinera` ya no contiene fuentes (solo `.idea`); se toma como referencia el contenido/decisiones documentadas, no código reutilizable.
- **L5** — Decisiones: sitio multipágina estático (lo pide el PDF), ilustraciones SVG propias en lugar de fotografías no autorizadas, selector de idioma declarado opcional y fuera del alcance mínimo, panel de contenido basado en `localStorage`.
- **L6** — T1–T6 implementados y verificados con `node --test` (19/19) y Playwright (sin errores de consola, sin desbordes en 1440 px y 390 px). Commit `f24d50f`.
- **L7** — Contrato técnico compartido creado en `docs/CONTRACT.md` para el trabajo en paralelo de las vistas restantes. Commit `9a2929e`.
- **L8** — T7–T11 completados por cuatro escritores en paralelo con superficies disjuntas (`reservar`/`confirmacion`, `mis-reservas`, `admin`/`perfil`/`privacidad`, vistas informativas). Sin archivos compartidos modificados; integración sin conflictos.
- **L9** — Verificación de integración con Playwright: 13 vistas en 1440 px y 390 px sin errores de consola, imágenes rotas ni desbordes; flujo completo reserva → folio → cancelación (100% simulado) → segunda reserva → modificación persistida; perfil prellena la reserva; panel guarda tarifa y se refleja en la vista pública; restauración y borrado de datos correctos.
- **L10** — Correcciones de integración: `getAlternativeSlots()` ya no ofrece horarios en fechas sin servicio (+ prueba RED→GREEN, 20/20); `trajineras.js` muestra el aviso de fecha sin servicio aunque no haya horario; miniaturas de trajinera con tamaño consistente; espaciado del comprobante; borrador de reserva se guarda al cambiar ruta/fecha/horario/trajinera/servicios; se eliminó una frase duplicada en privacidad. README agregado.
- **L11** — Corrección de alcance en L6: el total de pruebas tras L10 es 20/20; la afirmación 19/19 corresponde al estado previo a la prueba de alternativas.
- **L12** — Cierre en commits revisables: `3e8ec32` (alternativas), `9d92df2` (reserva y comprobante), `a76a6d2` (mis reservaciones), `2f3fcd3` (admin/perfil/privacidad), `2c2ff01` (vistas informativas) y el commit de documentación final. Verificación final: `node --test` 20/20 y Playwright sin fallos.
