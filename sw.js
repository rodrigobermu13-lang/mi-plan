// =====================================================================
// sw.js — El "service worker"
//
// Es un ayudante que el navegador deja corriendo aparte de la página.
// La primera vez que abrís la app, guarda todos los archivos en el
// celular. Después, si no hay internet, los sirve desde ahí.
//
// IMPORTANTE: cada vez que se cambia algún archivo de la app, hay que
// subir el número de VERSION. Así el iPhone se entera de que hay una
// versión nueva y te muestra el botón "Actualizar".
// =====================================================================

const VERSION = 'v6';
const CACHE = `mi-plan-${VERSION}`;

// Todos los archivos que forman la app
const ARCHIVOS = [
  './',
  'index.html',
  'css/estilos.css',
  'js/app.js',
  'js/checklist.js',
  'js/compras.js',
  'js/datos.js',
  'js/dibujos.js',
  'js/ejercicios.js',
  'js/entrenar.js',
  'js/entrenos.js',
  'js/fotos.js',
  'js/hoy.js',
  'js/ingredientes.js',
  'js/medios.js',
  'js/menu.js',
  'js/plan.js',
  'js/progreso.js',
  'js/recetario.js',
  'js/recetas.js',
  'js/reloj.js',
  'js/util.js',
  'manifest.webmanifest',
  'recordatorios.ics',
  'iconos/apple-touch-icon.png',
  'iconos/icono-192.png',
  'iconos/icono-512.png',
];

// 1) Instalación: guardar todo (pidiendo siempre la versión más nueva)
self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(CACHE).then((cache) =>
      cache.addAll(ARCHIVOS.map((archivo) => new Request(archivo, { cache: 'reload' }))),
    ),
  );
});

// 2) Activación: borrar lo guardado de versiones viejas
self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((nombres) =>
        Promise.all(
          nombres
            .filter((nombre) => nombre.startsWith('mi-plan-') && nombre !== CACHE)
            .map((nombre) => caches.delete(nombre)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

// Cuando tocás "Actualizar", la versión nueva toma el control
self.addEventListener('message', (evento) => {
  if (evento.data === 'actualizar') self.skipWaiting();
});

// 3) Cada vez que la app pide un archivo: primero lo busca en el celular
self.addEventListener('fetch', (evento) => {
  const pedido = evento.request;
  if (pedido.method !== 'GET') return;

  const url = new URL(pedido.url);
  if (url.origin !== self.location.origin) return;

  // Abrir la app (la página principal), aunque tenga ?fecha=... en el link
  const esPaginaPrincipal =
    pedido.mode === 'navigate' && (url.pathname.endsWith('/') || url.pathname.endsWith('/index.html'));

  if (esPaginaPrincipal) {
    evento.respondWith(caches.match('index.html').then((guardado) => guardado || fetch(pedido)));
    return;
  }

  evento.respondWith(
    caches.match(pedido, { ignoreSearch: true }).then((guardado) => guardado || fetch(pedido)),
  );
});
