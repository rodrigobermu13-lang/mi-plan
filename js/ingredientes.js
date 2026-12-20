// =====================================================================
// ingredientes.js — Para el filtro "¿Qué tengo en casa?"
//
// Cada receta dice qué ingredientes necesita sí o sí. Se da por hecho
// que siempre hay sal, aceite, agua y condimentos (orégano, pimentón,
// ajo en polvo, canela, comino, laurel...), y no se cuentan los
// ingredientes opcionales. Cuando una receta deja elegir ("pollo o
// carne", "pan rallado o avena"), alcanza con tener uno de los dos.
// =====================================================================

import { RECETAS } from './recetas.js';

// Ordenados por las mismas categorías que la lista de compras
export const CATEGORIAS_DE_INGREDIENTES = [
  {
    id: 'carnes',
    nombre: 'Carnes y huevos',
    ingredientes: [
      { id: 'pollo', nombre: 'Pollo', emoji: '🍗' },
      { id: 'carne-picada', nombre: 'Carne picada', emoji: '🥩' },
      { id: 'bife', nombre: 'Bifes finos o milanesas', emoji: '🥩' },
      { id: 'churrasco', nombre: 'Churrasco', emoji: '🥩' },
      { id: 'jamon', nombre: 'Jamón', emoji: '🥓' },
      { id: 'panchos', nombre: 'Panchos', emoji: '🌭' },
      { id: 'huevos', nombre: 'Huevos', emoji: '🥚' },
    ],
  },
  {
    id: 'lacteos',
    nombre: 'Lácteos',
    ingredientes: [
      { id: 'leche', nombre: 'Leche', emoji: '🥛' },
      { id: 'yogur', nombre: 'Yogur natural', emoji: '🥛' },
      { id: 'queso', nombre: 'Queso en fetas', emoji: '🧀' },
      { id: 'mozzarella', nombre: 'Mozzarella', emoji: '🧀' },
      { id: 'cheddar', nombre: 'Cheddar', emoji: '🧀' },
    ],
  },
  {
    id: 'verduras',
    nombre: 'Verduras',
    ingredientes: [
      { id: 'papa', nombre: 'Papa', emoji: '🥔' },
      { id: 'cebolla', nombre: 'Cebolla', emoji: '🧅' },
      { id: 'zanahoria', nombre: 'Zanahoria', emoji: '🥕' },
      { id: 'tomate', nombre: 'Tomate', emoji: '🍅' },
      { id: 'zapallo', nombre: 'Zapallo o boniato', emoji: '🎃' },
      { id: 'lechuga', nombre: 'Lechuga o repollo', emoji: '🥬' },
      { id: 'morron', nombre: 'Morrón', emoji: '🫑' },
      { id: 'limon', nombre: 'Limón', emoji: '🍋' },
    ],
  },
  {
    id: 'frutas',
    nombre: 'Frutas',
    ingredientes: [
      { id: 'banana', nombre: 'Banana', emoji: '🍌' },
      { id: 'manzana', nombre: 'Manzana', emoji: '🍏' },
      { id: 'fruta', nombre: 'Otra fruta', emoji: '🍑' },
    ],
  },
  {
    id: 'almacen',
    nombre: 'Almacén',
    ingredientes: [
      { id: 'avena', nombre: 'Avena', emoji: '🌾' },
      { id: 'arroz', nombre: 'Arroz', emoji: '🍚' },
      { id: 'fideos', nombre: 'Fideos', emoji: '🍝' },
      { id: 'lentejas', nombre: 'Lentejas', emoji: '🫘' },
      { id: 'pulpa', nombre: 'Pulpa de tomate', emoji: '🥫' },
      { id: 'pan-rallado', nombre: 'Pan rallado', emoji: '🍞' },
      { id: 'harina', nombre: 'Harina', emoji: '🌾' },
      { id: 'levadura', nombre: 'Levadura seca', emoji: '🧫' },
      { id: 'pan', nombre: 'Pan (lactal o flauta)', emoji: '🍞' },
      { id: 'pan-arabe', nombre: 'Pan árabe', emoji: '🫓' },
      { id: 'pan-pancho', nombre: 'Pan de pancho', emoji: '🌭' },
      { id: 'tortillas', nombre: 'Tortillas de trigo', emoji: '🌯' },
      { id: 'choclo', nombre: 'Choclo en lata', emoji: '🌽' },
      { id: 'mostaza', nombre: 'Mostaza', emoji: '🟡' },
      { id: 'pisingallo', nombre: 'Maíz pisingallo', emoji: '🍿' },
    ],
  },
];

export const INGREDIENTES = Object.fromEntries(
  CATEGORIAS_DE_INGREDIENTES.flatMap((c) => c.ingredientes.map((i) => [i.id, { ...i, categoria: c.id }])),
);

// Cualquier fruta sirve cuando la receta dice "1 fruta"
const UNA_FRUTA = ['fruta', 'banana', 'manzana'];

