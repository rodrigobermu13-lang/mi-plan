// =====================================================================
// cuerpo.js — Tus datos, el peso, la cintura, el cuello y el % de grasa
//
// Todo se guarda solo en el celular (la app es pública: acá no va ningún
// dato de nadie).
//   mi-plan:perfil:v1  { sexo, edad, altura }           (altura en cm)
//   mi-plan:cuerpo:v1  { "2026-12-22": { peso, cintura, cuello, cadera } }
//
// % de grasa: fórmula de la Marina de EE.UU. (con una cinta métrica).
//   Hombres: 495 / (1,0324 − 0,19077·log10(cintura − cuello) + 0,15456·log10(altura)) − 450
//   Mujeres: 495 / (1,29579 − 0,35004·log10(cintura + cadera − cuello) + 0,221·log10(altura)) − 450
// Es una estimación (se equivoca unos ±3 puntos), pero si te medís siempre
// igual sirve muy bien para ver si bajás.
// =====================================================================

import { cajon } from './datos.js';
import { FIN, diasEntre } from './plan.js';

const perfil = cajon('mi-plan:perfil:v1', {});
const medidas = cajon('mi-plan:cuerpo:v1', {});
const cinturaVieja = cajon('mi-plan:cintura:v1', {}); // de antes de la versión 15

export const leerPerfil = () => perfil.leer();
export const guardarPerfil = (datos) => perfil.guardar(datos);
export const perfilCompleto = (p = leerPerfil()) => Boolean(p.sexo && p.edad && p.altura);

// Las medidas ordenadas por fecha (suma las de cintura de antes)
export function leerMedidas() {
  const todo = {};
  for (const [fecha, valor] of Object.entries(cinturaVieja.leer())) todo[fecha] = { cintura: valor };
  for (const [fecha, m] of Object.entries(medidas.leer())) todo[fecha] = { ...(todo[fecha] || {}), ...m };
  return Object.keys(todo).sort().map((fecha) => ({ fecha, ...todo[fecha] }));
}

export function guardarMedida(fecha, datos) {
  const todo = medidas.leer();
  todo[fecha] = { ...(todo[fecha] || {}), ...datos };
  medidas.guardar(todo);
}

// Desde Hoy se puede pedir que Progreso abra "Anotar una medida"
let anotarPedido = false;
export const pedirAnotarMedida = () => { anotarPedido = true; };
export function anotarFuePedido() {
  const pedido = anotarPedido;
  anotarPedido = false;
  return pedido;
}

// Cada cuántos días conviene medirse
export const DIAS_ENTRE_MEDIDAS = 7;

export function borrarMedida(fecha) {
  const todo = medidas.leer();
  delete todo[fecha];
  medidas.guardar(todo);
  const viejas = cinturaVieja.leer();
  if (fecha in viejas) {
    delete viejas[fecha];
    cinturaVieja.guardar(viejas);
  }
}

export function porcentajeDeGrasa(m, p = leerPerfil()) {
  if (!p.altura || !m?.cintura || !m?.cuello) return null;
  const log = Math.log10;
  let valor;
  if (p.sexo === 'mujer') {
    if (!m.cadera || m.cintura + m.cadera - m.cuello <= 0) return null;
    valor = 495 / (1.29579 - 0.35004 * log(m.cintura + m.cadera - m.cuello) + 0.221 * log(p.altura)) - 450;
  } else {
    if (m.cintura - m.cuello <= 0) return null;
    valor = 495 / (1.0324 - 0.19077 * log(m.cintura - m.cuello) + 0.15456 * log(p.altura)) - 450;
  }
  return valor > 2 && valor < 60 ? Math.round(valor * 10) / 10 : null;
}

// ", hombre de 22 años, 84 kg y 1,68 m" para el mensaje a Claude
export function textoDelPerfil() {
  const p = leerPerfil();
  if (!perfilCompleto(p)) return '';
  const pesos = leerMedidas().filter((m) => m.peso);
  const peso = pesos.length ? `, ${String(pesos[pesos.length - 1].peso).replace('.', ',')} kg` : '';
  return `: ${p.sexo} de ${p.edad} años${peso} y ${String(p.altura / 100).replace('.', ',')} m`;
}

// ---------------------------------------------------------------------
// ¿Voy al ritmo correcto? Mira el peso de las últimas 2-3 semanas.
// Ritmo sano: bajar entre 0,5 y 1 % del peso por semana.
// ---------------------------------------------------------------------

export function ritmo(hoy) {
  const pesos = leerMedidas().filter((m) => m.peso && m.fecha <= hoy);
  if (pesos.length < 2) return null;
  const ultimo = pesos[pesos.length - 1];
  // el primero de las últimas 3 semanas (o el primero de todos)
  const desde = pesos.find((m) => diasEntre(m.fecha, ultimo.fecha) <= 21) || pesos[0];
  const dias = diasEntre(desde.fecha, ultimo.fecha);
  if (dias < 7) return { pocosDias: true };
  const porSemana = ((desde.peso - ultimo.peso) / dias) * 7; // positivo = baja
  const porcentaje = (porSemana / ultimo.peso) * 100;
  let estado = 'bien';
  if (porcentaje < 0.4) estado = 'lento';
  if (porcentaje > 1.2) estado = 'rapido';
  const semanasHastaElFinal = Math.max(0, diasEntre(ultimo.fecha, FIN) / 7);
  return {
    porSemana,
    estado,
    pesoAlFinal: ultimo.peso - Math.max(0, porSemana) * semanasHastaElFinal,
  };
}

export const CONSEJOS = {
  bien: 'Vas al ritmo correcto: bajando entre medio y un kilo por semana. Seguí igual.',
  lento: 'Estás bajando menos de lo esperado. Sacá unas 150 calorías por día: por ejemplo, la mitad del arroz, la papa o los fideos de la cena. Fijate también que el aceite sea medido.',
  rapido: 'Estás bajando muy rápido, y así se pierde músculo. Sumá unas 150 calorías por día: por ejemplo, 1 fruta y 1 yogur más.',
};
