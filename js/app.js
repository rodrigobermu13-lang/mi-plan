// =====================================================================
// app.js — El "cerebro" de la pantalla
//
// - Dibuja cada pestaña (Hoy, Entrenar, Recetas, Progreso).
// - Registra el "service worker" (sw.js), que guarda la app en el
//   celular para que funcione sin internet.
// =====================================================================

import {
  FASES, FIN, HORARIOS, INICIO, SESIONES, TOTAL_DIAS, TOTAL_SEMANAS,
  colorDelDia, diaDelPlan, hoyLocal, sumarDias, textoAFecha, tituloDelDia,
} from './plan.js';

const VERSION_APP = '1';

const contenido = document.getElementById('contenido');
const avisoPrueba = document.getElementById('aviso-prueba');

// ---------------------------------------------------------------------
// ¿Qué día es hoy?
// Para probar otros días en la compu: agregá ?fecha=2027-01-18 al link.
// ---------------------------------------------------------------------

function fechaDePrueba() {
  const valor = new URLSearchParams(location.search).get('fecha');
  return valor && /^\d{4}-\d{2}-\d{2}$/.test(valor) ? valor : null;
}

function hoy() {
  return fechaDePrueba() || hoyLocal();
}

// ---------------------------------------------------------------------
// Textos de fechas en castellano
// ---------------------------------------------------------------------

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const DIAS_CORTOS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
  'septiembre', 'octubre', 'noviembre', 'diciembre'];

const mayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);

function fechaLarga(texto) {
  const f = textoAFecha(texto);
  return mayuscula(`${DIAS[f.getUTCDay()]} ${f.getUTCDate()} de ${MESES[f.getUTCMonth()]}`);
}

function fechaCorta(texto) {
  const f = textoAFecha(texto);
  return `${DIAS_CORTOS[f.getUTCDay()]} ${f.getUTCDate()}`;
}

// ---------------------------------------------------------------------
// Piezas que se repiten
// ---------------------------------------------------------------------

const ICONO_CALENDARIO =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2h2v2h6V2h2v2h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2zM5 9v11h14V9zm2 2h4v4H7z"/></svg>';

function letraDelDia(dia) {
  if (dia.sesion) return dia.sesion;
  if (dia.test) return 'T';
  return '–';
}

function descripcionDelDia(dia) {
  if (dia.test && dia.sesion) {
    return `Calentamiento de 4 min, los 4 tests y después la sesión A: ${SESIONES.A.tema.toLowerCase()}.`;
  }
  if (dia.testFinal) {
    return 'Calentamiento, los 4 tests, medida de cintura y fotos de frente y de costado.';
  }
  if (dia.test) {
    return 'Calentamiento y los 4 tests: ranita, plancha inclinada, flexiones máximas y mochila con la toalla.';
  }
  if (dia.sesion) {
    return `${SESIONES[dia.sesion].tema}. Arrancás con el calentamiento express de 4 minutos.`;
  }
  return dia.caminata ? 'Hoy no hay entrenamiento: salí a caminar a paso tranquilo.' : 'Hoy no hay entrenamiento: descansá.';
}

