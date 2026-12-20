// =====================================================================
// hoy.js — La pestaña "Hoy"
//   - Qué te toca hoy (sesión de entrenamiento)
//   - Las 4 comidas, con imagen y receta
//   - El checklist del día
//   - La racha: el almanaque con cruces
//   - El botón de recordatorios del calendario
// =====================================================================

import {
  FASES, FIN, HORARIOS, INICIO, SESIONES, TOTAL_DIAS, TOTAL_SEMANAS,
  colorDelDia, diaDelPlan, sumarDias, textoAFecha, tituloDelDia,
} from './plan.js';
import { NOMBRES_DE_COMIDA, menuDelDia } from './menu.js';
import { GUIA_DEL_PLATO, RECETAS } from './recetas.js';
import { CUELLO } from './ejercicios.js';
import { actualizarDia, registroDelDia } from './datos.js';
import { avisosPendientes } from './entrenos.js';
import {
  AGUA_MAXIMO, AGUA_MINIMO, estadoDelDia, itemHecho, itemsDelDia, rachaActual, resumenDeRachas,
} from './checklist.js';
import { abrirHoja, cerrarHoja, fechaCorta, fechaLarga, mesCorto } from './util.js';

// ---------------------------------------------------------------------
// Íconos y colores
// ---------------------------------------------------------------------

const ICONO_CALENDARIO =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2h2v2h6V2h2v2h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2zM5 9v11h14V9zm2 2h4v4H7z"/></svg>';
const ICONO_TILDE =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 16.2 5.3 12l-1.4 1.4 5.6 5.6L20.1 8.4 18.7 7z"/></svg>';
const VASO = (lleno) =>
  `<svg class="vaso ${lleno ? 'lleno' : ''}" viewBox="0 0 24 32" aria-hidden="true"><path d="M3 2h18l-2.4 27a1.5 1.5 0 0 1-1.5 1.4H6.9a1.5 1.5 0 0 1-1.5-1.4z"/></svg>`;
// Cruz dibujada "a mano", como en un almanaque
const CRUZ = (media) =>
  `<svg class="cruz" viewBox="0 0 40 40" aria-hidden="true">
     <path d="M8 9 Q19 19 32 32"/>${media ? '' : '<path d="M32 8 Q20 21 8 32"/>'}
   </svg>`;

const COLOR_COMIDA = {
  desayuno: '#f6b93b',
  almuerzo: '#ff7a45',
  merienda: '#ff6b9d',
  cena: '#7c6cf2',
};

// ---------------------------------------------------------------------
// Tarjeta de la sesión del día (estilo video de YouTube)
// ---------------------------------------------------------------------

function letraDelDia(dia) {
  if (dia.sesion) return dia.sesion;
  if (dia.test) return 'T';
  return '–';
}

function descripcionDelDia(dia) {
  if (dia.test && dia.sesion) {
    return `Calentamiento de 4 min, los 4 tests y después la sesión A: ${SESIONES.A.tema.toLowerCase()}.`;
  }
  if (dia.testFinal) return 'Calentamiento, los 4 tests, medida de cintura y fotos de frente y de costado.';
  if (dia.test) return 'Calentamiento y los 4 tests: ranita, plancha inclinada, flexiones máximas y mochila con la toalla.';
  if (dia.sesion) return `${SESIONES[dia.sesion].tema}. Arrancás con el calentamiento express de 4 minutos.`;
  return dia.caminata ? 'Hoy no hay entrenamiento: salí a caminar a paso tranquilo.' : 'Hoy no hay entrenamiento: descansá.';
}

