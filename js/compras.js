// =====================================================================
// compras.js — La lista de compras semanal (para 1 persona)
//
// La lista es tal cual el plan. Lo único que cambia de una semana a otra:
//   - "Panchos y pan de pancho" aparece solo si esa semana hay panchos.
//   - Abajo, aparte, lo que piden las recetas de esa semana y no está en
//     la lista (por ejemplo, cheddar para la hamburguesa).
// =====================================================================

import { cajon } from './datos.js';
import { menuDelDia } from './menu.js';
import { RECETAS } from './recetas.js';
import { NECESITA } from './ingredientes.js';
import { SEMANAS, sumarDias } from './plan.js';
import { alimentosDeComida } from './porciones.js';
import { necesidadesPorCosa, textoConCantidad } from './cantidades.js';

export const LISTA_DE_COMPRAS = [
  {
    id: 'carnes',
    nombre: 'Carnes y huevos',
    emoji: '🥩',
    items: [
      '1 kg de pollo (supremas o patas con muslo)',
      '500 g de carne picada magra',
      '2 o 3 bifes finos o milanesas de nalga',
      '1 docena de huevos',
    ],
  },
  {
    id: 'lacteos',
    nombre: 'Lácteos',
    emoji: '🥛',
    items: [
      '3 litros de leche',
      '4 yogures naturales sin azúcar',
      'Queso en fetas (150 g)',
      'Mozzarella (200 g)',
      'Queso rallado suave',
    ],
  },
  {
    id: 'verduras',
    nombre: 'Verduras',
    emoji: '🥕',
    items: [
      '2 kg de papa',
      '1 kg de cebolla',
      '1 kg de zanahoria',
      '1 kg de tomate',
      '1 trozo de zapallo o 2 boniatos',
      '1 lechuga o ½ repollo',
      '2 limones',
      '1 morrón',
    ],
  },
  {
    id: 'frutas',
    nombre: 'Frutas',
    emoji: '🍌',
    items: ['1,5 kg de banana', '2 kg de fruta de estación'],
  },
  {
    id: 'almacen',
    nombre: 'Almacén',
    emoji: '🥫',
    items: [
      'Avena',
      'Arroz (1 kg)',
      'Fideos secos',
      'Lentejas',
      '2 cajas de pulpa de tomate',
      'Pan rallado',
      'Harina',
      'Pan (lactal o flauta)',
      'Pan árabe',
      '1 lata de choclo',
      'Aceite',
      'Sal',
      'Orégano',
      'Pimentón',
      'Ajo en polvo',
      'Canela',
      'Comino',
      'Mostaza',
      'Levadura seca',
      'Maíz pisingallo (opcional)',
      'Cacao amargo (opcional)',
    ],
  },
];

export const SOLO_CON_PANCHOS = {
  id: 'panchos',
  nombre: 'Solo esta semana: hay panchos',
  emoji: '🌭',
  items: ['Panchos', 'Pan de pancho'],
};

// Lo que piden algunas recetas y no está en la lista de arriba
const EXTRAS = [
  { id: 'cheddar', nombre: 'Cheddar', recetas: ['hamburguesa', 'burritos-churrasco'] },
  { id: 'jamon', nombre: 'Jamón en fetas', recetas: ['milanesa-napolitana'] },
  { id: 'churrasco', nombre: 'Churrasco', recetas: ['burritos-churrasco'] },
  { id: 'tortillas', nombre: 'Tortillas de trigo', recetas: ['burritos-churrasco'] },
  { id: 'laurel', nombre: 'Hojas de laurel', recetas: ['fideos-tuco', 'guiso-lentejas'] },
];

// ---------------------------------------------------------------------
// Lista inteligente: cada cosa aparece solo si alguna receta de la semana
// la usa. "ingredientes" son los de js/ingredientes.js; "recetas", las que
// la piden aunque no la cuenten como imprescindible. Lo que no está acá
// (aceite, sal, especias) aparece siempre: es de despensa.
// ---------------------------------------------------------------------

const USADO_EN = {
  'carnes-1': { ingredientes: ['pollo'] },
  'carnes-2': { ingredientes: ['carne-picada'] },
  'carnes-3': { ingredientes: ['bife'] },
  'carnes-4': { ingredientes: ['huevos'] },
  'lacteos-1': { ingredientes: ['leche'] },
  'lacteos-2': { ingredientes: ['yogur'] },
  'lacteos-3': { ingredientes: ['queso'] },
  'lacteos-4': { ingredientes: ['mozzarella'] },
  'lacteos-5': { recetas: ['fideos-tuco'] },
  'verduras-1': { ingredientes: ['papa'] },
  'verduras-2': { ingredientes: ['cebolla'] },
  'verduras-3': { ingredientes: ['zanahoria'] },
  'verduras-4': { ingredientes: ['tomate'], recetas: ['hamburguesa'] },
  'verduras-5': { ingredientes: ['zapallo'] },
  'verduras-6': { ingredientes: ['lechuga'], recetas: ['hamburguesa'] },
  'verduras-7': { ingredientes: ['limon'] },
  'verduras-8': { ingredientes: ['morron'] },
  'frutas-1': { ingredientes: ['banana'] },
  'frutas-2': { ingredientes: ['fruta', 'manzana'] },
  'almacen-1': { ingredientes: ['avena'] },
  'almacen-2': { ingredientes: ['arroz'] },
  'almacen-3': { ingredientes: ['fideos'] },
  'almacen-4': { ingredientes: ['lentejas'] },
  'almacen-5': { ingredientes: ['pulpa'] },
  'almacen-6': { ingredientes: ['pan-rallado'] },
  'almacen-7': { ingredientes: ['harina'] },
  'almacen-8': { ingredientes: ['pan'], recetas: ['hamburguesa'] },
  'almacen-9': { ingredientes: ['pan-arabe'] },
  'almacen-10': { ingredientes: ['choclo'] },
  'almacen-18': { ingredientes: ['mostaza'], recetas: ['hamburguesa'] },
  'almacen-19': { ingredientes: ['levadura'] },
  'almacen-20': { ingredientes: ['pisingallo'] },
  'almacen-21': { recetas: ['helado-banana'] },
};

