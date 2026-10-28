import { createStore } from './storage.js';

export const STORAGE_KEYS = {
  config: 'dm_config_v1',
  reservations: 'dm_reservations_v1',
  profile: 'dm_profile_v1',
  notifications: 'dm_notifications_v1',
  session: 'dm_session_v1',
};

const SERVICIOS = [
  { id: 'musica-vivo', nombre: 'Música en vivo', costo: 350, detalle: 'Trío tradicional durante el recorrido.' },
  { id: 'fotografia', nombre: 'Fotografía del recorrido', costo: 200, detalle: 'Sesión breve en paradas autorizadas.' },
  { id: 'alimentos', nombre: 'Botana y bebidas', costo: 250, detalle: 'Botana y bebidas para compartir durante el recorrido.' },
  { id: 'altar-personalizado', nombre: 'Altar personalizado', costo: 300, detalle: 'Ofrenda breve con el nombre del grupo.' },
];

export const CONFIG = {
  meta: {
    sitio: 'Día de Muertos en trajineras',
    frase: 'Navega entre leyendas y tradiciones',
    lugar: 'Canales de Xochimilco, Ciudad de México',
    moneda: 'MXN',
    version: '1.0',
  },
  politicas: {
    anticipoPct: 30,
    cancelacionHoras: 48,
    modificacionHoras: 24,
    cancelacion: [
      'Cancelación sin costo hasta 48 horas antes del recorrido.',
      'Entre 48 y 24 horas antes se reconoce el 50% del anticipo.',
      'Con menos de 24 horas no es posible cancelar.',
    ],
    modificacion: [
      'El cambio de fecha u horario se permite hasta 24 horas antes, sujeto a disponibilidad.',
      'Solo se permite un cambio por reservación.',
      'Las diferencias de tarifa, si existen, se muestran antes de confirmar.',
    ],
    pago:
      'El anticipo del 30% se cubre en el embarcadero al confirmar y el saldo antes de abordar. El sitio no solicita datos bancarios.',
  },
  horarios: ['16:30', '18:00', '19:30', '21:00'],
  diasServicio: [0, 3, 4, 5, 6],
  fechasBloqueadas: ['2026-11-02', '2026-11-16', '2026-12-24', '2026-12-31'],
  rutas: [
    {
      id: 'sendero-animas',
      nombre: 'Sendero de las Ánimas',
      concepto: 'Tradiciones, ofrendas y leyendas a la luz de las velas.',
      descripcion:
        'Un recorrido nocturno por los canales dedicado a las tradiciones del Día de Muertos. La narración guía al grupo entre ofrendas flotantes, relatos de leyendas mexicanas y estaciones iluminadas con velas y cempasúchil.',
      duracionMin: 90,
      salida: 'Embarcadero Las Flores, Xochimilco',
      puntoEncuentro: 'Muelle principal, Embarcadero Las Flores',
      incluye: ['Narración de leyendas', 'Decoración con cempasúchil', 'Iluminación con velas LED', 'Chaleco salvavidas'],
      itinerario: [
        { lugar: 'Muelle de salida', detalle: 'Bienvenida, registro del grupo y entrega de chalecos.' },
        { lugar: 'Altar flotante', detalle: 'Explicación de los elementos de una ofrenda tradicional.' },
        { lugar: 'Isla de las leyendas', detalle: 'Relatos breves narrados durante la navegación.' },
        { lugar: 'Puente del susurro', detalle: 'Estación de escucha y música ambiental.' },
        { lugar: 'Regreso al muelle', detalle: 'Cierre del recorrido y recomendaciones finales.' },
      ],
      leyendas: [
        { titulo: 'La Llorona', texto: 'Relato tradicional adaptado para la narración del recorrido.' },
        { titulo: 'El Charro Negro', texto: 'Leyenda popular contada de forma breve y respetuosa durante la travesía.' },
        { titulo: 'Las ánimas del canal', texto: 'Relato de tradición oral adaptado para la experiencia; no se presenta como hecho histórico.' },
      ],
      actividades: [],
      recomendaciones: [
        'Llegar 20 minutos antes al punto de encuentro.',
        'Usar calzado cómodo y ropa abrigadora.',
        'Seguir las indicaciones del personal durante la navegación.',
        'Mantener el volumen bajo para escuchar la narración.',
      ],
      imagen: 'assets/img/photos/ruta-sendero-animas.webp',
    },
    {
      id: 'fiesta-cempasuchil',
      nombre: 'Fiesta de Cempasúchil',
      concepto: 'Música tradicional, color y actividades culturales.',
      descripcion:
        'Una experiencia festiva sobre el agua con música tradicional, decoración de cempasúchil y actividades culturales. El recorrido incluye paradas para fotografías en lugares permitidos y un ambiente pensado para celebrar en grupo.',
      duracionMin: 120,
      salida: 'Embarcadero Las Flores, Xochimilco',
      puntoEncuentro: 'Muelle principal, Embarcadero Las Flores',
      incluye: ['Música tradicional', 'Decoración festiva', 'Actividades culturales', 'Chaleco salvavidas'],
      itinerario: [
        { lugar: 'Muelle de salida', detalle: 'Bienvenida y organización de grupos.' },
        { lugar: 'Mirador de cempasúchil', detalle: 'Parada breve para fotografías en zona permitida.' },
        { lugar: 'Estación musical', detalle: 'Presentación de música tradicional y participación del grupo.' },
        { lugar: 'Taller cultural', detalle: 'Actividad breve de papel picado o calaveritas literarias.' },
        { lugar: 'Regreso al muelle', detalle: 'Cierre festivo y recomendaciones finales.' },
      ],
      leyendas: [],
      actividades: [
        'Música tradicional en vivo.',
        'Taller breve de papel picado.',
        'Dinámica de calaveritas literarias.',
        'Paradas para fotografías en puntos autorizados.',
      ],
      paradasFoto: ['Mirador de cempasúchil', 'Estación musical'],
      alimentos: 'Botana y bebidas disponibles como servicio adicional; su costo no está incluido salvo que se seleccione.',
      recomendaciones: [
        'Llegar 20 minutos antes al punto de encuentro.',
        'Respetar las zonas autorizadas para fotografías.',
        'Mantener el volumen del grupo sin interferir con otras embarcaciones.',
        'Seguir las indicaciones del personal durante la navegación.',
      ],
      imagen: 'assets/img/photos/ruta-fiesta-cempasuchil.webp',
    },
  ],
  trajineras: [
    {
      id: 'catrina-alegre',
      nombre: 'La Catrina Alegre',
      capacidadMaxima: 18,
      unidadTarifa: 'por trajinera',
      tarifas: { 'sendero-animas': 850, 'fiesta-cempasuchil': 1100 },
      serviciosIncluidos: ['Chalecos salvavidas', 'Decoración temática', 'Música ambiental'],
      serviciosAdicionales: SERVICIOS,
      accesibilidad: 'Acceso con apoyo del personal del embarcadero.',
      reglasUso: ['No exceder la capacidad autorizada.', 'Permanecer sentado durante la navegación.', 'No introducir objetos que puedan caer al canal.'],
      imagen: 'assets/img/photos/trajinera-hannah.webp',
    },
    {
      id: 'laurel-brujo',
      nombre: 'El Laurel del Brujo',
      capacidadMaxima: 14,
      unidadTarifa: 'por trajinera',
      tarifas: { 'sendero-animas': 800, 'fiesta-cempasuchil': 1000 },
      serviciosIncluidos: ['Chalecos salvavidas', 'Iluminación temática', 'Cobijas'],
      serviciosAdicionales: SERVICIOS,
      accesibilidad: 'Embarcación con espacio lateral para apoyo.',
      reglasUso: ['No exceder la capacidad autorizada.', 'Seguir las indicaciones del capitán.', 'Evitar el uso de bocinas externas.'],
      imagen: 'assets/img/photos/ruta-fiesta-cempasuchil.webp',
    },
    {
      id: 'cempasuchil-fuego',
      nombre: 'Cempasúchil de Fuego',
      capacidadMaxima: 22,
      unidadTarifa: 'por trajinera',
      tarifas: { 'sendero-animas': 950, 'fiesta-cempasuchil': 1200 },
      serviciosIncluidos: ['Chalecos salvavidas', 'Decoración floral', 'Sonido ambiental'],
      serviciosAdicionales: SERVICIOS,
      accesibilidad: 'Acceso por rampa sujeta a disponibilidad del embarcadero.',
      reglasUso: ['No exceder la capacidad autorizada.', 'No encender velas reales a bordo.', 'Respetar las zonas de silencio.'],
      imagen: 'assets/img/photos/trajinera-la-mas-perra.webp',
    },
    {
      id: 'remo-susurro',
      nombre: 'Remo del Susurro',
      capacidadMaxima: 10,
      unidadTarifa: 'por trajinera',
      tarifas: { 'sendero-animas': 700, 'fiesta-cempasuchil': 900 },
      serviciosIncluidos: ['Chalecos salvavidas', 'Narración grabada', 'Botella de agua'],
      serviciosAdicionales: SERVICIOS,
      accesibilidad: 'Embarcación pequeña, con espacio limitado para movilidad reducida.',
      reglasUso: ['No exceder la capacidad autorizada.', 'Mantener el equilibrio al abordar.', 'No arrojar residuos al canal.'],
      imagen: 'assets/img/photos/trajineras-canal.webp',
    },
    {
      id: 'ofrenda-flotante',
      nombre: 'Ofrenda Flotante',
      capacidadMaxima: 26,
      unidadTarifa: 'por trajinera',
      tarifas: { 'sendero-animas': 1100, 'fiesta-cempasuchil': 1400 },
      serviciosIncluidos: ['Chalecos salvavidas', 'Altar decorativo', 'Iluminación LED', 'Sonido ambiental'],
      serviciosAdicionales: SERVICIOS,
      accesibilidad: 'Espacio central despejado para sillas de ruedas.',
      reglasUso: ['No exceder la capacidad autorizada.', 'No manipular la decoración del altar.', 'Seguir las indicaciones del personal.'],
      imagen: 'assets/img/photos/ruta-sendero-animas.webp',
    },
  ],
  contenido: {
    tradiciones: [
      { titulo: 'Ofrendas y altares', texto: 'Las ofrendas reúnen flores, velas, comida y recuerdos para honrar a quienes ya no están. La experiencia del recorrido explica estos elementos sin sustituir la información de especialistas locales.' },
      { titulo: 'Cempasúchil', texto: 'La flor de cempasúchil da color y aroma al recorrido. Su presencia es decorativa y busca acercar al visitante a la tradición.' },
      { titulo: 'Papel picado', texto: 'El papel picado acompaña altares y celebraciones. En la ruta Fiesta de Cempasúchil se ofrece un taller breve.' },
      { titulo: 'Leyendas', texto: 'Las leyendas son relatos de tradición oral. Los textos del sitio son adaptaciones para la narración y no se presentan como versiones históricas definitivas.' },
    ],
    seguridad: [
      'Usar chaleco salvavidas durante todo el recorrido.',
      'Respetar la capacidad máxima autorizada de cada embarcación.',
      'Permanecer sentado y seguir las indicaciones del personal.',
      'No encender velas reales ni fuego a bordo.',
      'Mantener los objetos personales lejos del borde del canal.',
      'Llegar 20 minutos antes al punto de encuentro.',
    ],
    faq: [
      { pregunta: '¿La reservación es real?', respuesta: 'Sí. Al confirmar recibes un folio con la ruta, la fecha, el horario y la trajinera. El pago se cubre en el embarcadero.' },
      { pregunta: '¿Se realiza un cobro?', respuesta: 'El sitio no cobra en línea ni solicita datos bancarios. El anticipo del 30% y el saldo se pagan en el embarcadero.' },
      { pregunta: '¿Puedo cancelar?', respuesta: 'Sí, dentro de las condiciones mostradas antes de reservar: sin costo hasta 48 horas antes y 50% entre 48 y 24 horas antes. Con menos de 24 horas no es posible cancelar.' },
      { pregunta: '¿Dónde se guardan mis datos?', respuesta: 'En el almacenamiento local de este navegador. Puedes eliminarlos desde Perfil o Privacidad.' },
      { pregunta: '¿Los horarios pueden cambiar?', respuesta: 'Son los horarios publicados para cada fecha. Si hay un cambio, el embarcadero se comunica al teléfono registrado.' },
    ],
    comoLlegar: {
      direccion: 'Embarcadero Las Flores, Xochimilco, Ciudad de México',
      referencias: [
        'Llega al Embarcadero Las Flores, en la zona de canales de Xochimilco.',
        'Desde la estación Xochimilco del Tren Ligero, toma un taxi local hasta el embarcadero.',
        'Preséntate 20 minutos antes del horario reservado en el muelle principal.',
      ],
      mapaNota: 'Vista de la zona de canales. Usa el mapa de tu teléfono para llegar al Embarcadero Las Flores.',
    },
    privacidad: [
      'Se solicitan únicamente nombre, teléfono y correo del responsable para gestionar la reservación.',
      'Los datos se guardan en el almacenamiento local del navegador y no se envían a un servidor.',
      'No se solicitan contraseñas, datos bancarios ni información sensible.',
      'Puedes eliminar tus datos desde Perfil o Privacidad en cualquier momento.',
      'El pago se realiza en el embarcadero; el sitio no almacena información bancaria.',
    ],
  },
};

