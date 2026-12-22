// =====================================================================
// entrenos.js — La lógica de los entrenamientos (sin pantalla)
//
//   - Arma la lista de pasos de cada entrenamiento.
//   - Guarda lo que hiciste en cada serie y lo de la vez anterior.
//   - Decide cuándo sugerir la versión "Más difícil".
//   - Lleva los avisos de "me duele" y la pausa de antebrazos.
// =====================================================================

import { actualizarDia, cajon } from './datos.js';
import {
  CALENTAMIENTO, CIRCUITO, CUELLO, DESCANSO_ENTRE_TESTS, EJERCICIOS, LADOS, SESIONES_DE_EJERCICIOS, TESTS,
  bloquesDelDia,
} from './ejercicios.js';
import { diaDelPlan, diasEntre } from './plan.js';

const entrenos = cajon('mi-plan:entrenos:v1', {});
const tests = cajon('mi-plan:tests:v1', {});
const dolor = cajon('mi-plan:dolor:v1', { avisos: [], desde: null, pausa: null });
// El entrenamiento que está en curso (para seguir si se cierra la app)
const ACTIVOS = {
  sesion: cajon('mi-plan:entreno-activo:v1', null),
  cuello: cajon('mi-plan:cuello-activo:v1', null),
};

// "Más difícil" se puede elegir desde la semana 3 (menos en la semana liviana)
const SEMANA_DIFICIL = 3;
const hayDificil = (dia) => dia.enPlan && dia.semana >= SEMANA_DIFICIL && dia.fase !== 'liviana';

// ---------------------------------------------------------------------
// Objetivos que suben solos
//   - La primera vez de cada ejercicio: el 60 % del objetivo del plan.
//   - Cada vez que llegás al máximo en todas las series, la próxima sube
//     un escalón (+1 o +2 repeticiones, +5 segundos), y nunca queda por
//     debajo de lo que pide esa semana (60 %, 75 %, 90 % y 100 % desde la 4).
//   - Si la mayoría de las series quedaron por debajo del mínimo, baja un escalón.
//   - Tope: una vez y media el objetivo del plan (ahí conviene "Más difícil").
// ---------------------------------------------------------------------

const RAMPA = { 1: 0.6, 2: 0.75, 3: 0.9 };
const INICIO_FACIL = 0.6;
const TOPE = 1.5;

const rangoBase = (id, version) => {
  const ejercicio = EJERCICIOS[id];
  return version === 'dificil' && ejercicio.dificil?.rango ? ejercicio.dificil.rango : ejercicio.rango;
};

const escalon = (ejercicio) => (ejercicio.medida === 's' ? 5 : ejercicio.rango[1] >= 10 ? 2 : 1);

function redondear(valor, medida) {
  if (medida === 's') return Math.max(5, Math.round(valor / 5) * 5);
  return Math.max(1, Math.round(valor));
}

function escalar([minimo, maximo], factor, medida) {
  const a = redondear(minimo * factor, medida);
  return [a, Math.max(a, redondear(maximo * factor, medida))];
}

const sumar = ([minimo, maximo], cuanto) => [minimo + cuanto, maximo + cuanto];
const mayor = (x, y) => (x[1] >= y[1] ? x : y);
const menor = (x, y) => (x[1] <= y[1] ? x : y);

// El rango de una vez anterior (los registros viejos no lo tienen guardado)
const rangoDe = (registro, id) => registro.rango || rangoBase(id, registro.version);

