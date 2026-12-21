// =====================================================================
// progreso.js — La pestaña Progreso
//
//   - Cuántos entrenamientos hiciste.
//   - Los 4 tests (20/12, 3/1 y 14/2), con un gráfico por test.
//   - La medida de cintura (cualquier día), con un gráfico de línea.
//   - Fotos de frente y de costado (quedan solo en el celular).
//   - Copia de seguridad: guardar todo en un archivo y recuperarlo.
// =====================================================================

import { cajon, registroDelDia } from './datos.js';
import { TESTS } from './ejercicios.js';
import * as E from './entrenos.js';
import { ALMACENES, achicarFoto, blobATexto, borrarRegistro, guardarRegistro, leerTodos, textoABlob, vaciarAlmacen } from './fotos.js';
import { diasEntre, INICIO, textoAFecha, todosLosDias } from './plan.js';
import { abrirHoja, cerrarHoja, fechaCorta, fechaLarga, mesCorto } from './util.js';
import { resumenDeComidas } from './otra-comida.js';
import { NOMBRES_DE_COMIDA } from './menu.js';

const cintura = cajon('mi-plan:cintura:v1', {});

const COLOR_SERIE = '#338ced'; // azul, probado contra el fondo de las tarjetas
const COLOR_SUPERFICIE = '#1f1f1f';

const LIMITES = { s: [0, 3600], reps: [0, 500] };
const unidad = (medida) => (medida === 's' ? 's' : 'reps');
const numeroLindo = (n) => String(n).replace('.', ',');
const diaMes = (fecha) => { const f = textoAFecha(fecha); return `${f.getUTCDate()}/${f.getUTCMonth() + 1}`; };
const escapar = (texto) => String(texto).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Cuando cambia algo que se carga de a poco (las fotos), se avisa a app.js
let avisar = () => {};
export function alActualizar(funcion) {
  avisar = funcion;
}

// ---------------------------------------------------------------------
// Entrenamientos hechos
// ---------------------------------------------------------------------

function tarjetaEntrenos(hoy) {
  const dias = todosLosDias().filter((d) => d.entrena && d.fecha <= hoy);
  if (hoy < INICIO) {
    return '<div class="tarjeta"><p>El plan arranca el domingo 20 de diciembre. Acá vas a ver cuántos entrenamientos hiciste.</p></div>';
  }
  const hechos = dias.filter((d) => registroDelDia(d.fecha).entreno).length;
  const total = todosLosDias().filter((d) => d.entrena).length;
  return `
    <div class="tarjeta numero-grande">
      <p class="numero-heroe">${hechos} <span>de ${dias.length}</span></p>
      <p class="chico">entrenamientos hechos hasta hoy (son ${total} en todo el plan, contando los días de test).</p>
    </div>`;
}

// ---------------------------------------------------------------------
// Comidas: cuántas siguieron el plan y cuáles cambiaste
// ---------------------------------------------------------------------

function seccionComidas(hoy) {
  if (hoy < INICIO) return '';
  const { delPlan, cambiadas, ultimas } = resumenDeComidas(hoy);
  const total = delPlan + cambiadas;
  if (!total) return '';
  const lista = ultimas.length ? `
    <p class="chico"><strong>Las últimas que cambiaste:</strong></p>
    <ul class="lista-cambios">
      ${ultimas.map((u) => `
        <li><span class="cuando">${fechaCorta(u.fecha)} · ${NOMBRES_DE_COMIDA[u.tipo]}</span>
          <span>${escapar(u.comiste)} <span class="en-vez">(en vez de ${u.plan.toLowerCase()})</span></span></li>`).join('')}
    </ul>` : '';
  return `
    <h2 class="titulo-seccion">Comidas</h2>
    <div class="tarjeta numero-grande">
      <p class="numero-heroe">${delPlan} <span>de ${total}</span></p>
      <p class="chico">comidas hechas siguieron el plan${cambiadas ? ` · en ${cambiadas} comiste otra cosa` : ''}.</p>
      ${lista}
    </div>`;
}

// ---------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------

