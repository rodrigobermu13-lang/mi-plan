// =====================================================================
// herramientas/fotos.mjs — Baja las fotos reales de Pixabay
//
// Necesita la clave gratis de Pixabay en la variable PIXABAY_KEY
// (se carga en la configuración del entorno, nunca en el código ni en el chat).
//
// Paso 1 — buscar candidatas (se bajan a la carpeta .fotos-trabajo, que no se sube):
//   NODE_USE_ENV_PROXY=1 node herramientas/fotos.mjs buscar            (todas)
//   NODE_USE_ENV_PROXY=1 node herramientas/fotos.mjs buscar receta:pure  (una sola)
// Después se mira .fotos-trabajo/hoja.html y se anotan las elegidas en
// herramientas/fotos-elegidas.json:  { "receta:pure": { "id": 12345, "referencia": false } }
//
// Paso 2 — bajar las elegidas a la app:
//   NODE_USE_ENV_PROXY=1 node herramientas/fotos.mjs elegir
// Esto llena la carpeta fotos/, el archivo js/fotos-lista.js, la lista del
// sw.js (para que anden sin internet) y fotos/CREDITOS.md.
//
// Licencia de Pixabay (https://pixabay.com/service/license-summary/): uso
// gratis, también comercial, sin pedir permiso. No se puede vender la foto
// sola sin cambios. El crédito no es obligatorio, pero lo ponemos igual.
// Las fotos se bajan (Pixabay no deja usarlas enlazadas desde su servidor),
// así que además funcionan sin internet.
// =====================================================================

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const TRABAJO = join(RAIZ, '.fotos-trabajo');
const ELEGIDAS = join(RAIZ, 'herramientas', 'fotos-elegidas.json');

// Qué buscar para cada receta y ejercicio (en inglés, que encuentra más).
// Si la primera búsqueda trae poco, se prueban las siguientes.
// "referencia: true" = no hay foto exacta; se muestra el cartel "Foto de referencia".
export const BUSQUEDAS = {
  'receta:avena-banana': ['oatmeal banana', 'porridge banana bowl'],
  'receta:tostadas-huevo': ['toast fried egg', 'egg on toast'],
  'receta:licuado-completo': ['banana smoothie', 'banana milkshake'],
  'receta:yogur-fruta-avena': ['yogurt strawberries oats', 'yogurt granola fruit'],
  'receta:fruta-yogur': ['yogurt fruit bowl', 'fruit yogurt'],
  'receta:tostada-queso-tomate': ['toast cheese tomato', 'bruschetta cheese tomato'],
  'receta:huevo-duro-fruta': ['boiled egg', 'hard boiled eggs fruit', 'boiled egg apple', 'egg and banana breakfast'],
  'receta:licuado-fruta': ['fruit smoothie', 'strawberry smoothie'],
  'receta:pop-casero': ['popcorn bowl', 'popcorn'],
  'receta:helado-banana': ['banana ice cream', 'nice cream banana', 'frozen banana', 'banana sorbet', 'vegan ice cream'],
  'receta:manzana-air-fryer': ['baked apple cinnamon', 'apple slices cinnamon'],
  'receta:snack-media-manana': ['fresh fruit', 'pear fruit'],
  'receta:milanesa': ['schnitzel', 'breaded chicken cutlet'],
  'receta:milanesa-napolitana': ['chicken parmigiana', 'schnitzel cheese tomato'],
  'receta:pure': ['mashed potatoes', 'potato puree'],
  'receta:papas-air-fryer': ['potato wedges', 'roasted potatoes'],
  'receta:hamburguesa': ['homemade burger', 'hamburger'],
  'receta:pizza-casera': ['homemade pizza', 'pizza margherita'],
  'receta:pizza-pan-arabe': ['pita pizza', 'flatbread pizza', 'pita bread', 'tortilla pizza', 'mini pizza'],
  'receta:bauru': ['ham cheese sandwich', 'grilled cheese sandwich'],
  'receta:pollo-horno': ['roast chicken potatoes', 'baked chicken vegetables'],
  'receta:arroz-pollo': ['chicken rice', 'rice with chicken'],
  'receta:arroz-salteado': ['fried rice egg', 'fried rice vegetables'],
  'receta:fideos-tuco': ['spaghetti bolognese', 'pasta meat sauce'],
  'receta:fideos-pollo': ['pasta chicken vegetables', 'chicken pasta'],
  'receta:guiso-lentejas': ['lentil stew', 'lentil soup'],
  'receta:omelette': ['omelette', 'cheese omelette'],
  'receta:tortilla-papa': ['spanish tortilla', 'potato omelette'],
  'receta:pollo-plancha': ['grilled chicken breast', 'grilled chicken'],
  'receta:ensalada-completa': ['rice salad egg', 'salad boiled egg corn'],
  'receta:panchos': ['hot dog', 'hot dogs', 'hotdog', 'sausage bun', 'hot dog bread'],
  'receta:kebab-pollo': ['chicken wrap', 'chicken kebab wrap'],
  'receta:burritos-churrasco': ['beef burrito', 'burrito'],
  'receta:ensalada': ['green salad', 'lettuce tomato salad'],

  'ejercicio:isometria-muneca': { busquedas: ['wrist stretch', 'wrist exercise', 'wrist pain', 'hand stretch'], referencia: true },
  'ejercicio:curl-muneca': ['wrist curl', 'forearm workout', 'forearm', 'dumbbell hand', 'holding dumbbell'],
  'ejercicio:curl-inverso': ['reverse wrist curl', 'forearm dumbbell', 'forearm', 'dumbbell hand', 'holding dumbbell'],
  'ejercicio:remo-marco': { busquedas: ['inverted row', 'bodyweight row', 'australian pull up', 'trx row', 'calisthenics row'], referencia: true },
  'ejercicio:remo-mochila': ['bent over row', 'dumbbell row'],
  'ejercicio:mochila-toalla': ['towel grip', 'grip training', 'towel hang', 'grip strength'],
  'ejercicio:ranita': { busquedas: ['crow pose', 'frog stand yoga'], referencia: true },
  'ejercicio:plancha-inclinada': ['planche lean', 'plank exercise'],
  'ejercicio:pseudo-plancha': ['push up', 'push-up exercise'],
  'ejercicio:hollow': ['hollow body hold', 'hollow body', 'boat pose', 'navasana', 'abs workout floor'],
  'ejercicio:pike': ['pike push up', 'pike pose', 'downward dog', 'downward facing dog'],
  'ejercicio:diamante': ['diamond push up', 'close grip push up', 'push up', 'pushups man'],
  'ejercicio:plancha-dedos': ['fingertip push up', 'knee push up', 'push up knees', 'plank knees'],
  'ejercicio:zancada': ['reverse lunge', 'lunge exercise'],
  'ejercicio:mochila-una-mano': ['suitcase carry', 'backpack one hand', 'farmers walk', 'carrying bag', 'kettlebell carry'],
  'ejercicio:sentadilla-pausa': ['bodyweight squat', 'squat exercise', 'air squat', 'squat woman', 'squat barefoot'],
  'ejercicio:pinza-botella': { busquedas: ['pinch grip', 'hand holding water bottle'], referencia: true },
  'ejercicio:puente': ['glute bridge', 'hip bridge exercise'],
  'ejercicio:talones': ['calf raise', 'standing on toes', 'tiptoe', 'tip toes feet', 'calf muscle'],
};

