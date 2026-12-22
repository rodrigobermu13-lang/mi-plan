// =====================================================================
// entrenar.js — La pestaña "Entrenar" y el reproductor de la sesión
//
//   - Resumen de lo que toca hoy (calentamiento, tests, bloques, extras).
//   - El reproductor: paso a paso, con temporizador de descanso,
//     cronómetro, pares, lo que hiciste la vez anterior y "Me duele".
//   - La rutina de cuello guiada.
// La lógica (qué pasos, qué versión, la pausa por dolor) está en entrenos.js.
// =====================================================================

import {
  CALENTAMIENTO, CIRCUITO, CUELLO, EJERCICIOS, MATERIAL, REGLAS, SENALES_DE_ALERTA, TESTS,
  ETAPAS_DE_MATERIAL, bloquesDelDia, etapaDeMaterial, extrasDelDia, proximaEtapa, sesionDeEjercicio,
} from './ejercicios.js';
import * as E from './entrenos.js';
import {
  COLOR_TEST, FASES, FIN, HORARIOS, INICIO, SESIONES, diaDelPlan, sumarDias, tituloDelDia,
} from './plan.js';
import { registroDelDia } from './datos.js';
import { dibujoDePaso, dibujoDeTest, dibujoEjercicio } from './dibujos.js';
import { botonesMedio, htmlMedio, tieneMedio } from './medios.js';
import { creditoFoto, htmlFotoReal } from './fotos-reales.js';
import { tarjetaDelDia } from './hoy.js';
import { abrirHoja, cerrarHoja, fechaCorta, fechaLarga, refrescarHoja } from './util.js';
import {
  cambiarSonido, desbloquearSonido, mantenerPantallaEncendida, soltarPantalla, sonar, sonidoActivado,
} from './reloj.js';

const COLOR_CALENTAMIENTO = '#f6b93b';
const COLOR_CUELLO = '#5b8def';
const COLOR_CIRCUITO = '#ff4e45';
const RADIO_ANILLO = 54;
const LARGO_ANILLO = 2 * Math.PI * RADIO_ANILLO;

let estado = null; // el entrenamiento abierto en el reproductor
let intervalo = null;
let marcas = new Set(); // pitidos que ya sonaron en este paso
let dolorAbierto = null; // lo que muestra la hoja de "Me duele"

// ---------------------------------------------------------------------
// Pedacitos de pantalla
// ---------------------------------------------------------------------

// La imagen de arriba: tu foto o video si pusiste uno, si no la foto real, si no el dibujo, si no el emoji
function miniatura(emoji, color, { insignia, etiqueta, clase = '', dibujo = null, clave = null } = {}) {
  const imagen = (clave && (htmlMedio(clave) || htmlFotoReal(clave))) || (dibujo && dibujoEjercicio(dibujo))
    || `<span class="emoji-grande" aria-hidden="true">${emoji}</span>`;
  return `
    <div class="miniatura ${clase}" style="--color:${color}">
      ${imagen}
      ${etiqueta ? `<span class="etiqueta">${etiqueta}</span>` : ''}
      ${insignia ? `<span class="insignia">${insignia}</span>` : ''}
    </div>`;
}

const unidadLarga = (medida, valor = 2) => {
  if (medida === 's') return valor === 1 ? 'segundo' : 'segundos';
  return valor === 1 ? 'repetición' : 'repeticiones';
};
const unidad = (medida) => (medida === 's' ? 's' : 'reps');

function textoRango([minimo, maximo], medida) {
  return `${minimo === maximo ? minimo : `${minimo} a ${maximo}`} ${unidadLarga(medida)}`;
}

function reloj(segundos) {
  const s = Math.max(0, Math.round(segundos));
  return s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : String(s);
}

function colorDePaso(paso) {
  if (paso.tipo === 'test') return COLOR_TEST;
  if (paso.tipo === 'circuito') return COLOR_CIRCUITO;
  if (paso.tipo === 'tarea') return estado?.tipo === 'cuello' ? COLOR_CUELLO : COLOR_CALENTAMIENTO;
  return SESIONES[estado?.sesion]?.color || COLOR_CIRCUITO;
}

// Minutos aproximados (para que sepas cuánto te va a llevar)
function minutosAprox(pasos, fecha = null) {
  let segundos = 0;
  for (const p of pasos) {
    if (p.tipo === 'descanso' || p.tipo === 'circuito') segundos += p.segundos;
    else if (p.tipo === 'tarea') segundos += p.segundos || 40;
    else if (p.tipo === 'test') segundos += 60;
    else if (p.tipo === 'serie') {
      segundos += EJERCICIOS[p.ejercicio].medida === 's' ? E.objetivo(p.ejercicio, 'normal', fecha)[1] + 15 : 45;
    }
  }
  return Math.max(5, Math.round(segundos / 60 / 5) * 5);
}

// ---------------------------------------------------------------------
// Pantalla "Entrenar" (antes de empezar)
// ---------------------------------------------------------------------

function filaEjercicio(id, fecha, version, tachado = false) {
  const ejercicio = EJERCICIOS[id];
  const anterior = E.vezAnterior(id, fecha);
  const textoAnterior = anterior
    ? `La vez anterior: ${anterior.series.map((s) => s.valor).join(' · ')} ${unidad(ejercicio.medida)}`
    : '';
  const color = SESIONES[diaDelPlan(fecha).sesion]?.color || '#555';
  return `
    <li>
      <button type="button" class="fila-ejercicio ${tachado ? 'tachado' : ''}" data-accion="ver-ejercicio" data-ejercicio="${id}" data-version="${version}">
        ${miniatura(ejercicio.emoji, color, { insignia: version === 'dificil' ? 'MÁS DIFÍCIL' : '', clase: 'miniatura-chica', dibujo: id, clave: `ejercicio:${id}` })}
        <span class="fila-textos">
          <span class="fila-nombre">${ejercicio.nombre}</span>
          <span class="fila-objetivo">${tachado ? 'En pausa por dolor' : E.textoObjetivo(id, version, fecha)}</span>
          ${textoAnterior && !tachado ? `<span class="fila-anterior">${textoAnterior}</span>` : ''}
        </span>
      </button>
    </li>`;
}

function htmlBloques(letra, fecha, { fase = 'normal', versiones = {}, sinAntebrazos = false } = {}) {
  return bloquesDelDia(letra, fecha).map((bloque) => {
    if (bloque.tipo === 'circuito') {
      const rondas = fase === 'liviana' ? 2 : CIRCUITO.rondas;
      return `
        <div class="bloque">
          <p class="bloque-titulo">${CIRCUITO.emoji} ${CIRCUITO.nombre} · ${rondas} rondas</p>
          <ul class="lista-simple">${CIRCUITO.ejercicios.map((e) => `<li>${e.emoji} ${e.nombre}</li>`).join('')}</ul>
          <p class="nota-chica">${CIRCUITO.nota}</p>
        </div>`;
    }
    const series = fase === 'liviana' ? 2 : bloque.series;
    const titulo = `${bloque.nombre ? `${bloque.nombre} · ` : ''}${series} series · descanso ${bloque.descanso} s`;
    const filas = bloque.ejercicios.map((id) => {
      const version = versiones[id] || E.versionSugerida(id, fecha).version;
      return filaEjercicio(id, fecha, version, sinAntebrazos && EJERCICIOS[id].antebrazos);
    });
    return `
      <div class="bloque">
        <p class="bloque-titulo">${titulo}</p>
        ${bloque.tipo === 'par' ? '<p class="nota-chica">Una serie de cada uno y recién ahí el descanso.</p>' : ''}
        <ul class="lista-ejercicios">${filas.join('')}</ul>
      </div>`;
  }).join('');
}

