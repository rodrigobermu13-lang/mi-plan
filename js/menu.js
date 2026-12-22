// =====================================================================
// menu.js — Qué se come cada día
//
// - Del 20/12 al 3/1: la agenda del plan, tal cual.
// - Del 4/1 al 14/2: se repite el ciclo de 14 días (del lunes 21/12 al
//   domingo 3/1) cambiando el orden, en 3 tandas: 4-17/1, 18-31/1 y 1-14/2.
//   * Las comidas de las fiestas se cambian por recetas que no estaban.
//   * Los domingos al mediodía: comida en familia (con la guía del plato).
//   * Nunca toca el mismo plato en el almuerzo y en la cena del mismo día.
// =====================================================================

import { HORARIOS, diaDelPlan, diasEntre, sumarDias } from './plan.js';
import { cajon } from './datos.js';

// Una comida: el texto que se muestra, las recetas que la forman y un
// "grupo" para saber si dos comidas son "el mismo plato".
function comida(texto, recetas, grupo = recetas[0], fiesta = false) {
  return { texto, recetas, grupo, fiesta };
}

const familia = (texto, fiesta = false) => comida(texto, ['guia-plato'], 'familia', fiesta);

const D = {
  tostadas: comida('Tostadas con huevo', ['tostadas-huevo']),
  avena: comida('Avena con banana', ['avena-banana']),
  yogur: comida('Yogur con fruta y avena', ['yogur-fruta-avena']),
  licuado: comida('Licuado completo y tostada con queso', ['licuado-completo']),
};

const M = {
  frutaYogur: comida('Fruta y yogur', ['fruta-yogur']),
  tostadaQueso: comida('Tostada con queso y tomate', ['tostada-queso-tomate']),
  huevoDuro: comida('Huevo duro y fruta', ['huevo-duro-fruta']),
  licuado: comida('Licuado de fruta', ['licuado-fruta']),
  helado: comida('Helado de banana', ['helado-banana']),
};

const hamburguesa = comida('Hamburguesa casera, papas y ensalada', ['hamburguesa', 'papas-air-fryer', 'ensalada'], 'hamburguesa');
const lentejas = comida('Guiso de lentejas', ['guiso-lentejas'], 'lentejas');
const arrozConPollo = comida('Arroz con pollo', ['arroz-pollo'], 'arroz');

// ---------------------------------------------------------------------
// Agenda del 20 de diciembre al 3 de enero (tal cual el plan)
// ---------------------------------------------------------------------

export const AGENDA_INICIAL = {
  '2026-12-20': {
    desayuno: D.tostadas,
    almuerzo: arrozConPollo,
    merienda: M.frutaYogur,
    cena: comida('Omelette o tortilla con ensalada', ['omelette', 'tortilla-papa', 'ensalada'], 'huevo'),
  },
  '2026-12-21': {
    desayuno: D.avena,
    almuerzo: hamburguesa,
    merienda: M.tostadaQueso,
    cena: comida('Arroz salteado con huevo y verduras', ['arroz-salteado'], 'arroz'),
  },
  '2026-12-22': {
    desayuno: D.yogur,
    almuerzo: lentejas,
    merienda: M.huevoDuro,
    cena: comida('Milanesa de carne al horno, puré y ensalada', ['milanesa', 'pure', 'ensalada'], 'milanesa'),
  },
  '2026-12-23': {
    desayuno: D.tostadas,
    almuerzo: comida('Fideos con pollo y verduras', ['fideos-pollo'], 'fideos'),
    merienda: M.licuado,
    cena: comida('Omelette de queso, ensalada y 1 pan', ['omelette', 'ensalada'], 'huevo'),
  },
  '2026-12-24': {
    desayuno: D.licuado,
    almuerzo: comida('Pollo al horno con boniato y ensalada', ['pollo-horno', 'ensalada'], 'pollo-horno'),
    merienda: M.frutaYogur,
    cena: familia('Nochebuena en familia', true),
  },
  '2026-12-25': {
    desayuno: D.avena,
    almuerzo: familia('Navidad en familia', true),
    merienda: M.helado,
    cena: comida('Ensalada completa o lo que sobró, con ensalada', ['ensalada-completa', 'ensalada'], 'ensalada-completa'),
  },
  '2026-12-26': {
    desayuno: D.yogur,
    almuerzo: comida('Panchos mejorados', ['panchos'], 'panchos'),
    merienda: M.huevoDuro,
    cena: comida('Milanesa napolitana y ensalada', ['milanesa-napolitana', 'milanesa', 'ensalada'], 'milanesa'),
  },
  '2026-12-27': {
    desayuno: D.tostadas,
    almuerzo: familia('Comida en familia'),
    merienda: M.licuado,
    cena: comida('Tortilla de papa y ensalada', ['tortilla-papa', 'ensalada'], 'huevo'),
  },
  '2026-12-28': {
    desayuno: D.avena,
    almuerzo: comida('Milanesa de pollo en air fryer, puré y ensalada', ['milanesa', 'pure', 'ensalada'], 'milanesa'),
    merienda: M.frutaYogur,
    cena: comida('Omelette de queso y tomate, ensalada y 1 pan', ['omelette', 'ensalada'], 'huevo'),
  },
  '2026-12-29': {
    desayuno: D.yogur,
    almuerzo: comida('Fideos con tuco de carne y ensalada', ['fideos-tuco', 'ensalada'], 'fideos'),
    merienda: M.tostadaQueso,
    cena: comida('Pollo al horno con papas y zapallo', ['pollo-horno'], 'pollo-horno'),
  },
  '2026-12-30': {
    desayuno: D.tostadas,
    almuerzo: arrozConPollo,
    merienda: M.huevoDuro,
    cena: hamburguesa,
  },
  '2026-12-31': {
    desayuno: D.licuado,
    almuerzo: lentejas,
    merienda: M.frutaYogur,
    cena: familia('Fin de Año en familia', true),
  },
  '2027-01-01': {
    desayuno: D.avena,
    almuerzo: familia('Almuerzo en familia', true),
    merienda: M.helado,
    cena: comida('Ensalada completa', ['ensalada-completa'], 'ensalada-completa'),
  },
  '2027-01-02': {
    desayuno: D.yogur,
    almuerzo: comida('Pizza casera', ['pizza-casera'], 'pizza'),
    merienda: M.tostadaQueso,
    cena: comida('Pollo a la plancha con puré mixto', ['pollo-plancha', 'pure'], 'pollo-plancha'),
  },
  '2027-01-03': {
    desayuno: D.tostadas,
    almuerzo: familia('Comida en familia'),
    merienda: M.frutaYogur,
    cena: comida('Bauru casero y ensalada', ['bauru', 'ensalada'], 'bauru'),
  },
};