// Si no hay enlace, la tarjeta no se puede tocar (por ejemplo, en Entrenar)
export function tarjetaDelDia(dia, enlace) {
  const abrir = enlace ? `<a class="tarjeta-video" href="${enlace}">` : '<div class="tarjeta-video">';
  const cerrar = enlace ? '</a>' : '</div>';
  return `
    ${abrir}
      <div class="miniatura" style="--color:${colorDelDia(dia)}">
        <span class="etiqueta">Semana ${dia.semana} · ${FASES[dia.fase].nombre}</span>
        <span class="letra-grande">${letraDelDia(dia)}</span>
        <span class="insignia">${dia.entrena ? HORARIOS.entrenamiento : 'DESCANSO'}</span>
      </div>
      <div class="info">
        <h3>${tituloDelDia(dia)}</h3>
        <p>${descripcionDelDia(dia)}</p>
      </div>
    ${cerrar}`;
}

function filaProximosDias(desde, cantidad) {
  let tarjetas = '';
  for (let i = 0; i < cantidad; i++) {
    const dia = diaDelPlan(sumarDias(desde, i));
    if (!dia.enPlan) break;
    tarjetas += `
      <div class="mini-dia">
        <div class="miniatura" style="--color:${colorDelDia(dia)}">
          <span class="letra-grande">${letraDelDia(dia)}</span>
        </div>
        <div class="texto">
          <strong>${fechaCorta(dia.fecha)}</strong>
          <span>${tituloDelDia(dia)}</span>
        </div>
      </div>`;
  }
  return tarjetas ? `<div class="fila-deslizable">${tarjetas}</div>` : '';
}

// ---------------------------------------------------------------------
// Comidas del día
// ---------------------------------------------------------------------

function miniaturaDeComida(comida) {
  const receta = RECETAS[comida.recetas[0]];
  return `
    <span class="miniatura miniatura-comida" style="--color:${COLOR_COMIDA[comida.tipo]}">
      <span class="emoji-grande" aria-hidden="true">${receta.emoji}</span>
      <span class="insignia">${comida.hora}</span>
    </span>`;
}

function listaDeComidas(fecha) {
  const registro = registroDelDia(fecha);
  const filas = menuDelDia(fecha).map((comida) => {
    const hecha = Boolean(registro[comida.tipo]);
    return `
      <li>
        <button type="button" class="comida ${hecha ? 'hecha' : ''}" data-accion="ver-comida" data-fecha="${fecha}" data-tipo="${comida.tipo}">
          ${miniaturaDeComida(comida)}
          <span class="comida-textos">
            <span class="comida-tipo">${NOMBRES_DE_COMIDA[comida.tipo]}${hecha ? ' · <span class="ok">✓ Hecho</span>' : ''}</span>
            <span class="comida-nombre">${comida.texto}</span>
            <span class="comida-ver">${comida.grupo === 'familia' ? 'Ver cómo armar el plato' : 'Ver receta'} ›</span>
          </span>
        </button>
      </li>`;
  });
  return `
    <ul class="lista-comidas">${filas.join('')}</ul>
    <p class="nota-chica">Media mañana, solo si hay hambre: 1 fruta.</p>`;
}

// ---------------------------------------------------------------------
// Recetas (se ven en la hoja que sube desde abajo)
// ---------------------------------------------------------------------

function htmlIngredientes(ingredientes) {
  if (!ingredientes.length) return '';
  const grupos = typeof ingredientes[0] === 'string' ? [{ titulo: null, items: ingredientes }] : ingredientes;
  return `
    <h4>Ingredientes</h4>
    ${grupos.map((g) => `${g.titulo ? `<p class="subgrupo">${g.titulo}</p>` : ''}
      <ul class="ingredientes">${g.items.map((i) => `<li>${i}</li>`).join('')}</ul>`).join('')}`;
}

function htmlGuiaDelPlato() {
  return `
    <div class="guia-plato">
      <h4>Cómo armar el plato</h4>
      <ul class="ingredientes">${GUIA_DEL_PLATO.map((linea) => `<li>${linea}</li>`).join('')}</ul>
      <p class="nota-chica">${RECETAS['guia-plato'].nota}</p>
    </div>`;
}

function colorDeReceta(receta) {
  return COLOR_COMIDA[receta.tipo] || COLOR_COMIDA.almuerzo;
}

