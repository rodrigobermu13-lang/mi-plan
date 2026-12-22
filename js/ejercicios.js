// =====================================================================
// ejercicios.js — Todos los ejercicios del plan, tal cual el anexo.
//
// Cada ejercicio tiene:
//   nombre, emoji (hasta que estén las fotos), medida ('reps' o 's'),
//   rango [mínimo, máximo], porLado ('mano', 'pierna' o nada),
//   partes (si se hace en varias direcciones), ritmo (bajar en X s),
//   tecnica, facil, dificil { texto, rango? }, variante,
//   antebrazos: true si es del "bloque de antebrazos".
// =====================================================================

export const REGLAS = [
  'Cada serie termina cuando queda 1 repetición en reserva con buena técnica.',
  'En los ejercicios de tendones, el peso tiene que permitir bajar en 4 segundos.',
  'Dolor punzante en muñeca, codo u hombro: ese ejercicio se corta ese día.',
];

// Material de la etapa final (se va sumando: ver ETAPAS_DE_MATERIAL)
export const MATERIAL = [
  'Mochila cargada con botellas o paquetes de 1 kg (siempre la misma carga)',
  '1 botella de 1,5 o 2 litros llena',
  'Toalla',
  'Marco de puerta vacío',
  'Almohada',
  'Cronómetro (la app ya tiene uno)',
];

export const SENALES_DE_ALERTA = {
  titulo: 'Cortar el bloque de antebrazos por 2 sesiones si:',
  senales: [
    'Duele la muñeca, o el costado de adentro o de afuera del codo, y sigue al día siguiente.',
    'Duele al agarrar cosas o al abrir un frasco.',
    'El dolor empeora durante la serie, en vez de ser cansancio que se va al descansar.',
  ],
  medico: 'Si sigue después de una semana: contarle a un adulto e ir al médico.',
};

// ---------------------------------------------------------------------
// Calentamiento express (4 minutos, antes de cada sesión)
// ---------------------------------------------------------------------

export const CALENTAMIENTO = {
  nombre: 'Calentamiento express',
  cuando: '4 minutos, antes de cada sesión',
  pasos: [
    { nombre: 'Marcha en el lugar', cantidad: '1 minuto', segundos: 60, tecnica: 'Subir las rodillas y mover los brazos.', emoji: '🚶' },
    { nombre: 'Abrir y cerrar las manos', cantidad: '30 segundos', segundos: 30, tecnica: 'Rápido y con fuerza.', emoji: '🖐️' },
    { nombre: 'Círculos de muñeca', cantidad: '10 para cada lado', tecnica: 'Girar las muñecas haciendo círculos, 10 para cada lado.', emoji: '🔄' },
    {
      nombre: 'Mecer las muñecas en cuatro apoyos',
      cantidad: '10 con los dedos hacia adelante y 10 con los dedos hacia atrás',
      tecnica: 'Manos en el piso, mover el cuerpo hacia adelante y hacia atrás, 10 veces con los dedos hacia adelante y 10 con los dedos hacia atrás.',
      emoji: '🤲',
    },
    {
      nombre: 'Flexiones escapulares',
      cantidad: '1 x 10',
      tecnica: 'En posición de flexión con los brazos rectos, juntar y separar los omóplatos sin doblar los codos.',
      emoji: '💪',
    },
  ],
};

// ---------------------------------------------------------------------
// Cuello y columna (todas las noches, 5 minutos)
// ---------------------------------------------------------------------