function tarjetaDelDia(dia, enlace) {
  const fase = FASES[dia.fase];
  return `
    <a class="tarjeta-video" href="${enlace}">
      <div class="miniatura" style="--color:${colorDelDia(dia)}">
        <span class="etiqueta">Semana ${dia.semana} · ${fase.nombre}</span>
        <span class="letra-grande">${letraDelDia(dia)}</span>
        <span class="insignia">${dia.entrena ? '18:00' : 'DESCANSO'}</span>
      </div>
      <div class="info">
        <h3>${tituloDelDia(dia)}</h3>
        <p>${descripcionDelDia(dia)}</p>
      </div>
    </a>`;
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

function esIPhone() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

function estaInstalada() {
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

let listaSinInternet = false;

function pie() {
  const estado = listaSinInternet
    ? '<span class="estado-offline listo">✓ Lista para usar sin internet</span>'
    : '<span class="estado-offline">Preparando el modo sin internet…</span>';
  return `<p class="pie">Mi Plan · versión ${VERSION_APP}<br>${estado}</p>`;
}

// ---------------------------------------------------------------------
// Pestaña HOY
// ---------------------------------------------------------------------

function pantallaHoy() {
  const fecha = hoy();
  const dia = diaDelPlan(fecha);
  let html = '';

  if (!dia.enPlan && dia.antesDelPlan) {
    html += `
      <section class="encabezado-dia">
        <h1 class="fecha-grande">${fechaLarga(fecha)}</h1>
        <p class="subtitulo">Tu plan arranca el ${fechaLarga(INICIO).toLowerCase()}.</p>
      </section>
      ${tarjetaInstalar()}
      <h2 class="titulo-seccion">Los primeros días</h2>
      ${filaProximosDias(INICIO, 7)}`;
  } else if (!dia.enPlan) {
    html += `
      <section class="encabezado-dia">
        <h1 class="fecha-grande">${fechaLarga(fecha)}</h1>
        <p class="subtitulo">Terminaste el plan el ${fechaLarga(FIN).toLowerCase()}. ¡Bien ahí!</p>
      </section>`;
  } else {
    html += `
      <section class="encabezado-dia">
        <h1 class="fecha-grande">${fechaLarga(fecha)}</h1>
        <p class="subtitulo">Día ${dia.numero} de ${TOTAL_DIAS} · Semana ${dia.semana} de ${TOTAL_SEMANAS}</p>
      </section>
      <h2 class="titulo-seccion">Te toca hoy</h2>
      ${tarjetaDelDia(dia, '#entrenar')}
      ${tarjetaInstalar()}
      <h2 class="titulo-seccion">Próximos días</h2>
      ${filaProximosDias(sumarDias(fecha, 1), 7) || '<p class="tarjeta">Hoy es el último día del plan.</p>'}
      <h2 class="titulo-seccion">Comidas y checklist</h2>
      <div class="proximamente">
        <strong>Llega en la Parte 2:</strong> las 4 comidas de hoy con foto, el checklist
        (agua, comidas, entrenamiento, cuello, pantallas, cama) y la racha de días cumplidos.
      </div>`;
  }

  if (dia.enPlan || dia.antesDelPlan) html += tarjetaRecordatorios();

  return html + pie();
}

// ---------------------------------------------------------------------
// Las otras pestañas (por ahora, adelanto de lo que viene)
// ---------------------------------------------------------------------

function pantallaEntrenar() {
  const dia = diaDelPlan(hoy());
  const tarjeta = dia.enPlan
    ? `<h2 class="titulo-seccion">Hoy</h2>${tarjetaDelDia(dia, '#entrenar')}`
    : '';
  return `
    <section class="encabezado-dia"><h1 class="fecha-grande">Entrenar</h1></section>
    ${tarjeta}
    <h2 class="titulo-seccion">Regla de seguridad</h2>
    <div class="tarjeta">
      <p><strong>Si un ejercicio da dolor punzante en la muñeca, el codo o el hombro, ese ejercicio se corta ese día.</strong></p>
      <p class="chico">Cansancio que se va al descansar es normal. Dolor punzante, no.</p>
    </div>
    <h2 class="titulo-seccion">Lo que viene</h2>
    <div class="proximamente">
      <strong>Llega en la Parte 3:</strong>
      <ul>
        <li>Calentamiento express de 4 minutos.</li>
        <li>Ejercicio por ejercicio, con foto, series, repeticiones y técnica.</li>
        <li>Temporizador de descanso y cronómetro.</li>
        <li>Los "pares" (una serie de cada uno y recién ahí descanso).</li>
        <li>Lo que hiciste hoy y lo que hiciste la vez anterior.</li>
        <li>El botón "Me duele".</li>
      </ul>
    </div>
    ${pie()}`;
}

function pantallaRecetas() {
  return `
    <section class="encabezado-dia"><h1 class="fecha-grande">Recetas</h1></section>
    <h2 class="titulo-seccion">Lo que viene</h2>
    <div class="proximamente">
      <strong>Llega en la Parte 4:</strong>
      <ul>
        <li>Tarjetas con foto, cantidades en tazas y cucharadas, y pasos numerados.</li>
        <li>Filtro "¿Qué tengo en casa?".</li>
        <li>Lista de compras de la semana, para ir tachando.</li>
      </ul>
    </div>
    ${pie()}`;
}

function pantallaProgreso() {
  return `
    <section class="encabezado-dia"><h1 class="fecha-grande">Progreso</h1></section>
    <h2 class="titulo-seccion">Días de test</h2>
    <div class="tarjeta">
      <ul class="lista-horarios">
        <li><span class="hora">20/12</span><span>Test inicial (con la sesión A)</span></li>
        <li><span class="hora">3/1</span><span>Test de las 2 semanas</span></li>
        <li><span class="hora">14/2</span><span>Test final, cintura y fotos</span></li>
      </ul>
    </div>
    <h2 class="titulo-seccion">Lo que viene</h2>
    <div class="proximamente">
      <strong>Llega en la Parte 5:</strong>
      <ul>
        <li>Anotar los tests, la cintura y las fotos.</li>
        <li>Un gráfico simple de cómo vas mejorando.</li>
        <li>Copia de seguridad de tus datos.</li>
      </ul>
    </div>
    ${pie()}`;
}

// ---------------------------------------------------------------------
// Cambiar de pestaña
// ---------------------------------------------------------------------

const PANTALLAS = {
  hoy: pantallaHoy,
  entrenar: pantallaEntrenar,
  recetas: pantallaRecetas,
  progreso: pantallaProgreso,
};

function pestanaActual() {
  const nombre = location.hash.replace('#', '');
  return PANTALLAS[nombre] ? nombre : 'hoy';
}

let ultimaPestana = null;

function mostrar() {
  const pestana = pestanaActual();
  contenido.innerHTML = PANTALLAS[pestana]();
  document.querySelectorAll('.pestana').forEach((boton) => {
    const activa = boton.dataset.pestana === pestana;
    boton.classList.toggle('activa', activa);
    if (activa) boton.setAttribute('aria-current', 'page');
    else boton.removeAttribute('aria-current');
  });
  if (pestana !== ultimaPestana) window.scrollTo(0, 0);
  ultimaPestana = pestana;
}

function mostrarAvisoDePrueba() {
  const fecha = fechaDePrueba();
  if (!fecha) return;
  avisoPrueba.hidden = false;
  avisoPrueba.innerHTML = `Modo prueba: estás viendo el ${fechaLarga(fecha).toLowerCase()}.
    <a href="${location.pathname}${location.hash}">Volver a hoy</a>`;
}

// ---------------------------------------------------------------------
// Service worker: guarda la app en el celular para usarla sin internet
// ---------------------------------------------------------------------

function marcarListaSinInternet() {
  listaSinInternet = true;
  document.querySelectorAll('.estado-offline').forEach((elemento) => {
    elemento.classList.add('listo');
    elemento.textContent = '✓ Lista para usar sin internet';
  });
}

async function registrarServiceWorker() {
  if (!('serviceWorker' in navigator)) return;

  let actualizacionPedida = false;
  const aviso = document.getElementById('aviso-version');

  function mostrarAvisoVersion(trabajadorNuevo) {
    aviso.hidden = false;
    document.getElementById('boton-actualizar').onclick = () => {
      actualizacionPedida = true;
      trabajadorNuevo.postMessage('actualizar');
    };
  }

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (actualizacionPedida) location.reload();
  });

  try {
    const registro = await navigator.serviceWorker.register('sw.js');

    if (registro.waiting && navigator.serviceWorker.controller) mostrarAvisoVersion(registro.waiting);

    registro.addEventListener('updatefound', () => {
      const nuevo = registro.installing;
      if (!nuevo) return;
      nuevo.addEventListener('statechange', () => {
        if (nuevo.state === 'installed' && navigator.serviceWorker.controller) mostrarAvisoVersion(nuevo);
      });
    });

    // Cada vez que volvés a la app, se fija si hay una versión nueva
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') registro.update().catch(() => {});
    });

    await navigator.serviceWorker.ready;
    marcarListaSinInternet();
  } catch (error) {
    console.warn('No se pudo preparar el modo sin internet:', error);
  }
}

// ---------------------------------------------------------------------
// Arranque
// ---------------------------------------------------------------------

let fechaMostrada = hoy();

window.addEventListener('hashchange', mostrar);

// Si la app queda abierta y pasa la medianoche, se actualiza sola
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && hoy() !== fechaMostrada) {
    fechaMostrada = hoy();
    mostrar();
  }
});

mostrarAvisoDePrueba();
mostrar();
registrarServiceWorker();

// Le pide al navegador que no borre los datos guardados de la app
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
