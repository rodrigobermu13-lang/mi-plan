// =====================================================================
// recetario.js — La pestaña "Recetas"
//   - Todas las recetas, en tarjetas, con filtro por tipo.
//   - "¿Qué tengo en casa?": marcás lo que hay y te dice qué podés hacer.
//   - La lista de compras de cada semana, para ir tachando.
// También dibuja la receta completa (la usa la pestaña Hoy).
// =====================================================================

import { GUIA_DEL_PLATO, RECETAS } from './recetas.js';
import { NOMBRES_DE_COMIDA, menuDelDia } from './menu.js';
import { FIN, INICIO, SEMANAS, sumarDias } from './plan.js';
import { cajon } from './datos.js';
import { CATEGORIAS_DE_INGREDIENTES, NECESITA, faltanParaReceta, queSePuedeHacer } from './ingredientes.js';
import {
  destacharSemana, diasDeLaSemana, listaDeLaSemana, semanaDeFecha, tacharItem, tachadosDeLaSemana,
} from './compras.js';
import { abrirHoja, fechaCorta, mesCorto } from './util.js';
import { dibujoComida } from './dibujos.js';
import { botonesMedio, htmlMedio, tieneMedio } from './medios.js';
import { creditoFoto, htmlFotoReal } from './fotos-reales.js';
import { FECHA_DE_PRECIOS, SUPERS, costo, enOferta, pesos, preciosDe, totales } from './precios.js';

export const COLOR_COMIDA = {
  desayuno: '#f6b93b',
  almuerzo: '#ff7a45',
  merienda: '#ff6b9d',
  cena: '#7c6cf2',
};

const TIPOS = [
  { id: 'todas', nombre: 'Todas' },
  { id: 'desayuno', nombre: 'Desayunos' },
  { id: 'merienda', nombre: 'Meriendas' },
  { id: 'plato', nombre: 'Almuerzos y cenas' },
];

const TIPO_CORTO = { desayuno: 'DESAYUNO', merienda: 'MERIENDA', plato: 'ALMUERZO / CENA' };

const ICONO_TILDE =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 16.2 5.3 12l-1.4 1.4 5.6 5.6L20.1 8.4 18.7 7z"/></svg>';

const enCasa = cajon('mi-plan:en-casa:v1', []);

// Lo que se está mirando en la pestaña (no hace falta guardarlo)
let seccion = 'recetas';
let tipoElegido = 'todas';
let semanaElegida = null;

// ---------------------------------------------------------------------
// La receta completa (se abre en la hoja de abajo)
// ---------------------------------------------------------------------

export function colorDeReceta(receta) {
  return COLOR_COMIDA[receta.tipo] || COLOR_COMIDA.almuerzo;
}

function htmlIngredientes(ingredientes) {
  if (!ingredientes.length) return '';
  const grupos = typeof ingredientes[0] === 'string' ? [{ titulo: null, items: ingredientes }] : ingredientes;
  return `
    <h4>Ingredientes</h4>
    ${grupos.map((g) => `${g.titulo ? `<p class="subgrupo">${g.titulo}</p>` : ''}
      <ul class="ingredientes">${g.items.map((i) => `<li>${i}</li>`).join('')}</ul>`).join('')}`;
}

function htmlGuiaDelPlato() {
  return `
    <div class="guia-plato">
      <h4>Cómo armar el plato</h4>
      <ul class="ingredientes">${GUIA_DEL_PLATO.map((linea) => `<li>${linea}</li>`).join('')}</ul>
      <p class="nota-chica">${RECETAS['guia-plato'].nota}</p>
    </div>`;
}

// ¿Alcanza con lo que hay en casa? (solo si marcaste algo)
function htmlEnCasa(id) {
  const tengo = enCasa.leer();
  if (!tengo.length || !NECESITA[id]) return '';
  const faltan = faltanParaReceta(id, tengo);
  return faltan.length
    ? `<p class="en-casa-aviso">🏠 Con lo que marcaste en casa, te falta: <strong>${faltan.join(', ')}</strong>.</p>`
    : '<p class="en-casa-aviso en-casa-ok">🏠 Con lo que marcaste en casa, tenés todo para hacerla.</p>';
}