// Los ingredientes que usan las recetas de la semana (en un "o", cuentan todos)
function ingredientesDeLaSemana(recetas) {
  const usados = new Set();
  for (const id of recetas.keys()) {
    for (const item of NECESITA[id] || []) {
      for (const ingrediente of [item].flat()) usados.add(ingrediente);
    }
  }
  return usados;
}

export function haceFaltaEnLaSemana(itemId, recetas, ingredientes = ingredientesDeLaSemana(recetas)) {
  const uso = USADO_EN[itemId];
  if (!uso) return true;
  return (uso.ingredientes || []).some((i) => ingredientes.has(i)) || (uso.recetas || []).some((r) => recetas.has(r));
}

// ---------------------------------------------------------------------
// Semanas
// ---------------------------------------------------------------------

export function semanaDeFecha(fecha) {
  if (fecha < SEMANAS[0].desde) return SEMANAS[0];
  return SEMANAS.find((s) => fecha >= s.desde && fecha <= s.hasta) || SEMANAS[SEMANAS.length - 1];
}

export function diasDeLaSemana(numero) {
  const semana = SEMANAS.find((s) => s.numero === numero);
  const dias = [];
  for (let f = semana.desde; f <= semana.hasta; f = sumarDias(f, 1)) dias.push(f);
  return dias;
}

// Las recetas que se usan en la semana, con el primer día en que aparecen
export function recetasDeLaSemana(numero, cambios) {
  const usos = new Map();
  for (const fecha of diasDeLaSemana(numero)) {
    for (const comida of menuDelDia(fecha, cambios)) {
      for (const id of comida.recetas) {
        if (id !== 'guia-plato' && !usos.has(id)) usos.set(id, fecha);
      }
    }
  }
  return usos;
}

// La lista armada para una semana
// Lo que comés en la semana con tus porciones, por cosa de la lista
export function necesidadesDeLaSemana(numero, cambios) {
  const alimentos = {};
  for (const fecha of diasDeLaSemana(numero)) {
    for (const comida of menuDelDia(fecha, cambios)) alimentosDeComida(comida, alimentos);
  }
  return necesidadesPorCosa(alimentos);
}

// Le pone a cada cosa la cantidad de la semana (si se calcula con las porciones)
function conCantidad(item, necesidades) {
  const necesidad = necesidades[item.id];
  const texto = textoConCantidad(item.id, necesidad);
  return texto ? { ...item, texto, necesidad } : item;
}

export function listaDeLaSemana(numero, cambios) {
  const recetas = recetasDeLaSemana(numero, cambios);
  const necesidades = necesidadesDeLaSemana(numero, cambios);
  const ingredientes = ingredientesDeLaSemana(recetas);
  const noHaceFalta = [];
  const categorias = LISTA_DE_COMPRAS.map((c) => ({
    ...c,
    items: c.items
      .map((texto, i) => ({ id: `${c.id}-${i + 1}`, texto }))
      .filter((item) => {
        const falta = haceFaltaEnLaSemana(item.id, recetas, ingredientes);
        if (!falta) noHaceFalta.push(item);
        return falta;
      })
      .map((item) => conCantidad(item, necesidades)),
  }));
  const panchos = recetas.has('panchos') ? recetas.get('panchos') : null;
  if (panchos) {
    categorias.push({
      ...SOLO_CON_PANCHOS,
      items: SOLO_CON_PANCHOS.items.map((texto, i) => ({ id: `panchos-${i + 1}`, texto })),
    });
  }
  const extras = EXTRAS
    .map((extra) => ({ ...extra, recetas: extra.recetas.filter((r) => recetas.has(r)) }))
    .filter((extra) => extra.recetas.length)
    .map((extra) => conCantidad({
      id: `extra-${extra.id}`,
      texto: extra.nombre,
      para: extra.recetas.map((r) => RECETAS[r].nombre).join(', '),
    }, necesidades));
  return { categorias, extras, panchos, noHaceFalta };
}

// ---------------------------------------------------------------------
// Lo que ya tachaste (se guarda por semana)
// ---------------------------------------------------------------------

const tachados = cajon('mi-plan:compras:v1', {});

export function tachadosDeLaSemana(numero) {
  return tachados.leer()[numero] || {};
}

export function tacharItem(numero, id) {
  const todo = tachados.leer();
  const semana = { ...(todo[numero] || {}) };
  if (semana[id]) delete semana[id];
  else semana[id] = true;
  todo[numero] = semana;
  tachados.guardar(todo);
}

export function destacharSemana(numero) {
  const todo = tachados.leer();
  delete todo[numero];
  tachados.guardar(todo);
}
