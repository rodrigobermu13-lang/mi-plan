// =====================================================================
// otra-comida.js — "Comí otra cosa" y "Preguntarle a Claude"
//
// - Si no comiste lo que tocaba, guardás lo que comiste: otra receta
//   del plan o un texto libre. Queda en el registro del día, en
//   "cambios": { almuerzo: { receta: 'pizza-casera' } } o
//   { almuerzo: { texto: '2 empanadas de carne' } }.
// - "Preguntarle a Claude" copia un mensaje armado con lo que tocaba y
//   lo que comiste, para pegarlo en la app de Claude junto con la foto.
//   No se manda nada a internet desde la app: lo pegás vos.
// =====================================================================

import { META, PORCIONES, nutrientesDeComida, textoNutrientes } from './porciones.js';
import { textoDelPerfil } from './cuerpo.js';
import { GUIA_DEL_PLATO, RECETAS } from './recetas.js';
import { NOMBRES_DE_COMIDA, menuDelDia } from './menu.js';
import { FIN, INICIO, SESIONES, TOTAL_DIAS, diaDelPlan, sumarDias } from './plan.js';
import { actualizarDia, registroDelDia } from './datos.js';
import { fechaLarga } from './util.js';

export const LARGO_MAXIMO = 120;

export const escapar = (texto) =>
  String(texto).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------------------------------------------------------------------
// Leer y guardar el cambio
// ---------------------------------------------------------------------

// El cambio de una comida (o null si comiste lo del plan)
export function cambioDeComida(fecha, tipo, registro = registroDelDia(fecha)) {
  const cambio = registro.cambios?.[tipo];
  if (!cambio) return null;
  if (cambio.receta && RECETAS[cambio.receta]) return cambio;
  if (cambio.texto) return cambio;
  return null;
}

// "Pizza casera" o el texto que escribiste
export function nombreDelCambio(cambio) {
  if (!cambio) return '';
  return cambio.receta ? RECETAS[cambio.receta].nombre : cambio.texto;
}

// Guarda lo que comiste y marca la comida como hecha
export function guardarCambio(fecha, tipo, cambio) {
  const cambios = { ...(registroDelDia(fecha).cambios || {}), [tipo]: cambio };
  return actualizarDia(fecha, { [tipo]: true, cambios });
}

// Vuelve a lo del plan (la comida sigue marcada como hecha)
export function borrarCambio(fecha, tipo) {
  const cambios = { ...(registroDelDia(fecha).cambios || {}) };
  delete cambios[tipo];
  return actualizarDia(fecha, { cambios });
}

// Limpia el texto que escribiste
export function textoLimpio(texto) {
  return String(texto || '').replace(/\s+/g, ' ').trim().slice(0, LARGO_MAXIMO);
}

// ---------------------------------------------------------------------
// Qué recetas ofrecer: primero las del mismo tipo de comida
// ---------------------------------------------------------------------

const TIPO_DE_RECETA = { desayuno: 'desayuno', almuerzo: 'plato', merienda: 'merienda', cena: 'plato' };

export function recetasParaElegir(tipo, idsDelPlan = []) {
  const todas = Object.entries(RECETAS)
    .filter(([id, r]) => r.tipo !== 'guia' && !idsDelPlan.includes(id))
    .map(([id, r]) => ({ id, nombre: r.nombre, emoji: r.emoji, tipo: r.tipo }));
  const buscado = TIPO_DE_RECETA[tipo];
  return {
    sugeridas: todas.filter((r) => r.tipo === buscado),
    otras: todas.filter((r) => r.tipo !== buscado),
  };
}

// ---------------------------------------------------------------------
// Resumen para Progreso: cuántas comidas siguieron el plan
// ---------------------------------------------------------------------

export function resumenDeComidas(hoy) {
  const resumen = { delPlan: 0, cambiadas: 0, ultimas: [] };
  const hasta = hoy > FIN ? FIN : hoy;
  for (let fecha = INICIO; fecha <= hasta; fecha = sumarDias(fecha, 1)) {
    const registro = registroDelDia(fecha);
    for (const comida of menuDelDia(fecha) || []) {
      if (!registro[comida.tipo]) continue;
      const cambio = cambioDeComida(fecha, comida.tipo, registro);
      if (cambio) {
        resumen.cambiadas++;
        resumen.ultimas.push({ fecha, tipo: comida.tipo, plan: comida.texto, comiste: nombreDelCambio(cambio) });
      } else {
        resumen.delPlan++;
      }
    }
  }
  resumen.ultimas = resumen.ultimas.reverse().slice(0, 5);
  return resumen;
}

