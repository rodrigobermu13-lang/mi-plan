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
| `js/otra-comida.js` | "Comí otra cosa" (guarda lo que comiste en vez de lo del plan) y "Preguntarle a Claude" (arma el mensaje para pegar en la app de Claude con la foto). |
| `js/recetas.js` | Todas las recetas, tal cual el plan. |
| `js/recetario.js` | La pestaña Recetas: tarjetas, "¿Qué tengo en casa?" y lista de compras. También dibuja cada receta. |
| `js/progreso.js` | La pestaña Progreso: cuerpo (peso, cintura, cuello y % de grasa), entrenamientos hechos, tests con gráfico, fotos y copia de seguridad. |
| `js/cuerpo.js` | Tus datos (solo en el celular), las medidas de cada semana, el % de grasa (método de la Marina de EE.UU.) y si vas al ritmo correcto. |
| `js/porciones.js` | Tu porción de cada receta en gramos, con calorías y proteína aproximadas, y el total de cada día (meta: 2.050 calorías y 135 g de proteína). |
| `js/cantidades.js` | Pasa lo que comés en la semana a cantidades de la lista de compras y calcula cuántos paquetes comprar (o combinaciones de paquetes). |
| `js/fotos.js` | Guarda las fotos en el celular (IndexedDB) y las achica a 1280 px. |
| `js/dibujos.js` | Dibujos simples hechos para la app: muñequito de palitos para cada ejercicio (2 posiciones que se turnan) y un plato para cada receta. No usan imágenes de nadie. |
| `js/medios.js` | Tu propia foto o video para cada ejercicio y receta (reemplaza a la foto o al dibujo). |
| `js/fotos-reales.js` | Muestra la foto real de Pixabay de cada receta y ejercicio, con el crédito del autor y el cartel "Foto de referencia". |
| `js/fotos-lista.js` | La lista de fotos reales (la arma sola `herramientas/fotos.mjs`). |
| `herramientas/fotos.mjs` | Busca y baja las fotos de Pixabay (necesita la clave gratis en `PIXABAY_KEY`). |
| `fotos/` | Las fotos reales y `CREDITOS.md` con el autor de cada una. |
| `js/avisos.js` | Activa los avisos en el iPhone y arma el código para GitHub. |
| `herramientas/enviar-aviso.mjs` | Lo corre GitHub para mandar cada aviso (no lo corrés vos). |
| `.github/workflows/avisos.yml` | Manda un aviso cuando lo dispara cron-job.org (o a mano, para probar). |
| `js/ingredientes.js` | Qué ingredientes necesita cada receta, para el filtro "¿Qué tengo en casa?". |
| `js/precios.js` | Los precios de la lista de compras: lo más barato de cada súper, las alternativas y el total de la semana. |
| `js/ajuste.js` | "Ajustar a mi presupuesto": cambia almuerzos o cenas de la semana por otros platos del plan más baratos hasta entrar en el presupuesto. |
| `js/precios-lista.js` | Los precios de Ta-Ta y El Clon (lo arma solo `herramientas/precios.mjs`). |
| `herramientas/precios.mjs` | Busca los precios en las páginas de Ta-Ta y El Clon. |
| `herramientas/precios-elegidos.json` | Qué producto se eligió para cada cosa de la lista, y sus alternativas. |
| `js/compras.js` | La lista de compras semanal tal cual el plan (los panchos, solo las semanas que hay). |
| `js/checklist.js` | Qué se tilda cada día, cuándo un día está cumplido y la racha. |
| `js/datos.js` | Guarda lo que marcás en el celular (localStorage). |
| `js/ejercicios.js` | Todos los ejercicios, las 3 sesiones, los tests, el calentamiento y el cuello, tal cual el plan. También los ejercicios sin material y las etapas: la semana 1 es solo con el cuerpo, la mochila y la toalla se suman el 27/12, y la botella y el marco el 4/1. |
| `js/entrenos.js` | La lógica de los entrenamientos: los pasos de cada día, lo de la vez anterior, los objetivos que suben solos (arrancan en el 60 % y suben cada vez que llegás al máximo), la versión "Más difícil" desde la semana 3 y la pausa por dolor. |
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
| `mi-plan:dias:v1` | El checklist de cada día (comidas, agua, entrenamiento, cuello...). En `cambios` va lo que comiste en vez de lo del plan, por ejemplo `{ "almuerzo": { "receta": "pizza-casera" } }` o `{ "cena": { "texto": "2 empanadas" } }`. |
| `mi-plan:entrenos:v1` | Lo que hiciste en cada serie, por día y por ejercicio. |
| `mi-plan:tests:v1` | Los resultados de los tests. |
| `mi-plan:dolor:v1` | Los avisos de "Me duele" y la pausa del bloque de antebrazos. |
| `mi-plan:entreno-activo:v1` y `mi-plan:cuello-activo:v1` | El entrenamiento a medio hacer, para seguir si se cierra la app. |
| `mi-plan:ajustes:v1` | Si los pitidos están prendidos o apagados. |
| `mi-plan:en-casa:v1` | Los ingredientes que marcaste en "¿Qué tengo en casa?". |
| `mi-plan:compras:v1` | Lo que tachaste en la lista de compras de cada semana. |
| `mi-plan:compras-ajustes:v1` | El presupuesto semanal (empieza en $ 3.000) y si el modo económico está prendido. |
| `mi-plan:menu-ajustes:v1` | Las comidas que "Ajustar a mi presupuesto" cambió por otro plato del plan (`{ fecha: { almuerzo: "receta+receta" } }`). |
| `mi-plan:despensa:v1` | Lo de despensa que marcaste como "Lo tengo" (no se suma al total). |
| `mi-plan:cintura:v1` | Las medidas de cintura de antes de la versión 15 (se siguen leyendo y se muestran junto con las nuevas). |
| `mi-plan:perfil:v1` | Tus datos para el % de grasa: sexo, edad y altura. Solo en el celular. |
| `mi-plan:cuerpo:v1` | Peso, cintura, cuello (y cadera) de cada día que te medís. |

