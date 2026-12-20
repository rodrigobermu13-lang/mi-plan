// =====================================================================
// datos.js — Guarda tus registros en el celular (localStorage)
//
// Todo queda en el iPhone: nada se manda a internet.
// Se guarda así:  { "2026-12-20": { agua: 6, desayuno: true, ... }, ... }
// =====================================================================

const CLAVE = 'mi-plan:dias:v1';

let registros = null;

function leerTodo() {
  if (registros) return registros;
  try {
    registros = JSON.parse(localStorage.getItem(CLAVE)) || {};
  } catch {
    registros = {};
  }
  return registros;
}

function guardarTodo() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(registros));
    return true;
  } catch (error) {
    console.warn('No se pudo guardar:', error);
    return false;
  }
}

// Lo que marcaste un día (si no marcaste nada, devuelve {})
export function registroDelDia(fecha) {
  return { ...(leerTodo()[fecha] || {}) };
}

// Cambia algo de un día, por ejemplo: actualizarDia('2026-12-20', { agua: 3 })
export function actualizarDia(fecha, cambios) {
  const todo = leerTodo();
  todo[fecha] = { ...(todo[fecha] || {}), ...cambios };
  return guardarTodo();
}
