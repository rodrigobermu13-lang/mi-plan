// =====================================================================
// avisos.js — Activar los avisos (notificaciones) en el iPhone
//
// Cómo funciona, gratis:
//   1. Acá se crea un par de claves y el iPhone da su "dirección" de avisos.
//   2. Todo eso queda en un código que copiás y pegás en GitHub como
//      secreto (AVISOS). El código no se manda a ningún lado desde la app.
//   3. GitHub Actions corre .github/workflows/avisos.yml en cada horario
//      y le manda el aviso al iPhone.
//
// En iPhone solo anda con iOS 16.4 o más nuevo y con la app agregada a la
// pantalla de inicio (abierta desde el ícono).
// =====================================================================

import { cajon } from './datos.js';

const estadoGuardado = cajon('mi-plan:avisos:v1', { activados: null });

let codigo = ''; // solo en memoria: tiene la clave privada
let mensaje = '';
let ocupado = false;
let avisar = () => {};

export function alCambiarAvisos(funcion) {
  avisar = funcion;
}

const esIPhone = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
const estaInstalada = () => navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
const sePuede = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

const aBase64Url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

async function crearCodigo() {
  const par = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']);
  const publica = await crypto.subtle.exportKey('raw', par.publicKey);
  const privada = (await crypto.subtle.exportKey('jwk', par.privateKey)).d;

  const registro = await navigator.serviceWorker.ready;
  const anterior = await registro.pushManager.getSubscription();
  if (anterior) await anterior.unsubscribe();
  const suscripcion = await registro.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publica });

  const sujeto = new URL('./', location.href).href;
  return JSON.stringify({ sujeto, clavePublica: aBase64Url(publica), clavePrivada: privada, suscripcion: suscripcion.toJSON() });
}

function pasosDeGitHub() {
  return `
    <ol class="pasos-github">
      <li>Tocá <strong>Copiar código</strong>.</li>
      <li>En Safari, entrá a <strong>github.com/rodrigobermu13-lang/mi-plan</strong> (con tu cuenta).</li>
      <li>Tocá <strong>Settings</strong> → <strong>Secrets and variables</strong> → <strong>Actions</strong>.</li>
      <li>Tocá <strong>New repository secret</strong>. En <em>Name</em> escribí <code>AVISOS</code> y en <em>Secret</em> pegá el código. Tocá <strong>Add secret</strong>. (Si ya existía, tocá el lápiz de AVISOS y reemplazalo.)</li>
      <li>Para probar: pestaña <strong>Actions</strong> → <strong>Avisos</strong> → <strong>Run workflow</strong> → <strong>Run workflow</strong>. En 1 o 2 minutos te llega "Aviso de prueba".</li>
    </ol>`;
}

export function tarjetaAvisos() {
  let contenido;
  if (!sePuede()) {
    contenido = esIPhone() && !estaInstalada()
      ? '<p>Para recibir avisos, primero agregá la app a la pantalla de inicio (mirá "Instalala en tu iPhone") y abrila desde el ícono. Necesita iOS 16.4 o más nuevo.</p>'
      : '<p>Este navegador no permite avisos. Usá los recordatorios del calendario de arriba.</p>';
  } else if (Notification.permission === 'denied') {
    contenido = '<p>Los avisos están bloqueados. Para permitirlos: <strong>Ajustes</strong> del iPhone → <strong>Notificaciones</strong> → <strong>Mi Plan</strong> → <strong>Permitir notificaciones</strong>. Después volvé acá.</p>';
  } else if (codigo) {
    contenido = `
      <p><strong>✓ Listo en el celular.</strong> Falta un paso en GitHub (una sola vez):</p>
      ${pasosDeGitHub()}
      <label class="visualmente-oculto" for="codigo-avisos">Código para GitHub</label>
      <textarea id="codigo-avisos" class="codigo" readonly rows="3">${codigo.replace(/</g, '&lt;')}</textarea>
      <button type="button" class="boton boton-primario" data-accion="copiar-codigo-avisos">📋 Copiar código</button>
      <p class="chico">El código es privado: no lo mandes por chat ni lo publiques. Solo va en el secreto de GitHub.</p>`;
  } else {
    const ya = estadoGuardado.leer().activados;
    contenido = `
      <p>Te llegan avisos en el iPhone a la hora de cada comida, de entrenar, del cuello y de dormir. Son gratis: los manda GitHub cuando cron-job.org le avisa la hora (está explicado en el README).</p>
      <p class="chico">Los recordatorios del calendario siguen siendo el respaldo más seguro: suenan aunque no haya internet.</p>
      ${ya ? `<p class="chico">Ya los activaste el ${ya.slice(8, 10)}/${ya.slice(5, 7)}. Si dejaron de llegar, tocá el botón para sacar un código nuevo.</p>` : ''}
      <button type="button" class="boton boton-primario" data-accion="activar-avisos" ${ocupado ? 'disabled' : ''}>🔔 ${ya ? 'Sacar un código nuevo' : 'Activar avisos'}</button>`;
  }
  return `
    <h2 class="titulo-seccion">Avisos en el celular</h2>
    <div class="tarjeta tarjeta-avisos">
      ${contenido}
      <p class="chico" role="status">${mensaje}</p>
    </div>`;
}

export const acciones = {
  'activar-avisos'() {
    if (ocupado) return;
    ocupado = true;
    mensaje = 'Preparando…';
    // El permiso se pide enseguida (el iPhone lo exige así, justo después del toque)
    Notification.requestPermission()
      .then((permiso) => {
        if (permiso !== 'granted') throw Object.assign(new Error('sin permiso'), { sinPermiso: true });
        return crearCodigo();
      })
      .then((nuevo) => {
        codigo = nuevo;
        mensaje = '';
        estadoGuardado.guardar({ activados: new Date().toISOString().slice(0, 10) });
      })
      .catch((error) => {
        console.warn(error);
        mensaje = error.sinPermiso
          ? 'No diste permiso para los avisos. Si te arrepentís, tocá de nuevo el botón.'
          : 'No se pudieron activar los avisos. Fijate de abrir la app desde el ícono de la pantalla de inicio.';
      })
      .finally(() => {
        ocupado = false;
        avisar();
      });
    avisar();
  },

  'copiar-codigo-avisos'() {
    const texto = document.getElementById('codigo-avisos');
    const listo = () => { mensaje = '✓ Código copiado. Ahora pegalo en GitHub.'; avisar(); };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(codigo).then(listo).catch(() => { texto.select(); document.execCommand('copy'); listo(); });
    } else {
      texto.select();
      document.execCommand('copy');
      listo();
    }
  },
};
