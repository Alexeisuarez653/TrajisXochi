# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primario:** persona que planea un paseo turístico-cultural en trajinera en Xochimilco, CDMX — por Día de Muertos o en cualquier época del año. Necesita entender la oferta (rutas, leyendas, capacidades, tarifas) y completar una reservación sin fricción.
- **Secundario:** operador del embarcadero, que revisa y edita el contenido del catálogo localmente (panel de Administración, PIN 2468).

## Product Purpose

Plataforma de reservación de paseos en trajinera temáticos de Día de Muertos: dos rutas ("Sendero de las Ánimas" y "Fiesta de Cempasúchil") con leyendas del canal narradas durante el recorrido. Éxito: un visitante entiende la oferta en segundos y completa la reservación en cuatro pasos con el precio claro antes de confirmar.

## Positioning

Paseos en trajinera donde las leyendas del canal de Xochimilco se narran como parte del recorrido, con estética y activos de Día de Muertos. Un operador genérico de trajineras no puede copiar la narración de leyendas reales como experiencia central.

## Operating Context

- Sitio estático servido por HTTP local (los ES modules no funcionan al abrir el HTML como archivo; el sitio muestra un aviso explicativo en ese caso).
- Sin backend ni base de datos: reservaciones, borrador, perfil y contenido editable viven en `localStorage` del navegador.
- El pago se realiza en el embarcadero; el sitio no promete cobros en línea ni notificaciones enviadas.
- Proyecto de demostración académico (tercer parcial) presentado visualmente como producto real; la interfaz no dice "demostración".

## Capabilities and Constraints

**Capacidades confirmadas:** 13 vistas (Inicio, Rutas, Detalle de ruta, Trajineras, Reservación en 4 pasos, Confirmación con folio, Mis reservas con cancelación/modificación de un cambio, Tradiciones, Cómo llegar, Seguridad/FAQ, Privacidad, Perfil, Administración). Reglas de negocio: una trajinera no se reserva dos veces en el mismo intervalo; pasajeros ≤ capacidad; fecha y horario habilitados; alternativas cuando no hay disponibilidad; folio único; cálculo de costo centralizado y desglosado antes de confirmar.

**Restricciones confirmadas:**

- Interfaz en español; artefactos técnicos y comentarios en inglés.
- Sin build step ni base de datos; persistencia solo en `localStorage`; opción de limpiar datos.
- Sin lenguaje de "datos ilustrativos para demostración" ni "confirmar con el operador" visible en la interfaz (petición literal del usuario).
- El precio se expresa **por trajinera** (no por persona); servicio todo el año de **miércoles a domingo**; salida en Embarcadero Las Flores.
- Ningún pago figura como verificado.
- **Directiva del usuario (2026-10-27): el estilo visual puede cambiar por completo, pero las funciones existentes se conservan tal cual.**

## Brand Commitments

- Nombre: «Trajineras · Día de Muertos»; logotipo `assets/img/logo-calavera.svg`.
- Frase de la marca: «Navega entre leyendas y tradiciones».
- Fotografías reales del operador en `assets/img/photos/` (7 WebP: hero, embarcadero, dos rutas, tres trajineras).

## Evidence on Hand

- Fotografías reales entregadas en `Images/` y convertidas a `assets/img/photos/` (hero-xochimilco, embarcadero-las-flores, ruta-sendero-animas, ruta-fiesta-cempasuchil, trajinera-hannah, trajinera-la-mas-perra, trajineras-canal).
- Ilustraciones SVG propias (canal, ofrenda, mapa de Xochimilco, rutas, trajineras, logotipo calavera).
- Especificación funcional en `odd/tasks/dia-muertos-trajineras-web.md` (S1–S14) y `odd/tasks/experiencia-real-y-reserva-intuitiva.md`.
- **Ausencias que no se deben fabricar:** testimonios de clientes, reseñas, prensa, cifras de operación reales, logos de socios.

## Product Principles

1. La oferta se entiende a la primera: precio por trajinera, días de servicio y punto de salida visibles sin buscar.
2. Reservar sin atascos: preselección de ruta/fecha/horario, acción principal siempre visible, error junto a la acción.
3. La cultura se muestra con leyendas reales del canal, no como decoración genérica de temporada.
4. Solo se promete lo que el operador puede cumplir: pago en el embarcadero, sin notificaciones enviadas, sin pagos en línea.
5. La piel puede cambiar por completo; las funciones se conservan.

## Accessibility & Inclusion

- Navegación por teclado y estados de foco visibles; etiquetas y errores asociados a cada campo.
- Contraste suficiente sobre fondos oscuros; jerarquía legible en 390 px y escritorio.
- Copy en español claro; jerarquías con encabezados reales (incluye h2 solo para lectores de pantalla donde el diseño lo requiere).
