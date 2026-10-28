import { createStore } from './storage.js';

export const STORAGE_KEYS = {
  config: 'dm_config_v1',
  reservations: 'dm_reservations_v1',
  profile: 'dm_profile_v1',
  notifications: 'dm_notifications_v1',
  session: 'dm_session_v1',
};

const NOTA = 'Datos ilustrativos para demostración; confirmar con el operador.';

const SERVICIOS = [
  { id: 'musica-vivo', nombre: 'Música en vivo', costo: 350, detalle: 'Trío tradicional durante el recorrido.' },
  { id: 'fotografia', nombre: 'Fotografía del recorrido', costo: 200, detalle: 'Sesión breve en paradas autorizadas.' },
  { id: 'alimentos', nombre: 'Botana y bebidas', costo: 250, detalle: 'Opciones por confirmar con el operador.' },
  { id: 'altar-personalizado', nombre: 'Altar personalizado', costo: 300, detalle: 'Ofrenda breve con el nombre del grupo.' },
];

export const CONFIG = {
  meta: {
    sitio: 'Día de Muertos en trajineras',
    frase: 'Navega entre leyendas y tradiciones',
    lugar: 'Canales de Xochimilco, Ciudad de México',
    temporada: 'Temporada de Día de Muertos',
    moneda: 'MXN',
    nota: NOTA,
    version: '1.0',
  },
  politicas: {
    anticipoPct: 30,
    cancelacionHoras: 48,
    modificacionHoras: 24,
    cancelacion: [
      'Cancelación sin costo hasta 48 horas antes del recorrido.',
      'Entre 48 y 24 horas antes se reconoce el 50% del anticipo.',
      'Con menos de 24 horas no es posible cancelar en esta demostración.',
    ],
    modificacion: [
      'El cambio de fecha u horario se permite hasta 24 horas antes, sujeto a disponibilidad.',
      'Solo se permite un cambio por reservación en esta demostración.',
      'Las diferencias de tarifa, si existen, se muestran antes de confirmar.',
    ],
    pago:
      'No se procesan pagos reales. La reservación queda como demostración y el pago permanece pendiente de verificación.',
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
      salida: 'Embarcadero por confirmar con el operador',
      puntoEncuentro: 'Muelle de salida por confirmar con el operador',
      incluye: ['Narración de leyendas', 'Decoración con cempasúchil', 'Iluminación con velas LED', 'Chaleco salvavidas'],
      itinerario: [
        { lugar: 'Muelle de salida', detalle: 'Bienvenida, registro del grupo y entrega de chalecos.' },
        { lugar: 'Altar flotante', detalle: 'Explicación de los elementos de una ofrenda tradicional.' },
        { lugar: 'Isla de las leyendas', detalle: 'Relatos breves narrados durante la navegación.' },
        { lugar: 'Puente del susurro', detalle: 'Estación de escucha y música ambiental.' },
        { lugar: 'Regreso al muelle', detalle: 'Cierre del recorrido y recomendaciones finales.' },
      ],
      leyendas: [
        { titulo: 'La Llorona', texto: 'Relato tradicional adaptado para la narración del recorrido; su versión definitiva debe validarse con el operador.' },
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
      imagen: 'assets/img/ruta-animas.svg',
      notaValidacion: 'Itinerario, duración y paradas ilustrativos; confirmar con el operador.',
    },
    {
      id: 'fiesta-cempasuchil',
      nombre: 'Fiesta de Cempasúchil',
      concepto: 'Música tradicional, color y actividades culturales.',
      descripcion:
        'Una experiencia festiva sobre el agua con música tradicional, decoración de cempasúchil y actividades culturales. El recorrido incluye paradas para fotografías en lugares permitidos y un ambiente pensado para celebrar en grupo.',
      duracionMin: 120,
      salida: 'Embarcadero por confirmar con el operador',
      puntoEncuentro: 'Muelle de salida por confirmar con el operador',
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
        'Música tradicional en vivo, sujeta a confirmación del operador.',
        'Taller breve de papel picado.',
        'Dinámica de calaveritas literarias.',
        'Paradas para fotografías en puntos autorizados.',
      ],
      paradasFoto: ['Mirador de cempasúchil', 'Estación musical'],
      alimentos: 'Opciones de alimentos y bebidas por confirmar con el operador; su costo no está incluido salvo que se seleccione como servicio adicional.',
      recomendaciones: [
        'Llegar 20 minutos antes al punto de encuentro.',
        'Respetar las zonas autorizadas para fotografías.',
        'Mantener el volumen del grupo sin interferir con otras embarcaciones.',
        'Seguir las indicaciones del personal durante la navegación.',
      ],
      imagen: 'assets/img/ruta-fiesta.svg',
      notaValidacion: 'Actividades, duración y paradas ilustrativas; confirmar con el operador.',
    },
  ],
  trajineras: [
    {
      id: 'catrina-alegre',
      nombre: 'La Catrina Alegre',
      capacidadMaxima: 18,
      unidadTarifa: 'por recorrido',
      tarifas: { 'sendero-animas': 850, 'fiesta-cempasuchil': 1100 },
      serviciosIncluidos: ['Chalecos salvavidas', 'Decoración temática', 'Música ambiental'],
      serviciosAdicionales: SERVICIOS,
      accesibilidad: 'Acceso con apoyo del personal; confirmar condiciones del muelle con el operador.',
      reglasUso: ['No exceder la capacidad autorizada.', 'Permanecer sentado durante la navegación.', 'No introducir objetos que puedan caer al canal.'],
      imagen: 'assets/img/trajinera-1.svg',
      notaValidacion: NOTA,
    },
    {
      id: 'laurel-brujo',
      nombre: 'El Laurel del Brujo',
      capacidadMaxima: 14,
      unidadTarifa: 'por recorrido',
      tarifas: { 'sendero-animas': 800, 'fiesta-cempasuchil': 1000 },
      serviciosIncluidos: ['Chalecos salvavidas', 'Iluminación temática', 'Cobijas'],
      serviciosAdicionales: SERVICIOS,
      accesibilidad: 'Embarcación con espacio lateral para apoyo; confirmar con el operador.',
      reglasUso: ['No exceder la capacidad autorizada.', 'Seguir las indicaciones del capitán.', 'Evitar el uso de bocinas externas.'],
      imagen: 'assets/img/trajinera-2.svg',
      notaValidacion: NOTA,
    },
    {
      id: 'cempasuchil-fuego',
      nombre: 'Cempasúchil de Fuego',
      capacidadMaxima: 22,
      unidadTarifa: 'por recorrido',
      tarifas: { 'sendero-animas': 950, 'fiesta-cempasuchil': 1200 },
      serviciosIncluidos: ['Chalecos salvavidas', 'Decoración floral', 'Sonido ambiental'],
      serviciosAdicionales: SERVICIOS,
      accesibilidad: 'Acceso por rampa sujeta a disponibilidad del embarcadero.',
      reglasUso: ['No exceder la capacidad autorizada.', 'No encender velas reales a bordo.', 'Respetar las zonas de silencio.'],
      imagen: 'assets/img/trajinera-3.svg',
      notaValidacion: NOTA,
    },
    {
      id: 'remo-susurro',
      nombre: 'Remo del Susurro',
      capacidadMaxima: 10,
      unidadTarifa: 'por recorrido',
      tarifas: { 'sendero-animas': 700, 'fiesta-cempasuchil': 900 },
      serviciosIncluidos: ['Chalecos salvavidas', 'Narración grabada', 'Botella de agua'],
      serviciosAdicionales: SERVICIOS,
      accesibilidad: 'Embarcación pequeña; confirmar acceso y movilidad con el operador.',
      reglasUso: ['No exceder la capacidad autorizada.', 'Mantener el equilibrio al abordar.', 'No arrojar residuos al canal.'],
      imagen: 'assets/img/trajinera-4.svg',
      notaValidacion: NOTA,
    },
    {
      id: 'ofrenda-flotante',
      nombre: 'Ofrenda Flotante',
      capacidadMaxima: 26,
      unidadTarifa: 'por recorrido',
      tarifas: { 'sendero-animas': 1100, 'fiesta-cempasuchil': 1400 },
      serviciosIncluidos: ['Chalecos salvavidas', 'Altar decorativo', 'Iluminación LED', 'Sonido ambiental'],
      serviciosAdicionales: SERVICIOS,
      accesibilidad: 'Espacio central despejado; confirmar condiciones del muelle con el operador.',
      reglasUso: ['No exceder la capacidad autorizada.', 'No manipular la decoración del altar.', 'Seguir las indicaciones del personal.'],
      imagen: 'assets/img/trajinera-5.svg',
      notaValidacion: NOTA,
    },
  ],
  contenido: {
    tradiciones: [
      { titulo: 'Ofrendas y altares', texto: 'Las ofrendas reúnen flores, velas, comida y recuerdos para honrar a quienes ya no están. La experiencia del recorrido explica estos elementos sin sustituir la información de especialistas locales.' },
      { titulo: 'Cempasúchil', texto: 'La flor de cempasúchil da color y aroma a la temporada. Su presencia en el recorrido es decorativa y busca acercar al visitante a la tradición.' },
      { titulo: 'Papel picado', texto: 'El papel picado acompaña altares y celebraciones. En la ruta Fiesta de Cempasúchil se propone un taller breve, sujeto a confirmación del operador.' },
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
      { pregunta: '¿La reservación es real?', respuesta: 'No. Es una demostración académica sin base de datos ni conexión con un operador turístico. El folio es de prueba y no garantiza un lugar.' },
      { pregunta: '¿Se realiza un cobro?', respuesta: 'No se procesan pagos reales. El anticipo mostrado es informativo y el estado del pago queda pendiente de verificación.' },
      { pregunta: '¿Puedo cancelar?', respuesta: 'Sí, dentro de las condiciones mostradas antes de reservar: sin costo hasta 48 horas antes y 50% entre 48 y 24 horas antes. Con menos de 24 horas no es posible cancelar en la demostración.' },
      { pregunta: '¿Dónde se guardan mis datos?', respuesta: 'Solo en el almacenamiento local de este navegador. Puedes eliminarlos desde Perfil o Privacidad.' },
      { pregunta: '¿Los horarios son oficiales?', respuesta: 'No. Horarios, precios, capacidades y paradas son ilustrativos y deben confirmarse con el operador.' },
    ],
    comoLlegar: {
      direccion: 'Punto de salida por confirmar con el operador',
      referencias: [
        'El embarcadero definitivo se asignará al confirmar la operación con el operador.',
        'Se recomienda llegar 20 minutos antes del horario reservado.',
        'El punto de encuentro se mostrará en la confirmación de la reservación.',
      ],
      mapaNota: 'Mapa ilustrativo sin dirección oficial; no usar para planear el traslado.',
    },
    privacidad: [
      'Se solicitan únicamente nombre, teléfono y correo del responsable para identificar la reservación de demostración.',
      'Los datos se guardan en el almacenamiento local del navegador y no se envían a un servidor.',
      'No se solicitan contraseñas, datos bancarios ni información sensible.',
      'Puedes eliminar los datos de demostración desde Perfil o Privacidad en cualquier momento.',
      'Este sitio es un ejercicio académico y no representa una operación turística real.',
    ],
  },
};

function mergeById(base, overrides = []) {
  if (!Array.isArray(overrides)) return base;
  return base.map((item) => {
    const patch = overrides.find((o) => o && o.id === item.id);
    return patch ? { ...item, ...patch } : item;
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
