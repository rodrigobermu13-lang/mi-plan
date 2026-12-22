// =====================================================================
// porciones.js — Tu porción de cada receta, para bajar grasa
//
// Meta para bajar grasa (los datos de la persona se guardan solo en el
// celular, en js/cuerpo.js; acá van los números que salen de ellos):
//   unas 2.050 calorías y 135 g de proteína por día (unos 2 g por kilo de
//   músculo: lo recomendado para bajar grasa sin perder músculo).
//
// Cada porción está en gramos (crudo, salvo que diga otra cosa). Los
// valores de cada alimento son aproximados (tablas de composición de
// alimentos, cada 100 g): alcanza para guiarse, no hace falta pesar todo.
// =====================================================================

import { menuDelDia } from './menu.js';

export const META = { calorias: 2050, proteina: 135 };

// [calorías, proteína en g] cada 100 g
const ALIMENTOS = {
  pechuga: [120, 23], // suprema cruda
  muslo: [145, 19], // pata y muslo sin piel, crudo
  picada: [175, 20], // carne picada magra cruda
  nalga: [135, 22],
  churrasco: [150, 21],
  huevo: [143, 12.6], // 1 huevo = 50 g
  leche: [62, 3.2],
  yogur: [62, 3.5],
  queso: [350, 25], // danbo; 1 feta = 20 g
  mozzarella: [280, 22],
  cheddar: [400, 25],
  jamon: [120, 18],
  avena: [380, 13],
  pan: [270, 9],
  panArabe: [275, 9],
  tortilla: [300, 8],
  pancho: [280, 12],
  papa: [77, 2],
  boniato: [86, 1.6],
  zapallo: [35, 1],
  arroz: [360, 7], // crudo
  fideos: [360, 12], // secos
  lentejas: [350, 24], // secas
  harina: [365, 10],
  panRallado: [390, 12],
  banana: [90, 1.1],
  fruta: [50, 0.8],
  aceite: [884, 0],
  verdura: [25, 1], // tomate, lechuga, cebolla, zanahoria, morrón...
  choclo: [80, 2.5],
  pulpa: [30, 1.5],
};

// texto: lo que se muestra · items: [alimento, gramos]
const P = (texto, items) => ({ texto, items });