export const CUELLO = {
  nombre: 'Cuello y columna',
  cuando: 'Todas las noches, 5 minutos',
  pasos: [
    {
      nombre: 'Retracción de mentón',
      cantidad: '10 veces, 3 segundos cada una',
      tecnica: 'Sentado con la espalda recta, llevar el mentón hacia atrás como haciendo papada, sin bajar la cabeza. 3 segundos, 10 veces.',
      emoji: '🙂',
    },
    {
      nombre: 'Giros de cuello',
      cantidad: '5 por lado',
      tecnica: 'Girar la cabeza despacio a la derecha y a la izquierda, solo hasta donde empieza la molestia.',
      emoji: '↔️',
    },
    {
      nombre: 'Inclinación lateral',
      cantidad: '20 a 30 segundos por lado',
      segundos: 30,
      lados: ['Lado derecho', 'Lado izquierdo'],
      tecnica: 'Llevar la oreja hacia el hombro sin subir el hombro, con la mano apoyada encima de la cabeza sin tirar.',
      emoji: '🙆',
    },
    {
      nombre: 'Gato-vaca',
      cantidad: '10 veces, lento',
      tecnica: 'En cuatro apoyos, redondear la espalda mirando al ombligo y después arquearla mirando adelante.',
      emoji: '🐈',
    },
    {
      nombre: 'Rotación de la parte alta de la espalda',
      cantidad: '8 por lado',
      tecnica: 'En cuatro apoyos, con una mano en la nuca, llevar el codo hacia el techo girando el pecho.',
      emoji: '🔄',
    },
    {
      nombre: 'Postura del niño',
      cantidad: '30 segundos',
      segundos: 30,
      tecnica: 'De rodillas, con la cola hacia los talones, los brazos estirados adelante y la frente apoyada. Respirar lento.',
      emoji: '🧘',
    },
  ],
  aviso:
    'Consultá a un médico si el dolor de cuello sigue después de 2 semanas, baja al brazo, o hay hormigueo, falta de fuerza o dolor de cabeza fuerte.',
};

// ---------------------------------------------------------------------
// Ejercicios de las sesiones
// ---------------------------------------------------------------------