// La imagen de una receta: tu foto o video si pusiste uno; si no, la foto real; si no, el dibujo del plato
export function imagenDeReceta(id) {
  return htmlMedio(`receta:${id}`) || htmlFotoReal(`receta:${id}`) || dibujoComida(id, RECETAS[id].emoji);
}

export function htmlReceta(id, color = colorDeReceta(RECETAS[id])) {
  const receta = RECETAS[id];
  if (receta.tipo === 'guia') return htmlGuiaDelPlato();
  const base = receta.basadaEn ? RECETAS[receta.basadaEn] : null;
  return `
    <article class="receta">
      <div class="miniatura miniatura-receta" style="--color:${color}">
        ${imagenDeReceta(id)}
      </div>
      ${tieneMedio(`receta:${id}`) ? '' : creditoFoto(`receta:${id}`)}
      ${botonesMedio(`receta:${id}`, receta.nombre)}
      <h3>${receta.nombre}</h3>
      ${receta.rinde ? `<p class="rinde">${receta.rinde}</p>` : ''}
      ${htmlEnCasa(id)}
      ${htmlIngredientes(receta.ingredientes)}
      ${receta.pasos.length ? `<h4>Pasos</h4><ol class="pasos">${receta.pasos.map((p) => `<li>${p}</li>`).join('')}</ol>` : ''}
      ${receta.nota ? `<p class="nota">${receta.nota}</p>` : ''}
      ${base ? `<button type="button" class="boton boton-chico" data-accion="ver-receta" data-receta="${receta.basadaEn}">Ver la receta de ${base.nombre.toLowerCase()}</button>` : ''}
    </article>`;
}

// ---------------------------------------------------------------------
// Tarjetas de recetas
// ---------------------------------------------------------------------

// La próxima vez que cada receta aparece en el menú, desde hoy
function proximasVeces(hoy) {
  const proximas = {};
  const desde = hoy < INICIO ? INICIO : hoy;
  for (let fecha = desde; fecha <= FIN; fecha = sumarDias(fecha, 1)) {
    for (const comida of menuDelDia(fecha)) {
      for (const id of comida.recetas) {
        if (!proximas[id]) proximas[id] = { fecha, tipo: comida.tipo };
      }
    }
  }
  return proximas;
}

function textoProxima(proxima, hoy) {
  if (!proxima) return 'No vuelve a tocar en el plan';
  const cuando = proxima.fecha === hoy ? 'Hoy' : fechaCorta(proxima.fecha);
  return `Toca: ${cuando} · ${NOMBRES_DE_COMIDA[proxima.tipo].toLowerCase()}`;
}

const contarIngredientes = (receta) => receta.ingredientes
  .reduce((total, item) => total + (typeof item === 'string' ? 1 : item.items.length), 0);

function tarjetaReceta(id, { proxima, hoy, puede = false, falta = null }) {
  const receta = RECETAS[id];
  const pasos = receta.pasos.length;
  const detalle = `${contarIngredientes(receta)} ingredientes${pasos ? ` · ${pasos} ${pasos === 1 ? 'paso' : 'pasos'}` : ''}`;
  return `
    <li>
      <button type="button" class="tarjeta-receta" data-accion="ver-receta" data-receta="${id}">
        <span class="miniatura" style="--color:${colorDeReceta(receta)}">
          ${imagenDeReceta(id)}
          ${puede ? '<span class="etiqueta etiqueta-ok">✓ Tenés todo</span>' : ''}
          <span class="insignia">${TIPO_CORTO[receta.tipo]}</span>
        </span>
        <span class="tarjeta-receta-textos">
          <strong>${receta.nombre}</strong>
          ${falta ? `<span class="falta">Te falta: ${falta}</span>` : `<span>${detalle}</span>`}
          ${proxima !== undefined ? `<span>${textoProxima(proxima, hoy)}</span>` : ''}
        </span>
      </button>
    </li>`;
}

function filaDeHoy(hoy) {
  const menu = menuDelDia(hoy);
  if (!menu) return '';
  const tarjetas = menu.map((comida) => {
    const id = comida.recetas[0];
    const receta = RECETAS[id];
    return `
      <button type="button" class="mini-dia" data-accion="ver-receta" data-receta="${id}">
        <span class="miniatura" style="--color:${COLOR_COMIDA[comida.tipo]}">
          ${imagenDeReceta(id)}
          <span class="insignia">${comida.hora}</span>
        </span>
        <span class="texto"><strong>${NOMBRES_DE_COMIDA[comida.tipo]}</strong><span>${comida.texto}</span></span>
      </button>`;
  });
  return `<h2 class="titulo-seccion">Para hoy</h2><div class="fila-deslizable">${tarjetas.join('')}</div>`;
}

