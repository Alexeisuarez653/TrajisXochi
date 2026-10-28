# Sistema de diseño — Trajineras Día de Muertos

Sitio oscuro, editorial y cálido: la noche del canal como fondo, el cempasúchil como acento y la fotografía real como prueba de la experiencia. La reservación debe sentirse como un flujo corto y visible, no como un formulario largo.

## Principios

1. **La foto vende, la interfaz acompaña.** Las trajineras y los recorridos se muestran con fotografías reales; la decoración gráfica queda para acentos, no para sustituir la experiencia.
2. **Una decisión por pantalla.** Cada paso del flujo tiene una pregunta principal, un estado seleccionado inequívoco y una acción primaria siempre a la vista.
3. **Sin lenguaje de maqueta.** La interfaz habla como un servicio real: fechas, horarios, muelles y precios concretos. Nada de "datos ilustrativos", "demostración" ni "confirmar con el operador".
4. **Oscuro con contraste alto.** Fondo profundo, texto crema y acentos marigold; el turquesa se reserva para foco y estados positivos.
5. **Móvil primero en la reservación.** La barra de acción y el resumen deben seguir siendo utilizables a 390 px.

## Fundamentos

### Color

| Token | Valor | Uso |
| --- | --- | --- |
| `--bg` | `#0d0710` | Fondo base nocturno |
| `--bg-soft` | `#170d1d` | Secciones alternas |
| `--surface` | `#221129` | Tarjetas y header |
| `--cream` | `#fff4e0` | Texto principal |
| `--cream-soft` | `#ecd8bc` | Texto secundario |
| `--muted` | `#c6adcf` | Metadatos y ayudas |
| `--marigold` | `#ffa41b` | Acción primaria, precios, foco de marca |
| `--marigold-deep` | `#e8750a` | Gradientes y hover |
| `--magenta` | `#d63384` | Acento cultural |
| `--turquoise` | `#2ec4b6` | Foco visible y estados positivos |
| `--error` | `#ff7b7b` | Errores de validación |
| `--line` | `rgba(255,244,224,.14)` | Bordes suaves |

### Tipografía

- Display: `Iowan Old Style`, `Palatino`, serif. Títulos con `text-wrap: balance`.
- Cuerpo: `Avenir Next`, `Avenir`, `Segoe UI`, sistema.
- Escala: `h1 clamp(2.4rem, 6vw, 4.3rem)`, `h2 clamp(1.75rem, 3.6vw, 2.65rem)`, `h3 clamp(1.2rem, 2.2vw, 1.5rem)`.
- Cuerpo 1rem/1.6; metadatos 0.72–0.9rem; máx. 70ch por párrafo.

### Espacio, radio y sombra

- Contenedor `1180px`; gutter `clamp(1rem, 4vw, 2.5rem)`.
- Radios: 8 / 12 / 20 / 30 / pill.
- Sombras: `--shadow-1`, `--shadow-2`, `--shadow-glow` para la acción primaria.
- Secciones con `padding-block` fluido y separadores de 1px.

### Fotografía

Las fotos viven en `Images/` y se publican en `assets/img/photos/` con nombres semánticos, recorte 4:3 o 16:9 y `object-fit: cover`.

| Archivo | Contenido | Uso |
| --- | --- | --- |
| `BN-CDMX-Xochimilco-47.jpg` | Filas de trajineras coloridas en el embarcadero | Hero y ruta Fiesta de Cempasúchil |
| `TrajinLasFlores.jpg` | Arco del Embarcadero Las Flores con papel picado | Cómo llegar y punto de encuentro |
| `unnamed.jpg` | Trajinera "Leonora" navegando al atardecer | Ruta Sendero de las Ánimas |
| `unnamed-2.jpg` | Trajinera "Felicidades" con mesa y remo | Detalle de experiencia |
| `images-4.jpeg` | Trajineras verdes amarradas en el canal | Catálogo y galería |
| `trajin.jpeg.webp` | Trajinera "La más perra" vista desde el muelle | Catálogo |
| `HANNA_600X600.webp` | Trajinera "Hannah" decorada, vista frontal | Tarjeta destacada |
| `LogoSkull.png` | Calavera blanca y negra | Recurso de marca alterno; el favicon sigue en SVG |