function fechasDeTest() {
  const delPlan = todosLosDias().filter((d) => d.test).map((d) => d.fecha);
  const anotadas = Object.keys(E.resultadosDeTests());
  return [...new Set([...delPlan, ...anotadas])].sort();
}

// Frase que compara el primer resultado con el último
function comparar(test, puntos) {
  if (puntos.length === 0) return 'Todavía sin datos.';
  const primero = puntos[0];
  const ultimo = puntos[puntos.length - 1];
  const u = unidad(test.medida);
  if (puntos.length === 1) return `Punto de partida: ${primero.valor} ${u}.`;
  if (test.conModo && primero.modo !== ultimo.modo) {
    if (primero.modo === 'rodillas' && ultimo.modo === 'piso') return 'Pasaste de hacerlas con rodillas a hacerlas en el piso. ¡Eso ya es un avance! 🎉';
    return 'Esta vez fueron con rodillas: no se compara con las del piso.';
  }
  const diferencia = ultimo.valor - primero.valor;
  if (diferencia > 0) return `+${diferencia} ${u} desde el ${diaMes(primero.fecha)}. 💪`;
  if (diferencia === 0) return `Igual que el ${diaMes(primero.fecha)}.`;
  return `Esta vez salió un poco menos que el ${diaMes(primero.fecha)}. Pasa: el sueño, el cansancio o el día. Lo importante es seguir.`;
}

// Gráfico de barras: una barra por día de test (cada test tiene su propia escala)
function graficoTest(test, fechas, resultados, hoy) {
  const ancho = 320;
  const alto = 170;
  const arriba = 30;
  const abajo = 44;
  const base = alto - abajo;
  const banda = (ancho - 16) / fechas.length;
  const grosor = 22; // en pantalla queda en ~23 px
  const valores = fechas.map((f) => resultados[f]?.[test.id]).filter((v) => v != null);
  const maximo = Math.max(1, ...valores);
  const u = unidad(test.medida);

  const marcas = fechas.map((fecha, i) => {
    const centro = 8 + banda * i + banda / 2;
    const valor = resultados[fecha]?.[test.id];
    const modo = resultados[fecha]?.[`${test.id}Modo`];
    const debajo = test.conModo && modo === 'rodillas' ? 'rodillas' : '';
    const etiquetaX = `
      <text x="${centro}" y="${base + 22}" class="eje" text-anchor="middle">${diaMes(fecha)}</text>
      ${debajo ? `<text x="${centro}" y="${base + 40}" class="eje" text-anchor="middle">${debajo}</text>` : ''}`;
    if (valor == null) {
      const texto = fecha > hoy ? 'falta' : 'sin dato';
      return `${etiquetaX}<text x="${centro}" y="${base - 8}" class="eje" text-anchor="middle">${texto}</text>`;
    }
    const altoBarra = Math.max(2, ((base - arriba) * valor) / maximo);
    const x = centro - grosor / 2;
    const y = base - altoBarra;
    const r = Math.min(4, altoBarra);
    const camino = `M${x},${base} V${y + r} Q${x},${y} ${x + r},${y} H${x + grosor - r} Q${x + grosor},${y} ${x + grosor},${y + r} V${base} Z`;
    return `
      <g>
        <title>${diaMes(fecha)}: ${valor} ${u}${modo ? ` (${modo})` : ''}</title>
        <path d="${camino}" fill="${COLOR_SERIE}"/>
        <text x="${centro}" y="${y - 8}" class="valor" text-anchor="middle">${valor}</text>
      </g>
      ${etiquetaX}`;
  });

  const descripcion = fechas
    .map((f) => `${diaMes(f)}: ${resultados[f]?.[test.id] != null ? `${resultados[f][test.id]} ${u}` : 'sin dato'}`)
    .join(', ');

  return `
    <svg class="grafico" viewBox="0 0 ${ancho} ${alto}" role="img" aria-label="${escapar(`${test.nombre}. ${descripcion}`)}">
      <line x1="8" x2="${ancho - 8}" y1="${base}" y2="${base}" class="linea-base"/>
      ${marcas.join('')}
    </svg>`;
}