function htmlExtras(letra, fecha) {
  const extras = extrasDelDia(letra, fecha);
  if (!extras.length) return '';
  return `
    <h2 class="titulo-seccion">Extras (opcionales)</h2>
    <details class="tarjeta desplegable-tarjeta">
      <summary>${extras.length} ${extras.length === 1 ? 'ejercicio' : 'ejercicios'}, solo si te sobra energía</summary>
      <p class="chico">Solo si te sobra energía y no hay dolor. No hace falta anotarlos.</p>
      <ol class="pasos pasos-ejercicio">
        ${extras.map((x) => `
          <li>
            <strong>${x.nombre}</strong>
            <span class="cantidad">${x.cantidad}</span>
            <span>${x.tecnica}</span>
            ${x.dificil ? `<span class="chico">Más difícil: ${x.dificil}</span>` : ''}
          </li>`).join('')}
      </ol>
    </details>`;
}

function htmlCalentamiento() {
  return `
    <details class="tarjeta desplegable-tarjeta">
      <summary>${CALENTAMIENTO.pasos.map((p) => p.emoji).join(' ')} · ${CALENTAMIENTO.pasos.length} ejercicios</summary>
      <p class="chico">${CALENTAMIENTO.cuando}.</p>
      <ol class="pasos pasos-ejercicio">
        ${CALENTAMIENTO.pasos.map((p) => `<li><strong>${p.emoji} ${p.nombre}</strong><span class="cantidad">${p.cantidad}</span></li>`).join('')}
      </ol>
    </details>`;
}

function htmlTests(fecha, sinAntebrazos) {
  const filas = TESTS.map((t) => {
    const anterior = E.testAnterior(t.id, fecha);
    const enPausa = sinAntebrazos && t.ejercicio && EJERCICIOS[t.ejercicio].antebrazos;
    return `
      <li class="${enPausa ? 'tachado' : ''}">
        <strong>${t.emoji} ${t.nombre}</strong>
        <span class="cantidad">${enPausa ? 'En pausa por dolor' : t.detalle}</span>
        ${anterior ? `<span class="chico">La vez anterior: ${anterior.valor} ${unidad(t.medida)}${anterior.modo ? ` (${anterior.modo})` : ''}</span>` : ''}
      </li>`;
  });
  return `
    <div class="tarjeta">
      <p class="chico">2 minutos de descanso entre test y test.</p>
      <ol class="pasos pasos-ejercicio">${filas.join('')}</ol>
    </div>`;
}

function htmlResumen(fecha) {
  const filas = E.resumenDelEntreno(fecha).map((r) => {
    const ejercicio = EJERCICIOS[r.id];
    let valores = r.valores.length ? `${r.valores.join(' · ')} ${unidad(ejercicio.medida)}` : 'Sin anotar';
    if (r.cortado) valores += ' · cortado por dolor';
    return `
      <li>
        <span class="resumen-nombre">${r.alMaximo ? '🏆 ' : ''}${ejercicio.nombre}${r.version === 'dificil' ? ' <span class="marca-dificil">Más difícil</span>' : ''}</span>
        <span class="resumen-valores">${valores}</span>
      </li>`;
  });
  const tests = E.resultadosDeTests()[fecha];
  const filasTests = tests
    ? TESTS.filter((t) => tests[t.id] != null).map((t) => `
      <li>
        <span class="resumen-nombre">${t.emoji} Test: ${t.nombre}</span>
        <span class="resumen-valores">${tests[t.id]} ${unidad(t.medida)}${tests[`${t.id}Modo`] ? ` (${tests[`${t.id}Modo`]})` : ''}</span>
      </li>`)
    : [];
  const todo = [...filasTests, ...filas];
  if (!todo.length) return '';
  const hayMaximo = E.resumenDelEntreno(fecha).some((r) => r.alMaximo && EJERCICIOS[r.id].dificil);
  return `
    <ul class="resumen">${todo.join('')}</ul>
    ${hayMaximo ? '<p class="nota-chica">🏆 = llegaste al máximo en todas las series. La próxima vez esos ejercicios suben; cuando llegás al objetivo completo (desde la semana 3), te sugiere la versión más difícil.</p>' : ''}`;
}

function botonPrincipal(dia, fecha) {
  const activo = E.entrenoActivo('sesion');
  if (activo && activo.fecha === fecha) {
    return `
      <div class="acciones-entreno">
        <button type="button" class="boton boton-primario boton-grande" data-accion="seguir-entreno">▶ Seguir donde quedaste</button>
        <p class="nota-chica centrada">Ibas por el paso ${activo.indice + 1} de ${activo.pasos.length}.</p>
        <button type="button" class="boton boton-chico centrado" data-accion="empezar-de-nuevo">Empezar de nuevo</button>
      </div>`;
  }
  if (registroDelDia(fecha).entreno) {
    return `
      <div class="tarjeta tarjeta-hecho">
        <p class="hecho-titulo">✓ Ya entrenaste hoy. ¡Bien ahí!</p>
        ${htmlResumen(fecha)}
        <p class="chico">Cena a las ${HORARIOS.cenaDiaDeEntreno}.</p>
      </div>`;
  }
  let texto = `Empezar la sesión ${dia.sesion}`;
  if (dia.test && dia.sesion) texto = 'Empezar: tests y sesión A';
  else if (dia.test) texto = 'Empezar los tests';
  const sinAntebrazos = Boolean(E.pausaDeAntebrazos() && E.diaTieneAntebrazos(fecha));
  const minutos = minutosAprox(E.generarPasos(fecha, { sinAntebrazos }), fecha);
  return `
    <div class="acciones-entreno">
      <button type="button" class="boton boton-primario boton-grande" data-accion="empezar-entreno">▶ ${texto}</button>
      <p class="nota-chica centrada">Unos ${minutos} minutos, con el calentamiento y los descansos.</p>
    </div>`;
}

function tarjetaDescanso(dia, fecha) {
  let proximo = null;
  for (let f = sumarDias(fecha, 1); f <= FIN; f = sumarDias(f, 1)) {
    if (diaDelPlan(f).entrena) {
      proximo = diaDelPlan(f);
      break;
    }
  }
  const hecho = Boolean(registroDelDia(fecha).entreno);
  const caminata = dia.caminata
    ? `
      <p><strong>🚶 Hoy toca caminata tranquila.</strong></p>
      <p class="chico">Sin apuro. Cuando la hagas, marcala.</p>
      <button type="button" class="boton ${hecho ? 'boton-hecho' : 'boton-primario'}" data-accion="marcar" data-fecha="${fecha}" data-item="entreno" aria-pressed="${hecho}">
        ${hecho ? '✓ Caminata hecha' : 'Marcar la caminata como hecha'}
      </button>`
    : '<p><strong>Hoy no hay entrenamiento: descansá.</strong></p><p class="chico">El descanso también es parte del plan.</p>';
  return `
    <div class="tarjeta">
      ${caminata}
      ${proximo ? `<p class="chico">Próximo entrenamiento: ${fechaCorta(proximo.fecha)} · ${tituloDelDia(proximo)}.</p>` : ''}
    </div>`;
}

function tarjetasDeDolor(fecha) {
  const pendientes = E.avisosPendientes(fecha);
  if (!pendientes.length) return '';
  const nombres = [...new Set(pendientes.map((a) => a.ejercicio))];
  return `
    <div class="tarjeta tarjeta-dolor">
      <p><strong>¿Cómo seguís?</strong></p>
      <p>El ${fechaCorta(pendientes[0].fecha)} marcaste dolor en: ${nombres.join(', ')}.</p>
      <p><strong>¿Sigue doliendo hoy?</strong></p>
      <div class="fila-botones">
        <button type="button" class="boton" data-accion="dolor-sigue" data-sigue="si">Sí, sigue</button>
        <button type="button" class="boton boton-hecho" data-accion="dolor-sigue" data-sigue="no">No, ya pasó</button>
      </div>
    </div>`;
}

