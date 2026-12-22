// =====================================================================
// dibujos.js — Dibujos simples hechos para Mi Plan (sin derechos de nadie)
//
//   - Ejercicios: un muñequito de palitos visto de costado. Si el
//     ejercicio tiene movimiento, hay 2 posiciones que se van turnando,
//     como un video cortito.
//   - Comidas: un plato con el emoji de la receta y de sus ingredientes.
//
// Cada posición dice dónde va cada parte del cuerpo, en un cuadro de
// 160 x 90 (el piso está en y = 80):
//   c cabeza · s hombros · h cadera · e codos · w manos · k rodillas · f pies
//   (en e, w, k y f: [lado de adelante, lado de atrás])
// =====================================================================

import { INGREDIENTES, NECESITA } from './ingredientes.js';

const PISO = 80;

// ---------------------------------------------------------------------
// Posiciones que se repiten
// ---------------------------------------------------------------------

const PARADO = {
  c: [80, 15], s: [80, 24], h: [80, 49],
  e: [[82, 37], [78, 37]], w: [[84, 49], [76, 49]],
  k: [[81, 64], [79, 64]], f: [[82, 80], [78, 80]],
};

const SENTADO = {
  c: [66, 21], s: [66, 30], h: [66, 55],
  e: [[76, 48], [74, 47]], w: [[92, 53], [90, 52]],
  k: [[88, 56], [86, 56]], f: [[88, 80], [85, 80]],
};

const FLEXION_ARRIBA = {
  c: [99, 52], s: [92, 58], h: [62, 66],
  e: [[92, 69], [91, 69]], w: [[92, 80], [90, 80]],
  k: [[46, 72], [46, 72]], f: [[30, 78], [30, 78]],
};

const FLEXION_ABAJO = {
  c: [101, 66], s: [93, 71], h: [62, 74],
  e: [[83, 66], [82, 66]], w: [[92, 80], [90, 80]],
  k: [[46, 77], [46, 77]], f: [[30, 79], [30, 79]],
};

const CUATRO_APOYOS = {
  c: [100, 52], s: [92, 58], h: [62, 58],
  e: [[92, 69], [90, 69]], w: [[92, 80], [90, 80]],
  k: [[62, 80], [60, 80]], f: [[44, 80], [42, 80]],
};

const mover = (pose, dx, dy) => {
  const m = (p) => (Array.isArray(p[0]) ? p.map((q) => [q[0] + dx, q[1] + dy]) : [p[0] + dx, p[1] + dy]);
  return Object.fromEntries(Object.entries(pose).map(([k, v]) => [k, m(v)]));
};

const con = (pose, cambios) => ({ ...pose, ...cambios });

// ---------------------------------------------------------------------
// Cosas (mochila, botella, marco, pared, silla)
// ---------------------------------------------------------------------