function tarjetaTest(test, fechas, resultados, hoy) {
  const puntos = fechas
    .filter((f) => resultados[f]?.[test.id] != null)
    .map((f) => ({ fecha: f, valor: resultados[f][test.id], modo: resultados[f][`${test.id}Modo`] }));
  return `
    <article class="tarjeta tarjeta-test">
      <h3><span aria-hidden="true">${test.emoji}</span> ${test.nombre} <span class="unidad">(${test.medida === 's' ? 'segundos' : 'repeticiones'})</span></h3>
      ${graficoTest(test, fechas, resultados, hoy)}
      <p class="chico">${comparar(test, puntos)}</p>
    </article>`;
}

function tablaDeTests(fechas, resultados) {
  const filas = fechas.map((f) => {
    const celdas = TESTS.map((t) => {
      const v = resultados[f]?.[t.id];
      const modo = resultados[f]?.[`${t.id}Modo`];
      return `<td>${v != null ? `${v} ${unidad(t.medida)}${modo === 'rodillas' ? ' (rod.)' : ''}` : '—'}</td>`;
    });
    return `<tr><th scope="row">${diaMes(f)}</th>${celdas.join('')}</tr>`;
  });
  return `
    <details class="desplegable">
      <summary>Ver todo como tabla</summary>
      <div class="tabla-scroll">
        <table class="tabla">
          <thead><tr><th scope="col">Día</th>${TESTS.map((t) => `<th scope="col">${t.nombre.split(' ')[0]}</th>`).join('')}</tr></thead>
          <tbody>${filas.join('')}</tbody>
        </table>
      </div>
    </details>`;
}

function seccionTests(hoy) {
  const fechas = fechasDeTest();
  const resultados = E.resultadosDeTests();
  const botones = fechas.map((f) => {
    const futuro = f > hoy;
    const hay = Boolean(resultados[f]);
    const texto = futuro ? `${diaMes(f)}: todavía no` : `${hay ? 'Corregir' : 'Anotar'} el ${diaMes(f)}`;
    return `<button type="button" class="boton boton-chico" data-accion="progreso-editar-tests" data-fecha="${f}" ${futuro ? 'disabled' : ''}>${texto}</button>`;
  });
  return `
    <h2 class="titulo-seccion">Tests</h2>
    <p class="nota-chica arriba">Se anotan solos cuando hacés los tests en Entrenar. Si te equivocaste, corregilos acá.</p>
    <div class="lista-tests">
      ${TESTS.map((t) => tarjetaTest(t, fechas, resultados, hoy)).join('')}
    </div>
    <div class="tarjeta tarjeta-acciones">
      <div class="fila-botones envolver">${botones.join('')}</div>
      ${tablaDeTests(fechas, resultados)}
    </div>`;
}

function hojaTests(fecha) {
  const resultados = E.resultadosDeTests()[fecha] || {};
  const campos = TESTS.map((t) => {
    const valor = resultados[t.id] ?? '';
    const modo = resultados[`${t.id}Modo`] || 'piso';
    const radios = t.conModo
      ? `<fieldset class="modo-test radios">
          <legend class="visualmente-oculto">Cómo las hiciste</legend>
          <label class="chip-radio"><input type="radio" name="modo-${t.id}" value="piso" ${modo === 'piso' ? 'checked' : ''}> En el piso</label>
          <label class="chip-radio"><input type="radio" name="modo-${t.id}" value="rodillas" ${modo === 'rodillas' ? 'checked' : ''}> Con rodillas</label>
        </fieldset>`
      : '';
    return `
      <div class="campo">
        <label for="test-${t.id}"><span aria-hidden="true">${t.emoji}</span> ${t.nombre}</label>
        <span class="chico" id="ayuda-${t.id}">${t.detalle}</span>
        <div class="campo-numero">
          <input id="test-${t.id}" data-test="${t.id}" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off"
            value="${valor}" aria-describedby="ayuda-${t.id}">
          <span>${unidad(t.medida)}</span>
        </div>
        ${radios}
      </div>`;
  });
  return `
    <form class="form-progreso" data-fecha="${fecha}">
      <p class="chico">${fechaLarga(fecha)}. Si dejás un casillero vacío, ese dato se borra.</p>
      ${campos.join('')}
      <p class="error" id="error-tests" role="alert"></p>
      <button type="button" class="boton boton-primario" data-accion="progreso-guardar-tests" data-fecha="${fecha}">Guardar</button>
    </form>`;
}

