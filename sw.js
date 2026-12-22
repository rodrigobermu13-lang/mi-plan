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

const VERSION = 'v16';
const CACHE = `mi-plan-${VERSION}`;

// Todos los archivos que forman la app
const ARCHIVOS = [
  './',
  'index.html',
  'guia.html',
  'css/estilos.css',
  'js/app.js',
  'js/avisos.js',
  'js/checklist.js',
  'js/compras.js',
  'js/datos.js',
  'js/dibujos.js',
  'js/ejercicios.js',
  'js/entrenar.js',
  'js/entrenos.js',
  'js/fotos.js',
  'js/fotos-lista.js',
  'js/fotos-reales.js',
  'js/hoy.js',
  'js/ingredientes.js',
  'js/medios.js',
  'js/menu.js',
  'js/otra-comida.js',
  'js/plan.js',
  'js/precios.js',
  'js/ajuste.js',
  'js/porciones.js',
  'js/cuerpo.js',
  'js/cantidades.js',
  'js/precios-lista.js',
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
  // Las fotos reales (esta lista la arma herramientas/fotos.mjs)
  // FOTOS-INICIO
  'fotos/receta-avena-banana.jpg',
  'fotos/receta-tostadas-huevo.jpg',
  'fotos/receta-licuado-completo.jpg',
  'fotos/receta-yogur-fruta-avena.jpg',
  'fotos/receta-fruta-yogur.jpg',
  'fotos/receta-tostada-queso-tomate.jpg',
  'fotos/receta-huevo-duro-fruta.jpg',
  'fotos/receta-licuado-fruta.jpg',
  'fotos/receta-pop-casero.jpg',
  'fotos/receta-helado-banana.jpg',
  'fotos/receta-manzana-air-fryer.jpg',
  'fotos/receta-snack-media-manana.jpg',
  'fotos/receta-milanesa.jpg',
  'fotos/receta-milanesa-napolitana.jpg',
  'fotos/receta-pure.jpg',
  'fotos/receta-papas-air-fryer.jpg',
  'fotos/receta-hamburguesa.jpg',
  'fotos/receta-pizza-casera.jpg',
  'fotos/receta-pizza-pan-arabe.jpg',
  'fotos/receta-bauru.jpg',
  'fotos/receta-pollo-horno.jpg',
  'fotos/receta-arroz-pollo.jpg',
  'fotos/receta-arroz-salteado.jpg',
  'fotos/receta-fideos-tuco.jpg',
  'fotos/receta-fideos-pollo.jpg',
  'fotos/receta-guiso-lentejas.jpg',
  'fotos/receta-omelette.jpg',
  'fotos/receta-tortilla-papa.jpg',
  'fotos/receta-pollo-plancha.jpg',
  'fotos/receta-ensalada-completa.jpg',
  'fotos/receta-panchos.jpg',
  'fotos/receta-kebab-pollo.jpg',
  'fotos/receta-burritos-churrasco.jpg',
  'fotos/receta-ensalada.jpg',
  'fotos/ejercicio-isometria-muneca.jpg',
  'fotos/ejercicio-curl-muneca.jpg',
  'fotos/ejercicio-curl-inverso.jpg',
  'fotos/ejercicio-remo-marco.jpg',
  'fotos/ejercicio-remo-mochila.jpg',
  'fotos/ejercicio-mochila-toalla.jpg',
  'fotos/ejercicio-ranita.jpg',
  'fotos/ejercicio-plancha-inclinada.jpg',
  'fotos/ejercicio-pseudo-plancha.jpg',
  'fotos/ejercicio-hollow.jpg',
  'fotos/ejercicio-pike.jpg',
  'fotos/ejercicio-diamante.jpg',
  'fotos/ejercicio-plancha-dedos.jpg',
  'fotos/ejercicio-zancada.jpg',
  'fotos/ejercicio-mochila-una-mano.jpg',
  'fotos/ejercicio-sentadilla-pausa.jpg',
  'fotos/ejercicio-pinza-botella.jpg',
  'fotos/ejercicio-puente.jpg',
  'fotos/ejercicio-talones.jpg',
  // FOTOS-FIN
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

// 4) Avisos: llegan desde GitHub (ver .github/workflows/avisos.yml)
self.addEventListener('push', (evento) => {
  let aviso = { titulo: 'Mi Plan', cuerpo: '', url: './' };
  try {
    aviso = { ...aviso, ...evento.data.json() };
  } catch {
    if (evento.data) aviso.cuerpo = evento.data.text();
  }
  evento.waitUntil(
    self.registration.showNotification(aviso.titulo, {
      body: aviso.cuerpo,
      icon: 'iconos/icono-192.png',
      badge: 'iconos/icono-192.png',
      tag: aviso.titulo,
      data: { url: aviso.url },
    }),
  );
});

// Al tocar el aviso se abre la app (o se trae al frente si ya estaba abierta)
self.addEventListener('notificationclick', (evento) => {
  evento.notification.close();
  const destino = new URL(evento.notification.data?.url || './', self.registration.scope).href;
  evento.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ventanas) => {
      const abierta = ventanas.find((v) => v.url.startsWith(self.registration.scope));
      if (abierta) return abierta.navigate(destino).then((v) => (v || abierta).focus()).catch(() => abierta.focus());
      return self.clients.openWindow(destino);
    }),
  );
});
