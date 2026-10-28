# Experiencia real y reservación intuitiva

Sitio estático de trajineras de Día de Muertos. Rama `feature/dia-muertos-trajineras-web`. Runner: `node --test`. Sin build.

## Specs

- **S1** · La reservación no debe sentirse atascada en el paso 1: ruta, fecha y horario deben llegar preseleccionados, la acción principal debe estar siempre visible y el error debe aparecer junto a la acción.
- **S2** · No debe aparecer en la interfaz que los datos son de demostración ni que algo debe confirmarse con el operador. Texto literal solicitado: «no quiero que aparezca que son datos de demostracion o que se debe de consultar con el operador».
- **S3** · Las trajineras y las rutas deben ilustrarse con las fotografías reales entregadas en `Images/`.
- **S4** · La operación debe expresarse de forma concreta: Embarcadero Las Flores, horarios miércoles a domingo y pago en el embarcadero, sin prometer cobros en línea ni notificaciones enviadas.
- **S5** · Se conservan los flujos existentes: reservar, confirmar, consultar, modificar, cancelar, perfil, administración y privacidad, con pruebas en verde y revisión responsive.
- **S6** · `DESIGN.md` define principios, tokens, componentes y reglas del flujo de reservación; los cambios deben respetarlo.
- **S7** · La portada debe hacer explícito que el precio es por trajinera, indicar que el servicio corre todo el año de miércoles a domingo, mostrar momentos reales del itinerario en lugar de features del sistema y ofrecer una acción de reserva persistente en móvil; la cita de la portada no debe atribuirse a una fuente inexistente.
- **S8** · El flujo de reservación debe explicar su propio entorno: al abrir el sitio como archivo (`file://`) se muestra un aviso con la instrucción de servirlo por HTTP en lugar de una página muerta; los paths de foto guardados que ya no existen vuelven al archivo incluido; y en móvil la barra de acciones no tapa el campo de fecha.

## Tasks

- [x] T1 · Fotos: convertir y copiar `Images/` a `assets/img/photos/`; actualizar datos, home, rutas, trajineras, cómo llegar y galería. `S3`
- [x] T2 · Reserva: preseleccionar ruta, fecha y horario; barra de acción persistente; estados seleccionados y textos de avance claros. `S1`
- [x] T3 · Núcleo de copy: `data.js` y `ui.js` sin lenguaje de demostración; políticas, FAQ y contacto concretos. `S2, S4`
- [x] T4 · Páginas HTML: portada, rutas, trajineras, tradiciones, cómo llegar, seguridad, privacidad, perfil, admin, reservar, confirmación y mis reservas. `S2, S4`
- [x] T5 · Copy dinámico en JS: confirmación, mis reservas, perfil, admin, rutas, ruta, trajineras, seguridad, tradiciones, cómo llegar. `S2, S4`
- [x] T6 · Verificación: `node --test`, Playwright 1440×900 y 390×844, flujos completos y revisión de imágenes. `S5`
- [ ] T7 · Cierre: commits por unidad de trabajo y actualización de este documento. `S5`
- [x] T8 · Chrome móvil (inline): enlace «Reservar recorrido» en el menú y barra inferior persistente en páginas públicas; ocultarla con el menú abierto. `S7`
- [x] T9 · Precio (inline): unidad «por trajinera» en datos y superficies públicas; stats del hero con precio, duración y punto de encuentro. `S7`
- [x] T10 · Temporada (inline): retirar «Temporada de Día de Muertos» y comunicar miércoles a domingo; ajustar FAQ y contenido. `S7`
- [x] T11 · Narrativa (inline): reemplazar la banda de features del sistema por momentos del itinerario y convertir la cita en pull-quote sin atribución. `S7`
- [x] T12 · Badge y verificación (inline): corregir la cascada a 0.78rem; pruebas de portada, chrome y unidad; Playwright 390×844 y 1440×900. `S7`
- [x] T13 · Fotos (inline): whitelist de fotos incluidas en `normalizePhoto` (fallback a archivo incluido para paths guardados inexistentes); test RED→GREEN. `S8`
- [x] T14 · Boot (inline): `app-boot.js` clásico con aviso «Abre el sitio con un servidor local» en las 13 páginas + flag `__DM_APP_READY` en `ui.js` + CSS del aviso. `S8`
- [x] T15 · Barra móvil (inline): `.wizard-actions` de una fila en ≤520 px (64 px, sin solape con `#fecha`); verificado con Playwright. `S8`

## Log

- **L8** · 2026-10-27 · Reportes del usuario: «que se pueda ver la foto de la trajinera que hay y que se pueda elegir fecha... debe ser un bug»; «sigo sin poder pasar la ruta y fecha, la elijo pero al darle el boton de continuar con la trajinera, no pasa nada»; «en mi navegador de vscode si funciona, pero si le doy en el html y lo abro en safari o en brave, sigue sin funcionar, parece que no se actualizan los cambios». Causa raíz reproducida: abrir el HTML por `file://` bloquea los ES modules por CORS (origen `null`); el JS nunca corre, por eso «no se actualizan los cambios». En `http://` el flujo pasa de paso 1 a 2 sin errores. Arreglos: T13–T15 (whitelist de fotos, aviso de arranque, barra compacta). `node --test` 26/26. Pendiente del reporte anterior: T7 (commits) y README/DESIGN.md.
- **L7** · 2026-10-27 · Crítica Impeccable de `index.html`: 25/36 (Acceptable), identidad visual autoral y esqueleto de marketing genérico. Prioridades P1: sin CTA de reserva persistente en móvil y precio sin unidad; P2: sin fechas de temporada, banda que vende el sistema, cita con formato de testimonio y badge a 20.8 px por cascada. Decisiones del usuario: «CTA móvil + precio (Recomendado)», «Es todo el año», «Los 5 prioritarios (Recomendado)». Alcance: S7/T8–T12, ruta inline. La crítica completa quedó en `.impeccable/critique/2026-10-28T04-00-20Z__index-html.md`.

- **L6** · Verificación: `node --test` 21/21 en verde; flujos Playwright completos (reservar → confirmar → cancelar → reservar de nuevo → modificar → perfil → admin → privacidad) sin errores de consola; barrido 1440×900 y 390×844 sin overflow; 10 enlaces internos OK; pasos 1–4 revisados visualmente. La única aserción fallida del script temporal es la vieja espera de «aviso de demostración», retirada a propósito (S2). Queda T7: commits por unidad y cierre.

- **L1** · «What did we do so far?» — contexto de sesión previa.
- **L2** · «Continue if you have next steps, or stop and ask for clarification if you are unsure how to proceed.» — continuar la implementación.
- **L3** · Solicitud original: «sigue sin ser muy intuitivo reservar. cuando entre a la pagina de reservar, habia que llenar y no era obvio que hacer... no quiero que aparezca que son datos de demostracion o que se debe de consultar con el operador... quiero que en la pagina se vean imagenes de las trajineras... en la carpeta Images... revisa si hay un DESIGN.md y sino crealo... carga la skill impeccable». Diagnóstico reproducido: el flujo funciona al elegir ruta, horario y «Continuar»; el problema es que nada llega preseleccionado, el error queda lejos de la acción y el botón cae bajo el pliegue.
- **L4** · `DESIGN.md` creado. Skill `impeccable` cargada; contexto `reservar.html` devuelve `SCOPED_EXISTING_ALLOWED` sin `PRODUCT.md`, por lo que se permite un refinamiento acotado con los tokens existentes.
- **L5** · Fotos convertidas a WebP en `assets/img/photos/` (hero, embarcadero, dos rutas, tres trajineras adicionales).