// Lo que necesita cada receta. Un grupo entre corchetes = alcanza con uno.
export const NECESITA = {
  'avena-banana': ['avena', 'leche', 'banana'],
  'tostadas-huevo': ['pan', 'huevos', UNA_FRUTA],
  'licuado-completo': ['leche', 'banana', 'avena', 'pan', 'queso'],
  'yogur-fruta-avena': ['yogur', UNA_FRUTA, 'avena'],
  'fruta-yogur': [UNA_FRUTA, 'yogur'],
  'tostada-queso-tomate': ['pan', 'queso', 'tomate'],
  'huevo-duro-fruta': ['huevos', UNA_FRUTA],
  'licuado-fruta': ['leche', ['banana', 'fruta']],
  'pop-casero': ['pisingallo'],
  'helado-banana': ['banana', 'leche'],
  'manzana-air-fryer': ['manzana'],
  'snack-media-manana': [UNA_FRUTA],
  milanesa: [['pollo', 'bife'], 'huevos', ['pan-rallado', 'avena']],
  'milanesa-napolitana': [['pollo', 'bife'], 'huevos', ['pan-rallado', 'avena'], 'pulpa', 'jamon', ['queso', 'mozzarella']],
  pure: ['papa', 'leche'],
  'papas-air-fryer': ['papa'],
  hamburguesa: ['carne-picada', 'huevos', 'pan-rallado'],
  'pizza-casera': ['harina', 'levadura', 'pulpa', 'mozzarella'],
  'pizza-pan-arabe': ['pan-arabe', 'pulpa', 'mozzarella'],
  bauru: ['pan', 'bife', 'queso', 'tomate'],
  'pollo-horno': ['pollo', 'papa', 'zapallo', 'cebolla', 'limon'],
  'arroz-pollo': ['arroz', 'pollo', 'cebolla', 'zanahoria'],
  'arroz-salteado': ['arroz', 'huevos', 'cebolla', 'zanahoria'],
  'fideos-tuco': ['fideos', 'carne-picada', 'cebolla', 'zanahoria', 'pulpa'],
  'fideos-pollo': ['fideos', 'pollo', 'cebolla', 'zanahoria', 'pulpa'],
  'guiso-lentejas': ['lentejas', 'cebolla', 'zanahoria', 'papa', 'zapallo', 'pulpa'],
  omelette: ['huevos', ['queso', 'mozzarella'], 'tomate'],
  'tortilla-papa': ['papa', 'cebolla', 'huevos'],
  'pollo-plancha': ['pollo', 'limon'],
  'ensalada-completa': ['arroz', 'huevos', 'choclo', 'tomate', 'zanahoria', 'limon'],
  panchos: ['panchos', 'pan-pancho', 'tomate', 'cebolla', 'mostaza'],
  'kebab-pollo': ['pollo', 'limon', 'cebolla', 'morron', ['pan-arabe', 'tortillas'], 'tomate', 'lechuga', 'yogur'],
  'burritos-churrasco': ['churrasco', 'cebolla', 'morron', 'tomate', 'lechuga', 'cheddar', 'tortillas'],
  ensalada: [['tomate', 'lechuga', 'zanahoria']],
};

// Cómo se dice cada grupo "o" en pantalla
const NOMBRES_DE_GRUPOS = {
  'fruta,banana,manzana': 'una fruta',
  'banana,fruta': 'banana u otra fruta',
  'pollo,bife': 'pollo o carne para milanesa',
  'pan-rallado,avena': 'pan rallado o avena',
  'queso,mozzarella': 'queso o mozzarella',
  'pan-arabe,tortillas': 'pan árabe o tortillas de trigo',
  'tomate,lechuga,zanahoria': 'tomate, lechuga o zanahoria',
};

const nombreDeGrupo = (grupo) => NOMBRES_DE_GRUPOS[grupo.join(',')]
  || grupo.map((id) => INGREDIENTES[id].nombre.toLowerCase()).join(' o ');

// Lo que falta para hacer una receta (lista de textos)
export function faltanParaReceta(id, tengo) {
  const lista = NECESITA[id];
  if (!lista) return null;
  const hay = new Set(tengo);
  return lista
    .filter((item) => (Array.isArray(item) ? !item.some((x) => hay.has(x)) : !hay.has(item)))
    .map((item) => (Array.isArray(item) ? nombreDeGrupo(item) : INGREDIENTES[item].nombre.toLowerCase()));
}

// Qué recetas se pueden hacer con lo que hay, y a cuáles les falta 1
export function queSePuedeHacer(tengo) {
  const puede = [];
  const faltaUno = [];
  for (const id of Object.keys(RECETAS)) {
    const faltan = faltanParaReceta(id, tengo);
    if (!faltan) continue;
    if (faltan.length === 0) puede.push(id);
    else if (faltan.length === 1) faltaUno.push({ id, falta: faltan[0] });
  }
  return { puede, faltaUno };
}
