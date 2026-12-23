// =====================================================================
// checklist.js — Qué hay que tildar cada día, y la racha
//
// Día cumplido (cruz en el almanaque) = todo el checklist marcado.
// Media cruz = más de la mitad marcado.
// La racha cuenta los días cumplidos seguidos, hasta hoy.
// =====================================================================

import { HORARIOS, INICIO, diaDelPlan, sumarDias } from './plan.js';
import { horaDeComida, menuDelDia } from './menu.js';

export const AGUA_MINIMO = 6;
export const AGUA_MAXIMO = 8;

// La lista de cosas para tildar en un día del plan
// Desde cuándo se suma "caminar todos los días" (los días de antes no cambian)
const MOVERSE_DESDE = '2026-12-24';

export function itemsDelDia(fecha) {
  const dia = diaDelPlan(fecha);
  if (!dia.enPlan) return [];
  const menu = menuDelDia(fecha);
  const platoDe = (tipo) => menu.find((c) => c.tipo === tipo).texto;

  const items = [
    { id: 'desayuno', emoji: '🍳', nombre: 'Desayuno', hora: horaDeComida('desayuno', dia), detalle: platoDe('desayuno') },
    { id: 'almuerzo', emoji: '🍽️', nombre: 'Almuerzo', hora: horaDeComida('almuerzo', dia), detalle: platoDe('almuerzo') },
    { id: 'merienda', emoji: '🍎', nombre: 'Merienda', hora: horaDeComida('merienda', dia), detalle: platoDe('merienda') },
    { id: 'cena', emoji: '🌙', nombre: 'Cena', hora: horaDeComida('cena', dia), detalle: platoDe('cena') },
    { id: 'pantallas', emoji: '📵', nombre: 'Pantallas apagadas', hora: HORARIOS.pantallas },
    { id: 'cuello', emoji: '🧘', nombre: 'Cuello y columna', hora: HORARIOS.cuello, detalle: 'Antes de dormir, 5 minutos' },
    { id: 'cama', emoji: '🛏️', nombre: 'A la cama', hora: HORARIOS.dormir },
  ];

  if (dia.entrena) {
    let nombre = 'Entrenamiento';
    if (dia.test && dia.sesion) nombre = 'Test + entrenamiento';
    else if (dia.test) nombre = 'Test';
    items.push({ id: 'entreno', emoji: '🏋️', nombre, hora: HORARIOS.entrenamiento, detalle: 'Primero el calentamiento de 4 minutos' });
  } else if (dia.caminata) {
    const detalle = fecha >= MOVERSE_DESDE ? 'Día de descanso: 40 minutos a paso ligero (unos 8.000 pasos)' : 'Día de descanso: caminata tranquila';
    items.push({ id: 'entreno', emoji: '🚶', nombre: 'Caminata', detalle, orden: HORARIOS.entrenamiento });
  }

  // Moverse todos los días: es lo que más ayuda a bajar grasa sin pasar hambre.
  // Los días que entrenás (y el feriado sin caminata), 30 minutos caminando.
  if (fecha >= MOVERSE_DESDE && !dia.caminata) {
    items.push({ id: 'pasos', emoji: '🚶', nombre: 'Caminar 30 minutos', detalle: 'Cuando puedas, de una o en partes (unos 6.000 pasos)', orden: '14:00' });
  }

  // Ordenados por hora; el agua va siempre primero
  const clave = (item) => item.orden || item.hora;
  items.sort((a, b) => clave(a).localeCompare(clave(b)));
  items.unshift({ id: 'agua', emoji: '💧', nombre: 'Agua', detalle: `${AGUA_MINIMO} a ${AGUA_MAXIMO} vasos`, tipo: 'agua' });
  return items;
}

export function itemHecho(item, registro) {
  if (item.tipo === 'agua') return (registro.agua || 0) >= AGUA_MINIMO;
  return Boolean(registro[item.id]);
}

// ¿Cómo viene el día? completo, medio (más de la mitad) o nada
export function estadoDelDia(fecha, registro) {
  const items = itemsDelDia(fecha);
  const hechos = items.filter((item) => itemHecho(item, registro)).length;
  const total = items.length;
  let estado = 'nada';
  if (total > 0 && hechos === total) estado = 'completo';
  else if (hechos > total / 2) estado = 'medio';
  return { hechos, total, estado };
}

// Días cumplidos seguidos hasta hoy. Si hoy todavía no está completo,
// cuenta hasta ayer (así la racha no se corta antes de que termine el día).
export function rachaActual(hoy, leerRegistro) {
  const cumplido = (fecha) => estadoDelDia(fecha, leerRegistro(fecha)).estado === 'completo';
  let fecha = cumplido(hoy) ? hoy : sumarDias(hoy, -1);
  let racha = 0;
  while (fecha >= INICIO && diaDelPlan(fecha).enPlan && cumplido(fecha)) {
    racha++;
    fecha = sumarDias(fecha, -1);
  }
  return racha;
}

// La racha más larga y el total de días cumplidos, hasta hoy
export function resumenDeRachas(hoy, leerRegistro) {
  let mejor = 0;
  let actual = 0;
  let cumplidos = 0;
  let transcurridos = 0;
  for (let fecha = INICIO; fecha <= hoy && diaDelPlan(fecha).enPlan; fecha = sumarDias(fecha, 1)) {
    transcurridos++;
    if (estadoDelDia(fecha, leerRegistro(fecha)).estado === 'completo') {
      cumplidos++;
      actual++;
      mejor = Math.max(mejor, actual);
    } else {
      actual = 0;
    }
  }
  return { mejor, cumplidos, transcurridos };
}