export const PORCIONES = {
  // Desayunos (unas 450-550 calorías)
  'avena-banana': P(['3 cucharadas de avena (30 g)', '1 taza grande de leche (250 ml)', '1 banana', '2 huevos duros o revueltos al costado'],
    [['avena', 30], ['leche', 250], ['banana', 100], ['huevo', 100]]),
  'tostadas-huevo': P(['2 rebanadas de pan (50 g)', '3 huevos', '1 cucharadita de aceite', '1 fruta'],
    [['pan', 50], ['huevo', 150], ['aceite', 3], ['fruta', 150]]),
  'licuado-completo': P(['1 taza grande de leche (300 ml)', '1 banana', '2 cucharadas de avena', '1 tostada con 2 fetas de queso'],
    [['leche', 300], ['banana', 100], ['avena', 20], ['pan', 25], ['queso', 40]]),
  'yogur-fruta-avena': P(['250 g de yogur', '1 fruta', '3 cucharadas de avena (30 g)', '2 huevos duros al costado'],
    [['yogur', 250], ['fruta', 150], ['avena', 30], ['huevo', 100]]),

  // Meriendas (unas 200-250 calorías)
  'fruta-yogur': P(['1 fruta', '250 g de yogur', '1 huevo duro'], [['fruta', 150], ['yogur', 250], ['huevo', 50]]),
  'tostada-queso-tomate': P(['1 tostada', '2 fetas de queso', 'Tomate'], [['pan', 25], ['queso', 40], ['verdura', 80]]),
  'huevo-duro-fruta': P(['2 huevos duros', '1 fruta'], [['huevo', 100], ['fruta', 150]]),
  'licuado-fruta': P(['1 taza grande de leche (300 ml)', '1 banana o fruta', '1 huevo duro al costado'], [['leche', 300], ['banana', 100], ['huevo', 50]]),
  'helado-banana': P(['1 banana con 3 cucharadas de leche', '1 yogur al costado (200 g)'], [['banana', 100], ['leche', 45], ['yogur', 200]]),
  'pop-casero': P(['3 cucharadas de maíz', '1 cucharadita de aceite'], [['harina', 30], ['aceite', 5]]),
  'manzana-air-fryer': P(['1 manzana'], [['fruta', 180]]),
  'snack-media-manana': P(['1 fruta'], [['fruta', 150]]),

  // Platos
  milanesa: P(['1 milanesa grande: 180 g de carne o suprema (pesada cruda)', '½ huevo y 3 cucharadas de pan rallado para empanar', '1 cucharadita de aceite'],
    [['nalga', 90], ['pechuga', 90], ['huevo', 25], ['panRallado', 25], ['aceite', 5]]),
  'milanesa-napolitana': P(['2 cucharadas de salsa', '1 feta de jamón', '1 cucharada de mozzarella'],
    [['pulpa', 30], ['jamon', 20], ['mozzarella', 25]]),
  pure: P(['1 papa chica (150 g)', '3 cucharadas de leche', '½ cucharadita de aceite'], [['papa', 150], ['leche', 45], ['aceite', 3]]),
  'papas-air-fryer': P(['1 papa mediana (170 g)', '1 cucharadita de aceite'], [['papa', 170], ['aceite', 5]]),
  hamburguesa: P(['Con los 500 g armá 5 hamburguesas: comé 2', '1 pan', 'Lechuga, tomate y mostaza (sin cheddar)'],
    [['picada', 200], ['huevo', 10], ['panRallado', 5], ['pan', 60], ['verdura', 50]]),
  'pizza-casera': P(['3 porciones de 8', '2 huevos duros en la ensalada'],
    [['harina', 94], ['aceite', 5], ['pulpa', 45], ['mozzarella', 41], ['huevo', 100]]),
  'pizza-pan-arabe': P(['2 panes árabes', '4 cucharadas de salsa', '2 puñados de mozzarella (80 g)', '2 fetas de jamón'],
    [['panArabe', 120], ['pulpa', 60], ['mozzarella', 80], ['jamon', 40]]),
  bauru: P(['1 pan', '1 bife de 150 g', '1 feta de queso', 'Tomate'], [['pan', 60], ['nalga', 150], ['queso', 20], ['verdura', 40]]),
  'pollo-horno': P(['2 patas con muslo sin piel (220 g de carne)', '1 papa chica y 1 trozo de zapallo o boniato', '1 cucharadita de aceite'],
    [['muslo', 220], ['papa', 150], ['zapallo', 150], ['verdura', 50], ['aceite', 5]]),
  'arroz-pollo': P(['⅓ taza de arroz crudo (70 g)', '180 g de pollo', 'Cebolla, zanahoria y morrón', '1 cucharadita de aceite'],
    [['arroz', 70], ['pechuga', 90], ['muslo', 90], ['verdura', 120], ['aceite', 5]]),
  'arroz-salteado': P(['¼ taza de arroz crudo (50 g)', '2 huevos', '120 g de pollo en tiritas', 'Cebolla, zanahoria y morrón', '1 cucharadita de aceite'],
    [['arroz', 50], ['huevo', 100], ['muslo', 120], ['verdura', 120], ['aceite', 5]]),
  'fideos-tuco': P(['La salsa con 150 g de carne es para vos (con 500 g hacés 3 tandas)', '80 g de fideos secos (una taza no muy llena)'],
    [['picada', 150], ['pulpa', 250], ['verdura', 100], ['aceite', 6], ['fideos', 80]]),
  'fideos-pollo': P(['1 suprema entera (180 g) con la salsa para vos', '80 g de fideos secos'],
    [['pechuga', 180], ['pulpa', 250], ['verdura', 150], ['aceite', 6], ['fideos', 80]]),
  'guiso-lentejas': P(['1½ platos (de los 4 de la olla)', 'Con la suprema en cubos: no es opcional para vos'],
    [['lentejas', 108], ['papa', 60], ['zapallo', 60], ['verdura', 75], ['pulpa', 95], ['aceite', 5], ['pechuga', 68]]),
  omelette: P(['4 huevos', '1 feta de queso', 'Tomate', '½ cucharadita de aceite'], [['huevo', 200], ['queso', 20], ['verdura', 60], ['aceite', 3]]),
  'tortilla-papa': P(['Hacela con 1 papa chica y 4 huevos: es toda para vos', 'Cebolla', '2 cucharaditas de aceite'],
    [['papa', 130], ['verdura', 50], ['huevo', 200], ['aceite', 8]]),
  'pollo-plancha': P(['1 suprema grande (200 g)'], [['pechuga', 200], ['aceite', 3]]),
  'ensalada-completa': P(['¼ taza de arroz crudo (50 g)', '2 huevos duros', '120 g de pollo cocido en cubos', '3 cucharadas de choclo', 'Tomate y zanahoria', '2 cucharaditas de aceite'],
    [['arroz', 50], ['huevo', 100], ['muslo', 120], ['choclo', 40], ['verdura', 200], ['aceite', 8]]),
  panchos: P(['2 panchos con 2 panes', 'Tomate y cebolla', '2 huevos duros en la ensalada'],
    [['pancho', 90], ['pan', 100], ['verdura', 100], ['huevo', 100]]),
  'kebab-pollo': P(['2 kebabs: 1 suprema grande (200 g) en 2 panes árabes', 'Verduras y salsa de yogur'],
    [['pechuga', 200], ['aceite', 6], ['panArabe', 120], ['verdura', 150], ['yogur', 90]]),
  'burritos-churrasco': P(['2 burritos: 240 g de churrasco en 2 tortillas', '1 feta de cheddar en total', 'Verduras'],
    [['churrasco', 240], ['tortilla', 80], ['cheddar', 20], ['verdura', 150], ['aceite', 5]]),
  ensalada: P(['Toda la que quieras', '1 cucharadita de aceite'], [['verdura', 250], ['aceite', 5]]),
};