const POR_BUSQUEDA = 10;

function clave() {
  const valor = process.env.PIXABAY_KEY;
  if (!valor) {
    console.error('Falta PIXABAY_KEY. Cargala en la configuración del entorno y abrí una sesión nueva.');
    process.exit(1);
  }
  return valor;
}

const esperar = (ms) => new Promise((listo) => setTimeout(listo, ms));

async function pixabay(parametros) {
  const url = new URL('https://pixabay.com/api/');
  url.searchParams.set('key', clave());
  url.searchParams.set('image_type', 'photo');
  url.searchParams.set('safesearch', 'true');
  url.searchParams.set('lang', 'en');
  for (const [nombre, valor] of Object.entries(parametros)) url.searchParams.set(nombre, String(valor));
  for (let intento = 1; ; intento++) {
    const respuesta = await fetch(url);
    if (respuesta.status === 429 && intento < 4) { await esperar(30_000); continue; }
    if (!respuesta.ok) {
      // Nunca mostramos la dirección completa: lleva la clave adentro
      throw new Error(`Pixabay respondió ${respuesta.status}: ${(await respuesta.text()).slice(0, 200)}`);
    }
    await esperar(700); // Pixabay permite 100 pedidos por minuto
    return respuesta.json();
  }
}

async function bajar(url, destino) {
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error(`No se pudo bajar la foto (${respuesta.status})`);
  await mkdir(dirname(destino), { recursive: true });
  await writeFile(destino, Buffer.from(await respuesta.arrayBuffer()));
}

const deBusqueda = (valor) => (Array.isArray(valor) ? { busquedas: valor, referencia: false } : valor);
const nombreDeArchivo = (c) => `${c.replace(':', '-')}.jpg`;
const perfil = (hit) => `https://pixabay.com/users/${hit.user}-${hit.user_id}/`;