function leerNumero(texto, conComa) {
  const limpio = texto.trim().replace(',', '.');
  if (limpio === '') return null;
  const patron = conComa ? /^\d+(\.\d)?$/ : /^\d+$/;
  if (!patron.test(limpio)) return NaN;
  return Number(limpio);
}

// ---------------------------------------------------------------------
// Cintura
// ---------------------------------------------------------------------

function graficoCintura(puntos) {
  const ancho = 320;
  const alto = 180;
  const izquierda = 40;
  const derecha = 24;
  const arriba = 26;
  const abajo = 30;
  const valores = puntos.map((p) => p.valor);
  let minimo = Math.floor(Math.min(...valores) - 1);
  let maximo = Math.ceil(Math.max(...valores) + 1);
  if (maximo - minimo < 4) { const medio = (maximo + minimo) / 2; minimo = Math.floor(medio - 2); maximo = Math.ceil(medio + 2); }
  const totalDias = Math.max(1, diasEntre(puntos[0].fecha, puntos[puntos.length - 1].fecha));
  const x = (fecha) => izquierda + ((ancho - izquierda - derecha) * diasEntre(puntos[0].fecha, fecha)) / totalDias;
  const y = (valor) => arriba + ((alto - arriba - abajo) * (maximo - valor)) / (maximo - minimo);

  const paso = Math.max(1, Math.round((maximo - minimo) / 3));
  const lineas = [];
  for (let v = minimo; v <= maximo; v += paso) {
    lineas.push(`
      <line x1="${izquierda}" x2="${ancho - derecha}" y1="${y(v)}" y2="${y(v)}" class="grilla"/>
      <text x="${izquierda - 6}" y="${y(v) + 5}" class="eje" text-anchor="end">${v}</text>`);
  }
  const camino = puntos.map((p, i) => `${i ? 'L' : 'M'}${x(p.fecha).toFixed(1)},${y(p.valor).toFixed(1)}`).join(' ');
  const primero = puntos[0];
  const ultimo = puntos[puntos.length - 1];
  const puntosSvg = puntos.map((p) => `
    <g><title>${diaMes(p.fecha)}: ${numeroLindo(p.valor)} cm</title>
    <circle cx="${x(p.fecha)}" cy="${y(p.valor)}" r="5" fill="${COLOR_SERIE}" stroke="${COLOR_SUPERFICIE}" stroke-width="2"/></g>`);
  const etiqueta = (p, ancla) => `<text x="${x(p.fecha)}" y="${y(p.valor) - 12}" class="valor" text-anchor="${ancla}">${numeroLindo(p.valor)}</text>`;

  return `
    <svg class="grafico" viewBox="0 0 ${ancho} ${alto}" role="img"
      aria-label="${escapar(`Cintura en centímetros: ${puntos.map((p) => `${diaMes(p.fecha)} ${numeroLindo(p.valor)}`).join(', ')}`)}">
      ${lineas.join('')}
      <path d="${camino}" fill="none" stroke="${COLOR_SERIE}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
      ${puntosSvg.join('')}
      ${etiqueta(primero, 'start')}
      ${etiqueta(ultimo, 'end')}
      <text x="${izquierda}" y="${alto - 6}" class="eje" text-anchor="start">${diaMes(primero.fecha)}</text>
      <text x="${ancho - derecha}" y="${alto - 6}" class="eje" text-anchor="end">${diaMes(ultimo.fecha)}</text>
    </svg>`;
}

