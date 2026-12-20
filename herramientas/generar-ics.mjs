// =====================================================================
// generar-ics.mjs — Arma el archivo "recordatorios.ics"
//
// Un archivo .ics es un formato estándar de calendario. El iPhone lo
// entiende: al abrirlo desde Safari te ofrece agregar los eventos a tu
// app Calendario, con su alarma.
//
// No hace falta que lo corras vos: el archivo ya está generado. Si algún
// día cambian los horarios en js/plan.js, se vuelve a generar con:
//     npm run recordatorios
// =====================================================================

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { HORARIOS, INICIO, TOTAL_DIAS, ZONA_HORARIA, todosLosDias } from '../js/plan.js';

const dias = todosLosDias();
const diasDeDescanso = dias.filter((d) => !d.entrena).map((d) => d.fecha);

// ---------- ayudas de formato ----------

const sinGuiones = (fecha) => fecha.replaceAll('-', ''); // 2026-12-20 -> 20261220
const hora = (hhmm) => hhmm.replace(':', '') + '00'; // 05:30 -> 053000
const fechaHora = (fecha, hhmm) => `${sinGuiones(fecha)}T${hora(hhmm)}`;

function sumarMinutos(hhmm, minutos) {
  const [h, m] = hhmm.split(':').map(Number);
  const total = h * 60 + m + minutos;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

// Los textos del .ics no pueden tener comas, punto y coma ni saltos sin "escapar"
const escapar = (texto) =>
  texto.replaceAll('\\', '\\\\').replaceAll(';', '\\;').replaceAll(',', '\\,').replaceAll('\n', '\\n');

// El estándar pide cortar las líneas largas (máx. 75 bytes) y seguir con un espacio
function plegar(linea) {
  const partes = [];
  let actual = '';
  let bytes = 0;
  for (const caracter of linea) {
    const largo = Buffer.byteLength(caracter);
    const limite = partes.length === 0 ? 75 : 74; // las líneas que siguen arrancan con un espacio
    if (bytes + largo > limite) {
      partes.push(actual);
      actual = '';
      bytes = 0;
    }
    actual += caracter;
    bytes += largo;
  }
  partes.push(actual);
  return partes.join('\r\n ');
}

const sello = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''); // 20261220T174500Z

// ---------- un evento con alarma ----------