const BUNDLED_PHOTOS = new Set([
  'assets/img/photos/embarcadero-las-flores.webp',
  'assets/img/photos/hero-xochimilco.webp',
  'assets/img/photos/ruta-fiesta-cempasuchil.webp',
  'assets/img/photos/ruta-sendero-animas.webp',
  'assets/img/photos/trajinera-hannah.webp',
  'assets/img/photos/trajinera-la-mas-perra.webp',
  'assets/img/photos/trajineras-canal.webp',
]);

function normalizePhoto(value, fallback) {
  return typeof value === 'string' && BUNDLED_PHOTOS.has(value) ? value : fallback;
}

function mergeById(base, overrides = []) {
  if (!Array.isArray(overrides)) return base;
  return base.map((item) => {
    const patch = overrides.find((o) => o && o.id === item.id);
    if (!patch) return item;
    return { ...item, ...patch, imagen: normalizePhoto(patch.imagen, item.imagen) };
  });
}

export function mergeConfig(overrides = {}) {
  if (!overrides || typeof overrides !== 'object') return CONFIG;
  return {
    ...CONFIG,
    ...overrides,
    meta: { ...CONFIG.meta, ...(overrides.meta || {}) },
    politicas: { ...CONFIG.politicas, ...(overrides.politicas || {}) },
    horarios: Array.isArray(overrides.horarios) && overrides.horarios.length ? overrides.horarios : CONFIG.horarios,
    rutas: mergeById(CONFIG.rutas, overrides.rutas),
    trajineras: mergeById(CONFIG.trajineras, overrides.trajineras),
    contenido: { ...CONFIG.contenido, ...(overrides.contenido || {}) },
  };
}

export function loadConfig() {
  const store = createStore();
  return mergeConfig(store.read(STORAGE_KEYS.config, {}));
}

export function saveConfig(overrides) {
  const store = createStore();
  return store.write(STORAGE_KEYS.config, overrides);
}

export function clearConfig() {
  createStore().remove(STORAGE_KEYS.config);
}

export function getRuta(id, config = CONFIG) {
  return config.rutas.find((r) => r.id === id) || null;
}

export function getTrajinera(id, config = CONFIG) {
  return config.trajineras.find((t) => t.id === id) || null;
}

export function getTarifa(trajinera, rutaId) {
  if (!trajinera || !trajinera.tarifas) return 0;
  return Number(trajinera.tarifas[rutaId]) || 0;
}

export function precioDesde(config, rutaId) {
  const precios = config.trajineras.map((t) => getTarifa(t, rutaId)).filter((n) => n > 0);
  return precios.length ? Math.min(...precios) : 0;
}