const cosa = {
  mochila: (x, y) => `<rect x="${x - 6}" y="${y}" width="12" height="14" rx="3" class="cosa"/><path d="M${x - 3},${y} q3,-4 6,0" class="cosa-linea"/>`,
  botella: (x, y) => `<rect x="${x - 3}" y="${y + 3}" width="6" height="13" rx="2" class="cosa"/><rect x="${x - 1.5}" y="${y}" width="3" height="4" class="cosa"/>`,
  toalla: (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="cosa-linea" stroke-dasharray="2 2"/>`,
  marco: (x) => `<line x1="${x}" y1="8" x2="${x}" y2="${PISO}" class="cosa-gruesa"/>`,
  pared: (x) => `<line x1="${x}" y1="6" x2="${x}" y2="${PISO}" class="cosa-gruesa"/>`,
  silla: (x1, x2, y) => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" class="cosa-gruesa"/><line x1="${x1 + 2}" y1="${y}" x2="${x1 + 2}" y2="${PISO}" class="cosa-linea"/><line x1="${x2 - 2}" y1="${y}" x2="${x2 - 2}" y2="${PISO}" class="cosa-linea"/><line x1="${x1}" y1="${y}" x2="${x1}" y2="${y - 26}" class="cosa-linea"/>`,
  flecha: (d) => `<path d="${d}" class="flecha" marker-end="url(#punta)"/>`,
};

// ---------------------------------------------------------------------
// Los ejercicios: [posición 1, posición 2 (si se mueve)] y las cosas
// ---------------------------------------------------------------------

const sentadoMochila = (arriba) => con(SENTADO, {
  w: arriba ? [[95, 48], [93, 48]] : [[95, 57], [93, 57]],
});

const POSES = {
  'isometria-muneca': {
    cuadros: [con(SENTADO, { e: [[78, 52], [72, 42]], w: [[94, 51], [92, 47]] })],
    cosas: () => cosa.silla(52, 76, 57),
  },
  'curl-muneca': {
    cuadros: [sentadoMochila(false), sentadoMochila(true)],
    cosas: (i) => cosa.silla(52, 76, 57) + cosa.mochila(97, i ? 46 : 55),
  },
  'curl-inverso': {
    cuadros: [sentadoMochila(false), sentadoMochila(true)],
    cosas: (i) => cosa.silla(52, 76, 57) + cosa.botella(97, i ? 44 : 53),
  },
  'remo-marco': {
    cuadros: [
      { c: [64, 30], s: [70, 37], h: [86, 58], e: [[89, 39], [88, 38]], w: [[109, 41], [109, 40]], k: [[95, 69], [95, 69]], f: [[103, 80], [102, 80]] },
      { c: [80, 22], s: [84, 30], h: [90, 56], e: [[90, 42], [88, 42]], w: [[109, 38], [109, 37]], k: [[97, 68], [97, 68]], f: [[103, 80], [102, 80]] },
    ],
    cosas: () => cosa.marco(111),
  },
  'remo-mochila': {
    cuadros: [
      { c: [107, 40], s: [99, 45], h: [74, 52], e: [[99, 57], [97, 57]], w: [[99, 68], [97, 68]], k: [[82, 65], [80, 65]], f: [[78, 80], [76, 80]] },
      { c: [107, 40], s: [99, 45], h: [74, 52], e: [[88, 47], [86, 47]], w: [[94, 56], [92, 56]], k: [[82, 65], [80, 65]], f: [[78, 80], [76, 80]] },
    ],
    cosas: (i) => cosa.mochila(i ? 93 : 98, i ? 57 : 68 - 1),
  },
  'mochila-toalla': {
    cuadros: [con(PARADO, { w: [[86, 49], [76, 49]], e: [[84, 37], [78, 37]] })],
    cosas: () => cosa.toalla(86, 49, 88, 62) + cosa.mochila(88, 62),
  },
  ranita: {
    cuadros: [
      { c: [97, 58], s: [90, 60], h: [70, 52], e: [[90, 70], [88, 70]], w: [[91, 80], [89, 80]], k: [[88, 66], [86, 66]], f: [[72, 80], [70, 80]] },
      { c: [99, 62], s: [92, 63], h: [72, 54], e: [[91, 71], [89, 71]], w: [[91, 80], [89, 80]], k: [[90, 68], [88, 68]], f: [[74, 66], [72, 66]] },
    ],
  },
  'plancha-inclinada': {
    cuadros: [
      con(FLEXION_ARRIBA, { s: [90, 58], c: [97, 52], e: [[91, 69], [90, 69]] }),
      con(FLEXION_ARRIBA, { s: [98, 60], c: [105, 55], h: [68, 67], e: [[95, 70], [94, 70]], k: [[50, 73], [50, 73]] }),
    ],
  },
  'pseudo-plancha': {
    cuadros: [
      con(FLEXION_ARRIBA, { s: [96, 60], c: [103, 55], w: [[84, 80], [82, 80]], e: [[90, 70], [89, 70]] }),
      con(FLEXION_ABAJO, { s: [98, 72], c: [106, 68], h: [66, 75], w: [[84, 80], [82, 80]], e: [[80, 70], [79, 70]] }),
    ],
  },
  hollow: {
    cuadros: [{ c: [56, 68], s: [63, 72], h: [82, 78], e: [[52, 69], [52, 70]], w: [[41, 66], [41, 67]], k: [[98, 74], [98, 75]], f: [[114, 70], [114, 71]] }],
  },
  pike: {
    cuadros: [
      { c: [66, 66], s: [70, 60], h: [86, 36], e: [[66, 70], [65, 70]], w: [[62, 80], [61, 80]], k: [[94, 58], [93, 58]], f: [[102, 80], [101, 80]] },
      { c: [64, 75], s: [70, 69], h: [86, 38], e: [[76, 74], [75, 74]], w: [[62, 80], [61, 80]], k: [[94, 59], [93, 59]], f: [[102, 80], [101, 80]] },
    ],
  },
  diamante: { cuadros: [FLEXION_ARRIBA, con(FLEXION_ABAJO, { e: [[86, 72], [85, 72]] })] },
  flexion: { cuadros: [FLEXION_ARRIBA, FLEXION_ABAJO] },
  'plancha-dedos': {
    cuadros: [con(FLEXION_ARRIBA, { h: [64, 66], k: [[46, 80], [46, 80]], f: [[30, 74], [30, 74]] })],
  },
  zancada: {
    cuadros: [
      PARADO,
      { c: [80, 30], s: [80, 39], h: [80, 62], e: [[82, 51], [78, 51]], w: [[84, 62], [76, 62]], k: [[95, 62], [70, 77]], f: [[95, 80], [56, 80]] },
    ],
  },
  'mochila-una-mano': {
    cuadros: [
      con(PARADO, { w: [[87, 50], [76, 49]], e: [[84, 37], [78, 37]] }),
      con(PARADO, { w: [[87, 50], [74, 47]], e: [[84, 37], [76, 36]], k: [[86, 64], [75, 64]], f: [[90, 80], [70, 80]] }),
    ],
    cosas: (i) => cosa.mochila(87, 50),
  },
  'sentadilla-pausa': {
    cuadros: [
      con(PARADO, { e: [[90, 30], [88, 30]], w: [[102, 28], [100, 28]] }),
      { c: [87, 34], s: [83, 42], h: [68, 62], e: [[94, 44], [92, 44]], w: [[106, 44], [104, 44]], k: [[89, 63], [87, 63]], f: [[82, 80], [80, 80]] },
    ],
  },
  'pinza-botella': {
    cuadros: [con(PARADO, { w: [[86, 49], [76, 49]], e: [[84, 37], [78, 37]] })],
    cosas: () => cosa.botella(86, 50),
  },
  puente: {
    cuadros: [
      { c: [42, 74], s: [50, 77], h: [72, 77], e: [[60, 78], [60, 79]], w: [[70, 79], [70, 80]], k: [[86, 64], [86, 70]], f: [[94, 80], [100, 62]] },
      { c: [42, 74], s: [50, 77], h: [74, 64], e: [[60, 78], [60, 79]], w: [[70, 79], [70, 80]], k: [[88, 62], [88, 60]], f: [[94, 80], [103, 56]] },
    ],
  },
  talones: {
    cuadros: [
      con(PARADO, { e: [[92, 31], [78, 37]], w: [[104, 24], [76, 49]] }),
      con(mover(con(PARADO, { e: [[92, 31], [78, 37]], w: [[104, 24], [76, 49]] }), 0, -4), { f: [[84, 80], [80, 80]] }),
    ],
    cosas: () => cosa.pared(106),
  },

  // Sin material
  'flexion-muneca-piso': {
    cuadros: [CUATRO_APOYOS, con(CUATRO_APOYOS, { s: [94, 56], c: [102, 50], e: [[94, 67], [92, 67]], w: [[94, 79], [92, 79]] })],
  },
  'extension-manual': {
    cuadros: [
      con(SENTADO, { e: [[78, 52], [72, 42]], w: [[94, 55], [92, 47]] }),
      con(SENTADO, { e: [[78, 52], [72, 42]], w: [[94, 49], [92, 43]] }),
    ],
    cosas: () => cosa.silla(52, 76, 57),
  },
  'remo-codos': {
    cuadros: [
      { c: [42, 74], s: [50, 77], h: [72, 77], e: [[56, 80], [56, 80]], w: [[62, 72], [62, 72]], k: [[86, 64], [86, 64]], f: [[94, 80], [94, 80]] },
      { c: [45, 68], s: [52, 72], h: [72, 77], e: [[56, 80], [56, 80]], w: [[62, 70], [62, 70]], k: [[86, 64], [86, 64]], f: [[94, 80], [94, 80]] },
    ],
  },
  'superman-remo': {
    cuadros: [
      { c: [100, 73], s: [92, 76], h: [64, 77], e: [[106, 73], [105, 73]], w: [[118, 71], [117, 71]], k: [[46, 78], [46, 78]], f: [[30, 78], [30, 78]] },
      { c: [101, 66], s: [93, 70], h: [64, 77], e: [[82, 66], [81, 66]], w: [[92, 62], [91, 62]], k: [[46, 78], [46, 78]], f: [[30, 77], [30, 77]] },
    ],
  },
  'plancha-lateral': {
    cuadros: [{ c: [99, 58], s: [92, 62], h: [62, 70], e: [[92, 80], [90, 80]], w: [[104, 80], [102, 80]], k: [[46, 74], [46, 74]], f: [[30, 79], [30, 79]] }],
  },
  'dedos-pared': {
    cuadros: [{ c: [94, 20], s: [91, 28], h: [78, 52], e: [[98, 29], [97, 29]], w: [[105, 30], [105, 30]], k: [[73, 66], [73, 66]], f: [[68, 80], [66, 80]] }],
    cosas: () => cosa.pared(106),
  },

  // Calentamiento
  marcha: {
    cuadros: [
      con(PARADO, { k: [[92, 50], [79, 64]], f: [[90, 66], [78, 80]], e: [[76, 36], [84, 36]], w: [[72, 46], [92, 30]] }),
      con(PARADO, { k: [[81, 64], [91, 50]], f: [[82, 80], [89, 66]], e: [[84, 36], [76, 36]], w: [[92, 30], [72, 46]] }),
    ],
  },
  manos: {
    cuadros: [
      con(PARADO, { e: [[92, 30], [90, 30]], w: [[104, 30], [102, 30]] }),
      con(PARADO, { e: [[92, 30], [90, 30]], w: [[104, 30], [102, 30]] }),
    ],
    cosas: (i) => (i
      ? '<circle cx="107" cy="30" r="5" class="cosa-linea"/><path d="M112,25 l4,-4 M113,30 h5 M112,35 l4,4" class="cosa-linea"/>'
      : '<circle cx="106" cy="30" r="3" class="cosa"/>'),
  },
  munecas: {
    cuadros: [con(PARADO, { e: [[92, 30], [90, 30]], w: [[104, 30], [102, 30]] })],
    cosas: () => cosa.flecha('M110,22 a8,8 0 1,1 -2,16'),
  },
  mecer: {
    cuadros: [CUATRO_APOYOS, con(mover(CUATRO_APOYOS, 6, 0), { w: [[92, 80], [90, 80]], f: [[50, 80], [48, 80]], k: [[66, 80], [64, 80]] })],
  },
  get garras() { return this.manos; },
  escapulares: {
    cuadros: [FLEXION_ARRIBA, con(FLEXION_ARRIBA, { s: [92, 61], c: [99, 55] })],
  },

  // Cuello
  menton: {
    cuadros: [con(SENTADO, { c: [70, 21] }), con(SENTADO, { c: [64, 21] })],
    cosas: () => cosa.silla(52, 76, 57),
  },
  'cuello-giro': { frente: true, cuadros: [{ giro: -1 }, { giro: 1 }] },
  'cuello-lado': { frente: true, cuadros: [{ inclinar: 1 }] },
  'gato-vaca': {
    cuadros: [{ ...CUATRO_APOYOS, curva: -9 }, { ...CUATRO_APOYOS, curva: 6, c: [101, 49] }],
  },
  rotacion: {
    cuadros: [
      con(CUATRO_APOYOS, { e: [[90, 69], [86, 52]], w: [[90, 80], [93, 55]] }),
      con(CUATRO_APOYOS, { e: [[90, 69], [88, 40]], w: [[90, 80], [95, 50]] }),
    ],
  },
  nino: {
    cuadros: [{ c: [98, 76], s: [90, 74], h: [64, 70], e: [[102, 78], [101, 78]], w: [[114, 79], [113, 79]], k: [[76, 80], [74, 80]], f: [[54, 80], [52, 80]] }],
  },

  // Circuito
  escaladores: {
    cuadros: [
      con(FLEXION_ARRIBA, { k: [[76, 72], [46, 72]], f: [[66, 80], [30, 78]] }),
      con(FLEXION_ARRIBA, { k: [[46, 72], [76, 72]], f: [[30, 78], [66, 80]] }),
    ],
  },
  boxeo: {
    cuadros: [
      con(PARADO, { e: [[92, 28], [86, 34]], w: [[104, 27], [90, 26]], f: [[86, 80], [74, 80]], k: [[84, 64], [77, 64]] }),
      con(PARADO, { e: [[86, 34], [92, 28]], w: [[90, 26], [104, 27]], f: [[86, 80], [74, 80]], k: [[84, 64], [77, 64]] }),
    ],
  },
};

// Pasos del calentamiento, del cuello y del circuito → dibujo
const POR_NOMBRE = {
  'Marcha en el lugar': 'marcha',
  'Abrir y cerrar las manos': 'manos',
  'Círculos de muñeca': 'munecas',
  'Mecer las muñecas en cuatro apoyos': 'mecer',
  'Flexiones escapulares': 'escapulares',
  'Retracción de mentón': 'menton',
  'Giros de cuello': 'cuello-giro',
  'Inclinación lateral': 'cuello-lado',
  'Gato-vaca': 'gato-vaca',
  'Rotación de la parte alta de la espalda': 'rotacion',
  'Postura del niño': 'nino',
  'Marcha rápida con rodillas altas': 'marcha',
  'Escaladores lentos en el piso': 'escaladores',
  Sentadillas: 'sentadilla-pausa',
  'Flexiones (con rodillas si hace falta)': 'flexion',
  'Boxeo al aire': 'boxeo',
};

const POR_TEST = { ranita: 'ranita', plancha: 'plancha-inclinada', flexiones: 'flexion', mochila: 'mochila-toalla' };

export function hayDibujo(id) {
  return Boolean(POSES[id]);
}

export const dibujoDePaso = (nombre) => POR_NOMBRE[nombre] || null;
export const dibujoDeTest = (id) => POR_TEST[id] || null;

// ---------------------------------------------------------------------
// Dibujar
// ---------------------------------------------------------------------

const linea = (a, b, clase) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="${clase}"/>`;

function cuerpo(p) {
  const brazo = (i, clase) => linea(p.s, p.e[i], clase) + linea(p.e[i], p.w[i], clase);
  const pierna = (i, clase) => linea(p.h, p.k[i], clase) + linea(p.k[i], p.f[i], clase);
  let torso = linea(p.s, p.h, 'tronco');
  if (p.curva) {
    const mx = (p.s[0] + p.h[0]) / 2;
    const my = (p.s[1] + p.h[1]) / 2 + p.curva * 1.6;
    torso = `<path d="M${p.s[0]},${p.s[1]} Q${mx},${my} ${p.h[0]},${p.h[1]}" class="tronco"/>`;
  }
  return `
    <g class="lejos">${pierna(1, 'miembro')}${brazo(1, 'miembro')}</g>
    ${linea(p.s, p.c, 'cuello')}${torso}${pierna(0, 'miembro')}${brazo(0, 'miembro')}
    <circle cx="${p.c[0]}" cy="${p.c[1]}" r="6.5" class="cabeza"/>`;
}

// Vista de frente (para los ejercicios de cuello)
function cuerpoDeFrente({ giro = 0, inclinar = 0 }) {
  const cx = 80 + inclinar * 5;
  const cy = 29 + Math.abs(inclinar) * 2;
  const nariz = `<circle cx="${cx + giro * 4}" cy="${cy + 1}" r="1.6" class="nariz"/>`;
  // con la cabeza inclinada, la mano de ese lado se apoya arriba de la cabeza
  const brazoIzq = inclinar
    ? `${linea([69, 42], [66, 26], 'miembro')}${linea([66, 26], [cx - 2, cy - 8], 'miembro')}`
    : `${linea([69, 42], [65, 58], 'miembro')}${linea([65, 58], [64, 70], 'miembro')}`;
  return `
    ${linea([69, 42], [91, 42], 'tronco')}
    ${linea([80, 42], [80, 62], 'tronco')}
    ${linea([80, 62], [74, 80], 'miembro')}${linea([80, 62], [86, 80], 'miembro')}
    ${linea([91, 42], [95, 58], 'miembro')}${linea([95, 58], [96, 70], 'miembro')}
    ${brazoIzq}
    ${linea([80, 42], [cx, cy], 'cuello')}
    <circle cx="${cx}" cy="${cy}" r="8.5" class="cabeza"/>
    ${nariz}
    ${giro ? cosa.flecha(giro < 0 ? 'M94,16 q-14,-8 -28,0' : 'M66,16 q14,-8 28,0') : ''}`;
}

const DEFS = '<defs><marker id="punta" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#fff"/></marker></defs>';

// Devuelve el <svg> del ejercicio (o '' si no hay dibujo)
export function dibujoEjercicio(id) {
  const pose = POSES[id];
  if (!pose) return '';
  const cuadros = pose.cuadros.map((c, i) => {
    const p = c;
    const figura = pose.frente ? cuerpoDeFrente(p) : cuerpo(p);
    const extras = pose.cosas ? pose.cosas(i) : '';
    const clase = pose.cuadros.length > 1 ? `cuadro cuadro-${i}` : 'cuadro';
    return `<g class="${clase}">${extras}${figura}</g>`;
  });
  return `
    <svg class="dibujo ${cuadros.length > 1 ? 'con-movimiento' : ''}" viewBox="12 6 136 76.5" aria-hidden="true" focusable="false">
      ${DEFS}
      <line x1="14" y1="${PISO + 1}" x2="146" y2="${PISO + 1}" class="piso"/>
      ${cuadros.join('')}
    </svg>`;
}

// ---------------------------------------------------------------------
// Comidas: un plato con la receta y algunos ingredientes alrededor
// ---------------------------------------------------------------------

const SIN_PLATO = ['🥤', '🍹', '🥛', '🍿'];

function emojisDeIngredientes(idReceta, principal) {
  const lista = (NECESITA[idReceta] || []).map((x) => (Array.isArray(x) ? x[1] || x[0] : x));
  const emojis = lista.map((id) => INGREDIENTES[id]?.emoji).filter((e) => e && e !== principal);
  return [...new Set(emojis)].slice(0, 3);
}

export function dibujoComida(idReceta, emoji) {
  const otros = emojisDeIngredientes(idReceta, emoji);
  const plato = SIN_PLATO.includes(emoji) ? 'sin-plato' : '';
  return `
    <span class="dibujo-comida ${plato}" aria-hidden="true">
      <span class="plato"><span class="comida-principal">${emoji}</span></span>
      ${otros.map((e, i) => `<span class="ingrediente-suelto suelto-${i}">${e}</span>`).join('')}
    </span>`;
}