function evento({ id, titulo, descripcion, fecha, horaInicio, minutos, repetir, excepto = [] }) {
  const lineas = [
    'BEGIN:VEVENT',
    `UID:${id}@mi-plan`,
    `DTSTAMP:${sello}`,
    `SUMMARY:${escapar(titulo)}`,
    `DESCRIPTION:${escapar(descripcion)}`,
    `DTSTART;TZID=${ZONA_HORARIA}:${fechaHora(fecha, horaInicio)}`,
    `DTEND;TZID=${ZONA_HORARIA}:${fechaHora(fecha, sumarMinutos(horaInicio, minutos))}`,
  ];
  if (repetir) lineas.push(`RRULE:${repetir}`);
  if (excepto.length) {
    lineas.push(`EXDATE;TZID=${ZONA_HORARIA}:${excepto.map((f) => fechaHora(f, horaInicio)).join(',')}`);
  }
  lineas.push(
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapar(titulo)}`,
    'TRIGGER:-PT0M', // la alarma suena justo a la hora del evento
    'END:VALARM',
    'END:VEVENT',
  );
  return lineas;
}

// ---------- los recordatorios ----------

const todosLosDiasDelPlan = `FREQ=DAILY;COUNT=${TOTAL_DIAS}`; // del 20/12 al 14/2

const eventos = [
  evento({
    id: 'desayuno',
    titulo: 'Desayuno',
    descripcion: 'Hora del desayuno. Fijate en la app Mi Plan qué te toca hoy.',
    fecha: INICIO,
    horaInicio: HORARIOS.desayuno,
    minutos: 30,
    repetir: todosLosDiasDelPlan,
  }),
  evento({
    id: 'almuerzo',
    titulo: 'Almuerzo',
    descripcion: 'Hora del almuerzo. Medio plato de verdura, una palma y media de proteína y un puño de carbohidrato.',
    fecha: INICIO,
    horaInicio: HORARIOS.almuerzo,
    minutos: 30,
    repetir: todosLosDiasDelPlan,
  }),
  evento({
    id: 'merienda',
    titulo: 'Merienda',
    descripcion: 'Hora de la merienda. Fijate en la app Mi Plan qué te toca hoy.',
    fecha: INICIO,
    horaInicio: HORARIOS.merienda,
    minutos: 30,
    repetir: todosLosDiasDelPlan,
  }),
  evento({
    id: 'entrenamiento',
    titulo: 'Entrenamiento',
    descripcion:
      'Hora de entrenar. Primero el calentamiento express de 4 minutos. ' +
      'Si un ejercicio da dolor punzante en muñeca, codo u hombro, ese ejercicio se corta hoy.',
    fecha: INICIO,
    horaInicio: HORARIOS.entrenamiento,
    minutos: 60,
    repetir: todosLosDiasDelPlan,
    excepto: diasDeDescanso,
  }),
  evento({
    id: 'cena-dia-de-entreno',
    titulo: 'Cena',
    descripcion: 'Hora de la cena (día de entrenamiento). Medio puño de carbohidrato o nada.',
    fecha: INICIO,
    horaInicio: HORARIOS.cenaDiaDeEntreno,
    minutos: 30,
    repetir: todosLosDiasDelPlan,
    excepto: diasDeDescanso,
  }),
  // Cena de los días de descanso, a las 19:00.
  // Los domingos de descanso desde el 10/1 se repiten cada semana...
  evento({
    id: 'cena-domingos-de-descanso',
    titulo: 'Cena',
    descripcion: 'Hora de la cena (día de descanso). Medio puño de carbohidrato o nada.',
    fecha: '2027-01-10',
    horaInicio: HORARIOS.cena,
    minutos: 30,
    repetir: 'FREQ=WEEKLY;BYDAY=SU;COUNT=5',
  }),
  // ...y los descansos de las primeras dos semanas van sueltos.
  ...diasDeDescanso
    .filter((fecha) => fecha < '2027-01-04')
    .map((fecha) =>
      evento({
        id: `cena-descanso-${fecha}`,
        titulo: 'Cena',
        descripcion: 'Hora de la cena (día de descanso). Medio puño de carbohidrato o nada.',
        fecha,
        horaInicio: HORARIOS.cena,
        minutos: 30,
      }),
    ),
  evento({
    id: 'cuello',
    titulo: 'Cuello y columna (5 min)',
    descripcion:
      'Retracción de mentón, giros de cuello, inclinación lateral, gato-vaca, rotación torácica y postura del niño.',
    fecha: INICIO,
    horaInicio: HORARIOS.cuello,
    minutos: 10,
    repetir: todosLosDiasDelPlan,
  }),
  evento({
    id: 'dormir',
    titulo: 'A dormir',
    descripcion: 'Hora de ir a la cama. Dormir bien también es parte del plan.',
    fecha: INICIO,
    horaInicio: HORARIOS.dormir,
    minutos: 15,
    repetir: todosLosDiasDelPlan,
  }),
];

const calendario = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'PRODID:-//Mi Plan//Recordatorios//ES',
  'CALSCALE:GREGORIAN',
  'METHOD:PUBLISH',
  'X-WR-CALNAME:Mi Plan',
  `X-WR-TIMEZONE:${ZONA_HORARIA}`,
  // Uruguay: UTC-3 todo el año (sin horario de verano)
  'BEGIN:VTIMEZONE',
  `TZID:${ZONA_HORARIA}`,
  'BEGIN:STANDARD',
  'DTSTART:19700101T000000',
  'TZOFFSETFROM:-0300',
  'TZOFFSETTO:-0300',
  'TZNAME:-03',
  'END:STANDARD',
  'END:VTIMEZONE',
  ...eventos.flat(),
  'END:VCALENDAR',
];

const texto = calendario.map(plegar).join('\r\n') + '\r\n';
const destino = fileURLToPath(new URL('../recordatorios.ics', import.meta.url));
writeFileSync(destino, texto);
console.log(`Listo: recordatorios.ics (${eventos.length} eventos, ${diasDeDescanso.length} días de descanso)`);