function avisoDePausa(fecha) {
  const pausa = E.pausaDeAntebrazos();
  if (!pausa) return '';
  const dia = diaDelPlan(fecha);
  const hoySaltea = dia.entrena && E.diaTieneAntebrazos(fecha) ? E.salteadosPorPausa(fecha) : [];
  const sesiones = pausa.sesionesRestantes === 1 ? '1 sesión' : `${pausa.sesionesRestantes} sesiones`;
  const medico = E.diasConDolor(fecha) >= 7
    ? '<p class="aviso-salud"><strong>Ya pasó una semana con dolor: contale a un adulto y andá al médico.</strong></p>'
    : `<p class="chico">${SENALES_DE_ALERTA.medico}</p>`;
  return `
    <div class="tarjeta tarjeta-pausa">
      <p><strong>⏸️ Bloque de antebrazos en pausa</strong></p>
      <p>Faltan ${sesiones} con antebrazos sin hacer esos ejercicios.${hoySaltea.length ? ` Hoy se saltean: ${hoySaltea.join(', ')}.` : ''}</p>
      ${medico}
    </div>`;
}

function tarjetaCuello(fecha) {
  const hecha = Boolean(registroDelDia(fecha).cuello);
  const activa = E.entrenoActivo('cuello');
  const seguir = activa && activa.fecha === fecha;
  return `
    <h2 class="titulo-seccion">Cuello y columna</h2>
    <div class="tarjeta-video compacta">
      ${miniatura('🧘', COLOR_CUELLO, { insignia: '5 MIN', etiqueta: `Todas las noches · ${HORARIOS.cuello}`, dibujo: 'gato-vaca' })}
      <div class="info">
        <h3>${CUELLO.nombre}${hecha ? ' <span class="ok">✓ Hecha hoy</span>' : ''}</h3>
        <p>${CUELLO.pasos.length} ejercicios suaves, guiados uno por uno, con cronómetro donde hace falta.</p>
        <div class="fila-botones">
          <button type="button" class="boton boton-primario" data-accion="empezar-cuello">▶ ${seguir ? 'Seguir' : 'Hacerla'}</button>
          <button type="button" class="boton" data-accion="ver-cuello">Ver la lista</button>
        </div>
      </div>
    </div>`;
}

function filaDeSesiones() {
  const tarjetas = Object.values(SESIONES).map((s) => `
    <button type="button" class="mini-dia" data-accion="ver-sesion" data-sesion="${s.letra}">
      <span class="miniatura" style="--color:${s.color}"><span class="letra-grande">${s.letra}</span></span>
      <span class="texto"><strong>${s.nombre}</strong><span>${s.tema}</span></span>
    </button>`);
  return `<div class="fila-deslizable">${tarjetas.join('')}</div>`;
}

const minuscula = (texto) => texto.charAt(0).toLowerCase() + texto.slice(1);

// Qué material toca esta semana y cuándo se suma lo próximo
function lineaDeMaterial(fecha) {
  const etapa = etapaDeMaterial(fecha);
  const proxima = proximaEtapa(fecha);
  return `
    <p class="linea-material">🧰 <strong>${etapa.nombre}:</strong> ${minuscula(etapa.detalle)}${proxima
      ? ` Desde el ${fechaCorta(proxima.desde).toLowerCase()}: ${minuscula(proxima.detalle)}`
      : ''}</p>`;
}

function htmlReglas() {
  return `
    <h2 class="titulo-seccion">Reglas</h2>
    <details class="tarjeta desplegable-tarjeta">
      <summary>Las ${REGLAS.length} reglas, el material y las señales de alerta</summary>
      <ol class="reglas">${REGLAS.map((r) => `<li>${r}</li>`).join('')}</ol>
      <details class="desplegable">
        <summary>Material</summary>
        <p>Se va sumando de a poco. Mientras no te toca algo, el ejercicio se cambia por uno sin material.</p>
        <ul class="lista-simple">${ETAPAS_DE_MATERIAL.map((e) => `<li><strong>Desde el ${fechaCorta(e.desde).toLowerCase()}:</strong> ${e.detalle}</li>`).join('')}</ul>
        <p class="nota-chica">Al final: ${MATERIAL.join('; ').toLowerCase()}.</p>
      </details>
      <details class="desplegable">
        <summary>Cómo suben los ejercicios</summary>
        <ul class="lista-simple">
          <li>La primera vez de cada ejercicio arrancás con el 60 % del objetivo, y la semana 1 tiene una serie menos.</li>
          <li>Cada vez que llegás al máximo en todas las series, la próxima vez sube: +1 o +2 repeticiones, o +5 segundos.</li>
          <li>Si te va bien, nunca quedás por debajo de lo que pide la semana: 60 %, 75 %, 90 % y desde la semana 4 el objetivo completo (hasta una vez y media).</li>
          <li>Si la mayoría de las series quedaron por debajo del mínimo, la próxima baja un escalón.</li>
          <li>Desde la semana 3, cuando ya llegás al objetivo completo, te sugiere la versión <strong>Más difícil</strong>.</li>
        </ul>
        <p class="nota-chica">Sube rápido solo si llegás bien: si algo duele, frená (regla de los tendones).</p>
      </details>
      <details class="desplegable">
        <summary>Señales de alerta de los tendones</summary>
        <p>${SENALES_DE_ALERTA.titulo}</p>
        <ul class="lista-simple">${SENALES_DE_ALERTA.senales.map((s) => `<li>${s}</li>`).join('')}</ul>
        <p class="aviso-salud">${SENALES_DE_ALERTA.medico}</p>
      </details>
    </details>`;
}

function contenidoDelDia(dia, fecha) {
  const activo = E.entrenoActivo('sesion');
  const versiones = activo && activo.fecha === fecha ? activo.versiones : {};
  const sinAntebrazos = activo && activo.fecha === fecha
    ? activo.sinAntebrazos
    : Boolean(E.pausaDeAntebrazos() && E.diaTieneAntebrazos(fecha));
  let html = `<h2 class="titulo-seccion">1 · Calentamiento</h2>${htmlCalentamiento()}`;
  let numero = 2;
  if (dia.test) {
    html += `<h2 class="titulo-seccion">${numero++} · Tests</h2>${htmlTests(fecha, sinAntebrazos)}`;
    if (dia.testFinal) {
      html += '<p class="nota-chica con-margen">Después de los tests: medida de cintura y fotos de frente y de costado.</p>';
    }
  }
  if (dia.sesion) {
    html += `
      <h2 class="titulo-seccion">${numero} · ${SESIONES[dia.sesion].nombre}</h2>
      <div class="bloques">${htmlBloques(dia.sesion, fecha, { fase: dia.fase, versiones, sinAntebrazos })}</div>
      ${htmlExtras(dia.sesion, fecha)}`;
  }
  return html;
}

export function pantallaEntrenar(fecha) {
  limpiarViejos(fecha);
  const dia = diaDelPlan(fecha);
  let html = `
    <section class="encabezado-dia">
      <h1 class="fecha-grande">Entrenar</h1>
      <p class="subtitulo">${fechaLarga(fecha)}${dia.enPlan ? ` · Semana ${dia.semana} · ${FASES[dia.fase].nombre}` : ''}</p>
    </section>
    ${tarjetasDeDolor(fecha)}
    ${avisoDePausa(fecha)}`;

  if (dia.enPlan) {
    html += `
      <h2 class="titulo-seccion">Hoy</h2>
      ${tarjetaDelDia(dia, null, true)}
      ${dia.entrena ? lineaDeMaterial(fecha) : ''}
      ${dia.entrena && dia.fase !== 'normal' ? `<p class="nota-chica con-margen">${FASES[dia.fase].nombre}: ${FASES[dia.fase].detalle}</p>` : ''}
      ${dia.entrena ? botonPrincipal(dia, fecha) + contenidoDelDia(dia, fecha) : tarjetaDescanso(dia, fecha)}`;
  } else {
    const texto = dia.antesDelPlan
      ? `Tu plan arranca el ${fechaLarga(INICIO).toLowerCase()} con los tests y la sesión A.`
      : `El plan terminó el ${fechaLarga(FIN).toLowerCase()}.`;
    html += `<div class="tarjeta"><p>${texto}</p></div>`;
  }

  html += `
    ${tarjetaCuello(fecha)}
    <h2 class="titulo-seccion">Las 3 sesiones</h2>
    ${filaDeSesiones()}
    ${htmlReglas()}`;
  return html;
}