function seccionRecetas(hoy) {
  const proximas = proximasVeces(hoy);
  const { puede } = queSePuedeHacer(enCasa.leer());
  const ids = Object.keys(RECETAS)
    .filter((id) => RECETAS[id].tipo !== 'guia')
    .filter((id) => tipoElegido === 'todas' || RECETAS[id].tipo === tipoElegido);
  const chips = TIPOS.map((t) => `
    <button type="button" class="chip ${t.id === tipoElegido ? 'chip-activo' : ''}" data-accion="recetas-tipo" data-tipo="${t.id}" aria-pressed="${t.id === tipoElegido}">${t.nombre}</button>`);
  return `
    ${filaDeHoy(hoy)}
    <h2 class="titulo-seccion">Todas las recetas</h2>
    <div class="fila-chips" role="group" aria-label="Tipo de receta">${chips.join('')}</div>
    <ul class="grilla-recetas">
      ${ids.map((id) => tarjetaReceta(id, { proxima: proximas[id] || null, hoy, puede: puede.includes(id) })).join('')}
    </ul>
    ${tipoElegido === 'todas' || tipoElegido === 'plato' ? `
      <h2 class="titulo-seccion">Comidas en familia</h2>
      <button type="button" class="tarjeta tarjeta-guia" data-accion="ver-receta" data-receta="guia-plato">
        <span class="emoji-grande" aria-hidden="true">🍽️</span>
        <span><strong>Cómo armar el plato</strong><br><span class="chico">Para los domingos al mediodía y las fiestas.</span></span>
      </button>` : ''}`;
}

// ---------------------------------------------------------------------
// ¿Qué tengo en casa?
// ---------------------------------------------------------------------

function seccionEnCasa(hoy) {
  const tengo = enCasa.leer();
  const { puede, faltaUno } = queSePuedeHacer(tengo);
  const categorias = CATEGORIAS_DE_INGREDIENTES.map((c) => `
    <h3 class="subtitulo-casa">${c.nombre}</h3>
    <div class="fila-chips fila-chips-envuelta">
      ${c.ingredientes.map((i) => {
        const marcado = tengo.includes(i.id);
        return `<button type="button" class="chip chip-ingrediente ${marcado ? 'chip-activo' : ''}" data-accion="en-casa" data-ingrediente="${i.id}" aria-pressed="${marcado}"><span aria-hidden="true">${i.emoji}</span> ${i.nombre}</button>`;
      }).join('')}
    </div>`);
  const proximas = proximasVeces(hoy);
  let resultados;
  if (!tengo.length) {
    resultados = '<p class="tarjeta">Todavía no marcaste nada. Tocá los ingredientes que tenés.</p>';
  } else {
    resultados = `
      <h2 class="titulo-seccion" id="resultados">Podés hacer (${puede.length})</h2>
      ${puede.length
        ? `<ul class="grilla-recetas">${puede.map((id) => tarjetaReceta(id, { proxima: proximas[id] || null, hoy, puede: true })).join('')}</ul>`
        : '<p class="tarjeta">Con eso todavía no sale ninguna receta completa. Mirá abajo las que están cerca.</p>'}
      ${faltaUno.length ? `
        <h2 class="titulo-seccion">Te falta 1 ingrediente (${faltaUno.length})</h2>
        <ul class="grilla-recetas">${faltaUno.map((r) => tarjetaReceta(r.id, { falta: r.falta })).join('')}</ul>` : ''}`;
  }
  return `
    <div class="tarjeta">
      <p>Marcá lo que tenés y te muestro qué recetas podés hacer.</p>
      <p class="chico">Se da por hecho que siempre hay sal, aceite, agua y condimentos.</p>
      ${tengo.length ? `<button type="button" class="boton boton-primario" data-accion="ir-a-resultados">Ver lo que puedo hacer: ${puede.length} ${puede.length === 1 ? 'receta' : 'recetas'} ↓</button>` : ''}
    </div>
    <div class="ingredientes-casa">${categorias.join('')}</div>
    ${tengo.length ? '<button type="button" class="boton boton-chico centrado" data-accion="en-casa-borrar">Desmarcar todo</button>' : ''}
    ${resultados}`;
}