function seccionCintura(hoy) {
  const datos = cintura.leer();
  const puntos = Object.keys(datos).sort().map((fecha) => ({ fecha, valor: datos[fecha] }));
  const lista = [...puntos].reverse().map((p) => `
    <li>
      <span>${diaMes(p.fecha)} <span class="chico">${mesCorto(p.fecha)}</span></span>
      <strong>${numeroLindo(p.valor)} cm</strong>
      <button type="button" class="boton-icono" data-accion="progreso-borrar-cintura" data-fecha="${p.fecha}" aria-label="Borrar la medida del ${diaMes(p.fecha)}">🗑️</button>
    </li>`);
  let resumen = 'Todavía no anotaste ninguna medida.';
  if (puntos.length === 1) resumen = `Punto de partida: ${numeroLindo(puntos[0].valor)} cm (${diaMes(puntos[0].fecha)}).`;
  if (puntos.length >= 2) {
    const d = Math.round((puntos[puntos.length - 1].valor - puntos[0].valor) * 10) / 10;
    resumen = d === 0 ? `Igual que el ${diaMes(puntos[0].fecha)}.` : `${d > 0 ? '+' : ''}${numeroLindo(d)} cm desde el ${diaMes(puntos[0].fecha)}.`;
  }
  return `
    <h2 class="titulo-seccion">Cintura</h2>
    <div class="tarjeta">
      <p class="chico">Medila a la altura del ombligo, a la mañana antes de desayunar, con la cinta sin apretar. Es solo un dato más para ver cómo cambia tu cuerpo: no tiene que bajar ni subir.</p>
      ${puntos.length >= 2 ? graficoCintura(puntos) : ''}
      <p>${resumen}</p>
      <form class="form-progreso form-cintura">
        <div class="campo">
          <label for="cintura-cm">Medida</label>
          <div class="campo-numero">
            <input id="cintura-cm" type="text" inputmode="decimal" autocomplete="off" placeholder="ej. 70,5">
            <span>cm</span>
          </div>
        </div>
        <div class="campo">
          <label for="cintura-fecha">Día</label>
          <input id="cintura-fecha" type="date" value="${hoy}" max="${hoy}" class="campo-fecha">
        </div>
        <p class="error" id="error-cintura" role="alert"></p>
        <button type="button" class="boton boton-primario" data-accion="progreso-guardar-cintura">Guardar medida</button>
      </form>
      ${lista.length ? `<ul class="lista-medidas">${lista.join('')}</ul>` : ''}
    </div>`;
}

// ---------------------------------------------------------------------
// Fotos de frente y de costado
// ---------------------------------------------------------------------

let fotos = null; // null = todavía no se leyeron
let urls = new Map();
let errorFotos = '';
let cargando = false;

async function cargarFotos() {
  if (cargando) return;
  cargando = true;
  try {
    const registros = await leerTodos('fotos-progreso');
    for (const url of urls.values()) URL.revokeObjectURL(url);
    urls = new Map(registros.map((r) => [r.id, URL.createObjectURL(r.blob)]));
    fotos = registros;
    errorFotos = '';
  } catch (error) {
    fotos = [];
    errorFotos = 'Este navegador no deja guardar fotos (puede pasar en una ventana privada).';
    console.warn(error);
  }
  cargando = false;
  avisar();
}

const TIPOS_DE_FOTO = [
  { id: 'frente', nombre: 'De frente' },
  { id: 'costado', nombre: 'De costado' },
];