async function buscar(claves) {
  const todas = existsSync(join(TRABAJO, 'candidatas.json'))
    ? JSON.parse(await readFile(join(TRABAJO, 'candidatas.json'), 'utf8')) : {};
  for (const c of claves) {
    const { busquedas } = deBusqueda(BUSQUEDAS[c]);
    const vistas = new Map();
    for (const q of busquedas) {
      const datos = await pixabay({ q, per_page: POR_BUSQUEDA, order: 'popular' });
      for (const hit of datos.hits) if (!vistas.has(hit.id)) vistas.set(hit.id, { ...hit, busqueda: q });
    }
    todas[c] = [];
    for (const hit of vistas.values()) {
      const archivo = join('candidatas', c.replace(':', '-'), `${hit.id}.jpg`);
      await bajar(hit.webformatURL, join(TRABAJO, archivo));
      todas[c].push({
        id: hit.id, archivo, busqueda: hit.busqueda, tags: hit.tags, autor: hit.user,
        ancho: hit.imageWidth, alto: hit.imageHeight, pagina: hit.pageURL,
      });
    }
    console.log(`${c}: ${todas[c].length} candidatas`);
  }
  await mkdir(TRABAJO, { recursive: true });
  await writeFile(join(TRABAJO, 'candidatas.json'), JSON.stringify(todas, null, 2));
  await writeFile(join(TRABAJO, 'hoja.html'), hojaDeCandidatas(todas));
  console.log('Listo: mirá .fotos-trabajo/hoja.html');
}

function hojaDeCandidatas(todas) {
  const bloques = Object.entries(todas).map(([c, lista]) => `
    <section><h2>${c}</h2><div class="fila">${lista.map((f) => `
      <figure><img src="${f.archivo}" loading="lazy"><figcaption>${f.id} · ${f.autor}<br>${f.tags}</figcaption></figure>`).join('')}
    </div></section>`).join('');
  return `<!DOCTYPE html><meta charset="utf-8"><title>Candidatas</title>
  <style>body{font:13px sans-serif;background:#111;color:#eee;margin:10px}h2{margin:14px 0 6px}
  .fila{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}figure{margin:0}
  img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block}figcaption{font-size:11px;color:#aaa}</style>${bloques}`;
}

async function elegir() {
  const elegidas = JSON.parse(await readFile(ELEGIDAS, 'utf8'));
  const lista = {};
  for (const [c, eleccion] of Object.entries(elegidas)) {
    if (!BUSQUEDAS[c]) throw new Error(`No conozco "${c}"`);
    const datos = await pixabay({ id: eleccion.id });
    const hit = datos.hits[0];
    if (!hit) throw new Error(`${c}: la foto ${eleccion.id} ya no está en Pixabay`);
    const archivo = nombreDeArchivo(c);
    await bajar(hit.webformatURL, join(RAIZ, 'fotos', archivo));
    lista[c] = {
      archivo,
      autor: hit.user,
      autorUrl: perfil(hit),
      pagina: hit.pageURL,
      fuente: 'Pixabay',
      licencia: 'Licencia de contenido de Pixabay',
      referencia: Boolean(eleccion.referencia ?? deBusqueda(BUSQUEDAS[c]).referencia),
    };
    console.log(`${c}: ${archivo} (${hit.user})`);
  }

  await writeFile(join(RAIZ, 'js', 'fotos-lista.js'),
    '// Archivo armado por herramientas/fotos.mjs — no lo edites a mano.\n'
    + '// clave -> { archivo, autor, autorUrl, pagina, fuente, licencia, referencia }\n'
    + `export const FOTOS = ${JSON.stringify(lista, null, 2)};\n`);

  const sw = join(RAIZ, 'sw.js');
  const texto = await readFile(sw, 'utf8');
  const bloque = Object.values(lista).map((f) => `  'fotos/${f.archivo}',`).join('\n');
  const nuevo = texto.replace(/(\/\/ FOTOS-INICIO\n)[\s\S]*?(  \/\/ FOTOS-FIN)/, `$1${bloque}${bloque ? '\n' : ''}$2`);
  if (nuevo === texto && bloque) throw new Error('No encontré las marcas FOTOS-INICIO / FOTOS-FIN en sw.js');
  await writeFile(sw, nuevo);

  const filas = Object.entries(lista).map(([c, f]) =>
    `| ${c} | [${f.autor}](${f.autorUrl}) | [ver en Pixabay](${f.pagina}) | ${f.referencia ? 'sí' : ''} |`);
  await writeFile(join(RAIZ, 'fotos', 'CREDITOS.md'),
    '# Créditos de las fotos\n\nTodas las fotos son de [Pixabay](https://pixabay.com/) y se usan con la '
    + '[licencia de contenido de Pixabay](https://pixabay.com/service/license-summary/).\n\n'
    + '| Para | Autor | Foto | De referencia |\n|---|---|---|---|\n' + filas.join('\n') + '\n');
  console.log(`Listo: ${Object.keys(lista).length} fotos. Acordate de subir VERSION en sw.js y VERSION_APP en js/app.js.`);
}

const [orden, ...resto] = process.argv.slice(2);
if (orden === 'buscar') await buscar(resto.length ? resto : Object.keys(BUSQUEDAS));
else if (orden === 'elegir') await elegir();
else console.log('Uso: node herramientas/fotos.mjs buscar [clave...]  |  elegir');
