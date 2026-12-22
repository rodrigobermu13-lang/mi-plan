// =====================================================================
// precios.js — Precios de la lista de compras (Ta-Ta y El Clon)
//
// Los precios vienen de js/precios-lista.js (lo arma
// herramientas/precios.mjs). Acá se calcula, para cada cosa de la lista:
//   - lo más barato de cada súper ("base": lo que pide el plan)
//   - las alternativas (otra marca, otro tamaño o un reemplazo)
// y el total de la semana.
// =====================================================================

import { FECHA_DE_PRECIOS, PRECIOS } from './precios-lista.js';
import { cajon } from './datos.js';
import { combinacionMasBarata, unidadesPara } from './cantidades.js';

export { FECHA_DE_PRECIOS };

export const SUPERS = {
  tata: { nombre: 'Ta-Ta', corto: 'Ta-Ta' },
  clon: { nombre: 'El Clon', corto: 'El Clon' },
};

const PESOS = new Intl.NumberFormat('es-UY', { maximumFractionDigits: 0 });
export const pesos = (monto) => `$ ${PESOS.format(Math.round(monto))}`;

// Lo que cuesta una opción en la semana (precio × paquetes o kilos)
export const costo = (opcion) => opcion.precio * opcion.unidades;
export const enOferta = (opcion) => opcion.precioLista != null && opcion.precioLista > opcion.precio + 0.5;

const masBarata = (opciones) =>
  opciones.reduce((mejor, o) => (!mejor || costo(o) < costo(mejor) ? o : mejor), null);

// Todo lo que se sabe de los precios de una cosa de la lista.
// "necesidad": cuánto hace falta esa semana con tus porciones (gramos,
// huevos o ml); con eso se calcula cuántos paquetes de cada opción.
export function preciosDe(itemId, necesidad) {
  const datos = PRECIOS[itemId];
  if (!datos) return null;
  const opciones = datos.opciones
    .filter((o) => o.precio != null && o.precio > 0)
    .map((o) => (necesidad > 0 ? { ...o, unidades: unidadesPara(o, necesidad) } : o));
  if (necesidad > 0) {
    for (const s of Object.keys(SUPERS)) {
      const combo = combinacionMasBarata(datos.opciones.filter((o) => o.super === s && o.precio > 0), necesidad);
      if (combo && opciones.every((o) => o.super !== s || costo(o) > combo.precio)) opciones.push(combo);
    }
  }
  const bases = opciones.filter((o) => o.rol === 'base');
  const porSuper = {};
  // Lo más barato de cada súper; si no tiene lo del plan, su alternativa
  const reemplazo = {};
  for (const id of Object.keys(SUPERS)) {
    porSuper[id] = masBarata(bases.filter((o) => o.super === id));
    reemplazo[id] = porSuper[id] || masBarata(opciones.filter((o) => o.super === id));
  }
  // Si solo hay alternativas (por ejemplo, el pan árabe), la más barata hace de referencia
  const mejor = masBarata(bases) || masBarata(opciones);
  return {
    despensa: datos.despensa,
    opcional: datos.opcional,
    mejor,
    soloAlternativa: !bases.length && Boolean(mejor),
    porSuper,
    reemplazo,
    opciones: [...opciones].sort((a, b) => (a.rol === b.rol ? costo(a) - costo(b) : a.rol === 'base' ? -1 : 1)),
  };
}

// La opción que se cuenta: en modo económico, la más barata de todas
// (aunque sea una alternativa); si no, la más barata de lo que pide el plan
export function opcionElegida(p, economico) {
  if (!p?.mejor) return null;
  return economico ? masBarata(p.opciones) : p.mejor;
}

// ---------------------------------------------------------------------
// Lo que se guarda: el presupuesto, el modo económico y lo que tenés de despensa
// ---------------------------------------------------------------------

export const PRESUPUESTO_INICIAL = 3000;
const ajustes = cajon('mi-plan:compras-ajustes:v1', { presupuesto: PRESUPUESTO_INICIAL, economico: true });
const despensa = cajon('mi-plan:despensa:v1', {});

export const leerAjustes = () => ({ presupuesto: PRESUPUESTO_INICIAL, economico: true, ...ajustes.leer() });
export function cambiarAjustes(cambios) {
  ajustes.guardar({ ...leerAjustes(), ...cambios });
}

export const loTengo = (id) => Boolean(despensa.leer()[id]);
export function cambiarLoTengo(id) {
  const todo = { ...despensa.leer() };
  if (todo[id]) delete todo[id];
  else todo[id] = true;
  despensa.guardar(todo);
}

// ---------------------------------------------------------------------
// Totales de una lista de cosas (los ids de la lista de compras)
//   total: lo que hay que gastar (sin lo opcional ni lo que ya tenés)
//   totalPlan: lo mismo, pero con lo que pide el plan (sin modo económico)
// ---------------------------------------------------------------------

export function totales(ids, { tachados = {}, economico = false } = {}) {
  const t = {
    total: 0, totalPlan: 0, enCarrito: 0, yaTenes: 0, opcional: 0, ahorroClon: 0, cosasClon: 0, sinPrecio: [],
    porSuper: Object.fromEntries(Object.keys(SUPERS).map((id) => [id, { total: 0, faltan: 0, conAlternativa: 0 }])),
  };
  for (const cosa of ids) {
    // cada cosa puede ser un id o { id, necesidad }
    const id = typeof cosa === 'string' ? cosa : cosa.id;
    const p = preciosDe(id, cosa.necesidad);
    if (!p?.mejor) {
      t.sinPrecio.push(id);
      continue;
    }
    const monto = costo(opcionElegida(p, economico));
    if (p.opcional) { // lo opcional no se suma al total
      t.opcional += monto;
      continue;
    }
    if (p.despensa && loTengo(id)) { // lo que ya tenés en casa, tampoco
      t.yaTenes += monto;
      continue;
    }
    t.total += monto;
    t.totalPlan += costo(p.mejor);
    if (tachados[id]) t.enCarrito += monto;
    for (const s of Object.keys(SUPERS)) {
      if (p.reemplazo[s]) t.porSuper[s].total += costo(p.reemplazo[s]);
      else t.porSuper[s].faltan++;
      if (p.reemplazo[s] && !p.porSuper[s]) t.porSuper[s].conAlternativa++;
    }
    // Cuánto se ahorra comprando en El Clon lo que ahí está más barato
    if (p.porSuper.tata && p.porSuper.clon && costo(p.porSuper.clon) < costo(p.porSuper.tata)) {
      t.ahorroClon += costo(p.porSuper.tata) - costo(p.porSuper.clon);
      t.cosasClon++;
    }
  }
  return t;
}
