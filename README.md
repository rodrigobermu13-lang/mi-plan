# Mi Plan

📖 **Guía de uso:** abrí `guia.html` (en la app: abajo de todo, "Guía de uso").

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
| `js/recetario.js` | La pestaña Recetas: tarjetas, "¿Qué tengo en casa?" y lista de compras. También dibuja cada receta. |
| `js/progreso.js` | La pestaña Progreso: entrenamientos hechos, tests con gráfico, cintura, fotos y copia de seguridad. |
| `js/fotos.js` | Guarda las fotos en el celular (IndexedDB) y las achica a 1280 px. |
| `js/dibujos.js` | Dibujos simples hechos para la app: muñequito de palitos para cada ejercicio (2 posiciones que se turnan) y un plato para cada receta. No usan imágenes de nadie. |
| `js/medios.js` | Tu propia foto o video para cada ejercicio y receta (reemplaza al dibujo). |
| `js/avisos.js` | Activa los avisos en el iPhone y arma el código para GitHub. |
| `herramientas/enviar-aviso.mjs` | Lo corre GitHub para mandar cada aviso (no lo corrés vos). |
| `.github/workflows/avisos.yml` | Los horarios de los avisos (en UTC, Uruguay + 3 h). |
| `js/ingredientes.js` | Qué ingredientes necesita cada receta, para el filtro "¿Qué tengo en casa?". |
| `js/compras.js` | La lista de compras semanal tal cual el plan (los panchos, solo las semanas que hay). |
| `js/checklist.js` | Qué se tilda cada día, cuándo un día está cumplido y la racha. |
| `js/datos.js` | Guarda lo que marcás en el celular (localStorage). |
| `js/ejercicios.js` | Todos los ejercicios, las 3 sesiones, los tests, el calentamiento y el cuello, tal cual el plan. |
| `js/entrenos.js` | La lógica de los entrenamientos: los pasos de cada día, lo de la vez anterior, la versión "Más difícil" y la pausa por dolor. |
| `js/entrenar.js` | La pestaña Entrenar y el reproductor paso a paso (temporizador, cronómetro, "Me duele"). |
| `js/reloj.js` | Los pitidos y la pantalla siempre encendida durante el entrenamiento. |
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

## Datos que guarda la app (solo en el celular)

| Clave | Qué guarda |
| --- | --- |
| `mi-plan:dias:v1` | El checklist de cada día (comidas, agua, entrenamiento, cuello...). |
| `mi-plan:entrenos:v1` | Lo que hiciste en cada serie, por día y por ejercicio. |
| `mi-plan:tests:v1` | Los resultados de los tests. |
| `mi-plan:dolor:v1` | Los avisos de "Me duele" y la pausa del bloque de antebrazos. |
| `mi-plan:entreno-activo:v1` y `mi-plan:cuello-activo:v1` | El entrenamiento a medio hacer, para seguir si se cierra la app. |
| `mi-plan:ajustes:v1` | Si los pitidos están prendidos o apagados. |
| `mi-plan:en-casa:v1` | Los ingredientes que marcaste en "¿Qué tengo en casa?". |
| `mi-plan:compras:v1` | Lo que tachaste en la lista de compras de cada semana. |
| `mi-plan:cintura:v1` | Las medidas de cintura (centímetros por día). |

Las fotos no van en localStorage (pesan mucho): van a IndexedDB, en la base `mi-plan` (almacén `fotos-progreso`; el almacén `medios` queda para tus fotos y videos de ejercicios y recetas).

La **copia de seguridad** (Progreso → Copia de seguridad) es un archivo `.json` con todas las claves `mi-plan:*` y las fotos. Al recuperarla, reemplaza todo lo que hay y recarga la app.

## Cuando se cambia algo

1. Si cambian los horarios o el calendario en `js/plan.js`, volver a generar
   los recordatorios con `npm run recordatorios` (hace falta Node.js).
2. Subir el número de `VERSION` en `sw.js` (por ejemplo de `v8` a `v9`), para
   que el iPhone se entere de que hay una versión nueva. Si se agrega un archivo
   nuevo, sumarlo también a la lista `ARCHIVOS` de `sw.js`.

## Imágenes y créditos

- Los dibujos de ejercicios y platos están hechos con código para esta app (sin derechos de terceros).
- Los emojis son los del sistema del celular.
- Las fotos y videos que ponés vos quedan solo en tu celular.
- Si más adelante se suman fotos de bancos gratuitos (por ejemplo Pixabay), cada una va a llevar el nombre del autor y el link a la foto.

## Avisos (notificaciones)

1. En el iPhone, con la app abierta desde el ícono: Hoy → **Avisos en el celular** → **Activar avisos** → permitir.
2. Copiar el código y pegarlo en GitHub: Settings → Secrets and variables → Actions → New repository secret, con el nombre `AVISOS`.
3. Probar: Actions → Avisos → Run workflow.

GitHub Actions es gratis en repositorios públicos. Los horarios de GitHub pueden atrasarse unos minutos, por eso cada aviso sale 5 minutos antes. Si el repositorio pasa 60 días sin cambios, GitHub pausa los horarios: se reactivan desde la pestaña Actions.
