// =====================================================================
// datos.js — Guarda tus registros en el celular (localStorage)
//
// Todo queda en el iPhone: nada se manda a internet.
// Hay varios "cajones", cada uno con su nombre (clave):
//   mi-plan:dias:v1           checklist de cada día
//   mi-plan:entrenos:v1       lo que hiciste en cada entrenamiento
//   mi-plan:tests:v1          resultados de los tests
//   mi-plan:dolor:v1          avisos de "me duele" y pausa de antebrazos
//   mi-plan:entreno-activo:v1 el entrenamiento que está en curso
// =====================================================================

const memoria = {}; // por si el navegador no deja guardar (o para pruebas)

function leer(clave, porDefecto) {
  if (!(clave in memoria)) {
    try {
      const texto = globalThis.localStorage?.getItem(clave);
      memoria[clave] = texto ? JSON.parse(texto) : porDefecto;
    } catch {
      memoria[clave] = porDefecto;
    }
  }
  return memoria[clave];
}

function guardar(clave, valor) {
  memoria[clave] = valor;
  try {
    if (valor === null) globalThis.localStorage?.removeItem(clave);
    else globalThis.localStorage?.setItem(clave, JSON.stringify(valor));
    return true;
  } catch (error) {
    console.warn('No se pudo guardar:', error);
    return false;
  }
}

// Un "cajón" con leer y guardar
export function cajon(clave, porDefecto) {
  return {
    leer: () => leer(clave, structuredClone(porDefecto)),
    guardar: (valor) => guardar(clave, valor),
  };
}

// ---------------------------------------------------------------------
// Checklist de cada día
// ---------------------------------------------------------------------

const dias = cajon('mi-plan:dias:v1', {});

// Lo que marcaste un día (si no marcaste nada, devuelve {})
export function registroDelDia(fecha) {
  return { ...(dias.leer()[fecha] || {}) };
}

// Cambia algo de un día, por ejemplo: actualizarDia('2026-12-20', { agua: 3 })
export function actualizarDia(fecha, cambios) {
  const todo = dias.leer();
  todo[fecha] = { ...(todo[fecha] || {}), ...cambios };
  return dias.guardar(todo);
}