// Cuánto te toca hoy y por qué: { rango, motivo, sube }
export function progresoDe(id, version = 'normal', fecha = null) {
  const ejercicio = EJERCICIOS[id];
  const base = rangoBase(id, version);
  if (!fecha) return { rango: base, motivo: '' };
  const dia = diaDelPlan(fecha);
  const factorSemana = dia.enPlan ? RAMPA[dia.semana] ?? 1 : 1;
  const tope = escalar(base, TOPE, ejercicio.medida);
  const piso = escalar(base, INICIO_FACIL * (version === 'dificil' ? 1 : 0.8), ejercicio.medida);
  const anterior = registrosAnteriores(id, fecha).find((r) => (r.version || 'normal') === version && !r.cortado);

  if (!anterior) {
    const factor = version === 'dificil' ? Math.max(0.7, INICIO_FACIL) : Math.min(INICIO_FACIL, factorSemana);
    return { rango: escalar(base, factor, ejercicio.medida), motivo: 'Primera vez: arrancás suave.' };
  }
  const antes = rangoDe(anterior, id);
  if (llegoAlMaximo(anterior, id)) {
    const subido = sumar(antes, escalon(ejercicio));
    const rango = menor(mayor(subido, escalar(base, factorSemana, ejercicio.medida)), tope);
    if (rango[1] <= antes[1]) return { rango: antes, motivo: 'Ya estás en el tope: probá "Más difícil".' };
    return { rango, motivo: 'La vez anterior llegaste al máximo: hoy sube.', sube: true };
  }
  const bajo = anterior.series.filter((x) => x.valor < antes[0]).length;
  if (anterior.series.length && bajo > anterior.series.length / 2) {
    return { rango: mayor(sumar(antes, -escalon(ejercicio)), piso), motivo: 'La vez anterior costó: hoy un poco menos.' };
  }
  return { rango: antes, motivo: 'Igual que la vez anterior: llegá al máximo en todas para que suba.' };
}

export const objetivo = (id, version = 'normal', fecha = null) => progresoDe(id, version, fecha).rango;

export function textoObjetivo(id, version = 'normal', fecha = null) {
  const ejercicio = EJERCICIOS[id];
  const [minimo, maximo] = objetivo(id, version, fecha);
  const cantidad = minimo === maximo ? `${minimo}` : `${minimo} a ${maximo}`;
  const unidad = ejercicio.medida === 's' ? 'segundos' : 'repeticiones';
  let texto = `${cantidad} ${unidad}`;
  if (ejercicio.porLado) texto += ` por ${ejercicio.porLado}`;
  if (ejercicio.partes) texto += ' en cada dirección';
  return texto;
}

export const unidadCorta = (id) => (EJERCICIOS[id].medida === 's' ? 's' : 'reps');

// ---------------------------------------------------------------------
// Historial: lo que hiciste antes
// ---------------------------------------------------------------------

export function registrosAnteriores(id, antesDe) {
  const todo = entrenos.leer();
  return Object.keys(todo)
    .filter((fecha) => fecha < antesDe && todo[fecha].ejercicios?.[id]?.series?.length)
    .sort()
    .reverse()
    .map((fecha) => ({ fecha, ...todo[fecha].ejercicios[id] }));
}

export function vezAnterior(id, antesDe) {
  return registrosAnteriores(id, antesDe)[0] || null;
}

// ¿Llegó al máximo del rango en todas las series que tocaban?
export function llegoAlMaximo(registro, id) {
  if (!registro || registro.cortado || !registro.series?.length) return false;
  if (registro.series.length < (registro.planeadas || 0)) return false;
  const [, maximo] = rangoDe(registro, id);
  return registro.series.every((s) => s.valor >= maximo);
}

// Desde la semana 3: "Más difícil" cuando ya llegaste al objetivo completo del plan
export function versionSugerida(id, fecha) {
  const ejercicio = EJERCICIOS[id];
  if (!ejercicio.dificil || !hayDificil(diaDelPlan(fecha))) return { version: 'normal' };
  const anterior = vezAnterior(id, fecha);
  if (anterior?.version === 'dificil' && !anterior.cortado) {
    return { version: 'dificil', motivo: 'La vez anterior ya hiciste la versión más difícil.' };
  }
  if (llegoAlMaximo(anterior, id) && rangoDe(anterior, id)[1] >= ejercicio.rango[1]) {
    return { version: 'dificil', motivo: 'Ya llegás al objetivo completo del plan.' };
  }
  return { version: 'normal' };
}