function htmlReceta(id, color = colorDeReceta(RECETAS[id])) {
  const receta = RECETAS[id];
  if (receta.tipo === 'guia') return htmlGuiaDelPlato();
  const base = receta.basadaEn ? RECETAS[receta.basadaEn] : null;
  return `
    <article class="receta">
      <div class="miniatura miniatura-receta" style="--color:${color}">
        <span class="emoji-grande" aria-hidden="true">${receta.emoji}</span>
      </div>
      <h3>${receta.nombre}</h3>
      ${receta.rinde ? `<p class="rinde">${receta.rinde}</p>` : ''}
      ${htmlIngredientes(receta.ingredientes)}
      ${receta.pasos.length ? `<h4>Pasos</h4><ol class="pasos">${receta.pasos.map((p) => `<li>${p}</li>`).join('')}</ol>` : ''}
      ${receta.nota ? `<p class="nota">${receta.nota}</p>` : ''}
      ${base ? `<button type="button" class="boton boton-chico" data-accion="ver-receta" data-receta="${receta.basadaEn}">Ver la receta de ${base.nombre.toLowerCase()}</button>` : ''}
    </article>`;
}

function abrirComida(fecha, tipo) {
  abrirHoja(`${NOMBRES_DE_COMIDA[tipo]} · ${fechaCorta(fecha)}`, () => {
    const comida = menuDelDia(fecha).find((c) => c.tipo === tipo);
    const hecha = Boolean(registroDelDia(fecha)[tipo]);
    return `
      <p class="hoja-plato">${comida.texto}</p>
      <p class="nota-chica">${comida.hora} h</p>
      <button type="button" class="boton ${hecha ? 'boton-hecho' : 'boton-primario'}" data-accion="marcar" data-fecha="${fecha}" data-item="${tipo}" aria-pressed="${hecha}">
        ${hecha ? `${ICONO_TILDE} Hecho` : 'Marcar como hecha'}
      </button>
      ${comida.recetas.map((id) => htmlReceta(id, COLOR_COMIDA[tipo])).join('<hr>')}`;
  });
}

function abrirCuello() {
  abrirHoja(CUELLO.nombre, () => `
    <p class="nota-chica">${CUELLO.cuando}</p>
    <button type="button" class="boton boton-primario" data-accion="empezar-cuello">▶ Hacerla guiada, con cronómetro</button>
    <ol class="pasos pasos-ejercicio">
      ${CUELLO.pasos.map((p) => `
        <li>
          <strong>${p.nombre}</strong>
          <span class="cantidad">${p.cantidad}</span>
          <span>${p.tecnica}</span>
        </li>`).join('')}
    </ol>
    <p class="aviso-salud">${CUELLO.aviso}</p>`);
}

// ---------------------------------------------------------------------
// Checklist
// ---------------------------------------------------------------------

function filaAgua(fecha, registro) {
  const vasos = registro.agua || 0;
  const hecho = vasos >= AGUA_MINIMO;
  let dibujo = '';
  for (let i = 1; i <= AGUA_MAXIMO; i++) dibujo += VASO(i <= vasos);
  return `
    <li class="item item-agua ${hecho ? 'hecho' : ''}">
      <div class="item-fila">
        <span class="item-emoji" aria-hidden="true">💧</span>
        <span class="item-textos">
          <span class="item-nombre">Agua</span>
          <span class="item-detalle"><strong>${vasos}</strong> de ${AGUA_MINIMO} a ${AGUA_MAXIMO} vasos</span>
        </span>
        <span class="tilde" aria-hidden="true">${hecho ? ICONO_TILDE : ''}</span>
      </div>
      <div class="agua-controles">
        <button type="button" class="boton-redondo" data-accion="agua-menos" data-fecha="${fecha}" aria-label="Un vaso menos" ${vasos === 0 ? 'disabled' : ''}>−</button>
        <span class="vasos" role="img" aria-label="${vasos} vasos">${dibujo}</span>
        <button type="button" class="boton-redondo boton-redondo-primario" data-accion="agua-mas" data-fecha="${fecha}" aria-label="Un vaso más" ${vasos === AGUA_MAXIMO ? 'disabled' : ''}>+</button>
      </div>
    </li>`;
}