export const EJERCICIOS = {
  // ----- Sesión A: tendones, antebrazos y espalda -----
  'isometria-muneca': {
    nombre: 'Isometría de muñeca (4 direcciones)',
    emoji: '✋',
    medida: 's',
    rango: [30, 30],
    partes: ['Hacia arriba', 'Hacia abajo', 'Hacia el lado del pulgar', 'Hacia el lado del meñique'],
    descansoEntrePartes: true,
    antebrazos: true,
    tecnica:
      'Sentado, con el antebrazo apoyado en la pierna y la mano afuera de la rodilla. La otra mano frena mientras la muñeca empuja hacia arriba, sin moverse. Repetir hacia abajo, hacia el lado del pulgar y hacia el lado del meñique. Empujar al 70-80 % de la fuerza, no al máximo.',
    facil: 'Empujar más suave.',
    dificil: { texto: '40-45 segundos.', rango: [40, 45] },
  },
  'curl-muneca': {
    nombre: 'Curl de muñeca con mochila',
    emoji: '🎒',
    medida: 'reps',
    rango: [12, 15],
    ritmo: 'Bajando en 4 segundos.',
    antebrazos: true,
    tecnica:
      'Sentado, con los antebrazos apoyados en los muslos, las palmas hacia arriba y las manos afuera de las rodillas. Agarrar la mochila con las dos manos y subir solo con las muñecas.',
    facil: 'Sacar carga de la mochila.',
    dificil: { texto: 'Agregar carga.' },
  },
  'curl-inverso': {
    nombre: 'Curl inverso de muñeca con botella',
    emoji: '🧴',
    medida: 'reps',
    rango: [12, 15],
    porLado: 'mano',
    ritmo: 'Bajando en 4 segundos.',
    antebrazos: true,
    tecnica:
      'Como el curl de muñeca, pero con la palma hacia abajo y la botella en una mano. Es el que más protege el codo.',
    facil: 'Botella más chica o con menos agua.',
    dificil: { texto: 'Bajar en 5 segundos.' },
  },
  'remo-marco': {
    nombre: 'Remo en el marco de la puerta',
    emoji: '🚪',
    medida: 'reps',
    rango: [6, 12],
    tecnica:
      'Parado frente a un marco vacío, con las puntas de los pies cerca. Agarrar el marco con las dos manos a la altura del pecho, dejarse caer hacia atrás con los brazos y el cuerpo rectos, y tirar del pecho hacia el marco juntando los omóplatos. Bajar lento. Si se resbalan las manos, la serie termina.',
    facil: 'Pies más lejos del marco.',
    dificil: { texto: 'Pies más cerca, o con un solo brazo.' },
  },
  'remo-mochila': {
    nombre: 'Remo con mochila inclinado',
    emoji: '🎒',
    medida: 'reps',
    rango: [8, 12],
    ritmo: 'Bajando en 3 segundos.',
    tecnica:
      'De pie, con las rodillas un poco dobladas, inclinarse con la espalda recta, casi paralela al piso. Mochila en las dos manos, con los brazos estirados. Tirar de la mochila hacia la panza juntando los omóplatos. Si la espalda se redondea, sacar carga.',
    facil: 'Menos carga.',
    dificil: { texto: 'Más carga o una pausa de 1 segundo arriba.' },
  },
  'mochila-toalla': {
    nombre: 'Sostener la mochila con la toalla',
    emoji: '🎒',
    medida: 's',
    rango: [30, 40],
    porLado: 'mano',
    antebrazos: true,
    tecnica:
      'Pasar la toalla por la manija de la mochila, juntar las dos puntas y agarrarlas con una sola mano, apretando. Mochila colgando, con el brazo estirado y los hombros derechos.',
    facil: 'Agarrar directo de la manija.',
    dificil: { texto: 'Más carga o retorcer la toalla para que quede más gruesa.' },
  },

  // ----- Sesión B: pecho, hombros y plancha -----
  ranita: {
    nombre: 'Ranita (frog stand)',
    emoji: '🐸',
    medida: 's',
    rango: [10, 20],
    tecnica:
      'En cuclillas, manos en el piso al ancho de los hombros, dedos bien abiertos. Rodillas apoyadas en la parte de atrás de los brazos, arriba de los codos. Inclinarse hacia adelante mirando un poco adelante hasta que los pies se despeguen solos. Almohada delante de la cara.',
    facil: 'Un pie apoyado y el otro despegado, alternando.',
    dificil: { texto: 'Más segundos y menos peso en los codos.' },
  },
  'plancha-inclinada': {
    nombre: 'Plancha inclinada (planche lean)',
    emoji: '🤸',
    medida: 's',
    rango: [15, 25],
    tecnica:
      'Posición de flexión con los brazos rectos y los dedos girados hacia afuera. Empujar el piso, cuerpo recto y glúteos apretados. Llevar los hombros hacia adelante, más allá de las manos, apoyado en las puntas de los pies.',
    facil: 'Inclinarse menos.',
    dificil: { texto: 'Inclinarse más.' },
  },
  'pseudo-plancha': {
    nombre: 'Flexiones pseudo-plancha',
    emoji: '💪',
    medida: 'reps',
    rango: [6, 10],
    tecnica:
      'Flexión con las manos a la altura de la cintura, dedos hacia afuera y el cuerpo inclinado hacia adelante. Codos pegados al cuerpo.',
    facil: 'Con las rodillas apoyadas, o flexiones normales si todavía no salen 10 seguidas.',
    dificil: { texto: 'Más inclinación.' },
  },
  hollow: {
    nombre: 'Hollow body',
    emoji: '🍌',
    medida: 's',
    rango: [20, 40],
    tecnica:
      'Boca arriba, con la cintura pegada al piso. Levantar los hombros y las piernas estiradas unos centímetros, brazos estirados hacia atrás, el cuerpo como una banana. Si la cintura se despega, la serie termina. Mientras moleste el cuello, cabeza apoyada.',
    facil: 'Rodillas dobladas y brazos a los costados.',
    dificil: { texto: 'Piernas más bajas.' },
  },
  pike: {
    nombre: 'Flexiones pike',
    emoji: '🔺',
    medida: 'reps',
    rango: [6, 10],
    tecnica: 'Desde la flexión, llevar la cola arriba formando una V invertida. Bajar la cabeza hacia el piso entre las manos y empujar.',
    facil: 'Con las rodillas apoyadas o la V menos cerrada.',
    dificil: { texto: 'Bajar en 3 segundos con una pausa de 1 segundo abajo.' },
  },
  diamante: {
    nombre: 'Flexiones diamante',
    emoji: '💎',
    medida: 'reps',
    rango: [6, 12],
    tecnica: 'Manos juntas debajo del pecho, formando un triángulo con los pulgares y los índices. Bajar con los codos pegados al cuerpo.',
    facil: 'Con las rodillas apoyadas o las manos un poco más separadas.',
    dificil: { texto: 'Bajar en 3 segundos con una pausa de 1 segundo abajo.' },
  },
  'plancha-dedos': {
    nombre: 'Plancha en la punta de los dedos (rodillas apoyadas)',
    emoji: '🖐️',
    medida: 's',
    rango: [15, 20],
    tecnica:
      'Como una plancha alta con las rodillas apoyadas, pero sobre las yemas de los 5 dedos, con los dedos un poco doblados. Si duele un dedo, apoyar más la palma.',
    dificil: { texto: 'Más segundos; más adelante, sin apoyar las rodillas.' },
  },

  // ----- Sesión C: piernas y agarre -----
  zancada: {
    nombre: 'Zancada hacia atrás con pausa',
    emoji: '🦵',
    medida: 'reps',
    rango: [8, 12],
    porLado: 'pierna',
    tecnica:
      'Paso largo hacia atrás, bajar la rodilla de atrás hasta casi tocar el piso, sin golpearla, y quedarse 2 segundos. Torso recto, con la rodilla de adelante apuntando a la punta del pie. Volver empujando con el talón de adelante. Todas las repeticiones con una pierna y después con la otra.',
    facil: 'Sin pausa, con una mano en la pared.',
    dificil: { texto: 'Bajar en 3 segundos además de la pausa.' },
  },
  'mochila-una-mano': {
    nombre: 'Sostener la mochila con una mano',
    emoji: '🎒',
    medida: 's',
    rango: [30, 45],
    porLado: 'mano',
    antebrazos: true,
    tecnica: 'De pie, con la mochila cargada colgando de una mano, brazo estirado y hombros derechos. Se puede caminar por la casa.',
    dificil: { texto: 'Más carga.' },
  },
  'sentadilla-pausa': {
    nombre: 'Sentadilla con pausa de 3 s abajo',
    emoji: '🏋️',
    medida: 'reps',
    rango: [12, 15],
    tecnica:
      'Pies al ancho de los hombros, puntas apenas hacia afuera. Bajar llevando la cola hacia atrás, con los talones apoyados y el pecho arriba, y quedarse 3 segundos abajo. Las rodillas apuntan hacia las puntas de los pies.',
    facil: 'Bajar menos.',
    dificil: { texto: 'Con la mochila abrazada contra el pecho.' },
  },
  'pinza-botella': {
    nombre: 'Pinza con la botella',
    emoji: '🤏',
    medida: 's',
    rango: [20, 30],
    porLado: 'mano',
    antebrazos: true,
    tecnica:
      'Agarrar la botella llena solo del cuello, con la punta de los dedos y el pulgar, sin que toque la palma, y sostenerla colgando con el brazo estirado.',
    variante: 'Agarrar un libro grueso por el lomo, solo con los dedos.',
  },
  puente: {
    nombre: 'Puente de glúteos a una pierna',
    emoji: '🌉',
    medida: 'reps',
    rango: [10, 12],
    porLado: 'pierna',
    tecnica:
      'Boca arriba, una rodilla doblada con el pie apoyado y la otra pierna estirada en el aire. Subir la cadera apretando el glúteo y mantener 1 segundo arriba.',
    facil: 'Con los dos pies apoyados.',
    dificil: { texto: 'Pausa de 3 segundos arriba.' },
  },
  talones: {
    nombre: 'Talones a una pierna en el piso',
    emoji: '🦶',
    medida: 'reps',
    rango: [15, 15],
    porLado: 'pierna',
    tecnica: 'De pie con una mano en la pared, subir a la punta de un pie, mantener 1 segundo y bajar lento.',
    facil: 'Con los dos pies.',
  },
};