// ---------------------------------------------------------------------
// Hojas: ejercicio, sesión, "me duele"
// ---------------------------------------------------------------------

function htmlEjercicio(id, version, fecha) {
  const ejercicio = EJERCICIOS[id];
  const historial = E.registrosAnteriores(id, sumarDias(fecha, 1)).slice(0, 4);
  const color = SESIONES[sesionDeEjercicio(id)]?.color || '#555';
  return `
    <article class="receta">
      ${miniatura(ejercicio.emoji, color, { insignia: version === 'dificil' ? 'MÁS DIFÍCIL' : '', clase: 'miniatura-receta', dibujo: id, clave: `ejercicio:${id}` })}
      ${tieneMedio(`ejercicio:${id}`) ? '' : creditoFoto(`ejercicio:${id}`)}
      ${botonesMedio(`ejercicio:${id}`, ejercicio.nombre)}
      <h3>${ejercicio.nombre}</h3>
      <p class="rinde">${E.textoObjetivo(id, version, fecha)}${ejercicio.ritmo ? ` · ${ejercicio.ritmo}` : ''}</p>
      <h4>Cómo se hace</h4>
      <p>${ejercicio.tecnica}</p>
      ${ejercicio.facil ? `<h4>Más fácil</h4><p>${ejercicio.facil}</p>` : ''}
      ${ejercicio.dificil ? `<h4>Más difícil</h4><p>${ejercicio.dificil.texto}</p>` : ''}
      ${ejercicio.variante ? `<h4>Variante</h4><p>${ejercicio.variante}</p>` : ''}
      ${historial.length ? `
        <h4>Lo que hiciste</h4>
        <ul class="resumen">${historial.map((r) => `
          <li>
            <span class="resumen-nombre">${fechaCorta(r.fecha)}${r.version === 'dificil' ? ' <span class="marca-dificil">Más difícil</span>' : ''}</span>
            <span class="resumen-valores">${r.series.map((s) => s.valor).join(' · ')} ${unidad(ejercicio.medida)}${r.cortado ? ' · cortado' : ''}</span>
          </li>`).join('')}
        </ul>` : ''}
      <p class="nota">${REGLAS[0]}</p>
    </article>`;
}

function abrirSesion(letra, fecha) {
  abrirHoja(`${SESIONES[letra].nombre} · ${SESIONES[letra].tema}`, () => `
    <p class="nota-chica">Siempre después del calentamiento de 4 minutos.</p>
    <div class="bloques">${htmlBloques(letra, fecha)}</div>
    ${htmlExtras(letra, fecha)}`);
}

function nombreDelPaso(paso) {
  if (paso.tipo === 'serie') return EJERCICIOS[paso.ejercicio].nombre;
  if (paso.tipo === 'test') return `Test: ${TESTS.find((t) => t.id === paso.test).nombre}`;
  return paso.nombre || '';
}

function htmlDolor() {
  if (dolorAbierto.etapa === 'pregunta') {
    return `
      <p class="hoja-plato">${dolorAbierto.nombre}</p>
      <p>Se corta por hoy. Cansancio que se va al descansar es normal; dolor punzante, no.</p>
      <h4>¿Pasa alguna de estas cosas?</h4>
      <ul class="lista-simple">${SENALES_DE_ALERTA.senales.map((s) => `<li>${s}</li>`).join('')}</ul>
      <button type="button" class="boton boton-primario" data-accion="dolor-respuesta" data-senal="si">Sí, pasa alguna</button>
      <button type="button" class="boton" data-accion="dolor-respuesta" data-senal="no">No, ninguna</button>
      <button type="button" class="boton boton-chico" data-accion="cerrar-hoja">Cancelar</button>`;
  }
  const { nombre, senal, otros } = dolorAbierto;
  return `
    <p class="hoja-plato">Listo: ${nombre.charAt(0).toLowerCase() + nombre.slice(1)} se cortó por hoy.</p>
    ${senal ? `<p>El bloque de antebrazos queda en pausa las próximas 2 sesiones con antebrazos.${otros.length ? ` Hoy también se saltean: ${otros.join(', ')}.` : ''}</p>` : ''}
    <p>Mañana la app te pregunta si sigue doliendo.</p>
    <p class="aviso-salud">${SENALES_DE_ALERTA.medico}</p>
    <button type="button" class="boton boton-primario" data-accion="cerrar-hoja">Seguir con el entrenamiento</button>`;
}

// ---------------------------------------------------------------------
// El reproductor
// ---------------------------------------------------------------------

const pasoActual = () => estado.pasos[estado.indice];

function guardar() {
  if (estado) E.guardarActivo(estado);
}

function crearJugador() {
  const jugador = document.createElement('div');
  jugador.id = 'jugador';
  jugador.className = 'jugador';
  jugador.hidden = true;
  jugador.setAttribute('role', 'dialog');
  jugador.setAttribute('aria-modal', 'true');
  jugador.setAttribute('aria-label', 'Entrenamiento');
  document.body.appendChild(jugador);
  return jugador;
}

function abrirJugador(nuevo) {
  estado = nuevo;
  estado.abierto = true;
  guardar();
  const jugador = document.getElementById('jugador') || crearJugador();
  jugador.hidden = false;
  document.body.classList.add('con-jugador');
  marcas = new Set();
  mantenerPantallaEncendida();
  clearInterval(intervalo);
  intervalo = setInterval(tic, 250);
  dibujar({ pasoNuevo: true });
  tic();
}

function cerrarJugador({ terminado = false } = {}) {
  if (estado && !terminado) {
    estado.abierto = false;
    guardar();
  }
  estado = null;
  clearInterval(intervalo);
  intervalo = null;
  soltarPantalla();
  const jugador = document.getElementById('jugador');
  if (jugador) {
    jugador.hidden = true;
    jugador.innerHTML = '';
  }
  document.body.classList.remove('con-jugador');
}

function irAlPaso(indice, inicio = Date.now()) {
  estado.indice = Math.max(0, Math.min(indice, estado.pasos.length - 1));
  estado.reloj = null;
  estado.borrador = null;
  marcas = new Set();
  const paso = pasoActual();
  const arrancaSolo = paso.tipo === 'descanso' || (paso.tipo === 'circuito' && !paso.primero);
  if (arrancaSolo) estado.reloj = { modo: 'atras', inicio, duracion: paso.segundos, pausa: null };
  guardar();
  dibujar({ pasoNuevo: true });
}

const avanzar = (inicio) => irAlPaso(estado.indice + 1, inicio);

function segundosDelReloj(r, ahora = Date.now()) {
  return (r.pausa != null ? r.pausa : ahora - r.inicio) / 1000;
}

// Lo que muestra el reloj ahora (número, texto de abajo y cuánto del anillo)
function valoresDelReloj() {
  const r = estado.reloj;
  const t = segundosDelReloj(r);
  if (r.modo === 'atras') {
    const restante = Math.max(0, r.duracion - t);
    return { texto: reloj(Math.ceil(restante)), sub: r.pausa != null ? 'En pausa' : 'segundos', fraccion: restante / r.duracion };
  }
  if (t < 0) return { texto: String(Math.ceil(-t)), sub: 'Preparate…', fraccion: 0 };
  const segundos = Math.floor(t);
  let sub = 'segundos';
  if (r.minimo && r.limite) {
    sub = segundos < r.minimo ? `meta: ${r.minimo} a ${r.limite} s` : `¡Mínimo cumplido! Hasta ${r.limite} s`;
  } else if (r.limite) {
    sub = `de ${r.limite} s`;
  }
  const fraccion = r.limite ? Math.min(1, t / r.limite) : (t % 60) / 60;
  return { texto: reloj(segundos), sub, fraccion };
}