function filaItem(fecha, item, registro) {
  const hecho = itemHecho(item, registro);
  const detalle = [item.hora, item.detalle].filter(Boolean).join(' · ');
  return `
    <li class="item ${hecho ? 'hecho' : ''}">
      <button type="button" class="item-fila" data-accion="marcar" data-fecha="${fecha}" data-item="${item.id}" aria-pressed="${hecho}">
        <span class="item-emoji" aria-hidden="true">${item.emoji}</span>
        <span class="item-textos">
          <span class="item-nombre">${item.nombre}</span>
          ${detalle ? `<span class="item-detalle">${detalle}</span>` : ''}
        </span>
        <span class="tilde" aria-hidden="true">${hecho ? ICONO_TILDE : ''}</span>
      </button>
      ${item.id === 'cuello' ? '<button type="button" class="item-extra" data-accion="ver-cuello">Ver la rutina de cuello ›</button>' : ''}
    </li>`;
}

function checklist(fecha) {
  const registro = registroDelDia(fecha);
  const { hechos, total, estado } = estadoDelDia(fecha, registro);
  const porcentaje = Math.round((hechos / total) * 100);
  let mensaje = `${hechos} de ${total}`;
  if (estado === 'completo') mensaje = '¡Día cumplido! Ya tenés tu cruz ✕';
  else if (estado === 'medio') mensaje = `${hechos} de ${total} · ya pasaste la mitad`;
  const filas = itemsDelDia(fecha).map((item) =>
    item.tipo === 'agua' ? filaAgua(fecha, registro) : filaItem(fecha, item, registro));
  return `
    <div class="checklist ${estado === 'completo' ? 'completo' : ''}">
      <div class="checklist-cabecera">
        <span>${mensaje}</span>
        <div class="barra-progreso" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${hechos}">
          <span style="width:${porcentaje}%"></span>
        </div>
      </div>
      <ul class="items">${filas.join('')}</ul>
    </div>`;
}

function abrirDia(fecha, hoy) {
  abrirHoja(fechaLarga(fecha), () => `
    ${fecha !== hoy ? '<p class="nota-chica">¿Te olvidaste de marcar algo? Podés hacerlo acá.</p>' : ''}
    ${checklist(fecha)}`);
}

// ---------------------------------------------------------------------
// Racha y almanaque
// ---------------------------------------------------------------------

function almanaque(hoy) {
  // Arranca el lunes de la semana del 20/12 y termina el 14/2
  const primerDia = textoAFecha(INICIO).getUTCDay(); // 0 = domingo
  const lunesInicial = sumarDias(INICIO, -((primerDia + 6) % 7));
  let celdas = '';
  for (let fecha = lunesInicial; fecha <= FIN; fecha = sumarDias(fecha, 1)) {
    if (fecha < INICIO) {
      celdas += '<span class="celda vacia"></span>';
      continue;
    }
    const numero = textoAFecha(fecha).getUTCDate();
    const conMes = fecha === INICIO || numero === 1;
    const futuro = fecha > hoy;
    const { estado } = futuro ? { estado: 'nada' } : estadoDelDia(fecha, registroDelDia(fecha));
    const textoEstado = { completo: 'cumplido', medio: 'más de la mitad', nada: '' }[estado];
    celdas += `
      <button type="button" class="celda ${fecha === hoy ? 'es-hoy' : ''} ${futuro ? 'futuro' : ''} estado-${estado}"
        ${futuro ? 'disabled' : `data-accion="ver-dia" data-fecha="${fecha}"`}
        aria-label="${fechaLarga(fecha)}${textoEstado ? `: ${textoEstado}` : ''}">
        <span class="numero">${numero}${conMes ? `<small>${mesCorto(fecha)}</small>` : ''}</span>
        ${estado === 'completo' ? CRUZ(false) : ''}${estado === 'medio' ? CRUZ(true) : ''}
      </button>`;
  }
  return `
    <div class="almanaque">
      <div class="almanaque-dias" aria-hidden="true"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span></div>
      <div class="almanaque-grilla">${celdas}</div>
      <p class="leyenda"><span class="muestra">${CRUZ(false)}</span> día cumplido <span class="muestra">${CRUZ(true)}</span> más de la mitad</p>
    </div>`;
}

