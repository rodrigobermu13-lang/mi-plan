// =====================================================================
// reloj.js — Pitidos y pantalla siempre encendida durante el entrenamiento
//
// Límites del iPhone (no se pueden evitar desde una página web):
//   - No hay vibración.
//   - Los pitidos suenan solo con la app abierta, y con el iPhone en
//     silencio puede que no suenen. Los números grandes avisan igual.
//   - "Pantalla siempre encendida" anda en la app instalada desde iOS 18.4.
// =====================================================================

import { cajon } from './datos.js';

const ajustes = cajon('mi-plan:ajustes:v1', { sonido: true });

let contexto = null;

// El iPhone solo deja sonar si el audio se "destraba" con un toque
export function desbloquearSonido() {
  try {
    const Contexto = window.AudioContext || window.webkitAudioContext;
    if (!Contexto) return;
    if (!contexto) contexto = new Contexto();
    if (contexto.state !== 'running') contexto.resume().catch(() => {});
    // Un sonido mudo dentro del toque
    const oscilador = contexto.createOscillator();
    const volumen = contexto.createGain();
    volumen.gain.value = 0;
    oscilador.connect(volumen).connect(contexto.destination);
    oscilador.start();
    oscilador.stop(contexto.currentTime + 0.02);
  } catch {
    // Sin sonido: la app sigue funcionando igual
  }
}

function tono(frecuencia, desde, duracion, fuerza = 0.3) {
  const t = contexto.currentTime + desde;
  const oscilador = contexto.createOscillator();
  const volumen = contexto.createGain();
  oscilador.type = 'sine';
  oscilador.frequency.value = frecuencia;
  volumen.gain.setValueAtTime(0.0001, t);
  volumen.gain.exponentialRampToValueAtTime(fuerza, t + 0.015);
  volumen.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
  oscilador.connect(volumen).connect(contexto.destination);
  oscilador.start(t);
  oscilador.stop(t + duracion + 0.05);
}

// [frecuencia, cuándo empieza, cuánto dura] (en segundos)
const SONIDOS = {
  tic: [[660, 0, 0.12]],
  doble: [[880, 0, 0.14], [880, 0.22, 0.14]],
  final: [[880, 0, 0.16], [1175, 0.18, 0.16], [1568, 0.36, 0.4]],
};

export function sonar(nombre) {
  if (!sonidoActivado() || !contexto || contexto.state !== 'running') return;
  try {
    SONIDOS[nombre].forEach(([frecuencia, desde, duracion]) => tono(frecuencia, desde, duracion));
  } catch {
    // nada
  }
}

export function sonidoActivado() {
  return ajustes.leer().sonido !== false;
}

export function cambiarSonido() {
  const datos = ajustes.leer();
  datos.sonido = !sonidoActivado();
  ajustes.guardar(datos);
  if (datos.sonido) {
    desbloquearSonido();
    sonar('tic');
  }
}

// ---------------------------------------------------------------------
// Pantalla siempre encendida (Wake Lock)
// ---------------------------------------------------------------------

let bloqueo = null;
let encendidaPedida = false;

async function pedirPantalla() {
  if (!('wakeLock' in navigator) || bloqueo || document.visibilityState !== 'visible') return;
  try {
    bloqueo = await navigator.wakeLock.request('screen');
    bloqueo.addEventListener('release', () => {
      bloqueo = null;
    });
  } catch {
    bloqueo = null;
  }
}

export function mantenerPantallaEncendida() {
  encendidaPedida = true;
  pedirPantalla();
}

export function soltarPantalla() {
  encendidaPedida = false;
  if (bloqueo) bloqueo.release().catch(() => {});
  bloqueo = null;
}

// Al volver a la app, el iPhone suelta el bloqueo: se pide de nuevo
document.addEventListener('visibilitychange', () => {
  if (encendidaPedida && document.visibilityState === 'visible') pedirPantalla();
});