// ---------------------------------------------------------------------
// El ciclo de 14 días que se repite (lunes 21/12 a domingo 3/1),
// con las comidas de las fiestas reemplazadas.
// ---------------------------------------------------------------------

const REEMPLAZOS = {
  '2026-12-24': { cena: comida('Kebab de pollo', ['kebab-pollo'], 'kebab') },
  '2026-12-25': {
    almuerzo: comida('Burritos de churrasco y ensalada', ['burritos-churrasco', 'ensalada'], 'burritos'),
    cena: comida('Ensalada completa', ['ensalada-completa'], 'ensalada-completa'),
  },
  '2026-12-31': { cena: comida('Pizza rápida en pan árabe', ['pizza-pan-arabe'], 'pizza') },
  '2027-01-01': {
    almuerzo: comida('Milanesa de pollo con papas en air fryer y ensalada', ['milanesa', 'papas-air-fryer', 'ensalada'], 'milanesa'),
  },
};

const PLANTILLA = [];
for (let i = 0; i < 14; i++) {
  const fecha = sumarDias('2026-12-21', i);
  PLANTILLA.push({ ...AGENDA_INICIAL[fecha], ...(REEMPLAZOS[fecha] || {}) });
}

const DOMINGOS = [6, 13]; // posiciones de los domingos dentro del ciclo
const NO_DOMINGOS = [...Array(14).keys()].filter((i) => !DOMINGOS.includes(i));
const ALMUERZOS = NO_DOMINGOS.map((i) => PLANTILLA[i].almuerzo); // 12 almuerzos que rotan
const FAMILIA_DOMINGO = familia('Comida en familia');

// Cada tanda usa un "salto" distinto para recorrer los platos, así el
// orden cambia de verdad (no es la misma lista corrida un día).
const SALTOS_ALMUERZO = [1, 5, 7]; // saltos posibles en una lista de 12
const SALTOS_CENA = [1, 3, 5]; // saltos posibles en una lista de 14

function armarCiclo(k, corrimientoAlmuerzo, corrimientoCena) {
  const saltoAlmuerzo = SALTOS_ALMUERZO[k - 1];
  const saltoCena = SALTOS_CENA[k - 1];
  const dias = [];
  for (let i = 0; i < 14; i++) {
    const posicion = NO_DOMINGOS.indexOf(i);
    dias.push({
      desayuno: PLANTILLA[(i + 3 * k) % 14].desayuno,
      almuerzo: posicion === -1 ? FAMILIA_DOMINGO : ALMUERZOS[(saltoAlmuerzo * posicion + corrimientoAlmuerzo) % 12],
      merienda: PLANTILLA[(i + 5 * k) % 14].merienda,
      cena: PLANTILLA[(saltoCena * i + corrimientoCena) % 14].cena,
    });
  }
  return dias;
}

