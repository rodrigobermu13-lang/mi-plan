// =====================================================================
// app.js — El "cerebro" de la pantalla
//
// - Cambia de pestaña (Hoy, Entrenar, Recetas, Progreso).
// - Escucha los toques en los botones y avisa a cada pantalla.
// - Registra el "service worker" (sw.js), que guarda la app en el
//   celular para que funcione sin internet.
// =====================================================================

import { diaDelPlan, hoyLocal } from './plan.js';
import { acciones as accionesHoy, pantallaHoy, tarjetaDelDia } from './hoy.js';
import { fechaLarga, refrescarHoja } from './util.js';

const VERSION_APP = '2';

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
// Pie de página (versión y estado del modo sin internet)
// ---------------------------------------------------------------------

let listaSinInternet = false;

function pie() {
  const estado = listaSinInternet
    ? '<span class="estado-offline listo">✓ Lista para usar sin internet</span>'
    : '<span class="estado-offline">Preparando el modo sin internet…</span>';
  return `<p class="pie">Mi Plan · versión ${VERSION_APP}<br>${estado}</p>`;
}

// ---------------------------------------------------------------------
// Las otras pestañas (por ahora, adelanto de lo que viene)
// ---------------------------------------------------------------------

function pantallaEntrenar() {
  const dia = diaDelPlan(hoy());
  const tarjeta = dia.enPlan ? `<h2 class="titulo-seccion">Hoy</h2>${tarjetaDelDia(dia, '#entrenar')}` : '';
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
    </div>`;
}

function pantallaRecetas() {
  return `
    <section class="encabezado-dia"><h1 class="fecha-grande">Recetas</h1></section>
    <div class="tarjeta">
      <p>Mientras tanto, las recetas de cada comida ya se ven en <a href="#hoy">Hoy</a>: tocá cualquier comida.</p>
    </div>
    <h2 class="titulo-seccion">Lo que viene</h2>
    <div class="proximamente">
      <strong>Llega en la Parte 4:</strong>
      <ul>
        <li>Todas las recetas, con foto, cantidades en tazas y cucharadas, y pasos numerados.</li>
        <li>Filtro "¿Qué tengo en casa?".</li>
        <li>Lista de compras de la semana, para ir tachando.</li>
      </ul>
    </div>`;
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
    </div>`;
}

// ---------------------------------------------------------------------
// Cambiar de pestaña
// ---------------------------------------------------------------------

const PANTALLAS = {
  hoy: () => pantallaHoy(hoy()),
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
  contenido.innerHTML = PANTALLAS[pestana]() + pie();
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
// Toques en los botones
// Cada botón tiene data-accion="..." y, si hace falta, data-fecha, etc.
// ---------------------------------------------------------------------

const ACCIONES = { ...accionesHoy };
const ACCIONES_QUE_GUARDAN = ['marcar', 'agua-mas', 'agua-menos'];

document.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-accion]');
  if (!boton || boton.disabled) return;
  const accion = ACCIONES[boton.dataset.accion];
  if (!accion) return;
  evento.preventDefault();

  accion({ ...boton.dataset }, hoy());

  if (ACCIONES_QUE_GUARDAN.includes(boton.dataset.accion)) {
    // Después de redibujar, el foco vuelve al mismo botón
    const selector = `[data-accion="${boton.dataset.accion}"][data-fecha="${boton.dataset.fecha}"]` +
      (boton.dataset.item ? `[data-item="${boton.dataset.item}"]` : '');
    const estabaEnLaHoja = Boolean(boton.closest('#hoja'));
    mostrar();
    refrescarHoja();
    const lugar = estabaEnLaHoja ? document.getElementById('hoja') : contenido;
    lugar?.querySelector(selector)?.focus({ preventScroll: true });
  }
});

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
