// =====================================================================
// precios-lista.js — Precios de la lista de compras (Ta-Ta y El Clon)
//
// NO SE EDITA A MANO: lo arma "node herramientas/precios.mjs actualizar"
// a partir de herramientas/precios-elegidos.json.
// =====================================================================

export const FECHA_DE_PRECIOS = '2026-12-21';

export const PRECIOS = {
  "carnes-1": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"18714","unidades":1,"rol":"base","nota":"","nombre":"Suprema De Pollo Congeladas 1 Kg","precio":479,"precioLista":479,"hayStock":true,"url":"https://www.tata.com.uy/suprema-de-pollo-congeladas-1-kg-1000056970-18798/p"},
      {"super":"tata","id":"164133","unidades":1,"rol":"alternativa","nota":"Muslo en vez de suprema: más barato","nombre":"Muslo Corto De Pollo Congelado","precio":349,"precioLista":349,"hayStock":true,"url":"https://www.tata.com.uy/muslo-corto-de-pollo-congelado-1000056959-164714/p"},
    ],
  },
  "carnes-2": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"117481","unidades":1,"rol":"base","nota":"Bandeja de 400 g","nombre":"Carne Picada Premium 400 G","precio":187.6,"precioLista":187.6,"hayStock":true,"url":"https://www.tata.com.uy/carne-picada-premium-400-g-118945/p"},
      {"super":"tata","id":"155525","unidades":1,"rol":"alternativa","nota":"800 g congelada: más barata por kilo, no dice \"magra\"","nombre":"Carne Picada Congelada 800 g 1 U","precio":299,"precioLista":299,"hayStock":true,"url":"https://www.tata.com.uy/carne-picada-congelada-800-g-1-u-1000496206-156878/p"},
    ],
  },
  "carnes-3": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"23375","unidades":0.5,"rol":"base","nota":"Precio por kilo: ½ kg son 2 o 3 bifes","nombre":"Nalga Especial 1 Kg","precio":479,"precioLista":479,"hayStock":true,"url":"https://www.tata.com.uy/nalga-especial-1-kg-23456/p"},
      {"super":"tata","id":"8438","unidades":1,"rol":"alternativa","nota":"Ya feteada para milanesa, unos 900 g (sobra para congelar)","nombre":"Nalga Feteada Envasado Al Vacío Para Milanesa","precio":597.71,"precioLista":597.71,"hayStock":true,"url":"https://www.tata.com.uy/nalga-feteada-envasado-al-vacio-para-milanesa-8530/p"},
    ],
  },
  "carnes-4": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"1419","unidades":1,"rol":"base","nota":"Vienen 15","nombre":"Huevos Colorados TaTa 15 U","precio":210,"precioLista":210,"hayStock":true,"url":"https://www.tata.com.uy/huevos-colorados-ta-ta-15-u-1000048070-8428/p"},
      {"super":"tata","id":"163899","unidades":1,"rol":"alternativa","nota":"La docena justa","nombre":"Huevo Rosado Premium Prodhin 12 U","precio":289,"precioLista":289,"hayStock":true,"url":"https://www.tata.com.uy/huevo-rosado-premium-prodhin-12-u-164480/p"},
      {"super":"tata","id":"19073","unidades":1,"rol":"alternativa","nota":"30 huevos: más barato por huevo, para 2 semanas","nombre":"Huevos Pack Familiar Oferta 30 U","precio":299,"precioLista":299,"hayStock":true,"url":"https://www.tata.com.uy/huevos-pack-familiar-oferta-30-u-19155/p"},
    ],
  },
  "lacteos-1": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"1280","unidades":3,"rol":"base","nota":"3 de 1 litro","nombre":"Leche Fresca Conaprole Entera 1 L","precio":45.5,"precioLista":45.5,"hayStock":true,"url":"https://www.tata.com.uy/leche-fresca-conaprole-entera-1-l-1000047725-1280/p"},
      {"super":"tata","id":"121425","unidades":3,"rol":"alternativa","nota":"Larga vida: dura más sin abrir","nombre":"Leche Ultra Entera TaTa 1 L","precio":46,"precioLista":46,"hayStock":true,"url":"https://www.tata.com.uy/leche-ultra-entera-ta-ta-1-l-1000431758-123093/p"},
      {"super":"clon","id":"24766","unidades":3,"rol":"base","nota":"Larga vida, 3 de 1 litro","nombre":"LECHE LARGA VIDA BLANCANUBE 1L ENTERA","precio":65,"precioLista":65,"hayStock":null,"url":"https://www.elclon.com.uy/catalogo/leche-larga-vida-blancanube-1l-entera_24766_0"},
    ],
  },
  "lacteos-2": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"2575","unidades":4,"rol":"base","nota":"4 potes de 190 g","nombre":"Yogur Yogurísimo Natural Sin Azúcar 190 g","precio":55,"precioLista":55,"hayStock":true,"url":"https://www.tata.com.uy/yogur-yogurisimo-natural-190-g-1000047449-2555/p"},
      {"super":"tata","id":"9968","unidades":2,"rol":"alternativa","nota":"2 potes grandes de 460 g: más barato por gramo","nombre":"Yogur Yogurisimo Natural Sin Azúcar 460 g","precio":105,"precioLista":116,"hayStock":true,"url":"https://www.tata.com.uy/yogur-yogurisimo-natural-sin-azucar-460-g-1000149998-10060/p"},
    ],
  },
  "lacteos-3": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"8010","unidades":1.5,"rol":"base","nota":"Precio de 100 g: pedí 150 g en la fiambrería","nombre":"Queso Danbo Conaprole 100 G","precio":59,"precioLista":59,"hayStock":true,"url":"https://www.tata.com.uy/queso-danbo-conaprole-100-g-8010/p"},
      {"super":"tata","id":"174135","unidades":1,"rol":"alternativa","nota":"Paquete de 120 g ya en fetas","nombre":"Queso Tonadita Danbo En Fetas 120 g","precio":119,"precioLista":119,"hayStock":true,"url":"https://www.tata.com.uy/queso-tonadita-danbo-en-fetas-120-g-1000616223-175004/p"},
    ],
  },
  "lacteos-4": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"7990","unidades":2,"rol":"base","nota":"Precio de 100 g: pedí 200 g","nombre":"Queso Muzzarella Conaprole 100 G","precio":48,"precioLista":48,"hayStock":true,"url":"https://www.tata.com.uy/queso-muzzarella-conaprole-100-g-7990/p"},
      {"super":"tata","id":"17319","unidades":1,"rol":"alternativa","nota":"Ya rallada, 200 g","nombre":"Muzzarella Rallada Farming 200 G","precio":190,"precioLista":190,"hayStock":true,"url":"https://www.tata.com.uy/muzzarella-rallada-farming-200-g-17398/p"},
    ],
  },
  "lacteos-5": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"876","unidades":1,"rol":"base","nota":"Sobre de 80 g","nombre":"Queso Rallado Conaprole Sobre 80 G","precio":125,"precioLista":125,"hayStock":true,"url":"https://www.tata.com.uy/queso-rallado-conaprole-sobre-80-g-876/p"},
      {"super":"tata","id":"3937","unidades":1,"rol":"alternativa","nota":"Sobre chico de 40 g","nombre":"Queso Rallado Conaprole Sobre 40 G","precio":66,"precioLista":66,"hayStock":true,"url":"https://www.tata.com.uy/queso-rallado-conaprole-sobre-40-g-3917/p"},
    ],
  },
  "verduras-1": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"1367","unidades":2,"rol":"base","nota":"2 kg","nombre":"Papa Rosada 1 Kg","precio":85,"precioLista":85,"hayStock":true,"url":"https://www.tata.com.uy/papa-rosada-1-kg-1367/p"},
    ],
  },
  "verduras-2": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"3823","unidades":1,"rol":"base","nota":"1 kg","nombre":"Cebolla 1 Kg","precio":99,"precioLista":99,"hayStock":true,"url":"https://www.tata.com.uy/cebolla-1-kg-1000056519-3803/p"},
      {"super":"tata","id":"3825","unidades":2,"rol":"alternativa","nota":"Colorada, 2 de 500 g","nombre":"Cebolla Colorada 500 G","precio":54.5,"precioLista":54.5,"hayStock":true,"url":"https://www.tata.com.uy/cebolla-colorada-500-g-3805/p"},
    ],
  },
  "verduras-3": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"3816","unidades":1,"rol":"base","nota":"1 kg","nombre":"Zanahoria 1 Kg","precio":45,"precioLista":45,"hayStock":true,"url":"https://www.tata.com.uy/zanahoria-1-kg-3796/p"},
      {"super":"tata","id":"1368","unidades":2,"rol":"alternativa","nota":"En bolsa, 2 de 500 g","nombre":"Zanahoria Bolsa 500 G","precio":55,"precioLista":55,"hayStock":true,"url":"https://www.tata.com.uy/zanahoria-bolsa-500-g-1368/p"},
    ],
  },
  "verduras-4": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"3832","unidades":2,"rol":"base","nota":"2 de 500 g","nombre":"Tomate 500 G","precio":64.5,"precioLista":64.5,"hayStock":true,"url":"https://www.tata.com.uy/tomate-500-g-3812/p"},
      {"super":"tata","id":"169427","unidades":1,"rol":"alternativa","nota":"Tomate Express, 1 kg","nombre":"Tomate Express 1 Kg","precio":149,"precioLista":149,"hayStock":true,"url":"https://www.tata.com.uy/tomate-express-1-kg-1000385316-170038/p"},
    ],
  },
  "verduras-5": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"1376","unidades":1,"rol":"base","nota":"Precio por kilo","nombre":"Zapallo Kabutia 1 Kg","precio":135,"precioLista":135,"hayStock":true,"url":"https://www.tata.com.uy/zapallo-kabutia-1-kg-1376/p"},
      {"super":"tata","id":"3818","unidades":1,"rol":"alternativa","nota":"Boniato, precio por kilo","nombre":"Boniato Arapey 1 Kg","precio":155,"precioLista":155,"hayStock":true,"url":"https://www.tata.com.uy/boniato-arapey-1-kg-3798/p"},
    ],
  },
  "verduras-6": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"8453","unidades":1,"rol":"base","nota":"1 planta","nombre":"Lechuga Mantecosa De Invernáculo 1 U","precio":49,"precioLista":49,"hayStock":true,"url":"https://www.tata.com.uy/lechuga-mantecosa-de-invernaculo-1-u-1000056612-8545/p"},
      {"super":"tata","id":"8645","unidades":1,"rol":"alternativa","nota":"Lechuga crespa","nombre":"Lechuga Crespa Invernáculo 1 U","precio":49,"precioLista":49,"hayStock":true,"url":"https://www.tata.com.uy/lechuga-crespa-invernaculo-1-u-1000056628-8737/p"},
      {"super":"tata","id":"3843","unidades":1,"rol":"alternativa","nota":"Repollo, precio por kilo","nombre":"Repollo Blanco 1 Kg","precio":79,"precioLista":79,"hayStock":true,"url":"https://www.tata.com.uy/repollo-blanco-1-kg-3823/p"},
    ],
  },
  "verduras-7": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"8354","unidades":1,"rol":"base","nota":"Bolsa de 500 g (son más de 2)","nombre":"Limón 500 g","precio":29.5,"precioLista":29.5,"hayStock":true,"url":"https://www.tata.com.uy/limon-500-g-1000056281-8446/p"},
    ],
  },
  "verduras-8": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"1377","unidades":1,"rol":"base","nota":"Bandeja de 500 g","nombre":"Morrón Rojo 500 G","precio":99.5,"precioLista":99.5,"hayStock":true,"url":"https://www.tata.com.uy/morron-rojo-500-g-1377/p"},
      {"super":"tata","id":"146160","unidades":0.5,"rol":"alternativa","nota":"Morrón verde, ½ kg: más barato que el rojo","nombre":"Morron Verde 1 Kg","precio":139,"precioLista":139,"hayStock":true,"url":"https://www.tata.com.uy/morron-verde-1-kg-147486/p"},
    ],
  },
  "frutas-1": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"21655","unidades":1.5,"rol":"base","nota":"1,5 kg","nombre":"Banana Ecuador Dole 1 Kg","precio":135,"precioLista":135,"hayStock":true,"url":"https://www.tata.com.uy/banana-ecuador-dole-1-kg-21742/p"},
    ],
  },
  "frutas-2": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"3802","unidades":2,"rol":"base","nota":"Durazno, 2 kg","nombre":"Durazno 1 Kg","precio":119,"precioLista":119,"hayStock":true,"url":"https://www.tata.com.uy/durazno-1-kg-3782/p"},
      {"super":"tata","id":"171064","unidades":2,"rol":"alternativa","nota":"Durazno petaca, 2 kg","nombre":"Durazno Petaca kg","precio":89,"precioLista":129,"hayStock":true,"url":"https://www.tata.com.uy/durazno-petaca-kg-1000349676-171723/p"},
      {"super":"tata","id":"8439","unidades":2,"rol":"alternativa","nota":"Manzana, 2 kg","nombre":"Manzana Cripps Pink 1 Kg","precio":89,"precioLista":119,"hayStock":true,"url":"https://www.tata.com.uy/manzana-cripps-pink-1-kg-8531/p"},
      {"super":"tata","id":"1356","unidades":2,"rol":"alternativa","nota":"Naranja, 2 kg: la más barata","nombre":"Naranja 1 Kg","precio":59,"precioLista":59,"hayStock":true,"url":"https://www.tata.com.uy/naranja-1-kg-1000056302-1356/p"},
    ],
  },
  "almacen-1": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"11679","unidades":1,"rol":"base","nota":"400 g","nombre":"Avena TaTa 400 g","precio":63,"precioLista":63,"hayStock":true,"url":"https://www.tata.com.uy/avena-ta-ta-400-g-1000152493-11764/p"},
      {"super":"tata","id":"495","unidades":1,"rol":"alternativa","nota":"Paquete chico de 200 g","nombre":"Avena Instantánea Puritas 200 G","precio":25,"precioLista":42,"hayStock":true,"url":"https://www.tata.com.uy/avena-instantanea-puritas-200-g-495/p"},
      {"super":"clon","id":"30263","unidades":1,"rol":"base","nota":"1 kg: rinde más de una semana","nombre":"AVENA LAMINADA DUKITA 1KG","precio":85,"precioLista":129,"hayStock":null,"url":"https://www.elclon.com.uy/catalogo/avena-laminada-dukita-1kg_30263_0"},
    ],
  },
  "almacen-2": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"3463","unidades":1,"rol":"base","nota":"1 kg","nombre":"Arroz Patna Vida 1 Kg","precio":38,"precioLista":45,"hayStock":true,"url":"https://www.tata.com.uy/arroz-patna-vida-1-kg-3443/p"},
      {"super":"tata","id":"1430","unidades":1,"rol":"alternativa","nota":"1 kg","nombre":"Arroz Blanco TaTa 1 Kg","precio":49,"precioLista":55,"hayStock":true,"url":"https://www.tata.com.uy/arroz-blanco-ta-ta-1-kg-1000054282-8421/p"},
    ],
  },
  "almacen-3": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"173202","unidades":1,"rol":"base","nota":"400 g","nombre":"Fideos Aída Tirabuzones 400 g","precio":29,"precioLista":35,"hayStock":true,"url":"https://www.tata.com.uy/fideos-aida-tirabuzones-400-g-1000599329-174024/p"},
      {"super":"tata","id":"3434","unidades":1,"rol":"alternativa","nota":"400 g","nombre":"Fideos Natural TaTa Tirabuzón 400 g","precio":45,"precioLista":45,"hayStock":true,"url":"https://www.tata.com.uy/fideos-natural-ta-ta-tirabuzon-400-g-1000054308-3414/p"},
      {"super":"clon","id":"1197","unidades":1,"rol":"base","nota":"500 g","nombre":"FIDEOS LAS ACACIAS AL HUEVO SPAGHETTI DE 500 GRS","precio":75,"precioLista":79,"hayStock":null,"url":"https://www.elclon.com.uy/catalogo/fideos-las-acacias-al-huevo-spaghetti-de-500-grs_1197_0"},
    ],
  },
  "almacen-4": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"1434","unidades":1,"rol":"base","nota":"420 g","nombre":"Lentejas TaTa 420 g","precio":50,"precioLista":50,"hayStock":true,"url":"https://www.tata.com.uy/lentejas-ta-ta-420-g-1000054291-8417/p"},
      {"super":"tata","id":"173068","unidades":1,"rol":"alternativa","nota":"Ya remojadas: se cocinan más rápido","nombre":"Lentejas Inalpa Remojadas 300 g","precio":35,"precioLista":35,"hayStock":true,"url":"https://www.tata.com.uy/lentejas-inalpa-remojadas-300-g-1000601646-173924/p"},
      {"super":"clon","id":"21556","unidades":1,"rol":"base","nota":"450 g","nombre":"LENTEJAS 450 GR METRO","precio":89,"precioLista":99,"hayStock":null,"url":"https://www.elclon.com.uy/catalogo/lentejas-450-gr-metro_21556_0"},
      {"super":"clon","id":"65152","unidades":1,"rol":"alternativa","nota":"Ya remojadas","nombre":"Lenteja 300 Grs. Inalpa","precio":30,"precioLista":39,"hayStock":null,"url":"https://www.elclon.com.uy/catalogo/lenteja-300-grs-inalpa_65152_0"},
    ],
  },
  "almacen-5": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"10920","unidades":2,"rol":"base","nota":"2 cajas de 1 kg","nombre":"Pulpa De Tomate TaTa Tamizada 1.02 Kg","precio":53,"precioLista":53,"hayStock":true,"url":"https://www.tata.com.uy/pulpa-de-tomate-ta-ta-tamizada-1-02-kg-1000152093-11008/p"},
      {"super":"tata","id":"412","unidades":2,"rol":"alternativa","nota":"2 cajas de 1 kg","nombre":"Pulpa De Tomate Tamizada Pontevedra 1.02 Kg","precio":55,"precioLista":75,"hayStock":true,"url":"https://www.tata.com.uy/pulpa-de-tomate-tamizada-pontevedra-1-02-kg-1000051831-412/p"},
      {"super":"clon","id":"30296","unidades":2,"rol":"alternativa","nota":"Viene condimentada (no es pulpa sola)","nombre":"PULPA SALSA TOMATE CONDIMENTADA DON PERITA 1020G","precio":52,"precioLista":52,"hayStock":null,"url":"https://www.elclon.com.uy/catalogo/pulpa-salsa-tomate-condimentada-don-perita-1020g_30296_0"},
      {"super":"clon","id":"6568","unidades":2,"rol":"base","nota":"2 cajas de 1 kg","nombre":"PULPA DE TOMATE GOURMET 1030G CONCENTRADA","precio":75,"precioLista":89,"hayStock":null,"url":"https://www.elclon.com.uy/catalogo/pulpa-de-tomate-gourmet-1030g-concentrada_6568_0"},
    ],
  },
  "almacen-6": {
    despensa: true, opcional: false,
    opciones: [
      {"super":"tata","id":"135197","unidades":1,"rol":"base","nota":"500 g","nombre":"Pan Rallado Morixe 500 g","precio":50,"precioLista":89,"hayStock":true,"url":"https://www.tata.com.uy/pan-rallado-morixe-500-g-1000412193-136799/p"},
      {"super":"clon","id":"31592","unidades":1,"rol":"base","nota":"500 g","nombre":"PAN RALLADO SAN AGUSTIN 500GR","precio":64,"precioLista":65,"hayStock":null,"url":"https://www.elclon.com.uy/catalogo/pan-rallado-san-agustin-500gr_31592_0"},
    ],
  },
  "almacen-7": {
    despensa: true, opcional: false,
    opciones: [
      {"super":"tata","id":"173796","unidades":1,"rol":"base","nota":"1 kg","nombre":"Harina TaTa 0 1 Kg","precio":29,"precioLista":35,"hayStock":true,"url":"https://www.tata.com.uy/harina-ta-ta-0-1-kg-1000607296-174689/p"},
      {"super":"tata","id":"3386","unidades":1,"rol":"alternativa","nota":"0000, 1 kg","nombre":"Harina 0000 Cañuelas 1 Kg","precio":50,"precioLista":59,"hayStock":true,"url":"https://www.tata.com.uy/harina-0000-cañuelas-1-kg-3366/p"},
      {"super":"clon","id":"22016","unidades":1,"rol":"base","nota":"0000, 1 kg","nombre":"HARINA TRIGO LAS ACACIAS 0000 1 KG","precio":45,"precioLista":58,"hayStock":null,"url":"https://www.elclon.com.uy/catalogo/harina-trigo-las-acacias-0000-1-kg_22016_0"},
    ],
  },
  "almacen-8": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"1448","unidades":1,"rol":"base","nota":"Pan lacteado 500 g","nombre":"Pan Lacteado TaTa 500 g","precio":89,"precioLista":104,"hayStock":true,"url":"https://www.tata.com.uy/pan-lacteado-ta-ta-500-g-1000056265-1448/p"},
      {"super":"tata","id":"164061","unidades":1,"rol":"alternativa","nota":"Pan blanco 390 g","nombre":"Pan Blanco Bauducco 390 G","precio":79,"precioLista":105,"hayStock":true,"url":"https://www.tata.com.uy/pan-blanco-bauducco-390-g-164642/p"},
    ],
  },
  "almacen-9": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"805","unidades":1,"rol":"alternativa","nota":"No hay pan árabe en ninguno de los dos: las rapiditas sirven de base","nombre":"Rapiditas Tradicional Bimbo 10 U","precio":168,"precioLista":168,"hayStock":true,"url":"https://www.tata.com.uy/rapiditas-tradicional-bimbo-10-u-805/p"},
    ],
  },
  "almacen-10": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"173080","unidades":1,"rol":"base","nota":"300 g","nombre":"Choclo En Grano Ideal 300 g","precio":35,"precioLista":40,"hayStock":true,"url":"https://www.tata.com.uy/choclo-en-grano-ideal-300-g-1000051615-173938/p"},
      {"super":"tata","id":"1337","unidades":1,"rol":"alternativa","nota":"300 g","nombre":"Choclo En Grano TaTa 300 g","precio":46,"precioLista":46,"hayStock":true,"url":"https://www.tata.com.uy/choclo-en-grano-ta-ta-300-g-1000054258-1337/p"},
      {"super":"clon","id":"11732","unidades":1,"rol":"base","nota":"300 g","nombre":"CHOCLO EN GRANO PEQUEÑA GRANJA LATA 300G","precio":39,"precioLista":39,"hayStock":null,"url":"https://www.elclon.com.uy/catalogo/choclo-en-grano-pequena-granja-lata-300g_11732_0"},
    ],
  },
  "almacen-11": {
    despensa: true, opcional: false,
    opciones: [
      {"super":"tata","id":"8298","unidades":1,"rol":"base","nota":"Girasol 900 ml","nombre":"Aceite De Girasol TaTa 900 ml","precio":99,"precioLista":99,"hayStock":true,"url":"https://www.tata.com.uy/aceite-de-girasol-ta-ta-900-ml-1000111384-8298/p"},
      {"super":"tata","id":"85928","unidades":1,"rol":"alternativa","nota":"Soja 900 ml: más barato","nombre":"Aceite De Soja Condesa Bot 900 Ml","precio":77,"precioLista":77,"hayStock":true,"url":"https://www.tata.com.uy/aceite-de-soja-condesa-bot-900-ml-86689/p"},
      {"super":"clon","id":"63051","unidades":1,"rol":"alternativa","nota":"Bidón de 5 litros: dura muchas semanas","nombre":"ACEITE GIRASOL BIDON 5L OPTIMO","precio":529,"precioLista":649,"hayStock":null,"url":"https://www.elclon.com.uy/catalogo/aceite-girasol-bidon-5l-optimo_63051_0"},
    ],
  },
  "almacen-12": {
    despensa: true, opcional: false,
    opciones: [
      {"super":"tata","id":"149560","unidades":1,"rol":"base","nota":"500 g","nombre":"Sal Fina Tresal 500G","precio":57,"precioLista":57,"hayStock":true,"url":"https://www.tata.com.uy/sal-fina-tresal-500g-1000435992-151218/p"},
      {"super":"clon","id":"81255","unidades":1,"rol":"base","nota":"500 g","nombre":"SAL FINA PAQ. 500G SEK YODOFLUORADA","precio":55,"precioLista":55,"hayStock":null,"url":"https://www.elclon.com.uy/catalogo/sal-fina-paq-500g-sek-yodofluorada_81255_0"},
    ],
  },
  "almacen-13": {
    despensa: true, opcional: false,
    opciones: [
      {"super":"tata","id":"8309","unidades":1,"rol":"base","nota":"25 g","nombre":"Condimento Orégano TaTa 25 g","precio":60,"precioLista":60,"hayStock":true,"url":"https://www.tata.com.uy/condimento-oregano-ta-ta-25-g-1000141395-8309/p"},
      {"super":"clon","id":"945016","unidades":1,"rol":"base","nota":"30 g","nombre":"Orégano Dukita 30g","precio":49,"precioLista":49,"hayStock":null,"url":"https://www.elclon.com.uy/catalogo/oregano-dukita-30g_945016_0"},
      {"super":"clon","id":"10145","unidades":1,"rol":"alternativa","nota":"Sobre chico de 15 g","nombre":"Orégano Cosecha Dorada 15g","precio":15,"precioLista":15,"hayStock":null,"url":"https://www.elclon.com.uy/catalogo/oregano-cosecha-dorada-15g_10145_0"},
    ],
  },
  "almacen-14": {
    despensa: true, opcional: false,
    opciones: [
      {"super":"tata","id":"8311","unidades":1,"rol":"base","nota":"25 g","nombre":"Condimento Pimentón TaTa 25 g","precio":64,"precioLista":64,"hayStock":true,"url":"https://www.tata.com.uy/condimento-pimenton-ta-ta-25-g-1000142810-8311/p"},
      {"super":"clon","id":"10146","unidades":1,"rol":"base","nota":"25 g","nombre":"Pimentón Cosecha Dorada 25g","precio":18,"precioLista":19,"hayStock":null,"url":"https://www.elclon.com.uy/catalogo/pimenton-cosecha-dorada-25g_10146_0"},
    ],
  },
  "almacen-15": {
    despensa: true, opcional: false,
    opciones: [
      {"super":"clon","id":"30964","unidades":1,"rol":"base","nota":"Pote de 100 g","nombre":"AJO EN POLVO DEL REY POTE 100G","precio":120,"precioLista":120,"hayStock":null,"url":"https://www.elclon.com.uy/catalogo/ajo-en-polvo-del-rey-pote-100g_30964_0"},
      {"super":"tata","id":"3824","unidades":1,"rol":"alternativa","nota":"En Ta-Ta no hay ajo en polvo: ajo fresco (1 cabeza)","nombre":"Ajo","precio":39,"precioLista":39,"hayStock":true,"url":"https://www.tata.com.uy/ajo-3804/p"},
    ],
  },
  "almacen-16": {
    despensa: true, opcional: false,
    opciones: [
      {"super":"tata","id":"79455","unidades":1,"rol":"base","nota":"25 g","nombre":"Condimento Canela Molida TaTa 25 g","precio":105,"precioLista":105,"hayStock":true,"url":"https://www.tata.com.uy/condimento-canela-molida-ta-ta-25-g-1000370698-80157/p"},
      {"super":"clon","id":"31407","unidades":1,"rol":"base","nota":"25 g","nombre":"CANELA MOLIDA 25G EL EMIGRANTE","precio":72,"precioLista":79,"hayStock":null,"url":"https://www.elclon.com.uy/catalogo/canela-molida-25g-el-emigrante_31407_0"},
    ],
  },
  "almacen-17": {
    despensa: true, opcional: false,
    opciones: [
      {"super":"tata","id":"6997","unidades":1,"rol":"base","nota":"25 g","nombre":"Condimento Comino Molido La Manchega 25 G","precio":87,"precioLista":87,"hayStock":true,"url":"https://www.tata.com.uy/condimento-comino-molido-la-manchega-25-g-6997/p"},
      {"super":"clon","id":"32802","unidades":1,"rol":"base","nota":"25 g","nombre":"Comino molido El Emigrante 25g","precio":75,"precioLista":75,"hayStock":null,"url":"https://www.elclon.com.uy/catalogo/comino-molido-el-emigrante-25g_32802_0"},
    ],
  },
  "almacen-18": {
    despensa: true, opcional: false,
    opciones: [
      {"super":"tata","id":"153772","unidades":1,"rol":"base","nota":"200 g","nombre":"Aderezo Mostaza Pontevedra 200 G","precio":60,"precioLista":60,"hayStock":true,"url":"https://www.tata.com.uy/aderezo-mostaza-pontevedra-200-g-155080/p"},
      {"super":"clon","id":"4971","unidades":1,"rol":"base","nota":"200 g","nombre":"MOSTAZA ODERICH D/P 200G","precio":35,"precioLista":39,"hayStock":null,"url":"https://www.elclon.com.uy/catalogo/mostaza-oderich-d-p-200g_4971_0"},
    ],
  },
  "almacen-19": {
    despensa: true, opcional: false,
    opciones: [
      {"super":"tata","id":"50516","unidades":1,"rol":"base","nota":"Sobre de 11 g","nombre":"Levadura Seca Instantanea TaTa 11 g","precio":23,"precioLista":23,"hayStock":true,"url":"https://www.tata.com.uy/levadura-seca-instantanea-ta-ta-11-g-1000358972-50939/p"},
    ],
  },
  "almacen-20": {
    despensa: true, opcional: true,
    opciones: [
      {"super":"clon","id":"91823","unidades":1,"rol":"base","nota":"200 g (en Ta-Ta no hay)","nombre":"MAIZ PISINGALLO LA ABUNDANCIA 200G","precio":34,"precioLista":34,"hayStock":null,"url":"https://www.elclon.com.uy/catalogo/maiz-pisingallo-la-abundancia-200g_91823_0"},
    ],
  },
  "almacen-21": {
    despensa: true, opcional: true,
    opciones: [
      {"super":"tata","id":"11683","unidades":1,"rol":"base","nota":"Cacao 100 %, 200 g","nombre":"Cacao 100% Nestle 200 G","precio":305,"precioLista":359,"hayStock":true,"url":"https://www.tata.com.uy/cacao-100--nestle-200-g-1000151793-11768/p"},
      {"super":"clon","id":"91826","unidades":1,"rol":"base","nota":"200 g","nombre":"CACAO AMARGO LA ABUNDANCIA 200G","precio":249,"precioLista":249,"hayStock":null,"url":"https://www.elclon.com.uy/catalogo/cacao-amargo-la-abundancia-200g_91826_0"},
    ],
  },
  "panchos-1": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"87683","unidades":1,"rol":"base","nota":"8 panchos","nombre":"Frankfurters Doña Coca Cortos 8 U","precio":146,"precioLista":146,"hayStock":true,"url":"https://www.tata.com.uy/frankfurters-dona-coca-8-u-1000369631-88444/p"},
      {"super":"tata","id":"7918","unidades":1,"rol":"alternativa","nota":"4 panchos","nombre":"Frankfurters Sarubbi 4 U","precio":70,"precioLista":70,"hayStock":true,"url":"https://www.tata.com.uy/frankfurters-sarubbi-4-u-7918/p"},
    ],
  },
  "panchos-2": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"9799","unidades":1,"rol":"base","nota":"En Ta-Ta se llama pan de Viena; 8 panes","nombre":"Pan De Viena TaTa 8 U","precio":98,"precioLista":98,"hayStock":true,"url":"https://www.tata.com.uy/pan-de-viena-ta-ta-8-u-1000149914-9891/p"},
    ],
  },
  "extra-cheddar": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"13194","unidades":1,"rol":"base","nota":"Unos 115 g","nombre":"Queso Cheddar Conaprole al Vacío","precio":97.75,"precioLista":97.75,"hayStock":true,"url":"https://www.tata.com.uy/queso-cheddar-conaprole-al-vacio-13274/p"},
      {"super":"tata","id":"174156","unidades":1,"rol":"alternativa","nota":"En fetas, 120 g","nombre":"Queso Tonadita Chedar En Fetas 120 g","precio":119,"precioLista":119,"hayStock":true,"url":"https://www.tata.com.uy/queso-tonadita-chedar-en-fetas-120-g-1000616222-175071/p"},
    ],
  },
  "extra-jamon": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"164137","unidades":1,"rol":"base","nota":"Precio de 100 g en la fiambrería","nombre":"Jamon Cocido York Ottonello 1Kg","precio":49,"precioLista":49,"hayStock":true,"url":"https://www.tata.com.uy/jamon-cocido-york-ottonello-1kg-164718/p"},
      {"super":"tata","id":"839","unidades":1,"rol":"alternativa","nota":"Paquete de 200 g ya feteado","nombre":"Jamón Cocido Sarubbi Feteado Al Vacío 200 g","precio":189,"precioLista":189,"hayStock":true,"url":"https://www.tata.com.uy/jamon-cocido-sarubbi-feteado-al-vacio-200-g-1000057596-839/p"},
    ],
  },
  "extra-churrasco": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"8529","unidades":1,"rol":"base","nota":"Unos 940 g","nombre":"Churrasco De Cuadril Envasado Al Vacío 940 G","precio":569.48,"precioLista":569.48,"hayStock":true,"url":"https://www.tata.com.uy/churrasco-de-cuadril-envasado-al-vacio-940-g-1000059766-8621/p"},
    ],
  },
  "extra-tortillas": {
    despensa: false, opcional: false,
    opciones: [
      {"super":"tata","id":"169331","unidades":1,"rol":"base","nota":"240 g","nombre":"Tortillas Harina De Trigo Fajitas Tia Rosa 240 Gr","precio":149,"precioLista":149,"hayStock":true,"url":"https://www.tata.com.uy/tortillas-harina-de-trigo-fajitas-tia-rosa-240-gr-169942/p"},
      {"super":"tata","id":"805","unidades":1,"rol":"alternativa","nota":"Rapiditas, 10 unidades","nombre":"Rapiditas Tradicional Bimbo 10 U","precio":168,"precioLista":168,"hayStock":true,"url":"https://www.tata.com.uy/rapiditas-tradicional-bimbo-10-u-805/p"},
    ],
  },
  "extra-laurel": {
    despensa: true, opcional: false,
    opciones: [
      {"super":"tata","id":"7817","unidades":1,"rol":"base","nota":"1 bolsita","nombre":"Laurel Bolsita 1 U","precio":59,"precioLista":59,"hayStock":true,"url":"https://www.tata.com.uy/laurel-bolsita-1000056690-7817/p"},
    ],
  },
};
