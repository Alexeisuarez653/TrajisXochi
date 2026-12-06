# TrajisXochi · Día de Muertos en trajineras

Sitio web multipágina para explorar recorridos de Día de Muertos en Xochimilco y simular la reservación de una trajinera. Integra catálogo, selección de ruta y horario, cotización y gestión de reservas en una experiencia construida con **HTML, CSS y JavaScript puros**.

**Proyecto de portafolio frontend:** no tiene backend ni procesa reservas comerciales. Los datos se guardan en `localStorage` del navegador.

![Portada del sitio de recorridos en trajinera](docs/images/inicio.png)

## Qué demuestra

- **Flujo de reserva en cuatro pasos:** ruta y fecha, trajinera y servicios, contacto, revisión y confirmación local.
- **Reglas de negocio:** capacidad por embarcación, conflictos de horario, cotización y desglose del anticipo y saldo.
- **Gestión local:** folio, consulta, cancelación y un cambio por reservación, sujeto a las reglas de tiempo y disponibilidad.
- **Personalización:** perfil para prellenar datos y panel de edición de contenido, tarifas, imágenes y horarios.
- **Navegación responsive:** catálogo, información cultural y páginas de ayuda para escritorio y móvil.

## Recorrido visual

### Explorar el catálogo

Las tarjetas reúnen fotografías, capacidades, servicios y tarifas para comparar las trajineras antes de reservar.

![Catálogo de trajineras con capacidad y tarifas](docs/images/catalogo.png)

### Revisar una reservación

El resumen presenta ruta, fecha, pasajeros, servicios y costo antes de confirmar. El ejemplo usa dos pasajeros y datos de contacto ficticios.

![Paso de revisión de una reservación ficticia](docs/images/reserva.png)

> Capturas reales tomadas con Playwright sobre un servidor local y un navegador aislado. No se enviaron reservas, pagos ni notificaciones a servicios externos. La presentación comercial de la interfaz no implica un servicio de reserva operativo.

## Tecnologías y habilidades

| Tecnología | Aplicación |
| --- | --- |
| HTML y CSS | Sitio multipágina, formularios y estilos organizados por tokens, componentes y responsive. |
| JavaScript · módulos ES | Separación entre reglas de negocio, controladores de página y utilidades compartidas. |
| `localStorage` | Persistencia de reservas, borradores, perfil y configuración en el navegador actual. |
| Node.js · `node:test` | Pruebas de precios, disponibilidad, validación, folios y gestión de reservas. |

**Flujo principal:** página HTML → controlador JavaScript → reglas de `core/` → almacenamiento local → actualización de la interfaz.

## Ejecutar localmente

Necesitás **Python 3** para servir los archivos. **Node.js** permite ejecutar las pruebas y los scripts de npm; no se requieren dependencias de terceros ni un paso de compilación.

```bash
git clone https://github.com/Alexeisuarez653/TrajisXochi.git
cd TrajisXochi
python3 -m http.server 4173 --bind 127.0.0.1
```

Abrí **http://127.0.0.1:4173/index.html**. También podés iniciar el servidor con `npm run serve`. Usá HTTP, no `file://`, para que carguen los módulos ES.

**Para probar:** entrá en **Reservar**, elegí una fecha futura de servicio y completá el flujo con datos ficticios. El panel **Administración de contenido** usa el PIN de demostración `2468`; no es autenticación segura.

## Páginas

| Página | Propósito |
| --- | --- |
| `index.html` | Portada y accesos principales. |
| `rutas.html` | Comparación de Sendero de las Ánimas y Fiesta de Cempasúchil. |
| `ruta.html?id=...` | Detalle dinámico de una ruta. |
| `trajineras.html` | Catálogo, capacidades y tarifas por embarcación. |
| `reservar.html` | Formulario de cuatro pasos. |
| `confirmacion.html?folio=...` | Comprobante local con folio y desglose. |
| `mis-reservas.html` | Consulta, cancelación y modificación. |
| `admin.html` | Edición de contenido en el navegador actual. |
| `perfil.html` | Datos de contacto y preferencias. |
| `privacidad.html` | Aviso de privacidad y eliminación de datos locales. |
| `tradiciones.html` | Contexto cultural, leyendas y galería. |
| `como-llegar.html` | Información de llegada. |
| `seguridad.html` | Recomendaciones, políticas y preguntas frecuentes. |

## Estructura

```text
assets/css/        Tokens, base, componentes, páginas y responsive
assets/js/core/    Datos, almacenamiento, precios, disponibilidad y reservas
assets/js/pages/   Controladores de cada página
assets/js/ui.js    Navegación, header, footer y avisos compartidos
assets/img/        Ilustraciones SVG
Images/            Fotografías del sitio
tests/             Pruebas con node:test
docs/CONTRACT.md   Contratos de datos, funciones y URLs
```

Detalles: [contrato técnico](docs/CONTRACT.md), [producto](PRODUCT.md) y [sistema visual](DESIGN.md).

## Pruebas y estado verificado

```bash
npm test
# Equivalente: node --test
```

La revisión local del **6 de diciembre de 2026** ejecutó **26 pruebas: 25 pasaron y 1 falló**. El caso de alternativas (`tests/core.test.mjs`) usa `2026-11-04` sin fijar el reloj: al consultar con la fecha actual, esa fecha y sus 21 días de búsqueda ya quedaron atrás. Un diagnóstico separado obtuvo 0 alternativas con el reloj actual y 4 con una fecha de referencia anterior. **La prueba sigue pendiente de corrección; no se cambió el código para preparar este README.**

Se comprobaron la portada, el catálogo y el recorrido del formulario hasta la revisión de la reserva. No se ejecutó una verificación exhaustiva de las 13 páginas.

## Límites de la demostración

- Precios, horarios y políticas se presentan como contenido de demostración, no como oferta comercial verificada.
- No se procesan pagos ni se envían correos, SMS o mensajes reales. El anticipo es un cálculo informativo.
- Los datos no se sincronizan entre dispositivos; el PIN del panel no protege información frente a alguien con acceso al navegador.
- **Restaurar datos ilustrativos** restablece la configuración del panel; **Eliminar mis datos locales** no borra esa configuración.
- El sitio puede servirse en un hosting estático. Para reservas reales harían falta backend, persistencia compartida, autenticación y validación del lado del servidor.
