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
import { abrirHoja, cerrarHoja, fechaCorta, mesCorto } from './util.js';
import { dibujoComida } from './dibujos.js';
import { PORCIONES, nutrientesDeReceta, textoNutrientes } from './porciones.js';
import { aplicarAjuste, cambiosDeLaSemana, deshacerCambio, deshacerSemana, proponerAjuste } from './ajuste.js';
import { botonesMedio, htmlMedio, tieneMedio } from './medios.js';
import { creditoFoto, htmlFotoReal } from './fotos-reales.js';
import {
  FECHA_DE_PRECIOS, SUPERS, cambiarAjustes, cambiarLoTengo, costo, enOferta, leerAjustes, loTengo, opcionElegida,
  pesos, preciosDe, totales,
} from './precios.js';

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
const TIPO_TEXTO = { desayuno: 'Desayuno', merienda: 'Merienda', plato: 'Almuerzo o cena' };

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

// Lo que te toca comer a vos de esa receta, para bajar grasa
function htmlPorcion(id) {
  const porcion = PORCIONES[id];
  if (!porcion) return '';
  return `
    <div class="tarjeta-porcion">
      <p class="porcion-titulo">🎯 Tu porción</p>
      <ul>${porcion.texto.map((t) => `<li>${t}</li>`).join('')}</ul>
      <p class="porcion-numeros">${textoNutrientes(nutrientesDeReceta(id))}</p>
    </div>`;
}