function htmlAnillo(valores) {
  return `
    <div class="anillo">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle class="anillo-fondo" cx="60" cy="60" r="${RADIO_ANILLO}"/>
        <circle class="anillo-barra" data-anillo cx="60" cy="60" r="${RADIO_ANILLO}"
          stroke-dasharray="${LARGO_ANILLO}" stroke-dashoffset="${LARGO_ANILLO * (1 - valores.fraccion)}"/>
      </svg>
      <div class="anillo-centro">
        <span class="anillo-numero" data-reloj>${valores.texto}</span>
        <span class="anillo-sub" data-reloj-sub>${valores.sub}</span>
      </div>
    </div>`;
}

function actualizarReloj() {
  const jugador = document.getElementById('jugador');
  if (!jugador || !estado?.reloj) return;
  const valores = valoresDelReloj();
  jugador.querySelectorAll('[data-reloj]').forEach((n) => { n.textContent = valores.texto; });
  jugador.querySelectorAll('[data-reloj-sub]').forEach((n) => { n.textContent = valores.sub; });
  jugador.querySelectorAll('[data-anillo]').forEach((n) => {
    n.style.strokeDashoffset = String(LARGO_ANILLO * (1 - valores.fraccion));
  });
}

function destello() {
  const jugador = document.getElementById('jugador');
  if (!jugador) return;
  jugador.classList.remove('destello');
  void jugador.offsetWidth; // reinicia la animación
  jugador.classList.add('destello');
}

// Se llama 4 veces por segundo mientras el reproductor está abierto.
// Si la app estuvo en segundo plano, se pone al día (los relojes usan la hora).
function tic() {
  for (let vueltas = 0; estado && vueltas < 200; vueltas++) {
    if (!pasoDelReloj()) break;
  }
  actualizarReloj();
}

// Devuelve true si pasó al paso siguiente
function pasoDelReloj() {
  const r = estado.reloj;
  if (!r || r.pausa != null || r.detenido != null) return false;
  const ahora = Date.now();
  const paso = pasoActual();

  if (r.modo === 'atras') {
    const fin = r.inicio + r.duracion * 1000;
    const restante = Math.ceil((fin - ahora) / 1000);
    if (restante > 0) {
      if (restante <= 3 && !marcas.has(`tic${restante}`)) {
        marcas.add(`tic${restante}`);
        sonar('tic');
      }
      return false;
    }
    if (ahora - fin < 2000) {
      sonar('final');
      destello();
    }
    avanzar(fin);
    return true;
  }

  // Cronómetro (series y tests con segundos)
  const t = (ahora - r.inicio) / 1000;
  if (t < 0) {
    const s = Math.ceil(-t);
    if (!marcas.has(`prep${s}`)) {
      marcas.add(`prep${s}`);
      sonar('tic');
    }
    return false;
  }
  if (!marcas.has('ya')) {
    marcas.add('ya');
    if (t < 2) sonar('doble');
  }
  if (r.minimo && t >= r.minimo && !marcas.has('minimo')) {
    marcas.add('minimo');
    if (t < r.minimo + 2) sonar('doble');
  }
  if (r.limite && t >= r.limite) {
    r.detenido = r.limite;
    estado.borrador = { n: paso.n, valor: r.limite };
    sonar('final');
    destello();
    guardar();
    dibujar();
  }
  return false;
}

// ---------------------------------------------------------------------
// Cómo se ve cada tipo de paso
// ---------------------------------------------------------------------

function barraJugador() {
  const total = estado.pasos.length;
  const porcentaje = Math.round((estado.indice / Math.max(1, total - 1)) * 100);
  const titulo = estado.tipo === 'cuello' ? CUELLO.nombre : `Paso ${estado.indice + 1} de ${total}`;
  const sonido = sonidoActivado();
  return `
    <div class="jugador-barra">
      <button type="button" class="boton-icono" data-accion="paso-anterior" aria-label="Paso anterior" ${estado.indice === 0 ? 'disabled' : ''}>←</button>
      <div class="jugador-progreso">
        <span>${titulo}</span>
        <div class="barra-progreso" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${estado.indice + 1}"><span style="width:${porcentaje}%"></span></div>
      </div>
      <button type="button" class="boton-icono" data-accion="cambiar-sonido" aria-pressed="${sonido}" aria-label="Pitidos">${sonido ? '🔊' : '🔇'}</button>
      <button type="button" class="boton-icono" data-accion="salir-jugador" aria-label="Salir">✕</button>
    </div>`;
}

function htmlContador(valor, medida) {
  return `
    <div class="contador">
      <button type="button" class="boton-redondo boton-contador" data-accion="valor-menos" aria-label="Uno menos" ${valor <= 0 ? 'disabled' : ''}>−</button>
      <label class="contador-centro">
        <input class="contador-numero" type="number" inputmode="numeric" pattern="[0-9]*" min="0" max="999"
          value="${valor}" data-campo="valor" aria-label="${medida === 's' ? 'Segundos' : 'Repeticiones'}">
        <span class="contador-unidad">${unidadLarga(medida, valor)}</span>
      </label>
      <button type="button" class="boton-redondo boton-contador" data-accion="valor-mas" aria-label="Uno más">+</button>
    </div>`;
}

function valorInicial(paso) {
  if (estado.borrador?.n === paso.n) return estado.borrador.valor;
  if (estado.resultados[paso.n] != null) return estado.resultados[paso.n];
  if (paso.tipo === 'test') return E.testAnterior(paso.test, estado.fecha)?.valor ?? 0;
  const serie = E.serieAnterior(E.vezAnterior(paso.ejercicio, estado.fecha), paso);
  return serie?.valor ?? E.objetivo(paso.ejercicio, estado.versiones[paso.ejercicio], estado.fecha)[0];
}

// Anotar el valor: contador (repeticiones) o cronómetro (segundos)
function htmlEntrada(paso, medida, limite) {
  const r = estado.reloj;
  const tieneValor = estado.borrador?.n === paso.n || estado.resultados[paso.n] != null;
  if (medida === 's' && r && r.detenido == null) {
    return {
      centro: htmlAnillo(valoresDelReloj()),
      principal: '<button type="button" class="boton boton-primario boton-grande" data-accion="parar-reloj">■ Parar</button>',
    };
  }
  if (medida === 's' && !tieneValor) {
    return {
      centro: '',
      principal: `
        <button type="button" class="boton boton-primario boton-grande" data-accion="empezar-reloj">▶ Empezar cronómetro</button>
        <button type="button" class="boton boton-chico centrado" data-accion="anotar-a-mano">Anotar sin cronómetro</button>`,
    };
  }
  const guardado = estado.resultados[paso.n] != null;
  return {
    centro: `
      ${medida === 's' ? '<p class="nota-chica centrada">Si hace falta, corregí los segundos.</p>' : ''}
      ${htmlContador(valorInicial(paso), medida)}`,
    principal: `
      <button type="button" class="boton boton-primario boton-grande" data-accion="guardar-valor">${guardado ? 'Guardar cambio ✓' : 'Listo ✓'}</button>
      ${medida === 's' ? '<button type="button" class="boton boton-chico centrado" data-accion="empezar-reloj">Repetir con cronómetro</button>' : ''}`,
  };
}

function botonesSecundarios(conTecnica = true) {
  return `
    <div class="fila-botones">
      ${conTecnica ? '<button type="button" class="boton" data-accion="ver-ejercicio-jugador">Cómo se hace</button>' : ''}
      <button type="button" class="boton boton-dolor" data-accion="me-duele">Me duele</button>
    </div>`;
}