// Cuántas veces se repite el mismo plato en comidas seguidas
// (cena de hoy y almuerzo de mañana, dos cenas o dos almuerzos seguidos)
function repeticionesSeguidas(dias) {
  let total = 0;
  for (let i = 0; i < dias.length - 1; i++) {
    const hoy = dias[i];
    const manana = dias[i + 1];
    if (hoy.cena.grupo === manana.almuerzo.grupo) total++;
    if (hoy.cena.grupo === manana.cena.grupo) total++;
    if (hoy.almuerzo.grupo === manana.almuerzo.grupo && hoy.almuerzo.grupo !== 'familia') total++;
  }
  return total;
}

const mismoPlatoElMismoDia = (dias) => dias.some((d) => d.almuerzo.grupo === d.cena.grupo);

// Elige, para cada tanda, el orden que cumple las reglas y repite menos.
// Siempre da el mismo resultado (no es al azar).
function elegirCiclos(cantidad) {
  const ciclos = [];
  let ultimoDia = AGENDA_INICIAL['2027-01-03'];
  for (let k = 1; k <= cantidad; k++) {
    let mejor = null;
    for (let corrimientoAlmuerzo = 0; corrimientoAlmuerzo < 12; corrimientoAlmuerzo++) {
      for (let corrimientoCena = 0; corrimientoCena < 14; corrimientoCena++) {
        // la primera tanda no puede quedar igual que la agenda original
        if (k === 1 && (corrimientoAlmuerzo === 0 || corrimientoCena === 0)) continue;
        const dias = armarCiclo(k, corrimientoAlmuerzo, corrimientoCena);
        if (mismoPlatoElMismoDia(dias)) continue;
        const puntaje = repeticionesSeguidas([ultimoDia, ...dias]);
        if (!mejor || puntaje < mejor.puntaje) mejor = { dias, puntaje };
      }
    }
    ciclos.push(mejor.dias);
    ultimoDia = mejor.dias[13];
  }
  return ciclos;
}

const INICIO_CICLOS = '2027-01-04';
const CICLOS = elegirCiclos(3); // 4-17/1, 18-31/1 y 1-14/2

// ---------------------------------------------------------------------
// Lo que usa la app
// ---------------------------------------------------------------------

export const TIPOS_DE_COMIDA = ['desayuno', 'almuerzo', 'merienda', 'cena'];

export const NOMBRES_DE_COMIDA = {
  desayuno: 'Desayuno',
  almuerzo: 'Almuerzo',
  merienda: 'Merienda',
  cena: 'Cena',
};

export function horaDeComida(tipo, dia) {
  if (tipo === 'cena') return dia.entrena ? HORARIOS.cenaDiaDeEntreno : HORARIOS.cena;
  return HORARIOS[tipo];
}

// ---------------------------------------------------------------------
// Cambios por presupuesto: un almuerzo o una cena del plan cambiado por
// otro plato del mismo plan (almuerzo por almuerzo, cena por cena).
// Se guardan como { fecha: { almuerzo: clave } } y se pueden deshacer.
// ---------------------------------------------------------------------

export const claveDePlato = (plato) => plato.recetas.join('+');

const PLATOS = { almuerzo: new Map(), cena: new Map() };
for (const dia of PLANTILLA) {
  for (const tipo of ['almuerzo', 'cena']) {
    const plato = dia[tipo];
    if (plato.grupo !== 'familia' && !plato.fiesta) PLATOS[tipo].set(claveDePlato(plato), plato);
  }
}

// Los platos del plan que pueden ir en un almuerzo o en una cena
export const platosPara = (tipo) => [...(PLATOS[tipo]?.values() || [])];

const cajonDeCambios = cajon('mi-plan:menu-ajustes:v1', {});
export const leerCambiosDeMenu = () => cajonDeCambios.leer();
export const guardarCambiosDeMenu = (cambios) => cajonDeCambios.guardar(cambios);

function menuOriginal(fecha) {
  const menu = AGENDA_INICIAL[fecha];
  if (menu) return menu;
  const desde = diasEntre(INICIO_CICLOS, fecha);
  return CICLOS[Math.floor(desde / 14)][desde % 14];
}

// Devuelve las 4 comidas del día, o null si la fecha está fuera del plan.
// "cambios" sirve para probar un ajuste sin guardarlo.
export function menuDelDia(fecha, cambios = leerCambiosDeMenu()) {
  const dia = diaDelPlan(fecha);
  if (!dia.enPlan) return null;
  const menu = menuOriginal(fecha);
  return TIPOS_DE_COMIDA.map((tipo) => {
    const clave = cambios[fecha]?.[tipo];
    const nuevo = clave && PLATOS[tipo]?.get(clave);
    if (nuevo && claveDePlato(nuevo) !== claveDePlato(menu[tipo])) {
      return { tipo, hora: horaDeComida(tipo, dia), ...nuevo, porPresupuesto: true, enVezDe: menu[tipo].texto };
    }
    return { tipo, hora: horaDeComida(tipo, dia), ...menu[tipo] };
  });
}
