// =====================================================================
// ajuste.js — Ajustar la compra de la semana a tu presupuesto
//
// Primero cuenta la opción más barata de cada cosa (modo económico).
// Si igual se pasa, cambia almuerzos o cenas de la semana por otros
// platos del MISMO plan que salen más baratos (almuerzo por almuerzo,
// cena por cena). No achica porciones ni inventa comidas.
// =====================================================================

import { claveDePlato, guardarCambiosDeMenu, leerCambiosDeMenu, menuDelDia, platosPara } from './menu.js';
import { diasDeLaSemana, listaDeLaSemana } from './compras.js';
import { totales } from './precios.js';

const MAXIMO_DE_CAMBIOS = 8; // comidas cambiadas por semana (de 14), para no cambiar todo el menú
const MAXIMO_POR_PLATO = 2; // el mismo plato, como mucho 2 veces en la semana
const AHORRO_MINIMO = 20; // no vale la pena cambiar una comida por menos

export function costoDeLaSemana(numero, cambios, economico = true) {
  const { categorias, extras } = listaDeLaSemana(numero, cambios);
  const ids = [...categorias.flatMap((c) => c.items), ...extras].map((i) => i.id);
  return totales(ids, { economico }).total;
}

// Copia de los cambios con una comida cambiada (o vuelta al plan)
function conCambio(cambios, fecha, tipo, clave, original) {
  const nuevos = structuredClone(cambios);
  const dia = { ...(nuevos[fecha] || {}) };
  if (clave === original) delete dia[tipo];
  else dia[tipo] = clave;
  if (Object.keys(dia).length) nuevos[fecha] = dia;
  else delete nuevos[fecha];
  return nuevos;
}

function vecesEnLaSemana(dias, cambios, grupo) {
  let veces = 0;
  for (const fecha of dias) {
    for (const comida of menuDelDia(fecha, cambios)) if (comida.grupo === grupo) veces++;
  }
  return veces;
}

// Propone los cambios, sin guardarlos. Solo toca los días desde hoy.
export function proponerAjuste(numero, presupuesto, hoy) {
  const todosLosDias = diasDeLaSemana(numero);
  const dias = todosLosDias.filter((f) => f >= hoy);
  const antes = costoDeLaSemana(numero, leerCambiosDeMenu());
  let cambios = leerCambiosDeMenu();
  let total = antes;
  const cuantos = (c) => dias.reduce((n, f) => n + Object.keys(c[f] || {}).length, 0);

  while (total > presupuesto) {
    let mejor = null;
    for (const fecha of dias) {
      const menu = menuDelDia(fecha, cambios);
      const original = menuDelDia(fecha, {});
      for (const tipo of ['almuerzo', 'cena']) {
        const actual = menu.find((c) => c.tipo === tipo);
        if (actual.grupo === 'familia' || actual.fiesta) continue;
        const otra = menu.find((c) => c.tipo === (tipo === 'almuerzo' ? 'cena' : 'almuerzo'));
        const claveOriginal = claveDePlato(original.find((c) => c.tipo === tipo));
        for (const plato of platosPara(tipo)) {
          const clave = claveDePlato(plato);
          if (clave === claveDePlato(actual) || plato.grupo === otra.grupo) continue;
          if (vecesEnLaSemana(todosLosDias, cambios, plato.grupo) >= MAXIMO_POR_PLATO) continue;
          const prueba = conCambio(cambios, fecha, tipo, clave, claveOriginal);
          if (cuantos(prueba) > MAXIMO_DE_CAMBIOS) continue;
          const nuevoTotal = costoDeLaSemana(numero, prueba);
          if (nuevoTotal <= total - AHORRO_MINIMO && (!mejor || nuevoTotal < mejor.total)) {
            mejor = { total: nuevoTotal, cambios: prueba };
          }
        }
      }
    }
    if (!mejor) break;
    cambios = mejor.cambios;
    total = mejor.total;
  }
  // Lo que cambia, comparado con lo que ya estaba (cada comida una vez)
  const guardados = leerCambiosDeMenu();
  const pasos = [];
  for (const fecha of dias) {
    const ahora = menuDelDia(fecha, guardados);
    for (const comida of menuDelDia(fecha, cambios)) {
      const antes = ahora.find((c) => c.tipo === comida.tipo);
      if (claveDePlato(antes) !== claveDePlato(comida)) {
        pasos.push({ fecha, tipo: comida.tipo, antes: antes.texto, despues: comida.texto });
      }
    }
  }
  return { antes, total, pasos, cambios, alcanza: total <= presupuesto };
}

export function aplicarAjuste(propuesta) {
  guardarCambiosDeMenu(propuesta.cambios);
}

// Los cambios guardados de una semana: [{ fecha, tipo, antes, despues }]
export function cambiosDeLaSemana(numero) {
  const cambios = leerCambiosDeMenu();
  const lista = [];
  for (const fecha of diasDeLaSemana(numero)) {
    for (const comida of menuDelDia(fecha, cambios)) {
      if (comida.porPresupuesto) lista.push({ fecha, tipo: comida.tipo, antes: comida.enVezDe, despues: comida.texto });
    }
  }
  return lista;
}

export function deshacerCambio(fecha, tipo) {
  const cambios = leerCambiosDeMenu();
  if (!cambios[fecha]) return;
  delete cambios[fecha][tipo];
  if (!Object.keys(cambios[fecha]).length) delete cambios[fecha];
  guardarCambiosDeMenu(cambios);
}

export function deshacerSemana(numero) {
  const cambios = leerCambiosDeMenu();
  for (const fecha of diasDeLaSemana(numero)) delete cambios[fecha];
  guardarCambiosDeMenu(cambios);
}