function cuerpoSerie(paso) {
  const id = paso.ejercicio;
  const ejercicio = EJERCICIOS[id];
  const version = estado.versiones[id];
  const progreso = E.progresoDe(id, version, estado.fecha);
  const rango = progreso.rango;
  const queLado = paso.lado || paso.parte;
  const grupo = `${paso.bloque.tipo === 'par' ? `${paso.bloque.nombre} · ` : ''}Serie ${paso.serie} de ${paso.series}`;
  const companero = paso.bloque.tipo === 'par'
    ? paso.bloque.ejercicios.filter((x) => x !== id && !estado.cortados.includes(x)).map((x) => EJERCICIOS[x].nombre)[0]
    : null;

  // La vez anterior y lo que llevás hoy
  const anterior = E.vezAnterior(id, estado.fecha);
  const serieAnt = E.serieAnterior(anterior, paso);
  let textoAnterior = 'Primera vez con este ejercicio.';
  if (anterior) {
    textoAnterior = `La vez anterior (${fechaCorta(anterior.fecha)}${anterior.version === 'dificil' ? ', más difícil' : ''}): `
      + `<strong>${serieAnt ? `${serieAnt.valor} ${unidad(ejercicio.medida)}` : '—'}</strong> en esta serie`
      + `<br><span class="chico">Todas: ${anterior.series.map((s) => s.valor).join(' · ')}</span>`;
  }
  const hoy = estado.pasos
    .filter((p) => p.tipo === 'serie' && p.ejercicio === id && estado.resultados[p.n] != null && p.n !== paso.n)
    .map((p) => estado.resultados[p.n]);

  let chipVersion = '';
  if (E.sePuedeCambiarVersion(id, estado.fecha)) {
    const dificil = version === 'dificil';
    const sugerida = E.versionSugerida(id, estado.fecha);
    chipVersion = `
      <div class="version">
        <button type="button" class="chip ${dificil ? 'chip-activo' : ''}" data-accion="cambiar-version" data-ejercicio="${id}" aria-pressed="${dificil}">
          🔥 Más difícil: ${dificil ? 'sí' : 'no'}
        </button>
        <span class="chico">${sugerida.motivo ? `Sugerida: ${sugerida.motivo}` : 'Sugerida: versión normal.'}</span>
      </div>`;
  }

  const entrada = htmlEntrada(paso, ejercicio.medida, rango[1]);
  return `
    <p class="paso-grupo">${grupo}</p>
    ${miniatura(ejercicio.emoji, colorDePaso(paso), { insignia: queLado, etiqueta: version === 'dificil' ? '🔥 Más difícil' : '', clase: 'miniatura-paso', dibujo: id, clave: `ejercicio:${id}` })}
    <h2 class="paso-titulo" tabindex="-1">${ejercicio.nombre}</h2>
    <p class="paso-objetivo">${queLado ? `<strong>${queLado}</strong> · ` : ''}${textoRango(rango, ejercicio.medida)}</p>
    ${progreso.motivo ? `<p class="paso-detalle ${progreso.sube ? 'sube' : ''}">${progreso.sube ? '📈 ' : ''}${progreso.motivo}</p>` : ''}
    ${ejercicio.ritmo ? `<p class="paso-detalle">⏱ ${ejercicio.ritmo}</p>` : ''}
    ${version === 'dificil' ? `<p class="paso-detalle">🔥 ${ejercicio.dificil.texto}</p>` : ''}
    ${companero ? `<p class="paso-detalle">En par con: ${companero}</p>` : ''}
    ${chipVersion}
    <p class="paso-anterior">${textoAnterior}${hoy.length ? `<br><span class="chico">Hoy: ${hoy.join(' · ')}</span>` : ''}</p>
    ${entrada.centro}
    <p class="nota-chica centrada">${REGLAS[0]}</p>
    <div class="jugador-acciones">
      ${entrada.principal}
      ${botonesSecundarios()}
    </div>`;
}

function cuerpoTest(paso) {
  const test = TESTS.find((t) => t.id === paso.test);
  const anterior = E.testAnterior(test.id, estado.fecha);
  const entrada = htmlEntrada(paso, test.medida, null);
  const modo = estado.modos?.[test.id] || anterior?.modo || 'piso';
  const botonesModo = test.conModo
    ? `
      <div class="fila-botones modo-test" role="group" aria-label="Cómo las hiciste">
        <button type="button" class="chip ${modo === 'piso' ? 'chip-activo' : ''}" data-accion="modo-test" data-modo="piso" aria-pressed="${modo === 'piso'}">En el piso</button>
        <button type="button" class="chip ${modo === 'rodillas' ? 'chip-activo' : ''}" data-accion="modo-test" data-modo="rodillas" aria-pressed="${modo === 'rodillas'}">Con rodillas</button>
      </div>`
    : '';
  return `
    <p class="paso-grupo">Test ${paso.numero} de ${paso.total}</p>
    ${miniatura(test.emoji, COLOR_TEST, { insignia: 'TEST', clase: 'miniatura-paso', dibujo: dibujoDeTest(test.id), clave: test.ejercicio ? `ejercicio:${test.ejercicio}` : null })}
    <h2 class="paso-titulo" tabindex="-1">${test.nombre}</h2>
    <p class="paso-objetivo">${test.detalle}</p>
    <p class="paso-anterior">${anterior ? `La vez anterior (${fechaCorta(anterior.fecha)}): <strong>${anterior.valor} ${unidad(test.medida)}</strong>${anterior.modo ? ` (${anterior.modo})` : ''}` : 'Primera vez: este es tu punto de partida.'}</p>
    ${botonesModo}
    ${entrada.centro}
    <div class="jugador-acciones">
      ${entrada.principal}
      ${botonesSecundarios(Boolean(test.ejercicio))}
    </div>`;
}

function cuerpoCuenta(paso, { grupo, titulo, emoji, detalle, tecnica, insignia, conDolor }) {
  const r = estado.reloj;
  let centro = '';
  let principal = '';
  if (paso.segundos) {
    if (r) {
      centro = htmlAnillo(valoresDelReloj());
      principal = `
        <div class="fila-botones">
          <button type="button" class="boton" data-accion="pausar-reloj">${r.pausa != null ? '▶ Seguir' : '❚❚ Pausa'}</button>
          <button type="button" class="boton boton-primario" data-accion="saltar">Saltar ›</button>
        </div>`;
    } else {
      principal = `
        <button type="button" class="boton boton-primario boton-grande" data-accion="empezar-cuenta">▶ ${paso.tipo === 'circuito' ? 'Empezar el circuito' : `Empezar · ${reloj(paso.segundos)}`}</button>
        <button type="button" class="boton boton-chico centrado" data-accion="saltar">Saltar</button>`;
    }
  } else {
    principal = '<button type="button" class="boton boton-primario boton-grande" data-accion="saltar">Listo ✓</button>';
  }
  return `
    <p class="paso-grupo">${grupo}</p>
    ${miniatura(emoji, colorDePaso(paso), { insignia, clase: 'miniatura-paso', dibujo: dibujoDePaso(titulo) })}
    <h2 class="paso-titulo" tabindex="-1">${titulo}</h2>
    ${detalle ? `<p class="paso-objetivo">${detalle}</p>` : ''}
    ${tecnica ? `<p class="paso-tecnica">${tecnica}</p>` : ''}
    ${centro}
    <div class="jugador-acciones">
      ${principal}
      ${conDolor ? botonesSecundarios(false) : ''}
    </div>`;
}

function cuerpoTarea(paso) {
  return cuerpoCuenta(paso, {
    grupo: `${paso.grupo} · ${paso.numero} de ${paso.total}`,
    titulo: paso.nombre,
    emoji: paso.emoji,
    detalle: paso.lado ? `<strong>${paso.lado}</strong> · ${paso.cantidad}` : paso.cantidad,
    tecnica: paso.tecnica,
    insignia: paso.lado || '',
  });
}