// ----- Sin material: los que se hacen mientras no te toca la mochila,
// la botella o el marco (solo tu cuerpo, el piso y una pared) -----
Object.assign(EJERCICIOS, {
  'flexion-muneca-piso': {
    nombre: 'Flexiones de muñeca en cuatro apoyos',
    emoji: '🤲',
    medida: 'reps',
    rango: [12, 15],
    ritmo: 'Bajando en 4 segundos.',
    antebrazos: true,
    reemplaza: 'curl-muneca',
    tecnica:
      'En cuatro apoyos, con las manos debajo de los hombros y los dedos hacia adelante. Despegar las palmas del piso quedando apoyado en los dedos, y bajar lento. Cuanto más peso sobre las manos, más difícil.',
    facil: 'Con la cola más atrás, para cargar menos las manos.',
    dificil: { texto: 'Con los hombros más adelante de las manos.' },
  },
  'extension-manual': {
    nombre: 'Muñeca hacia arriba contra tu otra mano',
    emoji: '✋',
    medida: 'reps',
    rango: [12, 15],
    porLado: 'mano',
    ritmo: 'Bajando en 4 segundos.',
    antebrazos: true,
    reemplaza: 'curl-inverso',
    tecnica:
      'Sentado, con el antebrazo apoyado en la pierna, la palma hacia abajo y la mano afuera de la rodilla. La otra mano empuja el dorso hacia abajo mientras la muñeca sube, y al bajar la muñeca frena despacio. Empujar firme pero sin dolor.',
    facil: 'Empujar más suave.',
    dificil: { texto: 'Bajar en 5 segundos.' },
  },
  'remo-codos': {
    nombre: 'Remo en el piso con los codos',
    emoji: '🛏️',
    medida: 'reps',
    rango: [10, 15],
    reemplaza: 'remo-marco',
    tecnica:
      'Boca arriba, con las rodillas dobladas y los codos doblados al costado del cuerpo. Empujar los codos contra el piso para despegar la parte de arriba de la espalda, juntando los omóplatos. 2 segundos arriba y bajar lento. La cabeza acompaña, sin forzar el cuello.',
    facil: 'Despegar menos la espalda.',
    dificil: { texto: '3 segundos arriba y bajar en 3 segundos.' },
  },
  'superman-remo': {
    nombre: 'Superman con remo',
    emoji: '🦸',
    medida: 'reps',
    rango: [8, 12],
    reemplaza: 'remo-mochila',
    tecnica:
      'Boca abajo, con los brazos estirados hacia adelante. Levantar un poco el pecho y los brazos, y llevar los codos hacia atrás pegados al cuerpo, como remando, apretando los omóplatos. 2 segundos y volver a estirar. Mirar al piso.',
    facil: 'Sin levantar el pecho, solo los brazos.',
    dificil: { texto: 'Pausa de 3 segundos con los codos atrás.' },
  },
  garras: {
    nombre: 'Garras (abrir y cerrar las manos)',
    emoji: '🖐️',
    medida: 's',
    rango: [40, 60],
    antebrazos: true,
    reemplaza: 'mochila-toalla',
    tecnica: 'Brazos estirados al frente. Abrir las manos bien grandes y cerrarlas en un puño con toda la fuerza, lo más rápido que puedas, sin parar.',
    facil: 'Más lento.',
    dificil: { texto: '60 segundos con los brazos arriba.', rango: [60, 60] },
  },
  'plancha-lateral': {
    nombre: 'Plancha lateral',
    emoji: '📐',
    medida: 's',
    rango: [20, 40],
    porLado: 'lado',
    reemplaza: 'mochila-una-mano',
    tecnica:
      'De costado, apoyado en el antebrazo (codo debajo del hombro) y en el costado del pie. Subir la cadera hasta que el cuerpo quede recto de la cabeza a los pies. Sin dejar caer la cadera.',
    facil: 'Con las rodillas dobladas y apoyadas.',
    dificil: { texto: 'Levantar la pierna de arriba.' },
  },
  'dedos-pared': {
    nombre: 'Apoyo en la pared con la punta de los dedos',
    emoji: '🧱',
    medida: 's',
    rango: [20, 30],
    antebrazos: true,
    reemplaza: 'pinza-botella',
    tecnica:
      'Parado a un paso largo de la pared, apoyar solo las yemas de los 5 dedos a la altura del pecho y sostener el cuerpo inclinado, con los brazos rectos y el cuerpo derecho. Si duele un dedo, apoyar más la palma.',
    facil: 'Pies más cerca de la pared.',
    dificil: { texto: 'Pies más lejos de la pared.' },
  },
});