// La comida en familia: no se puede pesar, se estima con la guía del plato
const FAMILIA = { calorias: 700, proteina: 45 };

// Cuando una comida dice "esto o aquello", se cuenta solo lo primero
const ALTERNATIVAS = [['omelette', 'tortilla-papa']];

function recetasQueCuentan(recetas) {
  return recetas.filter((id) => !ALTERNATIVAS.some(([a, b]) => id === b && recetas.includes(a)));
}

export function nutrientesDeReceta(id) {
  const porcion = PORCIONES[id];
  if (!porcion) return null;
  let calorias = 0;
  let proteina = 0;
  for (const [alimento, gramos] of porcion.items) {
    const [kcal, prot] = ALIMENTOS[alimento];
    calorias += (kcal * gramos) / 100;
    proteina += (prot * gramos) / 100;
  }
  return { calorias, proteina };
}

export function nutrientesDeComida(comida) {
  if (comida.recetas.includes('guia-plato')) return { ...FAMILIA, estimada: true };
  const total = { calorias: 0, proteina: 0 };
  for (const id of recetasQueCuentan(comida.recetas)) {
    const n = nutrientesDeReceta(id);
    if (!n) continue;
    total.calorias += n.calorias;
    total.proteina += n.proteina;
  }
  return total;
}

// Los gramos de cada alimento de una comida (para la lista de compras)
export function alimentosDeComida(comida, suma = {}) {
  for (const id of recetasQueCuentan(comida.recetas)) {
    for (const [alimento, gramos] of PORCIONES[id]?.items || []) suma[alimento] = (suma[alimento] || 0) + gramos;
  }
  return suma;
}

export function nutrientesDelDia(fecha) {
  const menu = menuDelDia(fecha);
  if (!menu) return null;
  const total = { calorias: 0, proteina: 0, comidas: [] };
  for (const comida of menu) {
    const n = nutrientesDeComida(comida);
    total.calorias += n.calorias;
    total.proteina += n.proteina;
    total.comidas.push({ tipo: comida.tipo, ...n });
  }
  return total;
}

// "Unas 2.050 calorías · 160 g de proteína" redondeado (son aproximados)
export function textoNutrientes({ calorias, proteina }) {
  const kcal = Math.round(calorias / 50) * 50;
  return `unas ${kcal.toLocaleString('es-UY')} calorías · ${Math.round(proteina / 5) * 5} g de proteína`;
}