// conTitulo: false cuando la hoja ya lleva el nombre de la receta arriba
export function htmlReceta(id, color = colorDeReceta(RECETAS[id]), { conTitulo = true } = {}) {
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
      ${conTitulo ? `<h3>${receta.nombre}</h3>` : ''}
      ${receta.rinde ? `<p class="rinde">${receta.rinde}</p>` : ''}
      ${htmlPorcion(id)}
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

const contarIngredientes = (receta) => receta.ingredientes
  .reduce((total, item) => total + (typeof item === 'string' ? 1 : item.items.length), 0);

function tarjetaReceta(id, { proxima, hoy, puede = false, falta = null }) {
  const receta = RECETAS[id];
  const pasos = receta.pasos.length;
  // Una sola línea: el tipo y cuándo toca (o, si no se sabe, cuántos ingredientes)
  const cuando = proxima === undefined
    ? `${contarIngredientes(receta)} ingredientes${pasos ? ` · ${pasos} ${pasos === 1 ? 'paso' : 'pasos'}` : ''}`
    : proxima ? `toca ${proxima.fecha === hoy ? 'hoy' : fechaCorta(proxima.fecha).toLowerCase()}` : 'no vuelve a tocar';
  const detalle = `${TIPO_TEXTO[receta.tipo] ? `${TIPO_TEXTO[receta.tipo]} · ` : ''}${cuando}`;
  return `
    <li>
      <button type="button" class="tarjeta-receta" data-accion="ver-receta" data-receta="${id}">
        <span class="miniatura" style="--color:${colorDeReceta(receta)}">
          ${imagenDeReceta(id)}
        </span>
        <span class="tarjeta-receta-textos">
          <strong>${receta.nombre}</strong>
          ${falta ? `<span class="falta">Te falta: ${falta}</span>` : `<span>${detalle}</span>`}
          ${puede ? '<span class="tenes-todo">✓ Tenés todo</span>' : ''}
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

// Con "Todas": un bloque plegado por tipo, para no tener que bajar tanto
const EMOJI_TIPO = { desayuno: '🥣', merienda: '🍎', plato: '🍽️' };
const gruposAbiertos = new Set();
document.addEventListener('toggle', (evento) => {
  const tipo = evento.target?.dataset?.grupoRecetas;
  if (!tipo) return;
  if (evento.target.open) gruposAbiertos.add(tipo);
  else gruposAbiertos.delete(tipo);
}, true);

function gruposDeRecetas(ids, filaDe) {
  return TIPOS.filter((t) => t.id !== 'todas').map((t) => {
    const delTipo = ids.filter((id) => RECETAS[id].tipo === t.id);
    if (!delTipo.length) return '';
    return `
      <details class="tarjeta desplegable-tarjeta grupo-recetas" data-grupo-recetas="${t.id}" ${gruposAbiertos.has(t.id) ? 'open' : ''}>
        <summary><span>${EMOJI_TIPO[t.id]} <strong>${t.nombre}</strong> <span class="chico">· ${delTipo.length}</span></span></summary>
        <ul class="grilla-recetas">${delTipo.map(filaDe).join('')}</ul>
      </details>`;
  }).join('');
}

function seccionRecetas(hoy) {
  const proximas = proximasVeces(hoy);
  const { puede } = queSePuedeHacer(enCasa.leer());
  const ids = Object.keys(RECETAS)
    .filter((id) => RECETAS[id].tipo !== 'guia')
    .filter((id) => tipoElegido === 'todas' || RECETAS[id].tipo === tipoElegido);
  const filaDe = (id) => tarjetaReceta(id, { proxima: proximas[id] || null, hoy, puede: puede.includes(id) });
  const chips = TIPOS.map((t) => `
    <button type="button" class="chip ${t.id === tipoElegido ? 'chip-activo' : ''}" data-accion="recetas-tipo" data-tipo="${t.id}" aria-pressed="${t.id === tipoElegido}">${t.nombre}</button>`);
  return `
    ${filaDeHoy(hoy)}
    <h2 class="titulo-seccion">Todas las recetas</h2>
    <div class="fila-chips" role="group" aria-label="Tipo de receta">${chips.join('')}</div>
    ${tipoElegido === 'todas' ? gruposDeRecetas(ids, filaDe) : `<ul class="grilla-recetas">${ids.map(filaDe).join('')}</ul>`}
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

function menuDeLaSemana(numero) {
  const filas = diasDeLaSemana(numero).map((fecha) => {
    const menu = menuDelDia(fecha);
    const de = (tipo) => menu.find((c) => c.tipo === tipo).texto;
    return `<li><strong>${fechaCorta(fecha)}</strong><span>Almuerzo: ${de('almuerzo')}</span><span>Cena: ${de('cena')}</span></li>`;
  });
  return `<ul class="menu-semana">${filas.join('')}</ul>`;
}

// ---------------------------------------------------------------------
// Una fila de la lista: tilde para el carrito, nombre, precio y "›" para
// ver precios y alternativas. Las de despensa se marcan con "Lo tengo".
// ---------------------------------------------------------------------

function lineaDePrecio(p, economico) {
  if (!p?.mejor) return '<span class="item-precio sin-precio">Sin precio</span>';
  const o = opcionElegida(p, economico);
  const partes = [
    `<strong>${pesos(costo(o))}</strong> ${SUPERS[o.super].corto}`,
    o.rol !== 'base' ? `<span class="cambio">${o.nombre}</span>` : '',
    enOferta(o) ? '<span class="oferta">oferta</span>' : '',
    p.opcional ? 'opcional' : '',
  ].filter(Boolean);
  return `<span class="item-precio">${partes.join(' · ')}</span>`;
}

function botonPrecios(item) {
  return `<button type="button" class="boton-precios" data-accion="compras-precios" data-item="${item.id}" data-necesidad="${item.necesidad || ''}" data-texto="${item.texto}" aria-label="Precios y alternativas: ${item.texto}">›</button>`;
}

function filaCompra(numero, item, tachados, economico, para = '') {
  const hecho = Boolean(tachados[item.id]);
  const precios = preciosDe(item.id, item.necesidad);
  return `
    <li class="item item-compra ${hecho ? 'hecho' : ''}">
      <button type="button" class="item-fila" data-accion="compras-tachar" data-semana="${numero}" data-item="${item.id}" aria-pressed="${hecho}">
        <span class="tilde" aria-hidden="true">${hecho ? ICONO_TILDE : ''}</span>
        <span class="item-textos">
          <span class="item-nombre">${item.texto}</span>
          ${para ? `<span class="item-detalle">Para: ${para}</span>` : ''}
          ${lineaDePrecio(precios, economico)}
        </span>
      </button>
      ${precios?.opciones.length ? botonPrecios(item) : ''}
    </li>`;
}

function filaDespensa(item, economico) {
  const tengo = loTengo(item.id);
  const precios = preciosDe(item.id, item.necesidad);
  return `
    <li class="item item-compra ${tengo ? 'hecho' : ''}">
      <button type="button" class="item-fila" data-accion="despensa-tengo" data-item="${item.id}" aria-pressed="${tengo}">
        <span class="chip-tengo ${tengo ? 'si' : ''}" aria-hidden="true">${tengo ? 'Lo tengo' : 'Me falta'}</span>
        <span class="item-textos">
          <span class="item-nombre">${item.texto}</span>
          ${tengo ? '<span class="item-precio">No se suma</span>' : lineaDePrecio(precios, economico)}
        </span>
      </button>
      ${precios?.opciones.length ? botonPrecios(item) : ''}
    </li>`;
}

// La hoja con los productos de cada súper y las alternativas
function htmlOpcion(o, marca) {
  const cantidad = o.unidades === 1 ? '' : `${String(o.unidades).replace('.', ',')} × ${pesos(o.precio)} = `;
  return `
    <li class="opcion-precio ${marca ? 'la-mejor' : ''}">
      <span class="super-chip super-${o.super}">${SUPERS[o.super].nombre}</span>
      ${marca ? `<span class="mejor-chip">${marca}</span>` : ''}
      <strong class="opcion-nombre">${o.nombre}</strong>
      <span class="opcion-costo">${cantidad}<strong>${pesos(costo(o))}</strong>
        ${enOferta(o) ? `<span class="oferta">oferta</span> <s>${pesos(o.precioLista * o.unidades)}</s>` : ''}</span>
      ${o.nota ? `<span class="opcion-nota">${o.nota}</span>` : ''}
      ${o.url ? `<a class="opcion-enlace" href="${o.url}" target="_blank" rel="noopener">Ver en la página de ${SUPERS[o.super].nombre} ›</a>` : ''}
    </li>`;
}

function hojaPrecios(itemId, necesidad) {
  const p = preciosDe(itemId, necesidad);
  const { economico } = leerAjustes();
  const contada = opcionElegida(p, economico);
  const marca = (o) => (o === contada ? 'La que se cuenta' : '');
  const bases = p.opciones.filter((o) => o.rol === 'base');
  const alternativas = p.opciones.filter((o) => o.rol !== 'base');
  return `
    ${p.despensa ? '<p class="nota-chica">🏺 Es de despensa: dura varias semanas. Si te queda, marcá "Lo tengo" y no se suma.</p>' : ''}
    ${p.opcional ? '<p class="nota-chica">Es opcional en el plan: no se suma al total.</p>' : ''}
    <p class="nota-chica">${economico ? 'Modo económico: se cuenta la opción más barata, aunque sea una alternativa.' : 'Se cuenta lo más barato de lo que pide el plan.'}</p>
    ${bases.length ? `<h4 class="subtitulo-hoja">Lo que pide el plan</h4>
      <ul class="opciones-precio">${bases.map((o) => htmlOpcion(o, marca(o))).join('')}</ul>` : ''}
    ${alternativas.length ? `<h4 class="subtitulo-hoja">Alternativas</h4>
      <ul class="opciones-precio">${alternativas.map((o) => htmlOpcion(o, marca(o))).join('')}</ul>` : ''}
    <p class="nota-chica">Precios de la página web de cada súper, del ${fechaPrecios()}. Pueden cambiar, y en el local pueden ser otros (sobre todo en El Clon, que no muestra el stock).</p>`;
}

function hojaPresupuesto() {
  const { presupuesto } = leerAjustes();
  return `
    <form class="form-presupuesto" data-form="presupuesto">
      <div class="campo">
        <label for="presupuesto">¿Cuánto podés gastar por semana?</label>
        <div class="campo-numero"><span>$</span><input id="presupuesto" type="number" inputmode="numeric" min="0" step="100" value="${presupuesto}"></div>
      </div>
      <button type="button" class="boton boton-primario" data-accion="guardar-presupuesto">Guardar</button>
    </form>`;
}

function fechaPrecios() {
  const [a, m, d] = FECHA_DE_PRECIOS.split('-').map(Number);
  return `${d}/${m}/${a}`;
}

// ---------------------------------------------------------------------
// El total y el presupuesto
// ---------------------------------------------------------------------

function tarjetaTotal(ids, tachados, numero) {
  const { presupuesto, economico } = leerAjustes();
  const t = totales(ids, { tachados, economico });
  const diferencia = presupuesto - t.total;
  const porcentaje = presupuesto > 0 ? Math.min(100, Math.round((t.total / presupuesto) * 100)) : 100;
  const pasa = diferencia < 0;
  return `
    <div class="total-compras ${pasa ? 'se-pasa' : 'alcanza'}">
      <div class="total-fila">
        <div>
          <p class="total-titulo">Total de la semana</p>
          <p class="total-monto">${pesos(t.total)}</p>
        </div>
        <button type="button" class="presupuesto-chip" data-accion="cambiar-presupuesto">de ${pesos(presupuesto)} ✎</button>
      </div>
      <div class="barra-presupuesto" role="progressbar" aria-label="Presupuesto usado" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${porcentaje}"><span style="width:${porcentaje}%"></span></div>
      <p class="total-estado">${pasa ? `Te pasás ${pesos(-diferencia)} del presupuesto` : `Te sobran ${pesos(diferencia)}`}${t.enCarrito ? ` · en el carrito: ${pesos(t.enCarrito)}` : ''}</p>
      <button type="button" class="interruptor" data-accion="modo-economico" role="switch" aria-checked="${economico}">
        <span class="interruptor-texto"><strong>Modo económico</strong><span>${economico ? `Contando la opción más barata (ahorrás ${pesos(t.totalPlan - t.total)})` : 'Contando lo que pide el plan'}</span></span>
        <span class="interruptor-boton" aria-hidden="true"></span>
      </button>
      ${pasa ? `<button type="button" class="boton boton-primario boton-ajustar" data-accion="ajustar-presupuesto" data-semana="${numero}">✨ Ajustar a mi presupuesto</button>` : ''}
      <details class="desplegable total-detalle">
        <summary>Más detalle</summary>
        <ul class="total-lineas">
          ${t.yaTenes ? `<li><span>Lo que ya tenés de despensa (no se suma)</span><strong>${pesos(t.yaTenes)}</strong></li>` : ''}
          <li><span>Con lo que pide el plan, sin modo económico</span><strong>${pesos(t.totalPlan)}</strong></li>
          <li><span>Todo en Ta-Ta${t.porSuper.tata.conAlternativa ? ` (${t.porSuper.tata.conAlternativa} con alternativa)` : ''}</span><strong>${pesos(t.porSuper.tata.total)}</strong></li>
          ${t.ahorroClon ? `<li><span>Ahorro comprando ${t.cosasClon} cosas de almacén en El Clon</span><strong>${pesos(t.ahorroClon)}</strong></li>` : ''}
          ${t.opcional ? `<li><span>Lo opcional, aparte</span><strong>${pesos(t.opcional)}</strong></li>` : ''}
        </ul>
        <p class="nota-chica">Precios de las páginas web del ${fechaPrecios()}. Pueden cambiar. Tocá › en cada cosa para ver las opciones.</p>
      </details>
    </div>`;
}

// ---------------------------------------------------------------------
// La lista de la semana: categorías que se abren y se cierran
// ---------------------------------------------------------------------

const abiertas = new Set(); // categorías abiertas (no hace falta guardarlo)

// Cuando se abre o se cierra una categoría, se recuerda (para cuando se redibuja)
document.addEventListener('toggle', (evento) => {
  const det = evento.target;
  if (!(det instanceof HTMLDetailsElement) || !det.dataset.categoria) return;
  if (det.open) abiertas.add(det.dataset.categoria);
  else abiertas.delete(det.dataset.categoria);
}, true);

function bloqueCategoria({ id, emoji, nombre, filas, subtotal, hechos, total, nota = '' }) {
  return `
    <details class="categoria-compras" data-categoria="${id}" ${abiertas.has(id) ? 'open' : ''}>
      <summary>
        <span class="categoria-emoji" aria-hidden="true">${emoji}</span>
        <span class="categoria-nombre">${nombre}<small>${hechos} de ${total}</small></span>
        <span class="categoria-subtotal">${pesos(subtotal)}</span>
      </summary>
      ${nota}
      <ul class="items lista-compras">${filas}</ul>
    </details>`;
}

// ---------------------------------------------------------------------
// Ajustar a tu presupuesto: cambia comidas de la semana por otras del plan
// ---------------------------------------------------------------------

let propuesta = null; // { numero, ...lo que devuelve proponerAjuste }

function nombreDeComidaCambiada(c) {
  return `${fechaCorta(c.fecha)} · ${NOMBRES_DE_COMIDA[c.tipo].toLowerCase()}`;
}

function htmlCambio(c, deshacer = false) {
  return `
    <li class="cambio-menu">
      <span class="cambio-cuando">${nombreDeComidaCambiada(c)}</span>
      <span class="cambio-antes">${c.antes}</span>
      <span class="cambio-despues">→ ${c.despues}</span>
      ${deshacer ? `<button type="button" class="boton boton-chico" data-accion="deshacer-cambio-menu" data-fecha="${c.fecha}" data-tipo="${c.tipo}">Volver a lo del plan</button>` : ''}
    </li>`;
}

function hojaAjuste() {
  return `<div class="contenido-ajuste">${contenidoAjuste()}</div>`;
}

function contenidoAjuste() {
  const p = propuesta;
  const { presupuesto } = leerAjustes();
  if (!p) return '';
  if (!p.pasos.length) {
    return `
      <p>${p.sinDias ? 'Esta semana ya pasó: no hay comidas para cambiar.' : 'No encontré comidas del plan que salgan más baratas para esta semana.'}</p>
      ${p.faltaDespensa ? `<p class="nota-chica">Si ya tenés cosas de despensa (aceite, sal, especias...), marcalas con "Lo tengo": son ${pesos(p.faltaDespensa)} que no tendrías que gastar.</p>` : ''}
      <button type="button" class="boton" data-accion="cerrar-ajuste">Entendido</button>`;
  }
  return `
    <p>Cambio ${p.pasos.length} ${p.pasos.length === 1 ? 'comida' : 'comidas'} por otros platos <strong>del mismo plan</strong> que salen más baratos. Las porciones no cambian.</p>
    <div class="ajuste-numeros">
      <span><small>Ahora</small><s>${pesos(p.antes)}</s></span>
      <span><small>Con los cambios</small><strong>${pesos(p.total)}</strong></span>
    </div>
    <p class="${p.alcanza ? 'ok' : 'aviso-ajuste'}">${p.alcanza
      ? `Entrás en tus ${pesos(presupuesto)} y te sobran ${pesos(presupuesto - p.total)}.`
      : `Todavía te pasás ${pesos(p.total - presupuesto)}.${p.faltaDespensa ? ` Si ya tenés cosas de despensa, marcalas con "Lo tengo" (son ${pesos(p.faltaDespensa)}).` : ''}`}</p>
    <ul class="lista-cambios-menu">${p.pasos.map((c) => htmlCambio(c)).join('')}</ul>
    <div class="fila-botones">
      <button type="button" class="boton boton-primario" data-accion="aplicar-ajuste">Hacer los cambios</button>
      <button type="button" class="boton" data-accion="cerrar-ajuste">Cancelar</button>
    </div>
    <p class="nota-chica">Los ves en Hoy y en Recetas. Podés volver a lo del plan cuando quieras.</p>`;
}

function tarjetaCambiosDeMenu(numero) {
  const cambios = cambiosDeLaSemana(numero);
  if (!cambios.length) return '';
  return `
    <details class="tarjeta desplegable-tarjeta tarjeta-cambios-menu">
      <summary>🔄 ${cambios.length} ${cambios.length === 1 ? 'comida cambiada' : 'comidas cambiadas'} por tu presupuesto</summary>
      <ul class="lista-cambios-menu">${cambios.map((c) => htmlCambio(c, true)).join('')}</ul>
      <button type="button" class="boton boton-chico" data-accion="deshacer-semana-menu" data-semana="${numero}">Volver todo al menú del plan</button>
    </details>`;
}

function seccionCompras(hoy) {
  const numero = semanaElegida || semanaDeFecha(hoy).numero;
  const semana = SEMANAS.find((s) => s.numero === numero);
  const { categorias, extras, panchos, noHaceFalta } = listaDeLaSemana(numero);
  const tachados = tachadosDeLaSemana(numero);
  const { economico } = leerAjustes();
  const montoDe = (item) => {
    const p = preciosDe(item.id, item.necesidad);
    if (!p?.mejor || p.opcional || (p.despensa && loTengo(item.id))) return 0;
    return costo(opcionElegida(p, economico));
  };
  const esDespensa = (id) => Boolean(preciosDe(id)?.despensa);

  // Lo de despensa va aparte, con "Lo tengo"
  const todos = [...categorias.flatMap((c) => c.items), ...extras];
  const deDespensa = todos.filter((i) => esDespensa(i.id));
  const paraComprar = todos.filter((i) => !esDespensa(i.id));
  const hechos = paraComprar.filter((i) => tachados[i.id]).length;

  const chips = SEMANAS.map((s) => {
    const activa = s.numero === numero;
    return `
      <button type="button" class="chip-semana ${activa ? 'activa' : ''}" data-accion="compras-semana" data-semana="${s.numero}" aria-pressed="${activa}">
        <strong>Semana ${s.numero}</strong><span>${rangoDeSemana(s)}</span>
      </button>`;
  });

  const bloques = categorias.map((c) => {
    const items = c.items.filter((i) => !esDespensa(i.id));
    if (!items.length) return '';
    return bloqueCategoria({
      id: c.id, emoji: c.emoji, nombre: c.nombre,
      filas: items.map((i) => filaCompra(numero, i, tachados, economico)).join(''),
      subtotal: items.reduce((suma, i) => suma + montoDe(i), 0),
      hechos: items.filter((i) => tachados[i.id]).length, total: items.length,
    });
  });
  const extrasAComprar = extras.filter((e) => !esDespensa(e.id));
  if (extrasAComprar.length) {
    bloques.push(bloqueCategoria({
      id: 'extras', emoji: '📝', nombre: 'Según las recetas',
      nota: '<p class="nota-chica con-margen">No están en la lista del plan, pero los piden recetas de esta semana.</p>',
      filas: extrasAComprar.map((e) => filaCompra(numero, e, tachados, economico, e.para)).join(''),
      subtotal: extrasAComprar.reduce((suma, i) => suma + montoDe(i), 0),
      hechos: extrasAComprar.filter((i) => tachados[i.id]).length, total: extrasAComprar.length,
    }));
  }
  if (deDespensa.length) {
    bloques.push(bloqueCategoria({
      id: 'despensa', emoji: '🏺', nombre: 'Despensa',
      nota: '<p class="nota-chica con-margen">Dura varias semanas. Marcá lo que ya tenés: no se suma hasta que lo desmarques.</p>',
      filas: deDespensa.map((i) => filaDespensa(i, economico)).join(''),
      subtotal: deDespensa.reduce((suma, i) => suma + montoDe(i), 0),
      hechos: deDespensa.filter((i) => loTengo(i.id)).length, total: deDespensa.length,
    }));
  }

  return `
    <div class="fila-deslizable fila-semanas" role="group" aria-label="Semana">${chips.join('')}</div>
    ${tarjetaTotal(todos, tachados, numero)}
    ${tarjetaCambiosDeMenu(numero)}
    <div class="checklist lista-compras-caja ${hechos === paraComprar.length ? 'completo' : ''}">
      <div class="checklist-cabecera">
        <span><strong>Semana ${numero}</strong> · ${rangoDeSemana(semana)} · ${hechos} de ${paraComprar.length} en el carrito</span>
        <div class="barra-progreso" role="progressbar" aria-valuemin="0" aria-valuemax="${paraComprar.length}" aria-valuenow="${hechos}">
          <span style="width:${Math.round((hechos / Math.max(1, paraComprar.length)) * 100)}%"></span>
        </div>
      </div>
      ${panchos ? `<p class="nota-panchos">🌭 Esta semana hay panchos (${fechaCorta(panchos)}).</p>` : ''}
      ${bloques.join('')}
      ${noHaceFalta.length ? `<p class="nota-chica con-margen no-hace-falta">Esta semana no hace falta: ${noHaceFalta.map((i) => i.texto.replace(/^\d+ /, '').toLowerCase()).join(', ')}.</p>` : ''}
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

let ultimoHoy = null; // la fecha de hoy que recibió la pantalla

export function pantallaRecetas(hoy) {
  ultimoHoy = hoy;
  const pestanas = SECCIONES.map((s) => `
    <button type="button" class="segmento ${s.id === seccion ? 'activo' : ''}" data-accion="recetas-seccion" data-seccion="${s.id}" aria-pressed="${s.id === seccion}">${s.nombre}</button>`);
  const contenido = { recetas: seccionRecetas, casa: seccionEnCasa, compras: seccionCompras }[seccion](hoy);
  const subtitulo = {
    recetas: 'Para 1 porción, en medidas caseras.',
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
    abrirHoja(RECETAS[receta].nombre, () => htmlReceta(receta, undefined, { conTitulo: false }));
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
  'despensa-tengo'({ item }) {
    cambiarLoTengo(item);
    return 'redibujar';
  },
  'modo-economico'() {
    cambiarAjustes({ economico: !leerAjustes().economico });
    return 'redibujar';
  },
  'cambiar-presupuesto'() {
    abrirHoja('Presupuesto semanal', hojaPresupuesto);
    document.getElementById('presupuesto')?.focus();
  },
  'guardar-presupuesto'() {
    const valor = Math.round(Number(document.getElementById('presupuesto')?.value));
    if (!Number.isFinite(valor) || valor <= 0) {
      document.getElementById('presupuesto')?.setAttribute('aria-invalid', 'true');
      return undefined;
    }
    cambiarAjustes({ presupuesto: valor });
    cerrarHoja();
    return 'redibujar';
  },
  'compras-precios'({ item, texto, necesidad }) {
    abrirHoja(texto, () => hojaPrecios(item, Number(necesidad) || 0));
  },
  'ajustar-presupuesto'({ semana }) {
    const numero = Number(semana);
    const hoy = ultimoHoy;
    const { categorias, extras } = listaDeLaSemana(numero);
    const faltaDespensa = [...categorias.flatMap((c) => c.items), ...extras]
      .map((i) => preciosDe(i.id))
      .filter((p, n, todos) => p?.despensa && p.mejor && !p.opcional && todos.indexOf(p) === n)
      .reduce((suma, p) => suma + costo(opcionElegida(p, true)), 0);
    const yaMarcada = [...categorias.flatMap((c) => c.items), ...extras]
      .filter((i) => preciosDe(i.id)?.despensa && loTengo(i.id))
      .reduce((suma, i) => suma + costo(opcionElegida(preciosDe(i.id), true)), 0);
    cambiarAjustes({ economico: true });
    const ultimoDia = SEMANAS.find((s) => s.numero === numero).hasta;
    propuesta = {
      numero,
      ...proponerAjuste(numero, leerAjustes().presupuesto, hoy),
      faltaDespensa: Math.max(0, faltaDespensa - yaMarcada),
      sinDias: ultimoDia < hoy,
    };
    abrirHoja('Ajustar a tu presupuesto', hojaAjuste);
    return 'redibujar';
  },
  'aplicar-ajuste'() {
    if (propuesta) aplicarAjuste(propuesta);
    propuesta = null;
    cerrarHoja();
    return 'redibujar';
  },
  'cerrar-ajuste'() {
    propuesta = null;
    cerrarHoja();
  },
  'deshacer-cambio-menu'({ fecha, tipo }) {
    deshacerCambio(fecha, tipo);
    return 'redibujar';
  },
  'deshacer-semana-menu'({ semana }) {
    deshacerSemana(Number(semana));
    return 'redibujar';
  },
  'compras-destachar'({ semana }) {
    destacharSemana(Number(semana));
    return 'redibujar';
  },
};

// "Enter" en el presupuesto guarda (y no recarga la página)
document.addEventListener('submit', (evento) => {
  if (evento.target.dataset?.form === 'presupuesto') {
    evento.preventDefault();
    document.querySelector('[data-accion="guardar-presupuesto"]')?.click();
  }
});
