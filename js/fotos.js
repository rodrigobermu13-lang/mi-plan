// =====================================================================
// fotos.js — Guarda fotos en el celular (IndexedDB)
//
// Las fotos pesan mucho para localStorage, así que van a otra "base de
// datos" del navegador que se llama IndexedDB. También quedan solo en
// el iPhone: nada se manda a internet.
//
//   fotos-progreso   fotos de frente y de costado (pestaña Progreso)
//   medios           tus fotos o videos para ejercicios y recetas (Parte 6)
// =====================================================================

const NOMBRE_BASE = 'mi-plan';
const VERSION_BASE = 1;
export const ALMACENES = ['fotos-progreso', 'medios'];

let promesaBase = null;

function abrirBase() {
  if (!promesaBase) {
    promesaBase = new Promise((resolver, fallar) => {
      if (!globalThis.indexedDB) {
        fallar(new Error('Este navegador no deja guardar fotos.'));
        return;
      }
      const pedido = indexedDB.open(NOMBRE_BASE, VERSION_BASE);
      pedido.onupgradeneeded = () => {
        const base = pedido.result;
        for (const nombre of ALMACENES) {
          if (!base.objectStoreNames.contains(nombre)) base.createObjectStore(nombre, { keyPath: 'id' });
        }
      };
      pedido.onsuccess = () => resolver(pedido.result);
      pedido.onerror = () => fallar(pedido.error);
    });
    promesaBase.catch(() => { promesaBase = null; });
  }
  return promesaBase;
}

// Hace una operación y espera a que quede guardada
async function operar(almacen, modo, hacer) {
  const base = await abrirBase();
  return new Promise((resolver, fallar) => {
    const transaccion = base.transaction(almacen, modo);
    const pedido = hacer(transaccion.objectStore(almacen));
    transaccion.oncomplete = () => resolver(pedido?.result);
    transaccion.onerror = () => fallar(transaccion.error);
    transaccion.onabort = () => fallar(transaccion.error || new Error('No se pudo guardar.'));
  });
}

export const guardarRegistro = (almacen, registro) => operar(almacen, 'readwrite', (s) => s.put(registro));
export const borrarRegistro = (almacen, id) => operar(almacen, 'readwrite', (s) => s.delete(id));
export const leerTodos = (almacen) => operar(almacen, 'readonly', (s) => s.getAll());
export const vaciarAlmacen = (almacen) => operar(almacen, 'readwrite', (s) => s.clear());

// ---------------------------------------------------------------------
// Achicar la foto: las del iPhone pesan 3 a 5 MB. Así quedan en ~300 KB.
// ---------------------------------------------------------------------

const LADO_MAXIMO = 1280;

async function dibujable(archivo) {
  if (globalThis.createImageBitmap) {
    try {
      return await createImageBitmap(archivo, { imageOrientation: 'from-image' });
    } catch { /* si falla, se prueba de la otra forma */ }
  }
  const url = URL.createObjectURL(archivo);
  try {
    const imagen = new Image();
    imagen.src = url;
    await imagen.decode();
    return imagen;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function achicarFoto(archivo) {
  const imagen = await dibujable(archivo);
  const ancho = imagen.width;
  const alto = imagen.height;
  const escala = Math.min(1, LADO_MAXIMO / Math.max(ancho, alto));
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round(ancho * escala);
  lienzo.height = Math.round(alto * escala);
  lienzo.getContext('2d').drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  imagen.close?.();
  const blob = await new Promise((resolver) => lienzo.toBlob(resolver, 'image/jpeg', 0.85));
  if (!blob) throw new Error('No se pudo leer la foto.');
  return blob;
}

// ---------------------------------------------------------------------
// Para la copia de seguridad: blob <-> texto (base64)
// ---------------------------------------------------------------------

export function blobATexto(blob) {
  return new Promise((resolver, fallar) => {
    const lector = new FileReader();
    lector.onload = () => resolver(String(lector.result));
    lector.onerror = () => fallar(lector.error);
    lector.readAsDataURL(blob);
  });
}

export function textoABlob(dataUrl) {
  const [cabecera, datos] = dataUrl.split(',');
  const tipo = /data:([^;]+)/.exec(cabecera)?.[1] || 'application/octet-stream';
  const binario = atob(datos);
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
  return new Blob([bytes], { type: tipo });
}