// ---------------------------------------------------------------------
// El material se va sumando de a poco. Mientras no te toca una cosa,
// el ejercicio que la usa se cambia por uno sin material.
// ---------------------------------------------------------------------

export const ETAPAS_DE_MATERIAL = [
  { desde: '2026-12-20', material: [], nombre: 'Solo tu cuerpo', detalle: 'El piso y una pared. Nada más.' },
  { desde: '2026-12-27', material: ['mochila', 'toalla'], nombre: 'Se suma la mochila', detalle: 'Mochila cargada y una toalla.' },
  { desde: '2027-01-04', material: ['mochila', 'toalla', 'botella', 'marco'], nombre: 'Todo el material', detalle: 'Mochila, toalla, una botella llena y el marco de una puerta.' },
];

const NECESITA_MATERIAL = {
  'curl-muneca': ['mochila'],
  'curl-inverso': ['botella'],
  'remo-marco': ['marco'],
  'remo-mochila': ['mochila'],
  'mochila-toalla': ['mochila', 'toalla'],
  'mochila-una-mano': ['mochila'],
  'pinza-botella': ['botella'],
};

const REEMPLAZO = Object.fromEntries(
  Object.entries(EJERCICIOS).filter(([, e]) => e.reemplaza).map(([id, e]) => [e.reemplaza, id]),
);