// ---------------------------------------------------------------------
// Lista de compras
// ---------------------------------------------------------------------

function rangoDeSemana(semana) {
  const [, , d1] = semana.desde.split('-').map(Number);
  const [, , d2] = semana.hasta.split('-').map(Number);
  const m1 = mesCorto(semana.desde);
  const m2 = mesCorto(semana.hasta);
  return m1 === m2 ? `${d1} al ${d2} ${m2}` : `${d1} ${m1} al ${d2} ${m2}`;
}

// "$ 479 · Ta-Ta" y, si el otro súper también lo tiene, su precio para comparar
function lineaDePrecio(p) {
  if (!p?.mejor) return '<span class="item-precio sin-precio">Sin precio en Ta-Ta ni en El Clon</span>';
  const otro = Object.keys(SUPERS).find((s) => s !== p.mejor.super && p.porSuper[s]);
  const partes = [
    `<strong>${pesos(costo(p.mejor))}</strong> en ${SUPERS[p.mejor.super].nombre}`,
    enOferta(p.mejor) ? '<span class="oferta">oferta</span>' : '',
    otro ? `<span class="otro-super">${SUPERS[otro].nombre}: ${pesos(costo(p.porSuper[otro]))}</span>` : '',
    p.soloAlternativa ? '<span class="otro-super">(alternativa)</span>' : '',
    p.opcional ? '<span class="otro-super">opcional, no se suma</span>' : '',
  ].filter(Boolean);
  return `<span class="item-precio">${partes.join(' · ')}</span>`;
}

function filaCompra(numero, item, tachados, para = '') {
  const hecho = Boolean(tachados[item.id]);
  const precios = preciosDe(item.id);
  return `
    <li class="item ${hecho ? 'hecho' : ''}">
      <button type="button" class="item-fila" data-accion="compras-tachar" data-semana="${numero}" data-item="${item.id}" aria-pressed="${hecho}">
        <span class="tilde" aria-hidden="true">${hecho ? ICONO_TILDE : ''}</span>
        <span class="item-textos">
          <span class="item-nombre">${item.texto}</span>
          ${para ? `<span class="item-detalle">Para: ${para}</span>` : ''}
          ${lineaDePrecio(precios)}
        </span>
      </button>
      ${precios?.opciones.length ? `<button type="button" class="item-extra" data-accion="compras-precios" data-item="${item.id}" data-texto="${item.texto}">Precios y alternativas ›</button>` : ''}
    </li>`;
}

// La hoja con los productos de cada súper y las alternativas
function htmlOpcion(o, esMejor) {
  const cantidad = o.unidades === 1 ? '' : `${String(o.unidades).replace('.', ',')} × ${pesos(o.precio)} = `;
  return `
    <li class="opcion-precio ${esMejor ? 'la-mejor' : ''}">
      <span class="super-chip super-${o.super}">${SUPERS[o.super].nombre}</span>
      ${esMejor ? '<span class="mejor-chip">La más barata</span>' : ''}
      <strong class="opcion-nombre">${o.nombre}</strong>
      <span class="opcion-costo">${cantidad}<strong>${pesos(costo(o))}</strong>
        ${enOferta(o) ? `<span class="oferta">oferta</span> <s>${pesos(o.precioLista * o.unidades)}</s>` : ''}</span>
      ${o.nota ? `<span class="opcion-nota">${o.nota}</span>` : ''}
      ${o.url ? `<a class="opcion-enlace" href="${o.url}" target="_blank" rel="noopener">Ver en la página de ${SUPERS[o.super].nombre} ›</a>` : ''}
    </li>`;
}