export const sePuedeCambiarVersion = (id, fecha) =>
  Boolean(EJERCICIOS[id].dificil) && hayDificil(diaDelPlan(fecha));

export function entrenoDelDia(fecha) {
  return entrenos.leer()[fecha] || null;
}

// ---------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------

export function resultadosDeTests() {
  return tests.leer();
}

export function testAnterior(id, antesDe) {
  const todo = tests.leer();
  const fecha = Object.keys(todo).filter((f) => f < antesDe && todo[f][id] != null).sort().pop();
  return fecha ? { fecha, valor: todo[fecha][id], modo: todo[fecha][`${id}Modo`] } : null;
}

export function guardarTest(fecha, id, valor, modo) {
  const todo = tests.leer();
  todo[fecha] = { ...(todo[fecha] || {}), [id]: valor };
  if (modo) todo[fecha][`${id}Modo`] = modo;
  tests.guardar(todo);
}

// Borra un resultado (cuando lo dejás vacío en Progreso)
export function borrarTest(fecha, id) {
  const todo = tests.leer();
  if (!todo[fecha]) return;
  delete todo[fecha][id];
  delete todo[fecha][`${id}Modo`];
  if (Object.keys(todo[fecha]).length === 0) delete todo[fecha];
  tests.guardar(todo);
}

// ---------------------------------------------------------------------
// "Me duele" y la pausa del bloque de antebrazos
// ---------------------------------------------------------------------

export function estadoDeDolor() {
  return dolor.leer();
}

export function pausaDeAntebrazos() {
  const { pausa } = dolor.leer();
  return pausa && pausa.sesionesRestantes > 0 ? pausa : null;
}

// Se marcó "me duele" en un ejercicio
export function registrarDolor(fecha, nombre, pasaAlgunaSenal) {
  const datos = dolor.leer();
  datos.avisos.push({ fecha, ejercicio: nombre, revisado: false });
  if (!datos.desde) datos.desde = fecha;
  if (pasaAlgunaSenal) datos.pausa = { desde: fecha, sesionesRestantes: 2 };
  dolor.guardar(datos);
}

// Avisos de días anteriores que todavía no respondiste ("¿sigue?")
export function avisosPendientes(hoy) {
  return dolor.leer().avisos.filter((a) => !a.revisado && a.fecha < hoy);
}

// Respuesta a "¿sigue doliendo?". Devuelve si ya pasó una semana.
export function responderAvisos(hoy, sigue) {
  const datos = dolor.leer();
  datos.avisos.forEach((a) => {
    if (a.fecha < hoy) a.revisado = true;
  });
  let unaSemana = false;
  if (sigue) {
    datos.pausa = { desde: hoy, sesionesRestantes: 2 };
    unaSemana = Boolean(datos.desde) && diasEntre(datos.desde, hoy) >= 7;
  } else {
    datos.desde = null;
  }
  dolor.guardar(datos);
  return { unaSemana };
}

export function diasConDolor(hoy) {
  const { desde } = dolor.leer();
  return desde ? diasEntre(desde, hoy) : 0;
}

function descontarSesionDePausa() {
  const datos = dolor.leer();
  if (datos.pausa && datos.pausa.sesionesRestantes > 0) {
    datos.pausa.sesionesRestantes -= 1;
    dolor.guardar(datos);
  }
}

export function sesionTieneAntebrazos(letra) {
  return SESIONES_DE_EJERCICIOS[letra].bloques.some((b) => b.ejercicios?.some((id) => EJERCICIOS[id].antebrazos));
}

const testDeAntebrazos = (test) => Boolean(test.ejercicio && EJERCICIOS[test.ejercicio].antebrazos);

// ¿Ese día tiene algo del bloque de antebrazos? (para la pausa)
export function diaTieneAntebrazos(fecha) {
  const dia = diaDelPlan(fecha);
  return Boolean((dia.sesion && sesionTieneAntebrazos(dia.sesion)) || (dia.test && TESTS.some(testDeAntebrazos)));
}