// ---------------------------------------------------------------------
// El mensaje para Claude
// ---------------------------------------------------------------------

function ingredientesDe(id) {
  const lista = RECETAS[id]?.ingredientes || [];
  if (!lista.length) return [];
  return typeof lista[0] === 'string' ? lista : lista.flatMap((g) => g.items);
}

// "Hamburguesa casera (rinde 4; ...): 500 g de carne; 1 huevo..."
function lineaDeReceta(id) {
  const receta = RECETAS[id];
  const ingredientes = ingredientesDe(id);
  if (!receta || !ingredientes.length) return null;
  const rinde = receta.rinde ? ` (${receta.rinde.charAt(0).toLowerCase()}${receta.rinde.slice(1)})` : ' (1 porción)';
  return `- ${receta.nombre}${rinde}: ${ingredientes.join('; ')}.`;
}

function textoDelEntreno(dia) {
  if (dia.test && dia.sesion) return `día de test y entrenamiento (${SESIONES[dia.sesion].tema.toLowerCase()})`;
  if (dia.test) return 'día de test';
  if (dia.sesion) return `día de entrenamiento (${SESIONES[dia.sesion].tema.toLowerCase()})`;
  return dia.caminata ? 'día de descanso con caminata' : 'día de descanso';
}

export function mensajeParaClaude(fecha, tipo) {
  const dia = diaDelPlan(fecha);
  const menu = menuDelDia(fecha);
  const registro = registroDelDia(fecha);
  const comida = menu.find((c) => c.tipo === tipo);
  const cambio = cambioDeComida(fecha, tipo, registro);
  const nombre = NOMBRES_DE_COMIDA[tipo].toLowerCase();

  const recetasDelPlan = comida.recetas.map(lineaDeReceta).filter(Boolean);
  const lineas = [
    'Hola, Claude. Estoy siguiendo un plan de 8 semanas de comida casera y entrenamiento en casa con el peso del cuerpo (4 comidas por día).',
    `Hoy es ${fechaLarga(fecha).toLowerCase()}, día ${dia.numero} de ${TOTAL_DIAS}, ${textoDelEntreno(dia)}.`,
    `Estoy bajando grasa para una competencia el 14 de febrero${textoDelPerfil()}. Mi meta es unas ${META.calorias.toLocaleString('es-UY')} calorías y ${META.proteina} g de proteína por día.`,
    '',
    `En el ${nombre} me tocaba: ${comida.texto}.`,
  ];
  if (recetasDelPlan.length) lineas.push('Lo que lleva según el plan:', ...recetasDelPlan);
  const porciones = comida.recetas.filter((id) => PORCIONES[id]).map((id) => `- ${RECETAS[id].nombre}: ${PORCIONES[id].texto.join('; ')}.`);
  if (porciones.length) lineas.push(`Mi porción (${textoNutrientes(nutrientesDeComida(comida))}):`, ...porciones);
  if (comida.grupo === 'familia') lineas.push(`Es comida en familia. La guía del plan para armar el plato: ${GUIA_DEL_PLATO.join(' ')}`);
  lineas.push('');
  if (cambio) {
    lineas.push(`Pero comí otra cosa: ${nombreDelCambio(cambio)}.`);
    const otra = cambio.receta ? lineaDeReceta(cambio.receta) : null;
    if (otra) lineas.push('Es otra receta del plan:', otra);
  } else {
    lineas.push('Pero voy a comer (o comí) otra cosa: es lo que ves en la foto.');
  }

  const resto = menu.filter((c) => c.tipo !== tipo).map((c) => {
    const otro = cambioDeComida(fecha, c.tipo, registro);
    const estado = registro[c.tipo] ? 'ya lo comí' : 'todavía no';
    return `- ${NOMBRES_DE_COMIDA[c.tipo]}: ${otro ? `${nombreDelCambio(otro)} (en vez de ${c.texto})` : c.texto} (${estado})`;
  });
  lineas.push('', 'El resto del día:', ...resto, '');
  lineas.push(
    'Te mando una foto del plato. Decime, corto y en criollo:',
    '1. ¿Está bien para mi plan o se pasa mucho (o se queda corto)? Estimá las calorías y la proteína del plato.',
    '2. Si hace falta, ¿qué ajusto en lo que me queda del día para compensar? Sin saltear comidas: el plan no tiene ayunos.',
  );
  return lineas.join('\n');
}

// Copia el texto. Devuelve true si se pudo.
export async function copiarTexto(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    return false;
  }
}