function hojaPrecios(itemId) {
  const p = preciosDe(itemId);
  const bases = p.opciones.filter((o) => o.rol === 'base');
  const alternativas = p.opciones.filter((o) => o.rol !== 'base');
  return `
    ${p.despensa ? '<p class="nota-chica">🏺 Es de despensa: dura varias semanas. Si te queda, no lo compres.</p>' : ''}
    ${p.opcional ? '<p class="nota-chica">Es opcional en el plan: no se suma al total.</p>' : ''}
    ${bases.length ? `<h4 class="subtitulo-hoja">Lo que pide el plan</h4>
      <ul class="opciones-precio">${bases.map((o) => htmlOpcion(o, o === p.mejor)).join('')}</ul>` : ''}
    ${alternativas.length ? `<h4 class="subtitulo-hoja">Alternativas</h4>
      <ul class="opciones-precio">${alternativas.map((o) => htmlOpcion(o, o === p.mejor)).join('')}</ul>` : ''}
    <p class="nota-chica">Precios de la página web de cada súper, del ${fechaPrecios()}. Pueden cambiar, y en el local pueden ser otros (sobre todo en El Clon, que no muestra el stock).</p>`;
}

function fechaPrecios() {
  const [a, m, d] = FECHA_DE_PRECIOS.split('-').map(Number);
  return `${d}/${m}/${a}`;
}

function tarjetaTotal(ids, tachados) {
  const t = totales(ids, tachados);
  const tata = t.porSuper.tata;
  return `
    <div class="total-compras">
      <p class="total-titulo">Total de la semana</p>
      <p class="total-monto">${pesos(t.mejor)}</p>
      <p class="chico">Comprando cada cosa donde está más barata (Ta-Ta y El Clon).</p>
      <ul class="total-lineas">
        ${t.enCarrito ? `<li><span>Ya en el carrito</span><strong>${pesos(t.enCarrito)}</strong></li>` : ''}
        <li><span>Todo en Ta-Ta${tata.conAlternativa ? ` (${tata.conAlternativa} con alternativa)` : ''}${tata.faltan ? `, sin ${tata.faltan} que no tiene` : ''}</span><strong>${pesos(tata.total)}</strong></li>
        ${t.ahorroClon ? `<li><span>Lo que ahorrás comprando ${t.cosasClon} cosas de almacén en El Clon</span><strong>${pesos(t.ahorroClon)}</strong></li>` : ''}
        ${t.despensa ? `<li><span>Si ya tenés lo de despensa (sal, especias, aceite, harina...)</span><strong>${pesos(t.mejor - t.despensa)}</strong></li>` : ''}
        ${t.opcional ? `<li><span>Lo opcional, aparte</span><strong>${pesos(t.opcional)}</strong></li>` : ''}
      </ul>
      <p class="nota-chica">Precios de las páginas web del ${fechaPrecios()}. Pueden cambiar. Tocá "Precios y alternativas" en cada cosa para ver opciones más baratas.</p>
    </div>`;
}

function menuDeLaSemana(numero) {
  const filas = diasDeLaSemana(numero).map((fecha) => {
    const menu = menuDelDia(fecha);
    const de = (tipo) => menu.find((c) => c.tipo === tipo).texto;
    return `<li><strong>${fechaCorta(fecha)}</strong><span>Almuerzo: ${de('almuerzo')}</span><span>Cena: ${de('cena')}</span></li>`;
  });
  return `<ul class="menu-semana">${filas.join('')}</ul>`;
}

