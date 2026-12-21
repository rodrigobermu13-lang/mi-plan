// =====================================================================
// precios.mjs — Busca los precios de la lista de compras en Ta-Ta y El Clon
//
// Dos pasos (se corre en la compu, con Node.js 22 o más nuevo):
//
//   1) node herramientas/precios.mjs buscar
//      Busca cada producto de la lista en los dos súper y guarda los
//      resultados en herramientas/precios-candidatos.json, para elegir
//      a mano cuál es el producto correcto.
//
//   2) node herramientas/precios.mjs actualizar
//      Lee herramientas/precios-elegidos.json (qué producto se eligió
//      para cada cosa de la lista), vuelve a buscar el precio de hoy de
//      cada uno y escribe js/precios-lista.js, que usa la app.
//      Esto es lo que hay que correr para tener los precios al día.
//
// Si la red pasa por un proxy: NODE_USE_ENV_PROXY=1 node herramientas/precios.mjs ...
// =====================================================================

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, '..');
const CANDIDATOS = join(AQUI, 'precios-candidatos.json');
const ELEGIDOS = join(AQUI, 'precios-elegidos.json');
const SALIDA = join(RAIZ, 'js', 'precios-lista.js');

const NAVEGADOR = 'Mozilla/5.0 (compatible; mi-plan/1.0)';
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------------
// Qué buscar para cada cosa de la lista (los id son los de js/compras.js)
// ---------------------------------------------------------------------

export const BUSQUEDAS = {
  'carnes-1': ['suprema de pollo', 'pata muslo pollo'],
  'carnes-2': ['carne picada'],
  'carnes-3': ['nalga', 'milanesa de nalga'],
  'carnes-4': ['huevos'],
  'lacteos-1': ['leche'],
  'lacteos-2': ['yogur natural'],
  'lacteos-3': ['queso dambo', 'queso fetas'],
  'lacteos-4': ['muzzarella', 'mozzarella'],
  'lacteos-5': ['queso rallado'],
  'verduras-1': ['papa'],
  'verduras-2': ['cebolla'],
  'verduras-3': ['zanahoria'],
  'verduras-4': ['tomate'],
  'verduras-5': ['zapallo', 'boniato'],
  'verduras-6': ['lechuga', 'repollo'],
  'verduras-7': ['limon'],
  'verduras-8': ['morron'],
  'frutas-1': ['banana'],
  'frutas-2': ['manzana', 'durazno', 'naranja'],
  'almacen-1': ['avena'],
  'almacen-2': ['arroz'],
  'almacen-3': ['fideos'],
  'almacen-4': ['lentejas'],
  'almacen-5': ['pulpa de tomate'],
  'almacen-6': ['pan rallado'],
  'almacen-7': ['harina'],
  'almacen-8': ['pan lactal', 'pan flauta'],
  'almacen-9': ['pan arabe'],
  'almacen-10': ['choclo'],
  'almacen-11': ['aceite girasol', 'aceite'],
  'almacen-12': ['sal fina'],
  'almacen-13': ['oregano'],
  'almacen-14': ['pimenton'],
  'almacen-15': ['ajo en polvo'],
  'almacen-16': ['canela'],
  'almacen-17': ['comino'],
  'almacen-18': ['mostaza'],
  'almacen-19': ['levadura seca'],
  'almacen-20': ['maiz pisingallo', 'pop'],
  'almacen-21': ['cacao amargo', 'cacao'],
  'panchos-1': ['panchos', 'salchichas'],
  'panchos-2': ['pan de pancho', 'pan panchos'],
  'extra-cheddar': ['cheddar'],
  'extra-jamon': ['jamon cocido', 'jamon'],
  'extra-churrasco': ['churrasco'],
  'extra-tortillas': ['tortillas de trigo', 'rapiditas'],
  'extra-laurel': ['laurel'],
};

// ---------------------------------------------------------------------
// Ta-Ta (tienda VTEX FastStore)
// ---------------------------------------------------------------------

// Algunos nombres de Ta-Ta vienen con las letras rotas ("VacÃ­o"): se arreglan
function arreglarLetras(texto = '') {
  if (!/Ã|Â/.test(texto)) return texto;
  const arreglado = Buffer.from(texto, 'latin1').toString('utf8');
  return arreglado.includes('\uFFFD') ? texto : arreglado;
}

async function buscarTata(termino, cantidad = 16) {
  const variables = { first: cantidad, after: '0', sort: 'score_desc', term: termino, selectedFacets: [] };
  const url = `https://www.tata.com.uy/api/graphql?operationName=ProductsQuery&variables=${encodeURIComponent(JSON.stringify(variables))}`;
  const respuesta = await fetch(url, { headers: { 'User-Agent': NAVEGADOR } });
  if (!respuesta.ok) throw new Error(`Ta-Ta respondió ${respuesta.status}`);
  const datos = await respuesta.json();
  return (datos.data?.search?.products?.edges || []).map(({ node }) => {
    const variante = node.isVariantOf?.hasVariant?.[0] || {};
    const oferta = variante.offers?.offers?.[0] || {};
    // En lo que se vende por kilo, Ta-Ta da el precio del paquete y el
    // precio de lista POR KILO: se pasa a precio de lista del paquete.
    let precioLista = oferta.listPrice ?? null;
    if (node.measurementUnit === 'kg' && node.unitMultiplier && node.unitMultiplier !== 1 && precioLista != null) {
      precioLista = Math.round(precioLista * node.unitMultiplier * 100) / 100;
    }
    if (precioLista != null && oferta.price != null && precioLista < oferta.price) precioLista = oferta.price;
    return {
      super: 'tata',
      id: node.productId || node.id,
      nombre: arreglarLetras(node.name),
      marca: node.brand?.name || '',
      precio: oferta.price ?? null,
      precioLista,
      hayStock: oferta.availability === 'https://schema.org/InStock',
      unidad: node.measurementUnit,
      multiplicador: node.unitMultiplier,
      url: `https://www.tata.com.uy/${variante.slug || node.slug}/p`,
    };
  });
}

