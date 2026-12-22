// =====================================================================
// cantidades.js — Cuánto comprar de cada cosa con tus porciones
//
// Suma lo que comés en la semana (js/porciones.js), lo pasa a la cosa de
// la lista de compras que corresponde y calcula cuántos paquetes (o
// cuántos gramos, si se vende suelto) hay que comprar de cada producto.
// =====================================================================

// alimento de porciones.js → [cosa de la lista, cuánto se compra por cada gramo comido]
//   (huevo: 1 huevo = 50 g; banana y fruta: se compran con cáscara)
export const ALIMENTO_A_COSA = {
  pechuga: ['carnes-1', 1],
  muslo: ['carnes-1', 1],
  picada: ['carnes-2', 1],
  nalga: ['carnes-3', 1],
  churrasco: ['extra-churrasco', 1],
  huevo: ['carnes-4', 1 / 50],
  leche: ['lacteos-1', 1],
  yogur: ['lacteos-2', 1],
  queso: ['lacteos-3', 1],
  mozzarella: ['lacteos-4', 1],
  jamon: ['extra-jamon', 1],
  banana: ['frutas-1', 1.5],
  fruta: ['frutas-2', 1.2],
};

// Cuánto trae cada producto (por su número en el súper).
//   suelto: se pide lo justo (en la fiambrería, la carnicería o por kilo);
//   paso: de a cuánto se pide (0,1 kg, o 50 g en la fiambrería)
const CONTENIDO = {
  18714: { trae: 1000 }, // suprema 1 kg
  164133: { trae: 750, suelto: true, paso: 0.1 }, // muslo por kilo: ~750 g de carne sin hueso
  117481: { trae: 400 }, // picada 400 g
  155525: { trae: 800 }, // picada 800 g
  23375: { trae: 1000, suelto: true, paso: 0.1 }, // nalga por kilo
  8438: { trae: 900 }, // nalga feteada ~900 g
  1419: { trae: 15 }, // huevos
  163899: { trae: 12 },
  19073: { trae: 30 },
  1280: { trae: 1000 }, // leche 1 L
  121425: { trae: 1000 },
  24766: { trae: 1000 },
  2575: { trae: 190 }, // yogur
  9968: { trae: 460 },
  8010: { trae: 100, suelto: true, paso: 0.5 }, // queso: precio de 100 g
  174135: { trae: 120 },
  7990: { trae: 100, suelto: true, paso: 0.5 }, // mozzarella: precio de 100 g
  17319: { trae: 200 },
  8529: { trae: 940 }, // churrasco
  164137: { trae: 100, suelto: true, paso: 0.5 }, // jamón: precio de 100 g
  839: { trae: 200 },
  21655: { trae: 1000, suelto: true, paso: 0.1 }, // banana por kilo
  3802: { trae: 1000, suelto: true, paso: 0.1 }, // frutas por kilo
  171064: { trae: 1000, suelto: true, paso: 0.1 },
  8439: { trae: 1000, suelto: true, paso: 0.1 },
  1356: { trae: 1000, suelto: true, paso: 0.1 },
};

// Si falta menos de esto (10 %), no se compra otro paquete entero
const TOLERANCIA = 0.1;

// Cuántas "unidades" de esa opción (paquetes, o kilos / 100 g si es suelto)
export function unidadesPara(opcion, necesidad) {
  const c = CONTENIDO[opcion.id];
  if (!c || !(necesidad > 0)) return opcion.unidades;
  const exacto = necesidad / c.trae;
  if (c.suelto) return Math.max(c.paso, Math.round(Math.ceil(exacto / c.paso - 1e-9) * c.paso * 10) / 10);
  return Math.max(1, Math.ceil(exacto - TOLERANCIA));
}

// La combinación de paquetes más barata de un mismo súper (ej. 30 huevos
// + una docena), si sale más barata que llevar varios del mismo.
export function combinacionMasBarata(opciones, necesidad) {
  const paquetes = opciones.filter((o) => CONTENIDO[o.id] && !CONTENIDO[o.id].suelto);
  if (paquetes.length < 2 || !(necesidad > 0)) return null;
  const objetivo = necesidad * (1 - TOLERANCIA / 2);
  let mejor = null;
  const probar = (i, cantidades, trae, precio) => {
    if (mejor && precio >= mejor.precio) return;
    if (trae >= objetivo) {
      mejor = { cantidades: [...cantidades], precio };
      return;
    }
    if (i === paquetes.length) return;
    const maximo = Math.ceil((objetivo - trae) / CONTENIDO[paquetes[i].id].trae);
    for (let n = maximo; n >= 0; n--) {
      cantidades[i] = n;
      probar(i + 1, cantidades, trae + n * CONTENIDO[paquetes[i].id].trae, precio + n * paquetes[i].precio);
    }
    cantidades[i] = 0;
  };
  probar(0, paquetes.map(() => 0), 0, 0);
  if (!mejor || mejor.cantidades.filter(Boolean).length < 2) return null; // si es de un solo tipo, ya está
  const partes = paquetes.map((o, i) => [o, mejor.cantidades[i]]).filter(([, n]) => n);
  return {
    ...partes[0][0],
    id: `combo-${partes.map(([o, n]) => `${o.id}x${n}`).join('-')}`,
    nombre: partes.map(([o, n]) => `${n} × ${o.nombre}`).join(' + '),
    precio: mejor.precio,
    precioLista: null,
    unidades: 1,
    rol: partes.every(([o]) => o.rol === 'base') ? 'base' : 'alternativa',
    nota: 'Combinando paquetes: sale más barato',
    url: null,
  };
}

const kilos = (g) => (g >= 1000
  ? `${String(Math.round(g / 100) / 10).replace('.', ',')} kg`
  : `${Math.ceil(g / 50) * 50} g`);

// El texto de la lista con la cantidad de la semana
const TEXTOS = {
  'carnes-1': (n) => `${kilos(n)} de pollo (supremas o muslos)`,
  'carnes-2': (n) => `${kilos(n)} de carne picada magra`,
  'carnes-3': (n) => `${kilos(n)} de nalga (bifes o milanesas)`,
  'carnes-4': (n) => `${Math.ceil(n)} huevos`,
  'lacteos-1': (n) => `${String(Math.ceil(n / 500) / 2).replace('.', ',')} litros de leche`,
  'lacteos-2': (n) => `${kilos(n)} de yogur natural sin azúcar`,
  'lacteos-3': (n) => `Queso en fetas (${kilos(n)})`,
  'lacteos-4': (n) => `Mozzarella (${kilos(n)})`,
  'extra-churrasco': (n) => `Churrasco (${kilos(n)})`,
  'extra-jamon': (n) => `Jamón en fetas (${kilos(n)})`,
  'frutas-1': (n) => `${kilos(n)} de banana`,
  'frutas-2': (n) => `${kilos(n)} de fruta de estación`,
};

export const textoConCantidad = (id, necesidad) => (TEXTOS[id] && necesidad > 0 ? TEXTOS[id](necesidad) : null);

// { alimento: gramos } → { cosa de la lista: cantidad a comprar }
export function necesidadesPorCosa(alimentos) {
  const resultado = {};
  for (const [alimento, gramos] of Object.entries(alimentos)) {
    const destino = ALIMENTO_A_COSA[alimento];
    if (!destino) continue;
    const [cosa, factor] = destino;
    resultado[cosa] = (resultado[cosa] || 0) + gramos * factor;
  }
  return resultado;
}