function seccionCompras(hoy) {
  const numero = semanaElegida || semanaDeFecha(hoy).numero;
  const semana = SEMANAS.find((s) => s.numero === numero);
  const { categorias, extras, panchos } = listaDeLaSemana(numero);
  const tachados = tachadosDeLaSemana(numero);
  const todos = [...categorias.flatMap((c) => c.items), ...extras];
  const hechos = todos.filter((i) => tachados[i.id]).length;

  const chips = SEMANAS.map((s) => {
    const activa = s.numero === numero;
    return `
      <button type="button" class="chip-semana ${activa ? 'activa' : ''}" data-accion="compras-semana" data-semana="${s.numero}" aria-pressed="${activa}">
        <strong>Semana ${s.numero}</strong><span>${rangoDeSemana(s)}</span>
      </button>`;
  });

  const bloques = categorias.map((c) => `
    <h3 class="subtitulo-compras"><span aria-hidden="true">${c.emoji}</span> ${c.nombre}</h3>
    <ul class="items lista-compras">${c.items.map((i) => filaCompra(numero, i, tachados)).join('')}</ul>`);

  return `
    <div class="fila-deslizable fila-semanas" role="group" aria-label="Semana">${chips.join('')}</div>
    <div class="checklist lista-compras-caja ${hechos === todos.length ? 'completo' : ''}">
      <div class="checklist-cabecera">
        <span><strong>Semana ${numero}</strong> · ${rangoDeSemana(semana)} · para 1 persona</span>
        <span class="chico">${hechos} de ${todos.length} en el carrito</span>
        <div class="barra-progreso" role="progressbar" aria-valuemin="0" aria-valuemax="${todos.length}" aria-valuenow="${hechos}">
          <span style="width:${Math.round((hechos / todos.length) * 100)}%"></span>
        </div>
      </div>
      ${tarjetaTotal(todos.map((i) => i.id), tachados)}
      ${panchos ? `<p class="nota-panchos">🌭 Esta semana hay panchos (${fechaCorta(panchos)}): se suman al final de la lista.</p>` : ''}
      ${bloques.join('')}
      ${extras.length ? `
        <h3 class="subtitulo-compras"><span aria-hidden="true">📝</span> Según las recetas de esta semana</h3>
        <p class="nota-chica con-margen">No están en la lista del plan, pero los piden recetas de esta semana.</p>
        <ul class="items lista-compras">${extras.map((e) => filaCompra(numero, e, tachados, e.para)).join('')}</ul>` : ''}
    </div>
    <div class="tarjeta tarjeta-menu-semana">
      <details class="desplegable">
        <summary>Ver qué se come esta semana</summary>
        ${menuDeLaSemana(numero)}
      </details>
    </div>
    ${hechos ? `<button type="button" class="boton boton-chico centrado" data-accion="compras-destachar" data-semana="${numero}">Desmarcar toda la semana ${numero}</button>` : ''}`;
}

// ---------------------------------------------------------------------
// La pantalla completa
// ---------------------------------------------------------------------

const SECCIONES = [
  { id: 'recetas', nombre: 'Recetas' },
  { id: 'casa', nombre: '¿Qué tengo?' },
  { id: 'compras', nombre: 'Compras' },
];

export function pantallaRecetas(hoy) {
  const pestanas = SECCIONES.map((s) => `
    <button type="button" class="segmento ${s.id === seccion ? 'activo' : ''}" data-accion="recetas-seccion" data-seccion="${s.id}" aria-pressed="${s.id === seccion}">${s.nombre}</button>`);
  const contenido = { recetas: seccionRecetas, casa: seccionEnCasa, compras: seccionCompras }[seccion](hoy);
  const subtitulo = {
    recetas: 'Cantidades para 1 porción, salvo que diga otra cosa. Sin balanza: todo en medidas caseras.',
    casa: '¿Qué tengo en casa?',
    compras: 'Lista de compras semanal',
  }[seccion];
  return `
    <section class="encabezado-dia">
      <h1 class="fecha-grande">Recetas</h1>
      <p class="subtitulo">${subtitulo}</p>
    </section>
    <div class="segmentos" role="group" aria-label="Sección">${pestanas.join('')}</div>
    ${contenido}`;
}

// ---------------------------------------------------------------------
// Lo que pasa cuando tocás algo
// ---------------------------------------------------------------------

export const acciones = {
  'ver-receta'({ receta }) {
    abrirHoja(RECETAS[receta].nombre, () => htmlReceta(receta));
  },
  'recetas-seccion'({ seccion: nueva }) {
    seccion = nueva;
    window.scrollTo(0, 0);
    return 'redibujar';
  },
  'recetas-tipo'({ tipo }) {
    tipoElegido = tipo;
    return 'redibujar';
  },
  'en-casa'({ ingrediente }) {
    const tengo = new Set(enCasa.leer());
    if (tengo.has(ingrediente)) tengo.delete(ingrediente);
    else tengo.add(ingrediente);
    enCasa.guardar([...tengo]);
    return 'redibujar';
  },
  'en-casa-borrar'() {
    enCasa.guardar([]);
    return 'redibujar';
  },
  'ir-a-resultados'() {
    document.getElementById('resultados')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
  'compras-semana'({ semana }) {
    semanaElegida = Number(semana);
    return 'redibujar';
  },
  'compras-tachar'({ semana, item }) {
    tacharItem(Number(semana), item);
    return 'redibujar';
  },
  'compras-precios'({ item, texto }) {
    abrirHoja(texto, () => hojaPrecios(item));
  },
  'compras-destachar'({ semana }) {
    destacharSemana(Number(semana));
    return 'redibujar';
  },
};