// ---------------------------------------------------------------------
// El Clon (tienda Fenicio)
// ---------------------------------------------------------------------

const desescapar = (texto) => texto
  .replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

async function buscarClon(termino) {
  const url = `https://www.elclon.com.uy/catalogo?q=${encodeURIComponent(termino)}`;
  const respuesta = await fetch(url, { headers: { 'User-Agent': NAVEGADOR } });
  if (!respuesta.ok) throw new Error(`El Clon respondió ${respuesta.status}`);
  const html = await respuesta.text();
  const productos = [];
  // Cada producto: su bloque con precio de lista (si está rebajado) y un JSON escondido
  const bloques = html.split("<div class='it ").slice(1);
  for (const bloque of bloques) {
    const json = bloque.match(/class="json" style="display:none" value="([^"]*)"/);
    if (!json) continue;
    const p = JSON.parse(desescapar(json[1]));
    const lista = bloque.match(/precio lista"><span class="sim">\$<\/span> <span class="monto">([\d.,]+)</);
    productos.push({
      super: 'clon',
      id: p.producto?.codigo,
      nombre: p.nombre,
      categoria: p.producto?.categoria || '',
      precio: p.precioMonto ?? null,
      precioLista: lista ? Number(lista[1].replace(/\./g, '').replace(',', '.')) : p.precioMonto ?? null,
      hayStock: null, // la web de El Clon no muestra el stock real (depende del local)
      url: p.variante?.url,
    });
  }
  return productos;
}

const BUSCADORES = { tata: buscarTata, clon: buscarClon };

// ---------------------------------------------------------------------
// 1) Buscar candidatos
// ---------------------------------------------------------------------

async function buscar() {
  const resultado = {};
  for (const [item, terminos] of Object.entries(BUSQUEDAS)) {
    resultado[item] = {};
    for (const termino of terminos) {
      for (const [nombre, buscador] of Object.entries(BUSCADORES)) {
        try {
          resultado[item][`${nombre}:${termino}`] = await buscador(termino);
        } catch (error) {
          resultado[item][`${nombre}:${termino}`] = { error: error.message };
        }
        await esperar(400); // sin apurar a los servidores
      }
    }
    process.stdout.write('.');
  }
  await writeFile(CANDIDATOS, JSON.stringify(resultado, null, 1));
  console.log(`\nListo: ${CANDIDATOS}`);
}

// ---------------------------------------------------------------------
// 2) Actualizar los precios de los productos elegidos
// ---------------------------------------------------------------------

// Busca el producto elegido con su término y se queda con el mismo id
async function precioDeHoy(elegido) {
  const lista = await BUSCADORES[elegido.super](elegido.buscar);
  const producto = lista.find((p) => String(p.id) === String(elegido.id));
  if (!producto) return null;
  return {
    nombre: producto.nombre, precio: producto.precio, precioLista: producto.precioLista,
    hayStock: producto.hayStock, url: producto.url,
  };
}

async function actualizar() {
  const elegidos = JSON.parse(await readFile(ELEGIDOS, 'utf8'));
  const salida = {};
  const sinDato = [];
  for (const [item, datos] of Object.entries(elegidos.items)) {
    const opciones = [];
    for (const opcion of datos.opciones) {
      const hoy = await precioDeHoy(opcion).catch(() => null);
      await esperar(400);
      if (!hoy || hoy.precio == null) {
        sinDato.push(`${item} (${opcion.super} ${opcion.id})`);
        continue;
      }
      opciones.push({ ...opcion, ...hoy });
    }
    salida[item] = { ...datos, opciones };
    process.stdout.write('.');
  }
  const fecha = new Date().toISOString().slice(0, 10);
  const codigo = `// =====================================================================
// precios-lista.js — Precios de la lista de compras (Ta-Ta y El Clon)
//
// NO SE EDITA A MANO: lo arma "node herramientas/precios.mjs actualizar"
// a partir de herramientas/precios-elegidos.json.
// =====================================================================

export const FECHA_DE_PRECIOS = '${fecha}';

export const PRECIOS = {
${Object.entries(salida).map(([item, datos]) => `  ${JSON.stringify(item)}: {
    despensa: ${datos.despensa}, opcional: ${Boolean(datos.opcional)},
    opciones: [
${datos.opciones.map(({ buscar, ...o }) => `      ${JSON.stringify(o)},`).join('\n')}
    ],
  },`).join('\n')}
};
`;
  await writeFile(SALIDA, codigo);
  console.log(`\nListo: ${SALIDA} (precios del ${fecha})`);
  if (sinDato.length) console.log(`Sin precio (no se encontró o no hay): ${sinDato.join(', ')}`);
}

const orden = process.argv[2];
if (orden === 'buscar') await buscar();
else if (orden === 'actualizar') await actualizar();
else console.log('Uso: node herramientas/precios.mjs buscar | actualizar');