Las fotos no van en localStorage (pesan mucho): van a IndexedDB, en la base `mi-plan` (almacén `fotos-progreso`; el almacén `medios` queda para tus fotos y videos de ejercicios y recetas).

La **copia de seguridad** (Progreso → Copia de seguridad) es un archivo `.json` con todas las claves `mi-plan:*` y las fotos. Al recuperarla, reemplaza todo lo que hay y recarga la app.

## Cuando se cambia algo

1. Si cambian los horarios o el calendario en `js/plan.js`, volver a generar
   los recordatorios con `npm run recordatorios` (hace falta Node.js).
2. Subir el número de `VERSION` en `sw.js` (por ejemplo de `v9` a `v10`), para
   que el iPhone se entere de que hay una versión nueva. Si se agrega un archivo
   nuevo, sumarlo también a la lista `ARCHIVOS` de `sw.js`.

## Imágenes y créditos

- Los dibujos de ejercicios y platos están hechos con código para esta app (sin derechos de terceros).
- Los emojis son los del sistema del celular.
- Las fotos y videos que ponés vos quedan solo en tu celular.
- Fotos reales: vienen de [Pixabay](https://pixabay.com/) con su [licencia de contenido](https://pixabay.com/service/license-summary/) (gratis, también para uso comercial). Cada foto muestra el nombre del autor y el link, y la lista completa está en `fotos/CREDITOS.md`.
- Si para un ejercicio no hay foto exacta, se usa la más parecida con el cartel "Foto de referencia".
- Orden de cada imagen: tu foto o video → la foto real → el dibujo.

### Cómo se bajan las fotos reales

1. Sacar la clave gratis de Pixabay y cargarla como variable `PIXABAY_KEY` en la
   configuración del entorno de Claude Code (nunca en el código ni en el chat).
2. `NODE_USE_ENV_PROXY=1 node herramientas/fotos.mjs buscar` baja candidatas a
   `.fotos-trabajo/` (no se sube) y arma `.fotos-trabajo/hoja.html` para mirarlas.
3. Anotar las elegidas en `herramientas/fotos-elegidas.json`
   (`{ "receta:pure": { "id": 12345, "referencia": false } }`). Revisar cada una:
   que sea foto (no generada con IA), sin marcas visibles, y que se parezca a la receta.
4. `NODE_USE_ENV_PROXY=1 node herramientas/fotos.mjs elegir` baja las elegidas a
   `fotos/`, arma `js/fotos-lista.js`, la lista de `sw.js` y `fotos/CREDITOS.md`.
5. Subir `VERSION` en `sw.js` y `VERSION_APP` en `js/app.js`.

### Cómo se actualizan los precios

Los precios salen de las páginas web de Ta-Ta (www.tata.com.uy) y El Clon
(www.elclon.com.uy); en Claude Code tienen que estar permitidas en la red del entorno.
El Clon no vende frescos (carne, lácteos, verdura, fruta): de ahí sale solo el almacén.

1. `NODE_USE_ENV_PROXY=1 npm run precios` vuelve a buscar el precio de hoy de cada
   producto elegido y arma `js/precios-lista.js` (con la fecha de los precios).
   Si un producto ya no aparece, lo avisa al final: hay que elegir otro.
2. Para elegir otros productos: `NODE_USE_ENV_PROXY=1 node herramientas/precios.mjs buscar`
   guarda todo lo que encuentra en `herramientas/precios-candidatos.json` (no se sube).
   Anotar el elegido en `herramientas/precios-elegidos.json`: `super` (`tata` o `clon`),
   `id`, `buscar` (el nombre exacto, para volver a encontrarlo), `unidades` (cuántos
   paquetes o kilos por semana), `rol` (`base` = lo que pide el plan, `alternativa`)
   y `nota`. `despensa: true` es lo que dura varias semanas; `opcional: true` no se suma al total.
3. En Ta-Ta, lo que se vende por kilo trae el precio del paquete y el de lista por kilo:
   la herramienta pasa el de lista a precio del paquete. Evitar los productos por kilo
   donde los dos precios no cierran (por ejemplo, pollo de 2,6 kg a $ 219).
4. Subir `VERSION` en `sw.js` y `VERSION_APP` en `js/app.js`.

## Avisos (notificaciones)

1. En el iPhone, con la app abierta desde el ícono: Hoy → **Avisos en el celular** → **Activar avisos** → permitir.
2. Copiar el código y pegarlo en GitHub: Settings → Secrets and variables → Actions → New repository secret, con el nombre `AVISOS`.
3. Probar: Actions → Avisos → Run workflow.
4. Que salgan a la hora: cron-job.org (abajo).

GitHub Actions es gratis en repositorios públicos.

### Avisos a horario con cron-job.org

Los horarios propios de GitHub (`schedule`) llegaban 4 a 7 horas tarde, así que
ahora los dispara cron-job.org (gratis) a la hora exacta: llama a la API de
GitHub y el aviso sale en un minuto, más o menos.

1. **La llave de GitHub** (una sola vez): github.com → foto → Settings →
   Developer settings → Personal access tokens → **Fine-grained tokens** →
   Generate new token. Nombre: `cron-job avisos`. Vencimiento: después del
   14/2. Repository access: **Only select repositories** → `mi-plan`.
   Permissions → Repository permissions → **Actions: Read and write**.
   Copiar la llave (empieza con `github_pat_`): no se vuelve a mostrar.
2. **cron-job.org**: crear cuenta. En Settings, la zona horaria
   `America/Montevideo`.
3. **Un cronjob por aviso** (Create cronjob):
   - URL: `https://api.github.com/repos/rodrigobermu13-lang/mi-plan/actions/workflows/avisos.yml/dispatches`
   - Execution schedule: todos los días a la hora de la tabla.
   - Advanced → Request method: **POST**.
   - Headers: `Authorization` = `Bearer` + espacio + la llave;
     `Accept` = `application/vnd.github+json`;
     `X-GitHub-Api-Version` = `2022-11-28`;
     `Content-Type` = `application/json`.
   - Request body: `{"ref":"main","inputs":{"aviso":"desayuno"}}` (cambiando el aviso).
   - GitHub responde **204** si salió bien.

| Hora (Uruguay) | aviso |
| --- | --- |
| 05:25 | `desayuno` |
| 12:25 | `almuerzo` |
| 16:25 | `merienda` |
| 17:55 | `entrenamiento` |
| 18:55 | `cena-descanso` |
| 19:45 | `cena-entreno` |
| 19:55 | `cuello` |
| 20:25 | `dormir` |

Se cargan todos los días: los que no corresponden (entrenar o la cena de
entreno en un día de descanso, y al revés) no mandan nada. La llave solo
puede disparar las Actions de este repositorio: no la compartas igual.
