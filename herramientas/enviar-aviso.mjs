// =====================================================================
// enviar-aviso.mjs — Manda un aviso (notificación) a tu iPhone
//
// No lo corrés vos: lo corre GitHub Actions (.github/workflows/avisos.yml)
// cuando cron-job.org lo dispara a la hora de cada aviso. Usa el secreto
// AVISOS, que es el código que te da la app (Hoy → Avisos en el celular).
// Los días que no corresponde (por ejemplo, el aviso de entrenar en un día
// de descanso), no manda nada.
//
// Variables que recibe:
//   AVISOS        el código de la app (secreto)
//   AVISO_MANUAL  qué aviso mandar (ej: "desayuno", "cena-entreno", "prueba")
//   HORARIO       (de antes) el horario de GitHub que lo disparó
//   SOLO_MOSTRAR  si es "1", no manda nada: solo muestra qué mandaría
// =====================================================================

import { HORARIOS, SESIONES, ZONA_HORARIA, diaDelPlan } from '../js/plan.js';
import { menuDelDia } from '../js/menu.js';

// Los avisos y su hora en Uruguay (5 minutos antes de cada cosa).
// Son los horarios que se cargan en cron-job.org. La clave es el horario
// en UTC que se usaba antes con GitHub (Uruguay es UTC-3 todo el año).
export const HORARIOS_DE_AVISOS = {
  '25 8 * * *': 'desayuno', // 05:25
  '25 15 * * *': 'almuerzo', // 12:25
  '25 19 * * *': 'merienda', // 16:25
  '55 20 * * *': 'entrenamiento', // 17:55
  '55 21 * * *': 'cena-descanso', // 18:55
  '45 22 * * *': 'cena-entreno', // 19:45
  '55 22 * * *': 'cuello', // 19:55
  '25 23 * * *': 'dormir', // 20:25
};

// La fecha de hoy en Uruguay (en GitHub el reloj está en UTC)
export function hoyEnUruguay(ahora = new Date()) {
  const partes = new Intl.DateTimeFormat('en-CA', { timeZone: ZONA_HORARIA, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(ahora);
  const valor = (tipo) => partes.find((p) => p.type === tipo).value;
  return `${valor('year')}-${valor('month')}-${valor('day')}`;
}

function comida(fecha, tipo, emoji) {
  const item = menuDelDia(fecha).find((c) => c.tipo === tipo);
  const nombre = { desayuno: 'Desayuno', almuerzo: 'Almuerzo', merienda: 'Merienda', cena: 'Cena' }[tipo];
  return { titulo: `${emoji} ${nombre} · ${item.hora}`, cuerpo: item.texto, url: './#hoy' };
}

// Arma el aviso, o devuelve null si hoy no corresponde
export function armarAviso(cual, fecha) {
  if (cual === 'prueba') {
    return { titulo: '🔔 Aviso de prueba', cuerpo: '¡Funciona! Así te van a llegar los avisos de Mi Plan.', url: './#hoy' };
  }
  const dia = diaDelPlan(fecha);
  if (!dia.enPlan) return null; // fuera del plan (antes del 20/12 o después del 14/2)

  switch (cual) {
    case 'desayuno': return comida(fecha, 'desayuno', '🥣');
    case 'almuerzo': return comida(fecha, 'almuerzo', '🍽️');
    case 'merienda': return comida(fecha, 'merienda', '🍎');
    case 'cena-descanso': return dia.entrena ? null : comida(fecha, 'cena', '🌙');
    case 'cena-entreno': return dia.entrena ? comida(fecha, 'cena', '🌙') : null;
    case 'entrenamiento': {
      if (!dia.entrena) return null;
      const sesion = dia.sesion ? SESIONES[dia.sesion] : null;
      let cuerpo = sesion ? `${sesion.nombre}: ${sesion.tema.toLowerCase()}.` : 'Hoy toca test.';
      if (dia.test && sesion) cuerpo = `Test + ${cuerpo}`;
      if (dia.testFinal) cuerpo = 'Test final: los 4 tests, la cintura y las fotos.';
      return { titulo: `🏋️ A entrenar · ${HORARIOS.entrenamiento}`, cuerpo, url: './#entrenar' };
    }
    case 'cuello': return { titulo: `🧘 Cuello y columna · ${HORARIOS.cuello}`, cuerpo: '5 minutos suaves antes de dormir.', url: './#entrenar' };
    case 'dormir': return { titulo: `😴 A dormir · ${HORARIOS.dormir}`, cuerpo: 'Dormir bien también es parte del plan.', url: './#hoy' };
    default: return null;
  }
}

async function principal() {
  const cual = process.env.AVISO_MANUAL || HORARIOS_DE_AVISOS[process.env.HORARIO];
  if (!cual) {
    console.log(`No sé qué aviso corresponde al horario "${process.env.HORARIO}".`);
    return;
  }
  const fecha = hoyEnUruguay();
  const aviso = armarAviso(cual, fecha);
  if (!aviso) {
    console.log(`Hoy (${fecha}) no toca el aviso "${cual}".`);
    return;
  }
  console.log(`Aviso "${cual}" del ${fecha}: ${aviso.titulo} — ${aviso.cuerpo}`);
  if (process.env.SOLO_MOSTRAR === '1') return;

  if (!process.env.AVISOS) {
    console.log('Todavía no está el secreto AVISOS: activá los avisos en la app y pegá el código en GitHub.');
    return;
  }
  let datos;
  try {
    datos = JSON.parse(process.env.AVISOS);
  } catch {
    throw new Error('El secreto AVISOS no tiene el formato correcto. Volvé a copiar el código desde la app.');
  }
  const { default: webpush } = await import('web-push');
  webpush.setVapidDetails(datos.sujeto, datos.clavePublica, datos.clavePrivada);
  try {
    await webpush.sendNotification(datos.suscripcion, JSON.stringify(aviso), { TTL: 60 * 60, urgency: 'high' });
    console.log('✓ Aviso enviado.');
  } catch (error) {
    if (error.statusCode === 404 || error.statusCode === 410) {
      throw new Error('El iPhone ya no acepta avisos con este código (por ejemplo, si borraste la app). Volvé a activar los avisos en la app y reemplazá el secreto AVISOS.');
    }
    throw error;
  }
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  principal().catch((error) => {
    console.error(error.message || error);
    process.exit(1);
  });
}