function cuerpoCircuito(paso) {
  return cuerpoCuenta(paso, {
    grupo: `Circuito · Ronda ${paso.ronda} de ${paso.rondas} · ${paso.numero} de ${paso.total}`,
    titulo: paso.nombre,
    emoji: paso.emoji,
    detalle: `${paso.segundos} segundos · sin saltos`,
    tecnica: paso.primero ? CIRCUITO.nota : '',
    insignia: `${paso.segundos} s`,
    conDolor: true,
  });
}

function descripcionCorta(paso) {
  if (!paso) return '';
  if (paso.tipo === 'serie') {
    const ejercicio = EJERCICIOS[paso.ejercicio];
    const rango = E.objetivo(paso.ejercicio, estado.versiones[paso.ejercicio], estado.fecha);
    return {
      emoji: ejercicio.emoji,
      nombre: ejercicio.nombre,
      detalle: `${paso.lado || paso.parte ? `${paso.lado || paso.parte} · ` : ''}Serie ${paso.serie} de ${paso.series} · ${textoRango(rango, ejercicio.medida)}`,
    };
  }
  if (paso.tipo === 'test') {
    const test = TESTS.find((t) => t.id === paso.test);
    return { emoji: test.emoji, nombre: `Test: ${test.nombre}`, detalle: `Test ${paso.numero} de ${paso.total}` };
  }
  if (paso.tipo === 'circuito') {
    return { emoji: paso.emoji, nombre: paso.nombre, detalle: `Circuito · Ronda ${paso.ronda} · ${paso.segundos} s` };
  }
  if (paso.tipo === 'fin') return { emoji: '🏁', nombre: 'Terminaste', detalle: '' };
  return { emoji: paso.emoji, nombre: paso.nombre, detalle: paso.cantidad || '' };
}

function cuerpoDescanso(paso) {
  const siguiente = descripcionCorta(estado.pasos[estado.indice + 1]);
  return `
    <p class="paso-grupo">${paso.motivo}</p>
    <h2 class="paso-titulo visualmente-oculto" tabindex="-1">Descanso</h2>
    <div class="descanso-centro">${htmlAnillo(valoresDelReloj())}</div>
    <div class="fila-botones">
      <button type="button" class="boton" data-accion="mas-descanso">+15 s</button>
      <button type="button" class="boton boton-primario" data-accion="saltar">Saltar ›</button>
    </div>
    ${siguiente ? `
      <div class="lo-que-sigue">
        <span class="lo-que-sigue-emoji" aria-hidden="true">${siguiente.emoji}</span>
        <span class="fila-textos">
          <span class="chico">Lo que sigue</span>
          <span class="fila-nombre">${siguiente.nombre}</span>
          <span class="fila-objetivo">${siguiente.detalle}</span>
        </span>
      </div>` : ''}`;
}

function cuerpoFin() {
  if (estado.tipo === 'cuello') {
    return `
      <div class="fin-titulo"><span aria-hidden="true">🧘</span><h2 class="paso-titulo" tabindex="-1">¡Listo el cuello!</h2></div>
      <p>Ahora, pantallas apagadas y a la cama a las ${HORARIOS.dormir}.</p>
      <p class="aviso-salud">${CUELLO.aviso}</p>
      <div class="jugador-acciones">
        <button type="button" class="boton boton-primario boton-grande" data-accion="terminar-entreno">Terminar ✓</button>
      </div>`;
  }
  const dia = diaDelPlan(estado.fecha);
  return `
    <div class="fin-titulo"><span aria-hidden="true">💪</span><h2 class="paso-titulo" tabindex="-1">¡Terminaste!</h2></div>
    ${htmlResumen(estado.fecha) || '<p>No anotaste ninguna serie.</p>'}
    ${dia.testFinal ? '<p class="aviso-salud">Ahora: medí la cintura y sacá las fotos de frente y de costado.</p>' : ''}
    <p class="chico">Al tocar "Terminar" se tilda el entrenamiento en el checklist de hoy. Cena a las ${HORARIOS.cenaDiaDeEntreno}.</p>
    <div class="jugador-acciones">
      <button type="button" class="boton boton-primario boton-grande" data-accion="terminar-entreno">Terminar ✓</button>
    </div>`;
}

function dibujar({ pasoNuevo = false } = {}) {
  const jugador = document.getElementById('jugador');
  if (!jugador || !estado) return;
  const enfocado = document.activeElement?.closest?.('#jugador') ? document.activeElement.dataset.accion : null;
  const paso = pasoActual();
  const cuerpos = {
    serie: cuerpoSerie, test: cuerpoTest, tarea: cuerpoTarea, circuito: cuerpoCircuito, descanso: cuerpoDescanso, fin: cuerpoFin,
  };
  // Con el reloj andando, se esconde la imagen para que el número se vea grande
  const compacto = Boolean(estado.reloj && estado.reloj.detenido == null && paso.tipo !== 'descanso');
  jugador.innerHTML = `${barraJugador()}<div class="jugador-cuerpo ${compacto ? 'compacto' : ''}">${cuerpos[paso.tipo](paso)}</div>`;
  if (pasoNuevo) {
    jugador.querySelector('.jugador-cuerpo').scrollTop = 0;
    jugador.querySelector('.paso-titulo')?.focus({ preventScroll: true });
  } else if (enfocado) {
    jugador.querySelector(`[data-accion="${enfocado}"]`)?.focus({ preventScroll: true });
  }
}

// ---------------------------------------------------------------------
// Al abrir la app: seguir el entrenamiento si había uno abierto
// ---------------------------------------------------------------------

function limpiarViejos(fecha) {
  for (const tipo of ['sesion', 'cuello']) {
    const activo = E.entrenoActivo(tipo);
    if (activo && activo.fecha !== fecha) E.descartarActivo(tipo);
  }
}

export function retomarEntreno(fecha) {
  limpiarViejos(fecha);
  const activo = ['sesion', 'cuello'].map((tipo) => E.entrenoActivo(tipo)).find((a) => a?.abierto);
  if (activo) abrirJugador(activo);
}

// Cualquier toque en el reproductor "destraba" el sonido (lo pide el iPhone)
document.addEventListener('click', (evento) => {
  if (evento.target.closest?.('#jugador')) desbloquearSonido();
}, true);

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && estado) tic();
});

// Escribir el número a mano (sin redibujar, así no se cierra el teclado)
document.addEventListener('input', (evento) => {
  const campo = evento.target.closest?.('[data-campo="valor"]');
  if (!campo || !estado) return;
  const numero = parseInt(campo.value, 10);
  estado.borrador = { n: pasoActual().n, valor: Number.isFinite(numero) ? Math.max(0, Math.min(999, numero)) : 0 };
  guardar();
});

// ---------------------------------------------------------------------
// Lo que pasa cuando tocás algo (app.js llama a estas funciones).
// Si devuelve 'redibujar', app.js vuelve a dibujar la pestaña.
// ---------------------------------------------------------------------

function cambiarValor(diferencia) {
  const paso = pasoActual();
  estado.borrador = { n: paso.n, valor: Math.max(0, Math.min(999, valorInicial(paso) + diferencia)) };
  guardar();
  dibujar();
}