// Lo que se saltea hoy por la pausa
export function salteadosPorPausa(fecha) {
  const dia = diaDelPlan(fecha);
  const nombres = [];
  if (dia.test) TESTS.filter(testDeAntebrazos).forEach((t) => nombres.push(`Test: ${t.nombre.toLowerCase()}`));
  if (dia.sesion) {
    bloquesDelDia(dia.sesion, fecha).forEach((b) => b.ejercicios?.forEach((id) => {
      if (EJERCICIOS[id].antebrazos) nombres.push(EJERCICIOS[id].nombre);
    }));
  }
  return nombres;
}

// ---------------------------------------------------------------------
// Armar los pasos de un entrenamiento
// ---------------------------------------------------------------------

const descanso = (segundos, motivo) => ({ tipo: 'descanso', segundos, motivo });

function pasosDeSesion(letra, fase, sinAntebrazos, fecha) {
  const pasos = [];
  for (const bloque of bloquesDelDia(letra, fecha)) {
    if (bloque.tipo === 'circuito') {
      const rondas = fase === 'liviana' ? 2 : CIRCUITO.rondas;
      for (let ronda = 1; ronda <= rondas; ronda++) {
        CIRCUITO.ejercicios.forEach((e, i) => {
          pasos.push({
            tipo: 'circuito', nombre: e.nombre, emoji: e.emoji, ronda, rondas,
            numero: i + 1, total: CIRCUITO.ejercicios.length, segundos: CIRCUITO.trabajo,
            primero: ronda === 1 && i === 0,
          });
          if (i < CIRCUITO.ejercicios.length - 1) pasos.push(descanso(CIRCUITO.descanso, 'Circuito'));
          else if (ronda < rondas) pasos.push(descanso(CIRCUITO.entreRondas, 'Entre rondas'));
        });
      }
      continue;
    }

    const ids = bloque.ejercicios.filter((id) => !(sinAntebrazos && EJERCICIOS[id].antebrazos));
    if (!ids.length) continue;
    // Semana 1: una serie menos para arrancar suave (mínimo 2)
    const primeraSemana = fecha && diaDelPlan(fecha).semana === 1;
    const series = fase === 'liviana' ? 2 : primeraSemana ? Math.max(2, bloque.series - 1) : bloque.series;
    const infoBloque = { tipo: ids.length > 1 ? 'par' : 'simple', nombre: bloque.nombre || null, ejercicios: ids };

    for (let serie = 1; serie <= series; serie++) {
      // Una "vuelta": todos los ejercicios del bloque, con sus lados o direcciones
      const vuelta = [];
      for (const id of ids) {
        const ejercicio = EJERCICIOS[id];
        if (ejercicio.partes) ejercicio.partes.forEach((parte) => vuelta.push({ id, parte }));
        else if (ejercicio.porLado) LADOS[ejercicio.porLado].forEach((lado) => vuelta.push({ id, lado }));
        else vuelta.push({ id });
      }
      vuelta.forEach((v, k) => {
        pasos.push({ tipo: 'serie', ejercicio: v.id, serie, series, lado: v.lado || null, parte: v.parte || null, bloque: infoBloque });
        const ultimo = k === vuelta.length - 1;
        if (ultimo || EJERCICIOS[v.id].descansoEntrePartes) pasos.push(descanso(bloque.descanso, 'Descanso'));
      });
    }
  }
  return pasos;
}

// Saca descansos que quedaron repetidos o al final
function ordenarDescansos(pasos) {
  const limpio = [];
  for (const paso of pasos) {
    const anterior = limpio[limpio.length - 1];
    if (paso.tipo === 'descanso' && anterior?.tipo === 'descanso') {
      anterior.segundos = Math.max(anterior.segundos, paso.segundos);
      continue;
    }
    if (paso.tipo === 'fin' && anterior?.tipo === 'descanso') limpio.pop();
    limpio.push(paso);
  }
  return limpio;
}