Reglas: `loading="lazy"` salvo hero; `alt` descriptivo; pie de foto solo cuando aporte contexto; no usar fotos como fondo de texto sin velo.

## Componentes

| Componente | Clases | Regla |
| --- | --- | --- |
| Botón | `.btn`, `.btn--primary`, `.btn--secondary`, `.btn--ghost`, `.btn--danger`, `.btn--lg`, `.btn--block` | Primario marigold sólido; una sola acción primaria por bloque |
| Tarjeta | `.card`, `.card--flat`, `.card__media`, `.card__body` | Imagen arriba, título, metadatos y acción |
| Opción seleccionable | `.option`, `.option__thumb`, `.option__body` | Borde marigold y fondo cálido cuando `input:checked` |
| Horario | `.slot`, `.slot-grid` | Radio visual tipo pastilla; estado seleccionado claro |
| Stepper | `.stepper`, `.stepper__item` | 4 pasos, paso activo y completado visibles |
| Resumen | `.summary`, `.summary__line`, `.summary__line--total` | Precio total con jerarquía fuerte |
| Aviso | `.notice`, `.notice--info`, `.notice--warn`, `.notice--danger` | Solo para información operativa real, nunca para "demo" |
| Badge | `.badge`, `.badge--ok`, `.badge--warn`, `.badge--danger` | Disponibilidad, capacidad y estado |
| Prosa | `.prose` | Aviso de privacidad y páginas editoriales |

## Patrones de página

- **Inicio:** hero fotográfico con velo, propuesta de valor, dos rutas y prueba visual.
- **Rutas:** comparación lado a lado con foto, duración, precio e itinerario.
- **Trajineras:** filtros compactos (ruta, fecha, horario, pasajeros) y grid de tarjetas con foto real; el botón "Reservar" lleva la selección al flujo.
- **Reservación:** ver abajo.
- **Confirmación:** comprobante tipo ticket con folio, estado de pago pendiente, desglose y acciones.
- **Mis reservaciones:** contadores, filtros, tarjetas con cancelar/modificar.
- **Admin, perfil y privacidad:** formularios sobrios, estados de guardado y confirmaciones destructivas.

## Flujo de reservación

Problema actual: el paso 1 exige seleccionar ruta, fecha, horario y pasajeros, pero la ruta no viene seleccionada, el error aparece lejos del botón y el botón "Continuar" queda fuera de la vista. Un usuario puede creer que está bloqueado.

Reglas nuevas:

1. **Ruta preseleccionada** con la primera opción y tarjeta marcada; el usuario puede cambiarla.
2. **Fecha y horario con valores por defecto útiles**: siguiente fecha de servicio y primer horario disponible.
3. **Resumen persistente** en escritorio y barra inferior fija en móvil con el total y la acción "Continuar".
4. **Validación junto a la acción**: mensaje visible arriba de la barra de acción y foco en el primer campo inválido.
5. **Estados seleccionados inconfundibles**: borde marigold, fondo cálido, check visible.
6. **Menos fricción**: los servicios adicionales son opcionales y se pueden omitir; el botón de continuar nunca se deshabilita sin explicar por qué.

## Copy

- Tono: cálido, directo, cultural; sin exageraciones publicitarias.
- Datos concretos: "Embarcadero Las Flores", "Miércoles a domingo", "90 minutos", "$850 por recorrido".
- Prohibido en la interfaz: "demostración", "datos ilustrativos", "confirmar con el operador", "sin base de datos", "reserva de prueba".
- Estados de pago permitidos: "Pendiente de verificación" y "No aplica".

## Accesibilidad y responsive

- Foco visible turquesa de 3px; navegación por teclado en stepper, opciones y modales.
- Contraste mínimo AA sobre fondos oscuros; no usar marigold como texto pequeño sobre crema.
- Breakpoints en 1024, 820 y 600 px; sin scroll horizontal a 390 px.
- Imágenes con `alt`; iconos decorativos `aria-hidden`.
- Áreas táctiles de 44px en acciones móviles.

## Estado y siguientes decisiones

- Las reservas siguen en `localStorage`; la interfaz no promete sincronización entre dispositivos.
- El panel de administración mantiene el PIN `2468` como control de acceso local.
- Pendiente: sustituir las ilustraciones SVG de rutas y trajineras por las fotos de `Images/` en todas las vistas, y retirar el lenguaje de maqueta del HTML, los datos y los scripts.
