// =====================================================================
// fotos-reales.js — Las fotos reales de las recetas y los ejercicios
//
// Las fotos vienen de Pixabay (licencia libre: se pueden usar gratis,
// también para algo comercial, y se pueden cambiar). Igual ponemos el
// nombre de cada autor, porque está bueno reconocerlo.
//
// La lista la arma sola la herramienta "herramientas/fotos.mjs" en el
// archivo "fotos-lista.js". No hace falta tocarla a mano.
//
// Orden en cada miniatura: tu foto o video → la foto real → el dibujo.
// =====================================================================

import { FOTOS } from './fotos-lista.js';

const escapar = (texto) => String(texto)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const tieneFotoReal = (clave) => Boolean(clave && FOTOS[clave]);

// La foto, para poner adentro de una miniatura (con el cartel si es de referencia)
export function htmlFotoReal(clave) {
  const foto = clave && FOTOS[clave];
  if (!foto) return '';
  return `<img class="medio-propio foto-real" src="fotos/${foto.archivo}" alt="" loading="lazy" decoding="async">${
    foto.referencia ? '<span class="cartel-referencia">Foto de referencia</span>' : ''}`;
}

// El crédito del autor, abajo de la foto grande
export function creditoFoto(clave) {
  const foto = clave && FOTOS[clave];
  if (!foto) return '';
  const autor = foto.autorUrl
    ? `<a href="${escapar(foto.autorUrl)}" target="_blank" rel="noopener">${escapar(foto.autor)}</a>`
    : escapar(foto.autor);
  const fuente = foto.pagina
    ? `<a href="${escapar(foto.pagina)}" target="_blank" rel="noopener">${escapar(foto.fuente)}</a>`
    : escapar(foto.fuente);
  return `<p class="credito-foto">📸 Foto: ${autor} en ${fuente} · ${escapar(foto.licencia)}${
    foto.referencia ? `<br>Es una foto de referencia: se parece, pero no es exactamente ${
      clave.startsWith('receta:') ? 'este plato. Guiate por los ingredientes y los pasos.' : 'este ejercicio. Guiate por el texto.'}` : ''}</p>`;
}