export function generarPasos(fecha, { sinAntebrazos = false } = {}) {
  const dia = diaDelPlan(fecha);
  const pasos = CALENTAMIENTO.pasos.map((p, i) => ({
    tipo: 'tarea', grupo: CALENTAMIENTO.nombre, numero: i + 1, total: CALENTAMIENTO.pasos.length, ...p,
  }));
  if (dia.test) {
    const lista = TESTS.filter((t) => !(sinAntebrazos && testDeAntebrazos(t)));
    lista.forEach((t, i) => {
      pasos.push({ tipo: 'test', test: t.id, numero: i + 1, total: lista.length });
      if (i < lista.length - 1) pasos.push(descanso(DESCANSO_ENTRE_TESTS, 'Descanso entre tests'));
    });
  }
  if (dia.sesion) {
    if (dia.test) pasos.push(descanso(DESCANSO_ENTRE_TESTS, 'Antes de la sesión'));
    pasos.push(...pasosDeSesion(dia.sesion, dia.fase, sinAntebrazos, dia.fecha));
  }
  pasos.push({ tipo: 'fin' });
  return numerar(ordenarDescansos(pasos));
}

// Cada paso lleva un número fijo (n), aunque después se corten pasos
const numerar = (pasos) => pasos.map((p, n) => ({ ...p, n }));

export function generarPasosCuello() {
  const pasos = [];
  CUELLO.pasos.forEach((p, i) => {
    const base = { tipo: 'tarea', grupo: CUELLO.nombre, numero: i + 1, total: CUELLO.pasos.length, ...p };
    if (p.lados) p.lados.forEach((lado) => pasos.push({ ...base, lado }));
    else pasos.push(base);
  });
  pasos.push({ tipo: 'fin' });
  return numerar(pasos);
}

// Vista previa de una sesión (para mostrar la lista antes de empezar)
export function bloquesDeSesion(letra) {
  return SESIONES_DE_EJERCICIOS[letra].bloques;
}

// ---------------------------------------------------------------------
// El entrenamiento en curso
// ---------------------------------------------------------------------

export function entrenoActivo(tipo = 'sesion') {
  return ACTIVOS[tipo].leer();
}

export function guardarActivo(estado) {
  ACTIVOS[estado.tipo].guardar(estado);
}

export function descartarActivo(tipo = 'sesion') {
  ACTIVOS[tipo].guardar(null);
}

export function iniciarEntreno(fecha, tipo = 'sesion') {
  const dia = diaDelPlan(fecha);
  let pasos;
  let sinAntebrazos = false;
  if (tipo === 'cuello') {
    pasos = generarPasosCuello();
  } else {
    sinAntebrazos = Boolean(pausaDeAntebrazos() && diaTieneAntebrazos(fecha));
    pasos = generarPasos(fecha, { sinAntebrazos });
  }

  const versiones = {};
  const planeadas = {};
  for (const paso of pasos) {
    if (paso.tipo !== 'serie') continue;
    versiones[paso.ejercicio] ??= versionSugerida(paso.ejercicio, fecha).version;
    planeadas[paso.ejercicio] = (planeadas[paso.ejercicio] || 0) + 1;
  }

  if (tipo === 'sesion' && Object.keys(planeadas).length) {
    const todo = entrenos.leer();
    const registro = { sesion: dia.sesion, fase: dia.fase, ejercicios: {}, terminado: false };
    for (const id of Object.keys(planeadas)) {
      registro.ejercicios[id] = {
        version: versiones[id], rango: objetivo(id, versiones[id], fecha), series: [], planeadas: planeadas[id],
      };
    }
    todo[fecha] = registro;
    entrenos.guardar(todo);
  }

  const estado = {
    tipo, fecha, sesion: dia.sesion, fase: dia.fase, pasos, indice: 0,
    versiones, resultados: {}, reloj: null, sinAntebrazos, cortados: [], abierto: true,
  };
  guardarActivo(estado);
  return estado;
}