export const acciones = {
  'empezar-entreno'(_, hoy) {
    desbloquearSonido();
    const activo = E.entrenoActivo('sesion');
    abrirJugador(activo && activo.fecha === hoy ? activo : E.iniciarEntreno(hoy));
  },
  'seguir-entreno'() {
    desbloquearSonido();
    const activo = E.entrenoActivo('sesion');
    if (activo) abrirJugador(activo);
  },
  'empezar-de-nuevo'() {
    abrirHoja('¿Empezar de nuevo?', () => `
      <p>Se borra lo que anotaste hoy en este entrenamiento y arrancás desde el calentamiento.</p>
      <button type="button" class="boton boton-primario" data-accion="empezar-de-nuevo-si">Sí, empezar de nuevo</button>
      <button type="button" class="boton" data-accion="cerrar-hoja">No, dejarlo así</button>`);
  },
  'empezar-de-nuevo-si'(_, hoy) {
    cerrarHoja();
    desbloquearSonido();
    E.descartarActivo('sesion');
    abrirJugador(E.iniciarEntreno(hoy));
  },
  'empezar-cuello'(_, hoy) {
    cerrarHoja();
    desbloquearSonido();
    const activo = E.entrenoActivo('cuello');
    abrirJugador(activo && activo.fecha === hoy ? activo : E.iniciarEntreno(hoy, 'cuello'));
  },
  'paso-anterior'() {
    let i = estado.indice - 1;
    while (i > 0 && estado.pasos[i].tipo === 'descanso') i--;
    irAlPaso(i);
  },
  saltar() {
    desbloquearSonido();
    avanzar();
  },
  'mas-descanso'() {
    if (estado.reloj) estado.reloj.duracion += 15;
    marcas = new Set([...marcas].filter((m) => !m.startsWith('tic')));
    guardar();
    actualizarReloj();
  },
  'empezar-cuenta'() {
    desbloquearSonido();
    estado.reloj = { modo: 'atras', inicio: Date.now(), duracion: pasoActual().segundos, pausa: null };
    marcas = new Set();
    guardar();
    dibujar();
  },
  'pausar-reloj'() {
    const r = estado.reloj;
    if (!r) return;
    if (r.pausa == null) r.pausa = Date.now() - r.inicio;
    else {
      r.inicio = Date.now() - r.pausa;
      r.pausa = null;
    }
    guardar();
    dibujar();
  },
  'empezar-reloj'() {
    desbloquearSonido();
    const paso = pasoActual();
    let config = { minimo: null, limite: null };
    if (paso.tipo === 'serie') {
      const [minimo, maximo] = E.objetivo(paso.ejercicio, estado.versiones[paso.ejercicio], estado.fecha);
      config = { minimo: minimo < maximo ? minimo : null, limite: maximo };
    }
    estado.reloj = { modo: 'cronometro', inicio: Date.now() + 3000, pausa: null, detenido: null, ...config };
    estado.borrador = null;
    delete estado.resultados[paso.n];
    marcas = new Set();
    guardar();
    dibujar();
  },
  'parar-reloj'() {
    const r = estado.reloj;
    const paso = pasoActual();
    const t = Math.floor(segundosDelReloj(r));
    if (t < 0) estado.reloj = null; // todavía no había arrancado
    else {
      r.detenido = t;
      estado.borrador = { n: paso.n, valor: t };
    }
    guardar();
    dibujar();
  },
  'anotar-a-mano'() {
    const paso = pasoActual();
    estado.borrador = { n: paso.n, valor: valorInicial(paso) };
    guardar();
    dibujar();
  },
  'valor-mas'() {
    cambiarValor(1);
  },
  'valor-menos'() {
    cambiarValor(-1);
  },
  'guardar-valor'() {
    const paso = pasoActual();
    const valor = valorInicial(paso);
    if (paso.tipo === 'serie') E.guardarSerie(estado, paso, valor);
    else if (paso.tipo === 'test') {
      const test = TESTS.find((t) => t.id === paso.test);
      const modo = test.conModo ? (estado.modos?.[test.id] || E.testAnterior(test.id, estado.fecha)?.modo || 'piso') : null;
      E.guardarTest(estado.fecha, test.id, valor, modo);
      estado.resultados[paso.n] = valor;
    }
    avanzar();
  },
  'modo-test'({ modo }) {
    estado.modos = { ...(estado.modos || {}), [pasoActual().test]: modo };
    guardar();
    dibujar();
  },
  'cambiar-version'({ ejercicio }) {
    E.cambiarVersion(estado, ejercicio);
    dibujar();
  },
  'ver-ejercicio'({ ejercicio, version }, hoy) {
    abrirHoja(EJERCICIOS[ejercicio].nombre, () => htmlEjercicio(ejercicio, version || 'normal', hoy));
  },
  'ver-ejercicio-jugador'() {
    const paso = pasoActual();
    const id = paso.tipo === 'test' ? TESTS.find((t) => t.id === paso.test).ejercicio : paso.ejercicio;
    if (!id) return;
    const fecha = estado.fecha;
    abrirHoja(EJERCICIOS[id].nombre, () => htmlEjercicio(id, estado?.versiones[id] || 'normal', fecha));
  },
  'ver-sesion'({ sesion }, hoy) {
    abrirSesion(sesion, hoy);
  },
  'me-duele'() {
    dolorAbierto = { etapa: 'pregunta', nombre: nombreDelPaso(pasoActual()) };
    abrirHoja('Me duele', htmlDolor);
  },
  'dolor-respuesta'({ senal }) {
    if (!estado || !dolorAbierto) return;
    const conSenal = senal === 'si';
    const paso = pasoActual();
    E.registrarDolor(estado.fecha, dolorAbierto.nombre, conSenal);

    const ids = paso.tipo === 'serie' ? [paso.ejercicio] : [];
    const otros = [];
    if (conSenal) {
      E.antebrazosQueFaltan(estado).filter((id) => !ids.includes(id)).forEach((id) => {
        ids.push(id);
        otros.push(EJERCICIOS[id].nombre);
      });
    }
    const testsDeAntebrazos = TESTS.filter((t) => t.ejercicio && EJERCICIOS[t.ejercicio].antebrazos).map((t) => t.id);
    E.cortarPasos(estado, (p) => p.n === paso.n
      || (p.tipo === 'serie' && ids.includes(p.ejercicio))
      || (p.tipo === 'circuito' && paso.tipo === 'circuito' && p.nombre === paso.nombre)
      || (conSenal && p.tipo === 'test' && testsDeAntebrazos.includes(p.test)), ids);

    dolorAbierto = { etapa: 'listo', nombre: dolorAbierto.nombre, senal: conSenal, otros };
    irAlPaso(estado.indice);
    refrescarHoja();
  },
  'dolor-sigue'({ sigue }, hoy) {
    const { unaSemana } = E.responderAvisos(hoy, sigue === 'si');
    if (sigue === 'si') {
      abrirHoja('Sigue doliendo', () => `
        <p>El bloque de antebrazos queda en pausa las próximas 2 sesiones con antebrazos. El resto del entrenamiento se hace normal.</p>
        ${unaSemana
          ? '<p class="aviso-salud"><strong>Ya pasó una semana con dolor: contale a un adulto y andá al médico.</strong></p>'
          : `<p class="aviso-salud">${SENALES_DE_ALERTA.medico}</p>`}
        <button type="button" class="boton boton-primario" data-accion="cerrar-hoja">Entendido</button>`);
    }
    return 'redibujar';
  },
  'salir-jugador'() {
    const esCuello = estado?.tipo === 'cuello';
    abrirHoja('¿Salir?', () => `
      <p>Lo que anotaste ya quedó guardado.</p>
      <button type="button" class="boton boton-primario" data-accion="cerrar-hoja">Seguir ${esCuello ? 'con la rutina' : 'entrenando'}</button>
      <button type="button" class="boton" data-accion="pausar-y-salir">Salir y seguir más tarde</button>
      <button type="button" class="boton" data-accion="ir-al-fin">Terminar ahora</button>`);
  },
  'pausar-y-salir'() {
    cerrarHoja();
    cerrarJugador();
    return 'redibujar';
  },
  'ir-al-fin'() {
    cerrarHoja();
    irAlPaso(estado.pasos.length - 1);
  },
  'terminar-entreno'() {
    E.terminarEntreno(estado);
    cerrarJugador({ terminado: true });
    return 'redibujar';
  },
  'cambiar-sonido'() {
    cambiarSonido();
    dibujar();
  },
};
