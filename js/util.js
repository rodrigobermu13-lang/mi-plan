// =====================================================================
// util.js — Herramientas que usan varias pantallas
//   - Fechas en castellano ("Domingo 20 de diciembre")
//   - La "hoja": el panel que sube desde abajo (recetas, días pasados...)
// =====================================================================

import { textoAFecha } from './plan.js';

// ---------------------------------------------------------------------
// Fechas en castellano
// ---------------------------------------------------------------------

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const DIAS_CORTOS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
  'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export const mayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);

export function fechaLarga(texto) {
  const f = textoAFecha(texto);
  return mayuscula(`${DIAS[f.getUTCDay()]} ${f.getUTCDate()} de ${MESES[f.getUTCMonth()]}`);
}

export function fechaCorta(texto) {
  const f = textoAFecha(texto);
  return `${DIAS_CORTOS[f.getUTCDay()]} ${f.getUTCDate()}`;
}

export function mesCorto(texto) {
  return MESES_CORTOS[textoAFecha(texto).getUTCMonth()];
}

// ---------------------------------------------------------------------
// La hoja que sube desde abajo
// ---------------------------------------------------------------------

let hojaAbierta = null; // { dibujar: () => html }
let elementoQueAbrio = null;

function crearHoja() {
  const fondo = document.createElement('div');
  fondo.id = 'hoja';
  fondo.className = 'hoja-fondo';
  fondo.hidden = true;
  fondo.innerHTML = `
    <div class="hoja" role="dialog" aria-modal="true" aria-labelledby="hoja-titulo">
      <div class="hoja-cabecera">
        <h2 id="hoja-titulo"></h2>
        <button type="button" class="boton-cerrar" data-accion="cerrar-hoja" aria-label="Cerrar">✕</button>
      </div>
      <div class="hoja-contenido"></div>
    </div>`;
  // Tocar afuera del panel también cierra
  fondo.addEventListener('click', (evento) => {
    if (evento.target === fondo) cerrarHoja();
  });
  document.body.appendChild(fondo);
  return fondo;
}

export function abrirHoja(titulo, dibujar) {
  const fondo = document.getElementById('hoja') || crearHoja();
  elementoQueAbrio = document.activeElement;
  hojaAbierta = { dibujar };
  fondo.querySelector('#hoja-titulo').textContent = titulo;
  fondo.querySelector('.hoja-contenido').innerHTML = dibujar();
  fondo.querySelector('.hoja').scrollTop = 0;
  fondo.hidden = false;
  document.body.classList.add('con-hoja');
  fondo.querySelector('.boton-cerrar').focus();
}

// Vuelve a dibujar la hoja (por ejemplo, después de tildar algo)
export function refrescarHoja() {
  const fondo = document.getElementById('hoja');
  if (!hojaAbierta || !fondo || fondo.hidden) return;
  fondo.querySelector('.hoja-contenido').innerHTML = hojaAbierta.dibujar();
}

export function cerrarHoja() {
  const fondo = document.getElementById('hoja');
  if (!fondo || fondo.hidden) return;
  fondo.hidden = true;
  hojaAbierta = null;
  document.body.classList.remove('con-hoja');
  if (elementoQueAbrio && document.contains(elementoQueAbrio)) elementoQueAbrio.focus();
}

document.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape') cerrarHoja();
});