function seccionFotos(hoy) {
  if (fotos === null) cargarFotos();
  const porFecha = new Map();
  for (const f of fotos || []) {
    if (!porFecha.has(f.fecha)) porFecha.set(f.fecha, {});
    porFecha.get(f.fecha)[f.tipo] = f;
  }
  const fechas = [...porFecha.keys()].sort().reverse();
  const grupos = fechas.map((fecha) => {
    const celdas = TIPOS_DE_FOTO.map((t) => {
      const foto = porFecha.get(fecha)[t.id];
      if (!foto) return `<div class="foto-vacia">${t.nombre}<br>sin foto</div>`;
      return `
        <button type="button" class="foto-miniatura" data-accion="progreso-ver-foto" data-id="${foto.id}" aria-label="Ver la foto ${t.nombre.toLowerCase()} del ${diaMes(fecha)}">
          <img src="${urls.get(foto.id)}" alt="">
          <span>${t.nombre}</span>
        </button>`;
    });
    return `<div class="grupo-fotos"><h3>${fechaLarga(fecha)}</h3><div class="par-fotos">${celdas.join('')}</div></div>`;
  });
  const botones = TIPOS_DE_FOTO.map((t) => `
    <label class="boton boton-chico boton-archivo">
      📷 ${t.nombre}
      <input type="file" accept="image/*" class="visualmente-oculto" data-foto-tipo="${t.id}">
    </label>`);

  let contenido = '';
  if (fotos === null) contenido = '<p class="chico">Cargando fotos…</p>';
  else if (errorFotos) contenido = `<p class="error">${errorFotos}</p>`;
  else if (!fechas.length) contenido = '<p class="chico">Todavía no hay fotos.</p>';

  return `
    <h2 class="titulo-seccion">Fotos</h2>
    <div class="tarjeta">
      <p class="chico">Las fotos quedan solo en tu celular: no se suben a internet. Sacalas con la misma luz, la misma ropa y en el mismo lugar, así se pueden comparar. Sirve sacar unas al principio y otras el 14/2.</p>
      <p class="chico">Se guardan con la fecha de hoy (${diaMes(hoy)}).</p>
      <div class="fila-botones envolver">${botones.join('')}</div>
      <p class="chico" id="estado-foto" role="status"></p>
      ${contenido}
      ${grupos.join('')}
    </div>`;
}

async function guardarFoto(archivo, tipo, hoy) {
  const estado = document.getElementById('estado-foto');
  if (estado) estado.textContent = 'Guardando la foto…';
  try {
    const blob = await achicarFoto(archivo);
    await guardarRegistro('fotos-progreso', { id: `${hoy}:${tipo}`, fecha: hoy, tipo, blob, creada: Date.now() });
    fotos = null;
    await cargarFotos();
  } catch (error) {
    console.warn(error);
    const lugar = document.getElementById('estado-foto');
    if (lugar) lugar.textContent = 'No se pudo guardar la foto. Probá de nuevo con otra.';
  }
}

function hojaFoto(id) {
  const foto = (fotos || []).find((f) => f.id === id);
  if (!foto) return '<p>Esta foto ya no está.</p>';
  const tipo = TIPOS_DE_FOTO.find((t) => t.id === foto.tipo)?.nombre || '';
  return `
    <img class="foto-grande" src="${urls.get(id)}" alt="Foto ${tipo.toLowerCase()} del ${diaMes(foto.fecha)}">
    <button type="button" class="boton boton-dolor" data-accion="progreso-borrar-foto" data-id="${id}">🗑️ Borrar esta foto</button>`;
}

// ---------------------------------------------------------------------
// Copia de seguridad
// ---------------------------------------------------------------------

let copia = null; // { archivo, url, nombre, tamano }
let mensajeCopia = '';

