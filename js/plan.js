// =====================================================================
// plan.js — El calendario del plan (del 20/12/2026 al 14/2/2027)
//
// Este archivo NO dibuja nada en pantalla: solo sabe "qué toca cada día".
// Lo usan la app (en el iPhone) y el programita que arma el archivo de
// recordatorios del calendario (herramientas/generar-ics.mjs).
//
// Las fechas se escriben siempre como texto "AAAA-MM-DD" (ej: "2026-12-20").
// =====================================================================

export const INICIO = '2026-12-20';
export const FIN = '2027-02-14';
export const ZONA_HORARIA = 'America/Montevideo'; // Uruguay, UTC-3

// Horarios del día (hora de Uruguay)
export const HORARIOS = {
  levantarse: '05:00',
  desayuno: '05:30',
  almuerzo: '12:30',
  merienda: '16:30',
  entrenamiento: '18:00',
  cena: '19:00',
  cenaDiaDeEntreno: '19:50',
  pantallas: '19:45',
  cuello: '20:00',
  dormir: '20:30',
};

export const SESIONES = {
  A: { letra: 'A', nombre: 'Sesión A', tema: 'Tendones, antebrazos y espalda', color: '#3ea6ff' },
  B: { letra: 'B', nombre: 'Sesión B', tema: 'Pecho, hombros y plancha', color: '#ff8a3d' },
  C: { letra: 'C', nombre: 'Sesión C', tema: 'Piernas y agarre', color: '#2bd17e' },
};

export const COLOR_TEST = '#c58af9';
export const COLOR_DESCANSO = '#717171';

// Semanas 1 y 2: tal cual el plan, día por día.
const PRIMERAS_SEMANAS = {
  '2026-12-20': { test: true, sesion: 'A' },
  '2026-12-21': { sesion: 'C' },
  '2026-12-22': { sesion: 'B' },
  '2026-12-23': { descanso: true, caminata: true },
  '2026-12-24': { sesion: 'A' },
  '2026-12-25': { descanso: true },
  '2026-12-26': { sesion: 'C' },
  '2026-12-27': { sesion: 'B' },
  '2026-12-28': { sesion: 'A' },
  '2026-12-29': { sesion: 'C' },
  '2026-12-30': { sesion: 'B' },
  '2026-12-31': { sesion: 'A' },
  '2027-01-01': { descanso: true },
  '2027-01-02': { descanso: true },
  '2027-01-03': { test: true },
};

// Desde el lunes 4 de enero, todas las semanas iguales.
// (0 = domingo, 1 = lunes, ... 6 = sábado)
const SEMANA_TIPO = { 1: 'A', 2: 'C', 3: 'B', 4: 'A', 5: 'C', 6: 'B' };

export const FASES = {
  normal: {
    nombre: 'Base',
    detalle: 'Arrancás suave y cada ejercicio sube cuando llegás al máximo.',
  },
  progresion: {
    nombre: 'Progresión',
    detalle: 'Versión "Más difícil" solo en los ejercicios donde llegaste al máximo del rango en la sesión anterior.',
  },
  liviana: {
    nombre: 'Semana liviana',
    detalle: 'Versión normal, con 2 series.',
  },
  fuerte: {
    nombre: 'Semana fuerte',
    detalle: 'Como la progresión. El domingo 14 es el test final.',
  },
};

export const SEMANAS = [
  { numero: 1, desde: '2026-12-20', hasta: '2026-12-26', fase: 'normal' },
  { numero: 2, desde: '2026-12-27', hasta: '2027-01-03', fase: 'normal' },
  { numero: 3, desde: '2027-01-04', hasta: '2027-01-10', fase: 'normal' },
  { numero: 4, desde: '2027-01-11', hasta: '2027-01-17', fase: 'normal' },
  { numero: 5, desde: '2027-01-18', hasta: '2027-01-24', fase: 'progresion' },
  { numero: 6, desde: '2027-01-25', hasta: '2027-01-31', fase: 'progresion' },
  { numero: 7, desde: '2027-02-01', hasta: '2027-02-07', fase: 'liviana' },
  { numero: 8, desde: '2027-02-08', hasta: '2027-02-14', fase: 'fuerte' },
];

export const TOTAL_SEMANAS = SEMANAS.length;

// ---------------------------------------------------------------------
// Ayudas para trabajar con fechas sin líos de horario de verano
// ---------------------------------------------------------------------

export function textoAFecha(texto) {
  const [anio, mes, dia] = texto.split('-').map(Number);
  return new Date(Date.UTC(anio, mes - 1, dia));
}

export function fechaATexto(fecha) {
  return fecha.toISOString().slice(0, 10);
}

export function sumarDias(texto, cantidad) {
  const fecha = textoAFecha(texto);
  fecha.setUTCDate(fecha.getUTCDate() + cantidad);
  return fechaATexto(fecha);
}

export function diasEntre(desde, hasta) {
  return Math.round((textoAFecha(hasta) - textoAFecha(desde)) / 86400000);
}

// La fecha de hoy según el reloj del celular
export function hoyLocal() {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}

export const TOTAL_DIAS = diasEntre(INICIO, FIN) + 1; // 57

// ---------------------------------------------------------------------
// ¿Qué toca tal día?
// ---------------------------------------------------------------------

export function diaDelPlan(fecha) {
  const numero = diasEntre(INICIO, fecha) + 1;
  if (numero < 1 || numero > TOTAL_DIAS) {
    return { fecha, enPlan: false, antesDelPlan: numero < 1 };
  }

  let info;
  if (PRIMERAS_SEMANAS[fecha]) {
    info = PRIMERAS_SEMANAS[fecha];
  } else if (fecha === FIN) {
    info = { test: true, testFinal: true };
  } else {
    const diaSemana = textoAFecha(fecha).getUTCDay();
    info = diaSemana === 0 ? { descanso: true, caminata: true } : { sesion: SEMANA_TIPO[diaSemana] };
  }

  const semana = SEMANAS.find((s) => fecha >= s.desde && fecha <= s.hasta);

  return {
    fecha,
    enPlan: true,
    numero, // día 1 a 57
    semana: semana.numero,
    fase: semana.fase,
    sesion: info.sesion || null, // 'A', 'B', 'C' o null
    test: Boolean(info.test),
    testFinal: Boolean(info.testFinal),
    descanso: Boolean(info.descanso),
    caminata: Boolean(info.caminata),
    entrena: !info.descanso, // los días de test también cuentan como día de entreno
  };
}

export function todosLosDias() {
  const dias = [];
  for (let i = 0; i < TOTAL_DIAS; i++) dias.push(diaDelPlan(sumarDias(INICIO, i)));
  return dias;
}

// Título corto para mostrar en pantalla
export function tituloDelDia(dia) {
  if (!dia.enPlan) return '';
  if (dia.test && dia.sesion) return `Test + ${SESIONES[dia.sesion].nombre}`;
  if (dia.testFinal) return 'Test final';
  if (dia.test) return 'Test de progreso';
  if (dia.sesion) return SESIONES[dia.sesion].nombre;
  return dia.caminata ? 'Descanso con caminata' : 'Descanso';
}

export function colorDelDia(dia) {
  if (dia.test) return COLOR_TEST;
  if (dia.sesion) return SESIONES[dia.sesion].color;
  return COLOR_DESCANSO;
}
