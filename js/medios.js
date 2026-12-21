// =====================================================================
// medios.js — Tus propias fotos o videos para cada ejercicio y receta
//
// Reemplazan al dibujo. Quedan solo en el celular (IndexedDB, almacén
// "medios") y entran en la copia de seguridad.
// Claves: "ejercicio:ranita", "receta:pizza-casera", etc.
// =====================================================================

import { achicarFoto, borrarRegistro, guardarRegistro, leerTodos } from './fotos.js';
import { tieneFotoReal } from './fotos-reales.js';

const MAXIMO_VIDEO = 60 * 1024 * 1024; // 60 MB

let medios = new Map(); // clave -> { url, tipo }
let avisar = () => {};
let mensaje = { clave: null, texto: '' };

export function alCambiarMedios(funcion) {
  avisar = funcion;
}

export async function cargarMedios() {
  try {
    const registros = await leerTodos('medios');
    for (const m of medios.values()) URL.revokeObjectURL(m.url);
    medios = new Map(registros.map((r) => [r.id, { url: URL.createObjectURL(r.blob), tipo: r.tipo }]));
  } catch (error) {
    console.warn('No se pudieron leer tus fotos y videos:', error);
  }
  avisar();
}

export const tieneMedio = (clave) => medios.has(clave);

// La foto o el video, para poner adentro de una miniatura
export function htmlMedio(clave) {
  const m = medios.get(clave);
  if (!m) return '';
  if (m.tipo === 'video') {
    return `<video class="medio-propio" src="${m.url}" autoplay muted loop playsinline preload="metadata" aria-hidden="true"></video>`;
  }
  return `<img class="medio-propio" src="${m.url}" alt="">`;
}

// Los botones "Poner mi foto o video" y "Volver a la foto" (o "al dibujo")
export function botonesMedio(clave, nombre) {
  const tiene = medios.has(clave);
  const texto = mensaje.clave === clave ? mensaje.texto : '';
  return `
    <div class="botones-medio">
      <label class="boton boton-chico boton-archivo">
        📷 ${tiene ? 'Cambiar mi foto o video' : 'Poner mi foto o video'}
        <input type="file" accept="image/*,video/*" class="visualmente-oculto" data-medio="${clave}" aria-label="Elegir una foto o un video para ${nombre}">
      </label>
      ${tiene ? `<button type="button" class="boton boton-chico" data-accion="quitar-medio" data-clave="${clave}">${tieneFotoReal(clave) ? 'Volver a la foto original' : 'Volver al dibujo'}</button>` : ''}
    </div>
    <p class="chico" role="status">${texto}</p>`;
}

async function guardarMedio(clave, archivo) {
  const esVideo = archivo.type.startsWith('video/');
  mensaje = { clave, texto: esVideo ? 'Guardando el video…' : 'Guardando la foto…' };
  avisar();
  try {
    if (esVideo && archivo.size > MAXIMO_VIDEO) {
      mensaje = { clave, texto: 'Ese video es muy pesado (más de 60 MB). Probá con uno más corto, de unos 10 segundos.' };
      avisar();
      return;
    }
    const blob = esVideo ? archivo : await achicarFoto(archivo);
    await guardarRegistro('medios', { id: clave, tipo: esVideo ? 'video' : 'imagen', blob, creada: Date.now() });
    mensaje = { clave, texto: '✓ Guardado.' };
  } catch (error) {
    console.warn(error);
    mensaje = { clave, texto: 'No se pudo guardar. Probá con otra foto o video.' };
  }
  await cargarMedios();
}

document.addEventListener('change', (evento) => {
  const entrada = evento.target;
  if (!(entrada instanceof HTMLInputElement) || !entrada.dataset.medio || !entrada.files?.[0]) return;
  guardarMedio(entrada.dataset.medio, entrada.files[0]);
  entrada.value = '';
});

export const acciones = {
  'quitar-medio'({ clave }) {
    if (!confirm(`¿Sacar tu foto o video y volver ${tieneFotoReal(clave) ? 'a la foto original' : 'al dibujo'}?`)) return;
    mensaje = { clave, texto: '' };
    borrarRegistro('medios', clave).then(cargarMedios).catch((error) => console.warn(error));
  },
};