export function etapaDeMaterial(fecha) {
  return [...ETAPAS_DE_MATERIAL].reverse().find((e) => fecha >= e.desde) || ETAPAS_DE_MATERIAL[0];
}

export function proximaEtapa(fecha) {
  return ETAPAS_DE_MATERIAL.find((e) => e.desde > fecha) || null;
}

const tieneMaterial = (lista, fecha) => lista.every((m) => etapaDeMaterial(fecha).material.includes(m));

// El ejercicio que toca ese día (el del plan, o su reemplazo sin material)
export function ejercicioDelDia(id, fecha) {
  const necesita = NECESITA_MATERIAL[id];
  if (!necesita || tieneMaterial(necesita, fecha)) return id;
  return REEMPLAZO[id] || id;
}

// Los bloques de una sesión para ese día
export function bloquesDelDia(letra, fecha) {
  return SESIONES_DE_EJERCICIOS[letra].bloques.map((b) => (
    b.ejercicios ? { ...b, ejercicios: b.ejercicios.map((id) => ejercicioDelDia(id, fecha)) } : b
  ));
}

export function extrasDelDia(letra, fecha) {
  return SESIONES_DE_EJERCICIOS[letra].extras.filter((x) => !x.material || tieneMaterial(x.material, fecha));
}

// La sesión a la que pertenece un ejercicio (o el que reemplaza)
export function sesionDeEjercicio(id) {
  const original = EJERCICIOS[id]?.reemplaza || id;
  return Object.keys(SESIONES_DE_EJERCICIOS).find((l) =>
    SESIONES_DE_EJERCICIOS[l].bloques.some((b) => b.ejercicios?.includes(original))) || null;
}

export const CIRCUITO = {
  nombre: 'Circuito final',
  emoji: '🔥',
  rondas: 3,
  trabajo: 40,
  descanso: 20,
  entreRondas: 60,
  ejercicios: [
    { nombre: 'Marcha rápida con rodillas altas', emoji: '🏃' },
    { nombre: 'Escaladores lentos en el piso', emoji: '🧗' },
    { nombre: 'Sentadillas', emoji: '🏋️' },
    { nombre: 'Flexiones (con rodillas si hace falta)', emoji: '💪' },
    { nombre: 'Boxeo al aire', emoji: '🥊' },
  ],
  nota: '40 s de trabajo y 20 s de descanso por ejercicio, 60 s entre rondas. Sin saltos. Versión larga: 5 a 6 rondas.',
};

// ---------------------------------------------------------------------
// Las sesiones
// Un bloque puede ser: un ejercicio solo, un par, o el circuito.
// ---------------------------------------------------------------------