function seccionRacha(hoy) {
  const racha = rachaActual(hoy, registroDelDia);
  const { mejor, cumplidos, transcurridos } = resumenDeRachas(hoy, registroDelDia);
  const titulo = racha === 0
    ? 'Completá el checklist de hoy para sumar tu primera cruz'
    : `${racha === 1 ? 'día cumplido' : 'días seguidos cumplidos'}`;
  return `
    <div class="racha">
      <span class="racha-numero">🔥 ${racha}</span>
      <span class="racha-textos">
        <strong>${titulo}</strong>
        <span>Mejor racha: ${mejor} · Cumplidos: ${cumplidos} de ${transcurridos}</span>
      </span>
    </div>
    ${almanaque(hoy)}
    <p class="nota-chica centrada">Tocá un día para ver o corregir lo que marcaste.</p>`;
}

// ---------------------------------------------------------------------
// Pregunta pendiente por un dolor de otro día (se responde en Entrenar)
// ---------------------------------------------------------------------

function avisoDeDolor(fecha) {
  if (!avisosPendientes(fecha).length) return '';
  return `
    <a class="tarjeta tarjeta-dolor tarjeta-enlace" href="#entrenar">
      <strong>¿Cómo seguís del dolor?</strong>
      <span>Hace poco marcaste "Me duele". Tocá acá para contar si sigue.</span>
    </a>`;
}

// ---------------------------------------------------------------------
// Instalar y recordatorios
// ---------------------------------------------------------------------

function esIPhone() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

export function estaInstalada() {
  return navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
}

function tarjetaInstalar() {
  if (!esIPhone() || estaInstalada()) return '';
  return `
    <h2 class="titulo-seccion">Instalala en tu iPhone</h2>
    <div class="tarjeta tarjeta-instalar">
      <p>Para usarla como una app y sin internet:</p>
      <ol>
        <li>Tocá el botón <strong>Compartir</strong> (el cuadrado con la flecha para arriba).</li>
        <li>Elegí <strong>Agregar a pantalla de inicio</strong>.</li>
        <li>Tocá <strong>Agregar</strong>. Después abrila siempre desde el ícono.</li>
      </ol>
    </div>`;
}

function tarjetaRecordatorios() {
  const notaInstalada = estaInstalada()
    ? '<p class="chico">Si desde acá no se abre el calendario, abrí esta página en Safari y tocá el botón ahí.</p>'
    : '';
  return `
    <h2 class="titulo-seccion">Recordatorios</h2>
    <div class="tarjeta">
      <p>Agrega avisos con alarma al calendario de tu iPhone, para los ${TOTAL_DIAS} días del plan.
         Es el aviso más seguro: suena aunque la app esté cerrada.</p>
      <a class="boton boton-primario" href="recordatorios.ics">${ICONO_CALENDARIO}Agregar recordatorios a mi calendario</a>
      ${notaInstalada}
      <details class="desplegable">
        <summary>Ver qué avisos se agregan</summary>
        <ul class="lista-horarios">
          <li><span class="hora">${HORARIOS.desayuno}</span><span>Desayuno</span></li>
          <li><span class="hora">${HORARIOS.almuerzo}</span><span>Almuerzo</span></li>
          <li><span class="hora">${HORARIOS.merienda}</span><span>Merienda</span></li>
          <li><span class="hora">${HORARIOS.entrenamiento}</span><span>Entrenamiento (solo los días que entrenás)</span></li>
          <li><span class="hora">${HORARIOS.cena}</span><span>Cena los días de descanso</span></li>
          <li><span class="hora">${HORARIOS.cenaDiaDeEntreno}</span><span>Cena los días que entrenás</span></li>
          <li><span class="hora">${HORARIOS.cuello}</span><span>Cuello y columna (5 min)</span></li>
          <li><span class="hora">${HORARIOS.dormir}</span><span>A dormir</span></li>
        </ul>
      </details>
    </div>`;
}

