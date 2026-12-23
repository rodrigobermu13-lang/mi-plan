// =====================================================================
// hoy.js — La pestaña "Hoy"
//   - Qué te toca hoy (sesión de entrenamiento)
//   - Las 4 comidas, con imagen y receta
//   - El checklist del día
//   - La racha: el almanaque con cruces
//   - El botón de recordatorios del calendario
// =====================================================================

import { META, nutrientesDelDia, textoNutrientes } from './porciones.js';
import {
  FASES, FIN, HORARIOS, INICIO, SESIONES, TOTAL_DIAS, TOTAL_SEMANAS,
  colorDelDia, diaDelPlan, diasEntre, sumarDias, textoAFecha, tituloDelDia,
} from './plan.js';
import { NOMBRES_DE_COMIDA, menuDelDia } from './menu.js';
import { tarjetaAvisos } from './avisos.js';
import { COLOR_COMIDA, htmlReceta, imagenDeReceta } from './recetario.js';
import { CUELLO } from './ejercicios.js';
import { actualizarDia, registroDelDia } from './datos.js';
import {
  DIAS_ENTRE_MEDIDAS, leerMedidas, leerPerfil, pedirAnotarMedida, perfilCompleto, porcentajeDeGrasa,
} from './cuerpo.js';
import { avisosPendientes } from './entrenos.js';
import {
  AGUA_MAXIMO, AGUA_MINIMO, estadoDelDia, itemHecho, itemsDelDia, rachaActual, resumenDeRachas,
} from './checklist.js';
import { abrirHoja, cerrarHoja, fechaCorta, fechaLarga, mesCorto, refrescarHoja } from './util.js';
import {
  LARGO_MAXIMO, borrarCambio, cambioDeComida, copiarTexto, escapar, guardarCambio, mensajeParaClaude,
  nombreDelCambio, recetasParaElegir, textoLimpio,
} from './otra-comida.js';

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
export function tarjetaDelDia(dia, enlace, compacta = false) {
  const clase = `tarjeta-video ${compacta ? 'compacta' : ''}`;
  const abrir = enlace ? `<a class="${clase}" href="${enlace}">` : `<div class="${clase}">`;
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

function miniaturaDeComida(comida, cambio) {
  let imagen = imagenDeReceta(comida.recetas[0]);
  if (cambio?.receta) imagen = imagenDeReceta(cambio.receta);
  else if (cambio) imagen = '<span class="emoji-comida" aria-hidden="true">🍽️</span>';
  return `
    <span class="miniatura miniatura-comida" style="--color:${COLOR_COMIDA[comida.tipo]}">
      ${imagen}
      <span class="insignia">${comida.hora}</span>
    </span>`;
}

function textoVer(comida, cambio) {
  if (cambio?.receta) return 'Ver receta';
  if (cambio) return 'Ver más';
  return comida.grupo === 'familia' ? 'Ver cómo armar el plato' : 'Ver receta';
}

// El total del día con tus porciones, comparado con la meta
function lineaDeMeta(fecha) {
  const dia = nutrientesDelDia(fecha);
  if (!dia) return '';
  return `<p class="linea-meta">🎯 Hoy: ${textoNutrientes(dia)}<span>Meta: ${META.calorias.toLocaleString('es-UY')} calorías · ${META.proteina} g de proteína por día, en promedio</span></p>`;
}

function listaDeComidas(fecha) {
  const registro = registroDelDia(fecha);
  const filas = menuDelDia(fecha).map((comida) => {
    const hecha = Boolean(registro[comida.tipo]);
    const cambio = cambioDeComida(fecha, comida.tipo, registro);
    return `
      <li class="comida-fila">
        <button type="button" class="comida ${hecha ? 'hecha' : ''}" data-accion="ver-comida" data-fecha="${fecha}" data-tipo="${comida.tipo}">
          ${miniaturaDeComida(comida, cambio)}
          <span class="comida-textos">
            <span class="comida-tipo">${NOMBRES_DE_COMIDA[comida.tipo]}</span>
            <span class="comida-nombre">${cambio ? escapar(nombreDelCambio(cambio)) : comida.texto}</span>
            ${cambio ? `<span class="comida-cambio">En vez de: ${comida.texto}</span>` : ''}
            ${!cambio && comida.porPresupuesto ? `<span class="comida-cambio">💲 Cambiada por tu presupuesto</span>` : ''}
            <span class="comida-ver">${textoVer(comida, cambio)} ›</span>
          </span>
        </button>
        <button type="button" class="tilde-comida ${hecha ? 'hecha' : ''}" data-accion="marcar" data-fecha="${fecha}" data-item="${comida.tipo}" aria-pressed="${hecha}" aria-label="${NOMBRES_DE_COMIDA[comida.tipo]} hecho">${hecha ? ICONO_TILDE : ''}</button>
      </li>`;
  });
  return `
    <ul class="lista-comidas">${filas.join('')}</ul>
    ${lineaDeMeta(fecha)}
    <p class="nota-chica">Media mañana, solo si hay hambre: 1 fruta. Las porciones para vos están en cada receta.</p>`;
}

// ---------------------------------------------------------------------
// Una comida (se ve en la hoja que sube desde abajo)
// ---------------------------------------------------------------------

// Lo que se está mostrando en la hoja de la comida (no hace falta guardarlo)
let vistaComida = 'ver'; // 'ver' | 'elegir'
let estadoCopia = null; // null | 'copiado' | 'manual'

function botonReceta(fecha, tipo, receta) {
  return `
    <li>
      <button type="button" class="opcion-receta" data-accion="comi-receta" data-fecha="${fecha}" data-tipo="${tipo}" data-receta="${receta.id}">
        <span class="opcion-emoji" aria-hidden="true">${receta.emoji || '🍽️'}</span>
        <span>${receta.nombre}</span>
      </button>
    </li>`;
}

// "Comí otra cosa": escribir lo que comiste o elegir otra receta
function hojaElegir(fecha, tipo, comida, cambio) {
  const { sugeridas, otras } = recetasParaElegir(tipo, comida.recetas);
  const valor = cambio?.texto ? escapar(cambio.texto) : '';
  return `
    <p class="hoja-plato">¿Qué comiste?</p>
    <p class="nota-chica">En vez de: ${comida.texto}</p>
    <div class="campo campo-otra">
      <label for="otra-comida">Escribí lo que comiste</label>
      <input id="otra-comida" class="campo-texto" type="text" maxlength="${LARGO_MAXIMO}" value="${valor}"
        placeholder="Ej.: 2 empanadas de carne y una fruta" autocomplete="off" enterkeyhint="done">
      <button type="button" class="boton boton-primario" data-accion="comi-texto" data-fecha="${fecha}" data-tipo="${tipo}">Guardar lo que escribí</button>
    </div>
    <h4 class="subtitulo-hoja">O elegí una receta del plan</h4>
    <ul class="opciones-receta">${sugeridas.map((r) => botonReceta(fecha, tipo, r)).join('')}</ul>
    <details class="desplegable">
      <summary>Ver otras recetas</summary>
      <ul class="opciones-receta">${otras.map((r) => botonReceta(fecha, tipo, r)).join('')}</ul>
    </details>
    <button type="button" class="boton" data-accion="cancelar-otra" data-fecha="${fecha}" data-tipo="${tipo}">Cancelar</button>`;
}

// "Preguntarle a Claude": copia el mensaje para pegarlo con la foto
function bloqueClaude(fecha, tipo) {
  let resultado = '';
  if (estadoCopia === 'copiado') {
    resultado = `
      <p class="claude-ok">✓ Mensaje copiado. Abrí Claude, pegalo y sumá la foto del plato.</p>
      <a class="boton boton-chico" href="https://claude.ai/new" target="_blank" rel="noopener">Abrir Claude ›</a>`;
  } else if (estadoCopia === 'manual') {
    resultado = `
      <p class="nota-chica">No se pudo copiar solo. Mantené apretado el texto, elegí "Seleccionar todo" y "Copiar":</p>
      <textarea class="texto-claude" readonly rows="8">${escapar(mensajeParaClaude(fecha, tipo))}</textarea>
      <a class="boton boton-chico" href="https://claude.ai/new" target="_blank" rel="noopener">Abrir Claude ›</a>`;
  }
  return `
    <div class="tarjeta-claude">
      <h4>¿Está bien lo que comí?</h4>
      <p class="chico">Copiá un mensaje con lo que te tocaba y lo que comiste. Pegalo en la app de Claude y mandale la foto del plato: te dice si está bien y cómo compensar en el resto del día.</p>
      <button type="button" class="boton" data-accion="preguntar-claude" data-fecha="${fecha}" data-tipo="${tipo}">📋 Preguntarle a Claude</button>
      ${resultado}
    </div>`;
}

function hojaComida(fecha, tipo) {
  const comida = menuDelDia(fecha).find((c) => c.tipo === tipo);
  const registro = registroDelDia(fecha);
  const hecha = Boolean(registro[tipo]);
  const cambio = cambioDeComida(fecha, tipo, registro);
  if (vistaComida === 'elegir') return hojaElegir(fecha, tipo, comida, cambio);

  const marcar = `
    <button type="button" class="boton ${hecha ? 'boton-hecho' : 'boton-primario'}" data-accion="marcar" data-fecha="${fecha}" data-item="${tipo}" aria-pressed="${hecha}">
      ${hecha ? `${ICONO_TILDE} Hecho` : 'Marcar como hecha'}
    </button>`;

  if (!cambio) {
    return `
      <p class="hoja-plato">${comida.texto}</p>
      <p class="nota-chica">${comida.hora} h</p>
      ${marcar}
      <button type="button" class="boton boton-otra" data-accion="comi-otra" data-fecha="${fecha}" data-tipo="${tipo}">🔄 Comí otra cosa</button>
      ${bloqueClaude(fecha, tipo)}
      ${comida.recetas.map((id) => htmlReceta(id, COLOR_COMIDA[tipo])).join('<hr>')}`;
  }

  const recetaPlan = comida.recetas.map((id) => htmlReceta(id, COLOR_COMIDA[tipo])).join('<hr>');
  return `
    <p class="etiqueta-cambio">Comiste otra cosa</p>
    <p class="hoja-plato">${escapar(nombreDelCambio(cambio))}</p>
    <p class="nota-chica">En vez de: ${comida.texto} · ${comida.hora} h</p>
    ${marcar}
    <div class="fila-botones envolver hoja-fila">
      <button type="button" class="boton" data-accion="comi-otra" data-fecha="${fecha}" data-tipo="${tipo}">Cambiar</button>
      <button type="button" class="boton" data-accion="volver-plan" data-fecha="${fecha}" data-tipo="${tipo}">Volver a lo del plan</button>
    </div>
    ${bloqueClaude(fecha, tipo)}
    ${cambio.receta ? htmlReceta(cambio.receta, COLOR_COMIDA[tipo]) : ''}
    <details class="desplegable desplegable-plan">
      <summary>Ver lo que tocaba en el plan</summary>
      ${recetaPlan}
    </details>`;
}

function abrirComida(fecha, tipo) {
  vistaComida = 'ver';
  estadoCopia = null;
  abrirHoja(`${NOMBRES_DE_COMIDA[tipo]} · ${fechaCorta(fecha)}`, () => hojaComida(fecha, tipo));
}

function volverAVerComida() {
  vistaComida = 'ver';
  estadoCopia = null;
  const hoja = document.querySelector('#hoja .hoja');
  if (hoja) hoja.scrollTop = 0;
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
  const cambio = cambioDeComida(fecha, item.id, registro);
  const detalle = [item.hora, cambio ? `Comiste: ${escapar(nombreDelCambio(cambio))}` : item.detalle].filter(Boolean).join(' · ');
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

const ES_COMIDA = new Set(['desayuno', 'almuerzo', 'merienda', 'cena']);

// En Hoy las comidas se tildan en su lista: el checklist muestra el resto
function checklist(fecha, sinComidas = false) {
  const registro = registroDelDia(fecha);
  const { hechos, total, estado } = estadoDelDia(fecha, registro);
  const porcentaje = Math.round((hechos / total) * 100);
  let mensaje = `${hechos} de ${total}`;
  if (estado === 'completo') mensaje = '¡Día cumplido! Ya tenés tu cruz ✕';
  else if (estado === 'medio') mensaje = `${hechos} de ${total} · ya pasaste la mitad`;
  const items = itemsDelDia(fecha);
  const comidas = items.filter((i) => ES_COMIDA.has(i.id));
  const filas = items
    .filter((item) => !sinComidas || !ES_COMIDA.has(item.id))
    .map((item) => (item.tipo === 'agua' ? filaAgua(fecha, registro) : filaItem(fecha, item, registro)));
  const comidasHechas = comidas.filter((i) => itemHecho(i, registro)).length;
  const lineaComidas = sinComidas && comidas.length
    ? `<li class="item item-resumen ${comidasHechas === comidas.length ? 'hecho' : ''}"><div class="item-fila">
        <span class="item-emoji" aria-hidden="true">🍽️</span>
        <span class="item-textos"><span class="item-nombre">Comidas</span><span class="item-detalle">${comidasHechas} de ${comidas.length} (se tildan arriba)</span></span>
        <span class="tilde" aria-hidden="true">${comidasHechas === comidas.length ? ICONO_TILDE : ''}</span>
      </div></li>`
    : '';
  return `
    <div class="checklist ${estado === 'completo' ? 'completo' : ''}">
      <div class="checklist-cabecera">
        <span>${mensaje}</span>
        <div class="barra-progreso" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${hechos}">
          <span style="width:${porcentaje}%"></span>
        </div>
      </div>
      <ul class="items">${lineaComidas}${filas.join('')}</ul>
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

let almanaqueAbierto = false;
document.addEventListener('toggle', (evento) => {
  if (evento.target.classList?.contains('desplegable-almanaque')) almanaqueAbierto = evento.target.open;
}, true);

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
    <details class="desplegable desplegable-almanaque" ${almanaqueAbierto ? 'open' : ''}>
      <summary>Ver el almanaque</summary>
      ${almanaque(hoy)}
      <p class="nota-chica centrada">Tocá un día para ver o corregir lo que marcaste.</p>
    </details>`;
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

// Recordatorios y avisos: se configuran una vez, así que van plegados
let ajustesAbiertos = false;
document.addEventListener('toggle', (evento) => {
  if (evento.target.classList?.contains('desplegable-ajustes')) ajustesAbiertos = evento.target.open;
}, true);

function seccionAjustes() {
  return `
    <details class="desplegable-ajustes" ${ajustesAbiertos ? 'open' : ''}>
      <summary>🔔 Recordatorios y avisos</summary>
      ${tarjetaRecordatorios()}
      ${tarjetaAvisos()}
    </details>`;
}

// ---------------------------------------------------------------------
// La pantalla completa
// ---------------------------------------------------------------------

// ---------------------------------------------------------------------
// La competencia y las medidas
// ---------------------------------------------------------------------

function cuentaRegresiva(fecha) {
  const faltan = diasEntre(fecha, FIN);
  if (faltan < 0) return '';
  const texto = faltan === 0 ? '🏁 ¡Hoy es la competencia!' : `🏁 Faltan <strong>${faltan}</strong> ${faltan === 1 ? 'día' : 'días'} para la competencia (14/2)`;
  return `<p class="cuenta-regresiva">${texto}</p>`;
}

const conComa = (n, decimales = 1) => String(Math.round(n * 10 ** decimales) / 10 ** decimales).replace('.', ',');

// "Hoy toca medirte" o, si ya te mediste, cómo venís
function tarjetaMedida(fecha) {
  const medidas = leerMedidas().filter((m) => m.fecha <= fecha);
  const ultima = medidas[medidas.length - 1];
  const dias = ultima ? diasEntre(ultima.fecha, fecha) : null;
  const boton = (texto) => `<button type="button" class="boton boton-chico" data-accion="ir-a-medir">${texto}</button>`;
  if (!ultima) {
    return `
      <div class="tarjeta tarjeta-medida toca">
        <p><strong>📏 Tomá tu primera medida</strong><br><span class="chico">Peso, cintura y cuello: tu punto de partida. A la mañana, en ayunas.</span></p>
        ${boton(perfilCompleto() ? 'Medirme' : 'Empezar')}
      </div>`;
  }
  const perfil = leerPerfil();
  const primera = medidas[0];
  const grasa = porcentajeDeGrasa(ultima, perfil);
  const grasaInicial = porcentajeDeGrasa(primera, perfil);
  const partes = [];
  if (grasa != null) {
    partes.push(`Grasa <strong>${conComa(grasa)} %</strong>${grasaInicial != null && primera !== ultima ? ` (${grasa <= grasaInicial ? '−' : '+'}${conComa(Math.abs(grasa - grasaInicial))})` : ''}`);
  }
  const pesos = medidas.filter((m) => m.peso);
  if (pesos.length >= 2) {
    const cambio = pesos[pesos.length - 1].peso - pesos[0].peso;
    partes.push(`${cambio <= 0 ? '−' : '+'}${conComa(Math.abs(cambio))} kg desde el inicio`);
  } else if (ultima.peso) {
    partes.push(`${conComa(ultima.peso)} kg`);
  }
  const toca = dias >= DIAS_ENTRE_MEDIDAS;
  const cuando = toca
    ? `Hoy toca medirte: la última fue ${dias === 1 ? 'ayer' : `hace ${dias} días`}.`
    : `Próxima medida: ${fechaCorta(sumarDias(ultima.fecha, DIAS_ENTRE_MEDIDAS)).toLowerCase()}.`;
  return `
    <div class="tarjeta tarjeta-medida ${toca ? 'toca' : ''}">
      <p>${partes.length ? `${partes.join(' · ')}<br>` : ''}<span class="chico">${toca ? '📏 ' : ''}${cuando}</span></p>
      ${toca ? boton('Medirme') : ''}
    </div>`;
}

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
      ${tarjetaRecordatorios()}
    ${tarjetaAvisos()}`;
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
      ${cuentaRegresiva(fecha)}
    </section>
    ${avisoDeDolor(fecha)}
    ${tarjetaMedida(fecha)}
    <h2 class="titulo-seccion">Te toca hoy</h2>
    ${tarjetaDelDia(dia, '#entrenar', true)}
    ${tarjetaInstalar()}
    <h2 class="titulo-seccion">Comidas de hoy</h2>
    ${listaDeComidas(fecha)}
    <h2 class="titulo-seccion">Checklist de hoy</h2>
    ${checklist(fecha, true)}
    <h2 class="titulo-seccion">Tu racha</h2>
    ${seccionRacha(fecha)}
    <h2 class="titulo-seccion">Próximos días</h2>
    ${filaProximosDias(sumarDias(fecha, 1), 7) || '<p class="tarjeta">Hoy es el último día del plan.</p>'}
    ${seccionAjustes()}`;
}

// ---------------------------------------------------------------------
// Lo que pasa cuando tocás algo (app.js llama a estas funciones)
// ---------------------------------------------------------------------

export const acciones = {
  'ir-a-medir'() {
    pedirAnotarMedida();
    location.hash = '#progreso';
  },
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
  'comi-otra'() {
    vistaComida = 'elegir';
    estadoCopia = null;
    refrescarHoja();
    const hoja = document.querySelector('#hoja .hoja');
    if (hoja) hoja.scrollTop = 0;
    document.getElementById('otra-comida')?.focus({ preventScroll: true });
  },
  'cancelar-otra'() {
    volverAVerComida();
    refrescarHoja();
  },
  'comi-receta'({ fecha, tipo, receta }) {
    guardarCambio(fecha, tipo, { receta });
    volverAVerComida();
    return 'redibujar';
  },
  'comi-texto'({ fecha, tipo }) {
    const entrada = document.getElementById('otra-comida');
    const texto = textoLimpio(entrada?.value);
    if (!texto) {
      entrada?.focus();
      entrada?.setAttribute('aria-invalid', 'true');
      return undefined;
    }
    guardarCambio(fecha, tipo, { texto });
    volverAVerComida();
    return 'redibujar';
  },
  'volver-plan'({ fecha, tipo }) {
    borrarCambio(fecha, tipo);
    volverAVerComida();
    return 'redibujar';
  },
  'preguntar-claude'({ fecha, tipo }) {
    copiarTexto(mensajeParaClaude(fecha, tipo)).then((pudo) => {
      estadoCopia = pudo ? 'copiado' : 'manual';
      refrescarHoja();
    });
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

// "Enter" en el casillero de "¿Qué comiste?" guarda
document.addEventListener('keydown', (evento) => {
  if (evento.key !== 'Enter' || evento.target.id !== 'otra-comida') return;
  evento.preventDefault();
  document.querySelector('[data-accion="comi-texto"]')?.click();
});