function tamanoLindo(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${numeroLindo(Math.round((bytes / 1024 / 1024) * 10) / 10)} MB`;
}

async function armarCopia(hoy) {
  const datos = {};
  for (let i = 0; i < localStorage.length; i++) {
    const clave = localStorage.key(i);
    if (clave.startsWith('mi-plan:')) {
      try { datos[clave] = JSON.parse(localStorage.getItem(clave)); } catch { /* se saltea */ }
    }
  }
  const archivos = {};
  for (const almacen of ALMACENES) {
    let registros = [];
    try { registros = await leerTodos(almacen); } catch { /* sin fotos */ }
    archivos[almacen] = await Promise.all(registros.map(async ({ blob, ...resto }) => ({ ...resto, archivo: await blobATexto(blob) })));
  }
  const contenido = JSON.stringify({ app: 'mi-plan', formato: 1, creada: new Date().toISOString(), fecha: hoy, datos, archivos });
  const nombre = `mi-plan-copia-${hoy}.json`;
  const archivo = new File([contenido], nombre, { type: 'application/json' });
  if (copia) URL.revokeObjectURL(copia.url);
  copia = { archivo, url: URL.createObjectURL(archivo), nombre, tamano: archivo.size };
}

function seccionCopia() {
  const lista = copia
    ? `
      <p>Copia lista (${tamanoLindo(copia.tamano)}).</p>
      <button type="button" class="boton boton-primario" data-accion="progreso-compartir-copia">📤 Guardar en Archivos o mandar</button>
      <a class="enlace-chico" href="${copia.url}" download="${copia.nombre}">Si no se abre, descargala acá</a>`
    : '<button type="button" class="boton boton-primario" data-accion="progreso-preparar-copia">💾 Preparar copia de seguridad</button>';
  return `
    <h2 class="titulo-seccion">Copia de seguridad</h2>
    <div class="tarjeta">
      <p class="chico">Todo lo que anotás queda solo en este celular. Si se borra Safari o cambiás de celular, se pierde. Hacé una copia de vez en cuando y guardala en Archivos (iCloud Drive). Ojo: la copia incluye tus fotos, no la compartas con nadie.</p>
      ${lista}
      <p class="chico" role="status">${mensajeCopia}</p>
      <label class="boton boton-chico boton-archivo">
        📥 Recuperar una copia
        <input type="file" accept="application/json,.json" class="visualmente-oculto" data-copia="recuperar">
      </label>
    </div>`;
}

async function recuperarCopia(archivo) {
  let copiaLeida;
  try {
    copiaLeida = JSON.parse(await archivo.text());
  } catch {
    copiaLeida = null;
  }
  const valida = copiaLeida && copiaLeida.app === 'mi-plan' && copiaLeida.datos && typeof copiaLeida.datos === 'object'
    && Object.keys(copiaLeida.datos).every((k) => k.startsWith('mi-plan:'));
  if (!valida) {
    mensajeCopia = 'Ese archivo no es una copia de Mi Plan.';
    avisar();
    return;
  }
  const cuando = copiaLeida.fecha ? ` del ${diaMes(copiaLeida.fecha)}` : '';
  if (!confirm(`Esto reemplaza todo lo que hay ahora en la app por la copia${cuando}. ¿Seguir?`)) return;

  for (const clave of Object.keys(localStorage)) {
    if (clave.startsWith('mi-plan:')) localStorage.removeItem(clave);
  }
  for (const [clave, valor] of Object.entries(copiaLeida.datos)) localStorage.setItem(clave, JSON.stringify(valor));
  for (const almacen of ALMACENES) {
    const registros = copiaLeida.archivos?.[almacen];
    if (!Array.isArray(registros)) continue;
    try {
      await vaciarAlmacen(almacen);
      for (const { archivo: texto, ...resto } of registros) {
        if (typeof texto === 'string' && resto.id) await guardarRegistro(almacen, { ...resto, blob: textoABlob(texto) });
      }
    } catch (error) {
      console.warn(error);
    }
  }
  location.reload();
}

// ---------------------------------------------------------------------
// La pantalla
// ---------------------------------------------------------------------

export function pantallaProgreso(hoy) {
  return `
    <section class="encabezado-dia">
      <h1 class="fecha-grande">Progreso</h1>
      <p class="subtitulo">Cómo vas mejorando. Todo queda en tu celular.</p>
    </section>
    <h2 class="titulo-seccion">Entrenamientos</h2>
    ${tarjetaEntrenos(hoy)}
    ${seccionComidas(hoy)}
    ${seccionTests(hoy)}
    ${seccionCintura(hoy)}
    ${seccionFotos(hoy)}
    ${seccionCopia()}`;
}

// Las fotos y la copia se eligen con <input type="file">
document.addEventListener('change', (evento) => {
  const entrada = evento.target;
  if (!(entrada instanceof HTMLInputElement) || entrada.type !== 'file' || !entrada.files?.[0]) return;
  const archivo = entrada.files[0];
  if (entrada.dataset.fotoTipo) guardarFoto(archivo, entrada.dataset.fotoTipo, hoyActual());
  else if (entrada.dataset.copia) recuperarCopia(archivo);
  entrada.value = '';
});

// Que "Enter" en un casillero no recargue la página
document.addEventListener('submit', (evento) => {
  if (evento.target.closest('.form-progreso')) evento.preventDefault();
});

let hoyActual = () => new Date().toISOString().slice(0, 10);
export function usarHoy(funcion) {
  hoyActual = funcion;
}

function enfocarDespues(selector) {
  setTimeout(() => document.querySelector(selector)?.focus({ preventScroll: true }), 0);
}

export const acciones = {
  'progreso-editar-tests'({ fecha }) {
    abrirHoja(`Tests del ${diaMes(fecha)}`, () => hojaTests(fecha));
  },

  'progreso-guardar-tests'({ fecha }) {
    const hoja = document.getElementById('hoja');
    const error = hoja.querySelector('#error-tests');
    const nuevos = [];
    for (const t of TESTS) {
      const entrada = hoja.querySelector(`[data-test="${t.id}"]`);
      const valor = leerNumero(entrada.value, false);
      const [min, max] = LIMITES[t.medida];
      if (Number.isNaN(valor) || (valor != null && (valor < min || valor > max))) {
        error.textContent = `${t.nombre}: escribí un número entero entre ${min} y ${max}.`;
        entrada.focus();
        return null;
      }
      const modo = t.conModo ? hoja.querySelector(`input[name="modo-${t.id}"]:checked`)?.value || 'piso' : undefined;
      nuevos.push({ t, valor, modo });
    }
    for (const { t, valor, modo } of nuevos) {
      if (valor == null) E.borrarTest(fecha, t.id);
      else E.guardarTest(fecha, t.id, valor, modo);
    }
    cerrarHoja();
    enfocarDespues(`[data-accion="progreso-editar-tests"][data-fecha="${fecha}"]`);
    return 'redibujar';
  },

  'progreso-guardar-cintura'(_datos, hoy) {
    const entrada = document.getElementById('cintura-cm');
    const fecha = document.getElementById('cintura-fecha').value || hoy;
    const error = document.getElementById('error-cintura');
    const valor = leerNumero(entrada.value, true);
    if (valor == null || Number.isNaN(valor) || valor < 40 || valor > 200) {
      error.textContent = 'Escribí la medida en centímetros, por ejemplo 70 o 70,5.';
      entrada.focus();
      return null;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || fecha > hoy) {
      error.textContent = 'Elegí un día de hoy para atrás.';
      return null;
    }
    const datos = cintura.leer();
    datos[fecha] = valor;
    cintura.guardar(datos);
    enfocarDespues('#cintura-cm');
    return 'redibujar';
  },

  'progreso-borrar-cintura'({ fecha }) {
    if (!confirm(`¿Borrar la medida del ${diaMes(fecha)}?`)) return null;
    const datos = cintura.leer();
    delete datos[fecha];
    cintura.guardar(datos);
    enfocarDespues('#cintura-cm');
    return 'redibujar';
  },

  'progreso-ver-foto'({ id }) {
    const foto = (fotos || []).find((f) => f.id === id);
    const tipo = TIPOS_DE_FOTO.find((t) => t.id === foto?.tipo)?.nombre || 'Foto';
    abrirHoja(foto ? `${tipo} · ${fechaLarga(foto.fecha)}` : 'Foto', () => hojaFoto(id));
  },

  'progreso-borrar-foto'({ id }) {
    if (!confirm('¿Borrar esta foto? No se puede deshacer (salvo que tengas una copia de seguridad).')) return;
    borrarRegistro('fotos-progreso', id)
      .then(() => { cerrarHoja(); fotos = null; return cargarFotos(); })
      .catch((error) => console.warn(error));
  },

  'progreso-preparar-copia'(_datos, hoy) {
    mensajeCopia = 'Preparando…';
    avisar();
    armarCopia(hoy)
      .then(() => { mensajeCopia = ''; })
      .catch((error) => { console.warn(error); mensajeCopia = 'No se pudo preparar la copia.'; })
      .finally(() => { avisar(); enfocarDespues('[data-accion="progreso-compartir-copia"]'); });
  },

  'progreso-compartir-copia'() {
    if (!copia) return;
    const archivos = { files: [copia.archivo], title: 'Copia de Mi Plan' };
    if (navigator.canShare && navigator.canShare(archivos)) {
      navigator.share(archivos)
        .then(() => { mensajeCopia = '✓ Copia guardada.'; avisar(); })
        .catch((error) => { if (error.name !== 'AbortError') console.warn(error); });
    } else {
      document.querySelector('.enlace-chico[download]')?.click();
    }
  },
};