export const SESIONES_DE_EJERCICIOS = {
  A: {
    bloques: [
      { tipo: 'simple', ejercicios: ['isometria-muneca'], series: 2, descanso: 30 },
      { tipo: 'par', nombre: 'Par 1', ejercicios: ['remo-marco', 'curl-muneca'], series: 4, descanso: 60 },
      { tipo: 'par', nombre: 'Par 2', ejercicios: ['remo-mochila', 'curl-inverso'], series: 3, descanso: 60 },
      { tipo: 'simple', ejercicios: ['mochila-toalla'], series: 2, descanso: 45 },
    ],
    extras: [
      {
        nombre: 'Rotaciones con botella',
        cantidad: '3 x 10 por lado',
        material: ['botella'],
        tecnica: 'Con el antebrazo apoyado, agarrar la botella de una punta, como un martillo, y girar la muñeca despacio hacia un lado y hacia el otro.',
        dificil: 'Agarrarla más lejos de la mano.',
      },
      {
        nombre: 'Escurrir la toalla',
        cantidad: '3 x 20 s por lado',
        material: ['toalla'],
        tecnica: 'Retorcerla con toda la fuerza, como si la escurrieras, primero para un lado y después para el otro.',
      },
      {
        nombre: 'Superman Y-T-W',
        cantidad: '3 x 8 de cada letra',
        tecnica:
          'Boca abajo, levantar el pecho y los brazos y sostener 2 segundos. Y: brazos en diagonal hacia adelante. T: brazos abiertos. W: codos doblados llevados hacia atrás. Mientras moleste el cuello, mirar al piso.',
      },
      {
        nombre: 'Sostener arriba en el marco',
        cantidad: '3 x 10-15 s',
        material: ['marco'],
        tecnica: 'En la posición final del remo en el marco, quedarse quieto con los omóplatos juntos.',
      },
    ],
  },
  B: {
    bloques: [
      { tipo: 'simple', ejercicios: ['ranita'], series: 5, descanso: 45 },
      { tipo: 'simple', ejercicios: ['plancha-inclinada'], series: 4, descanso: 45 },
      { tipo: 'par', nombre: 'Par 1', ejercicios: ['pseudo-plancha', 'hollow'], series: 3, descanso: 60 },
      { tipo: 'par', nombre: 'Par 2', ejercicios: ['pike', 'diamante'], series: 3, descanso: 60 },
      { tipo: 'simple', ejercicios: ['plancha-dedos'], series: 2, descanso: 45 },
    ],
    extras: [
      {
        nombre: 'EMOM de 8 minutos',
        cantidad: '8 minutos',
        tecnica:
          'En los minutos impares, 8 flexiones (con rodillas si no salen en el piso); en los pares, 20 segundos de hollow body. Descansar lo que sobre de cada minuto.',
      },
      {
        nombre: 'Estiramiento de muñecas',
        cantidad: '2 x 30 s cada uno',
        tecnica:
          'De rodillas, con las palmas en el piso y los dedos apuntando hacia uno, llevar la cola hacia atrás. Después lo mismo con el dorso de la mano apoyado.',
      },
    ],
  },
  C: {
    bloques: [
      { tipo: 'par', nombre: 'Par 1', ejercicios: ['zancada', 'mochila-una-mano'], series: 3, descanso: 60 },
      { tipo: 'par', nombre: 'Par 2', ejercicios: ['sentadilla-pausa', 'pinza-botella'], series: 3, descanso: 60 },
      { tipo: 'par', nombre: 'Par 3', ejercicios: ['puente', 'talones'], series: 2, descanso: 45 },
      { tipo: 'circuito' },
    ],
    extras: [],
  },
};

// ---------------------------------------------------------------------
// Tests (20 de diciembre, 3 de enero y 14 de febrero)
// ---------------------------------------------------------------------

export const TESTS = [
  { id: 'ranita', nombre: 'Ranita', medida: 's', detalle: 'Segundos con los dos pies en el aire.', ejercicio: 'ranita', emoji: '🐸' },
  { id: 'plancha', nombre: 'Plancha inclinada', medida: 's', detalle: 'Segundos.', ejercicio: 'plancha-inclinada', emoji: '🤸' },
  { id: 'flexiones', nombre: 'Flexiones máximas', medida: 'reps', detalle: 'Repeticiones. Anotá si son en el piso o con rodillas.', emoji: '💪', conModo: true },
  {
    id: 'mochila',
    nombre: 'Sostener la mochila con la toalla',
    medida: 's',
    detalle: 'Con la mano más débil. Segundos.',
    ejercicio: 'mochila-toalla',
    emoji: '🎒',
  },
];

export const DESCANSO_ENTRE_TESTS = 120;

export const LADOS = {
  mano: ['Mano izquierda', 'Mano derecha'],
  pierna: ['Pierna izquierda', 'Pierna derecha'],
  lado: ['Lado izquierdo', 'Lado derecho'],
};