// Guarda lo que hiciste en una serie
export function guardarSerie(estado, paso, valor) {
  estado.resultados[paso.n] = valor;
  const todo = entrenos.leer();
  const registro = todo[estado.fecha]?.ejercicios?.[paso.ejercicio];
  if (registro) {
    registro.version = estado.versiones[paso.ejercicio];
    registro.series = registro.series.filter((s) => s.n !== paso.n);
    registro.series.push({ n: paso.n, serie: paso.serie, lado: paso.lado, parte: paso.parte, valor });
    registro.series.sort((a, b) => a.n - b.n);
    entrenos.guardar(todo);
  }
  guardarActivo(estado);
}

// La serie que corresponde de la vez anterior (misma serie, mismo lado)
export function serieAnterior(anterior, paso) {
  return anterior?.series.find((s) => s.serie === paso.serie
    && (s.lado || null) === (paso.lado || null) && (s.parte || null) === (paso.parte || null)) || null;
}

export function cambiarVersion(estado, id) {
  estado.versiones[id] = estado.versiones[id] === 'dificil' ? 'normal' : 'dificil';
  const todo = entrenos.leer();
  const registro = todo[estado.fecha]?.ejercicios?.[id];
  if (registro) {
    registro.version = estado.versiones[id];
    registro.rango = objetivo(id, registro.version, estado.fecha);
    entrenos.guardar(todo);
  }
  guardarActivo(estado);
}

// Saca pasos que faltan (por "me duele"). debeCortar(paso) dice cuáles.
export function cortarPasos(estado, debeCortar, ids = []) {
  const actual = estado.indice;
  const antes = estado.pasos.slice(0, actual);
  const despues = estado.pasos.slice(actual).filter((p) => !(p.tipo !== 'fin' && debeCortar(p)));
  // Un descanso que quedó primero solo tiene sentido si venís de hacer algo
  const venisDeHacerAlgo = ['serie', 'test', 'circuito'].includes(antes[antes.length - 1]?.tipo);
  while (despues[0]?.tipo === 'descanso' && !venisDeHacerAlgo) despues.shift();
  estado.pasos = ordenarDescansos([...antes, ...despues]);
  estado.cortados = [...new Set([...estado.cortados, ...ids])];
  const todo = entrenos.leer();
  for (const id of ids) {
    const registro = todo[estado.fecha]?.ejercicios?.[id];
    if (registro) registro.cortado = true;
  }
  entrenos.guardar(todo);
  estado.reloj = null;
  guardarActivo(estado);
}

export function cortarEjercicios(estado, ids) {
  cortarPasos(estado, (p) => p.tipo === 'serie' && ids.includes(p.ejercicio), ids);
}

// Ejercicios de antebrazos que todavía faltan hoy
export function antebrazosQueFaltan(estado) {
  const ids = estado.pasos
    .slice(estado.indice)
    .filter((p) => p.tipo === 'serie' && EJERCICIOS[p.ejercicio].antebrazos)
    .map((p) => p.ejercicio);
  return [...new Set(ids)];
}

// Termina: guarda, tilda el checklist y descuenta la pausa si correspondía
export function terminarEntreno(estado) {
  if (estado.tipo === 'cuello') {
    actualizarDia(estado.fecha, { cuello: true });
    descartarActivo('cuello');
    return;
  }
  const todo = entrenos.leer();
  if (todo[estado.fecha]) {
    todo[estado.fecha].terminado = true;
    entrenos.guardar(todo);
  }
  actualizarDia(estado.fecha, { entreno: true });
  if (estado.sinAntebrazos) descontarSesionDePausa();
  descartarActivo('sesion');
}

// Resumen para la pantalla final
export function resumenDelEntreno(fecha) {
  const registro = entrenos.leer()[fecha];
  if (!registro) return [];
  return Object.entries(registro.ejercicios).map(([id, r]) => ({
    id,
    valores: r.series.map((s) => s.valor),
    version: r.version,
    cortado: Boolean(r.cortado),
    alMaximo: llegoAlMaximo(r, id),
  }));
}