// ---------------------------------------------------------------------
// La pantalla completa
// ---------------------------------------------------------------------

export function pantallaHoy(fecha) {
  const dia = diaDelPlan(fecha);

  if (!dia.enPlan && dia.antesDelPlan) {
    return `
      <section class="encabezado-dia">
        <h1 class="fecha-grande">${fechaLarga(fecha)}</h1>
        <p class="subtitulo">Tu plan arranca el ${fechaLarga(INICIO).toLowerCase()}.</p>
      </section>
      ${tarjetaInstalar()}
      <h2 class="titulo-seccion">Los primeros días</h2>
      ${filaProximosDias(INICIO, 7)}
      ${tarjetaRecordatorios()}`;
  }

  if (!dia.enPlan) {
    return `
      <section class="encabezado-dia">
        <h1 class="fecha-grande">${fechaLarga(fecha)}</h1>
        <p class="subtitulo">Terminaste el plan el ${fechaLarga(FIN).toLowerCase()}. ¡Bien ahí!</p>
      </section>
      <h2 class="titulo-seccion">Tu almanaque</h2>
      ${seccionRacha(FIN)}`;
  }

  return `
    <section class="encabezado-dia">
      <h1 class="fecha-grande">${fechaLarga(fecha)}</h1>
      <p class="subtitulo">Día ${dia.numero} de ${TOTAL_DIAS} · Semana ${dia.semana} de ${TOTAL_SEMANAS}</p>
    </section>
    ${avisoDeDolor(fecha)}
    <h2 class="titulo-seccion">Te toca hoy</h2>
    ${tarjetaDelDia(dia, '#entrenar')}
    ${tarjetaInstalar()}
    <h2 class="titulo-seccion">Comidas de hoy</h2>
    ${listaDeComidas(fecha)}
    <h2 class="titulo-seccion">Checklist de hoy</h2>
    ${checklist(fecha)}
    <h2 class="titulo-seccion">Tu racha</h2>
    ${seccionRacha(fecha)}
    <h2 class="titulo-seccion">Próximos días</h2>
    ${filaProximosDias(sumarDias(fecha, 1), 7) || '<p class="tarjeta">Hoy es el último día del plan.</p>'}
    ${tarjetaRecordatorios()}`;
}

// ---------------------------------------------------------------------
// Lo que pasa cuando tocás algo (app.js llama a estas funciones)
// ---------------------------------------------------------------------

export const acciones = {
  marcar({ fecha, item }) {
    const registro = registroDelDia(fecha);
    actualizarDia(fecha, { [item]: !registro[item] });
  },
  'agua-mas'({ fecha }) {
    const vasos = registroDelDia(fecha).agua || 0;
    actualizarDia(fecha, { agua: Math.min(AGUA_MAXIMO, vasos + 1) });
  },
  'agua-menos'({ fecha }) {
    const vasos = registroDelDia(fecha).agua || 0;
    actualizarDia(fecha, { agua: Math.max(0, vasos - 1) });
  },
  'ver-comida'({ fecha, tipo }) {
    abrirComida(fecha, tipo);
  },
  'ver-receta'({ receta }) {
    abrirHoja(RECETAS[receta].nombre, () => htmlReceta(receta));
  },
  'ver-cuello'() {
    abrirCuello();
  },
  'ver-dia'({ fecha }, hoy) {
    abrirDia(fecha, hoy);
  },
  'cerrar-hoja'() {
    cerrarHoja();
  },
};
