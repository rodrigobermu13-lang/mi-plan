# Mi Plan

App web instalable (PWA) para seguir mi plan de alimentación y entrenamiento,
del 20 de diciembre de 2026 al 14 de febrero de 2027.

- Funciona sin internet una vez instalada.
- Mis datos se guardan solo en mi iPhone (no hay cuentas ni login).
- 100 % gratis: está publicada con GitHub Pages.

## Qué hay en cada archivo

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | La página: la barra de arriba, el lugar del contenido y la barra de pestañas de abajo. |
| `css/estilos.css` | Cómo se ve: colores, tamaños, tarjetas y botones. |
| `js/app.js` | Cambia de pestaña, escucha los botones y prepara el modo sin internet. |
| `js/plan.js` | El calendario del plan: qué toca cada día y los horarios. |
| `js/hoy.js` | La pestaña Hoy: sesión, comidas, checklist, racha y recordatorios. |
| `js/menu.js` | Qué se come cada día (la agenda y cómo se repite desde el 4 de enero). |
| `js/recetas.js` | Todas las recetas, tal cual el plan. |
| `js/checklist.js` | Qué se tilda cada día, cuándo un día está cumplido y la racha. |
| `js/datos.js` | Guarda lo que marcás en el celular (localStorage). |
| `js/ejercicios.js` | Los ejercicios (por ahora, la rutina de cuello y columna). |
| `js/util.js` | Fechas en castellano y la hoja que sube desde abajo. |
| `sw.js` | El "service worker": guarda la app en el celular para usarla sin internet. |
| `manifest.webmanifest` | El nombre y el ícono que usa el iPhone al instalarla. |
| `recordatorios.ics` | El archivo de recordatorios para el calendario del iPhone. |
| `herramientas/generar-ics.mjs` | El programita que arma `recordatorios.ics` a partir de `js/plan.js`. |
| `iconos/` | El ícono de la app en distintos tamaños (`icono.svg` es el original). |
| `.nojekyll` | Le avisa a GitHub Pages que publique los archivos tal cual. |

## Probar otro día

Agregá `?fecha=AAAA-MM-DD` al link, por ejemplo `?fecha=2027-01-18`,
para ver cómo se ve la app ese día. Aparece un aviso amarillo de "modo prueba".

## Cuando se cambia algo

1. Si cambian los horarios o el calendario en `js/plan.js`, volver a generar
   los recordatorios con `npm run recordatorios` (hace falta Node.js).
2. Subir el número de `VERSION` en `sw.js` (por ejemplo de `v1` a `v2`), para
   que el iPhone se entere de que hay una versión nueva.
