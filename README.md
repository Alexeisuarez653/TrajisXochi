# Día de Muertos en trajineras — sitio web de demostración

Sitio multipágina en HTML, CSS y JavaScript puros que simula la reservación de una trajinera para las rutas "Sendero de las Ánimas" y "Fiesta de Cempasúchil" en Xochimilco. No tiene backend ni base de datos: todas las reservaciones, el perfil y el contenido editable viven en `localStorage` del navegador.

## Ruta rápida

1. Sirve la carpeta desde un servidor estático (los módulos ES no funcionan con `file://`):

   ```bash
   python3 -m http.server 4173
   ```

2. Abre `http://localhost:4173/index.html`.
3. Reserva desde **Reservar**, consulta el folio en **Mis reservas** y prueba el panel en **Administración de contenido** con el PIN `2468`.

## Páginas

| Página | Propósito |
| --- | --- |
| `index.html` | Portada, propuesta de valor y accesos principales. |
| `rutas.html` | Comparación de las dos rutas temáticas. |
| `ruta.html?id=...` | Detalle dinámico de una ruta. |
| `trajineras.html` | Catálogo con capacidad, tarifas, servicios y disponibilidad. |
| `reservar.html` | Flujo de cuatro pasos: ruta/fecha, trajinera/servicios, contacto y resumen. |
| `confirmacion.html?folio=...` | Comprobante de demostración con folio y desglose. |
| `mis-reservas.html` | Consulta, cancelación y modificación (un cambio por reservación). |
| `admin.html` | Edición local de nombres, descripciones, tarifas, imágenes y horarios. |
| `perfil.html` | Datos de contacto para prellenar reservaciones. |
| `privacidad.html` | Aviso de privacidad y eliminación de datos locales. |
| `tradiciones.html` | Contexto cultural, leyendas y galería. |
| `como-llegar.html` | Referencias de llegada sin direcciones inventadas. |
| `seguridad.html` | Recomendaciones, políticas y preguntas frecuentes. |

## Datos y límites de la demostración

- Todos los precios, horarios, capacidades, paradas y políticas son ilustrativos: "Datos ilustrativos para demostración; confirmar con el operador".
- No se procesan pagos. El anticipo es informativo y el estado de pago permanece "Pendiente de verificación"; una reservación cancelada muestra "No aplica (demostración)".
- Las notificaciones son simuladas: no se envía correo, SMS ni mensaje real.
- Los datos no se sincronizan entre dispositivos ni se comparten con terceros.
- El panel de administración guarda cambios solo en el navegador actual. "Restaurar datos ilustrativos" los elimina; "Eliminar mis datos locales" no borra la configuración del panel.

## Estructura

```text
assets/
  css/        tokens, base, componentes, páginas y responsive
  img/        ilustraciones SVG propias
  js/
    core/     datos, almacenamiento, precios, disponibilidad, validación, folios y reservas
    pages/    controladores de cada página
    ui.js     header, footer, navegación y toasts compartidos
docs/
  CONTRACT.md contrato de datos, APIs, clases y URLs
tests/
  core.test.mjs  pruebas de reglas de negocio con node:test
```

## Pruebas

```bash
node --test
```

Las 20 pruebas cubren precios, disponibilidad sin doble reserva, alternativas, validación de formularios, folios, cancelación y modificación. La interfaz se verificó con Playwright en escritorio y móvil: sin errores de consola, sin desbordes horizontales y con el flujo completo de reserva, cancelación, modificación, administración y borrado de datos.

## Siguiente paso

Publicar el contenido de la carpeta en cualquier hosting estático (GitHub Pages, Netlify o similar) y confirmar que las rutas relativas y los módulos ES cargan correctamente.
