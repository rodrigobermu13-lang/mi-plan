// =====================================================================
// recetas.js — Todas las recetas del plan, tal cual el anexo.
//
// Cantidades para 1 porción, salvo que diga otra cosa.
// Aparatos: air fryer, horno, cocina a gas y licuadora. Sin balanza.
//
// Cada receta tiene:
//   nombre, tipo (desayuno, merienda, plato o guia), emoji (se usa
//   hasta que estén las fotos), rinde (si no es 1 porción),
//   ingredientes, pasos, nota y basadaEn (si se hace "igual que" otra).
//
// Los ingredientes pueden venir agrupados: { titulo, items: [...] }
// =====================================================================

export const GUIA_DEL_PLATO = [
  'Medio plato de verdura.',
  'Una palma y media de proteína.',
  'Un puño de carbohidrato en el desayuno y el almuerzo (medio puño o nada en la cena).',
  '1 cucharada de aceite o chimichurri.',
  'Cero refrescos.',
];

export const RECETAS = {
  // ------------------------------------------------------------------
  // DESAYUNOS
  // ------------------------------------------------------------------
  'avena-banana': {
    nombre: 'Avena con banana',
    tipo: 'desayuno',
    emoji: '🥣',
    ingredientes: ['½ taza de avena', '1 taza de leche', '1 banana', 'Canela'],
    pasos: [
      'Calentá la leche en una olla a fuego medio.',
      'Agregá la avena y revolvé 3 a 4 minutos, hasta que espese.',
      'Serví con la banana en rodajas y canela. Sin azúcar.',
    ],
  },
  'tostadas-huevo': {
    nombre: 'Tostadas con huevo',
    tipo: 'desayuno',
    emoji: '🍞',
    ingredientes: [
      '2 rebanadas de pan (o un pedazo de pan flauta del largo de la mano)',
      '2 huevos',
      '1 cucharadita de aceite',
      'Sal',
      '1 fruta',
    ],
    pasos: [
      'Tostá el pan en la air fryer a 180 °C, 3 a 4 minutos, o en una sartén seca.',
      'Batí los huevos con sal y cocinalos en la sartén con el aceite, revolviendo, 2 minutos.',
      'Serví con la fruta al costado.',
    ],
  },
  'licuado-completo': {
    nombre: 'Licuado completo con tostada',
    tipo: 'desayuno',
    emoji: '🥤',
    ingredientes: ['1 taza de leche', '1 banana', '2 cucharadas de avena', '1 tostada', '1 feta de queso'],
    pasos: [
      'Licuá la leche, la banana y la avena 30 segundos.',
      'Tostá el pan y ponele la feta de queso.',
    ],
  },
  'yogur-fruta-avena': {
    nombre: 'Yogur con fruta y avena',
    tipo: 'desayuno',
    emoji: '🍓',
    ingredientes: ['1 pote de yogur natural sin azúcar', '1 fruta picada', '3 cucharadas de avena'],
    pasos: ['Mezclá todo en un bowl. Si queda ácido, endulzá con más fruta, nunca con azúcar.'],
  },

  // ------------------------------------------------------------------
  // MERIENDAS Y SNACKS
  // ------------------------------------------------------------------
  'fruta-yogur': {
    nombre: 'Fruta y yogur',
    tipo: 'merienda',
    emoji: '🍎',
    ingredientes: ['1 fruta', '1 yogur natural sin azúcar'],
    pasos: [],
  },
  'tostada-queso-tomate': {
    nombre: 'Tostada con queso y tomate',
    tipo: 'merienda',
    emoji: '🍅',
    ingredientes: ['1 tostada', '1 feta de queso', 'Rodajas de tomate'],
    pasos: [],
  },
  'huevo-duro-fruta': {
    nombre: 'Huevo duro y fruta',
    tipo: 'merienda',
    emoji: '🥚',
    ingredientes: ['1 huevo', '1 fruta'],
    pasos: ['Herví el huevo 10 minutos desde que rompe el hervor, enfrialo en agua fría y pelalo.', 'Más 1 fruta.'],
  },
  'licuado-fruta': {
    nombre: 'Licuado de fruta',
    tipo: 'merienda',
    emoji: '🍹',
    ingredientes: ['1 taza de leche fría', '1 banana o 1 taza de frutillas o durazno', 'Hielo'],
    pasos: ['30 segundos de licuadora, sin azúcar.'],
  },
  'pop-casero': {
    nombre: 'Pop casero',
    tipo: 'merienda',
    emoji: '🍿',
    ingredientes: ['3 cucharadas de maíz pisingallo', '1 cucharadita de aceite', 'Sal'],
    pasos: ['En una olla tapada a fuego medio, sacudiendo la olla, hasta que deje de explotar.'],
  },
  'helado-banana': {
    nombre: 'Helado de banana',
    tipo: 'merienda',
    emoji: '🍌',
    ingredientes: ['2 bananas maduras', '3 cucharadas de leche', 'Opcional: 1 cucharadita de cacao amargo'],
    pasos: [
      'Pelá las bananas, cortalas en rodajas y congelalas en una bolsa al menos 4 horas.',
      'Licualas con la leche, frenando para revolver, hasta que quede cremoso.',
    ],
    nota: 'Acordate de congelar las bananas con tiempo: al menos 4 horas antes.',
  },
  'manzana-air-fryer': {
    nombre: 'Manzana en air fryer',
    tipo: 'merienda',
    emoji: '🍏',
    ingredientes: ['1 manzana', 'Canela'],
    pasos: ['Cortá la manzana en rodajas, ponele canela y cocinala 8 minutos a 180 °C.'],
  },
  'snack-media-manana': {
    nombre: 'Snack de media mañana',
    tipo: 'merienda',
    emoji: '🍐',
    ingredientes: ['1 fruta'],
    pasos: [],
    nota: 'Solo si hay hambre.',
  },

  // ------------------------------------------------------------------
  // ALMUERZOS Y CENAS
  // ------------------------------------------------------------------
  milanesa: {
    nombre: 'Milanesa de pollo o de carne',
    tipo: 'plato',
    emoji: '🥩',
    ingredientes: [
      '1 milanesa del tamaño de la mano abierta (suprema fina o nalga)',
      '1 huevo',
      '½ taza de pan rallado (o avena procesada en la licuadora)',
      'Sal',
      'Ajo en polvo',
      'Orégano',
      '1 cucharadita de aceite',
    ],
    pasos: [
      'Batí el huevo con sal, ajo en polvo y orégano.',
      'Pasá la carne por el huevo y después por el pan rallado o la avena, apretando.',
      'Pincelá las dos caras con el aceite.',
      'Air fryer: 180 °C, 7 minutos por lado. Horno: fuerte, 10 minutos por lado en una asadera apenas aceitada.',
    ],
  },
  'milanesa-napolitana': {
    nombre: 'Milanesa napolitana',
    tipo: 'plato',
    emoji: '🧀',
    basadaEn: 'milanesa',
    ingredientes: [
      '1 milanesa ya cocida',
      '2 cucharadas de salsa de tomate',
      '1 feta de jamón',
      '1 feta de queso o un puñado de mozzarella',
      'Orégano',
    ],
    pasos: [
      'Cociná la milanesa como en la receta de milanesa.',
      'Ponele la salsa de tomate, el jamón, el queso o la mozzarella y orégano.',
      'Air fryer u horno 2 a 3 minutos, hasta que se derrita el queso.',
    ],
  },
  pure: {
    nombre: 'Puré de papa / puré mixto',
    tipo: 'plato',
    emoji: '🥔',
    ingredientes: [
      '1 papa mediana (para el mixto: ½ papa y un trozo de zapallo del mismo tamaño)',
      '3 cucharadas de leche',
      '1 cucharadita de manteca o aceite',
      'Sal',
      'Nuez moscada (opcional)',
    ],
    pasos: [
      'Pelá y cortá en cubos.',
      'Herví en agua con sal 15 a 20 minutos, hasta que el tenedor entre fácil.',
      'Escurrí, pisá con un tenedor y mezclá con la leche caliente y la manteca.',
    ],
  },
  'papas-air-fryer': {
    nombre: 'Papas en air fryer',
    tipo: 'plato',
    emoji: '🍟',
    ingredientes: ['1 papa mediana', '1 cucharadita de aceite', 'Sal', 'Pimentón'],
    pasos: [
      'Cortá en bastones y dejalos 10 minutos en agua fría.',
      'Secalos muy bien con un repasador.',
      'Mezclalos con el aceite, la sal y el pimentón.',
      'Air fryer a 200 °C, 15 a 18 minutos, sacudiendo la canasta a la mitad.',
    ],
  },
  hamburguesa: {
    nombre: 'Hamburguesa casera',
    tipo: 'plato',
    emoji: '🍔',
    rinde: 'Rinde 4; las que sobran se congelan crudas',
    ingredientes: [
      {
        titulo: 'Hamburguesas',
        items: [
          '500 g de carne picada magra (una bandeja chica)',
          '1 huevo',
          '2 cucharadas de pan rallado',
          'Sal',
          'Pimienta',
          'Ajo en polvo',
        ],
      },
      { titulo: 'Para armar', items: ['1 pan', 'Lechuga', 'Tomate', '1 feta de cheddar', 'Mostaza'] },
    ],
    pasos: [
      'Mezclá la carne con el huevo, el pan rallado y los condimentos.',
      'Armá 4 bollos iguales y aplastalos a 1 dedo de alto.',
      'Sartén bien caliente sin aceite, 4 minutos por lado. O air fryer a 180 °C, 10 minutos, dando vuelta a la mitad.',
      'Armá con 1 hamburguesa, el cheddar, mucha lechuga y tomate. Mostaza sí; mayonesa, como mucho 1 cucharadita.',
    ],
    nota: 'Versión "al plato": sin pan, con ensalada y papas en air fryer.',
  },
  'pizza-casera': {
    nombre: 'Pizza casera',
    tipo: 'plato',
    emoji: '🍕',
    rinde: '1 pizza de 8 porciones; por persona: 3 porciones y ensalada',
    ingredientes: [
      '2 tazas de harina',
      '1 cucharadita de levadura seca',
      '¾ taza de agua tibia',
      '1 cucharada de aceite',
      '1 cucharadita de sal',
      '½ taza de salsa de tomate',
      '1 taza de mozzarella rallada',
      'Orégano',
    ],
    pasos: [
      'Mezclá la harina, la sal y la levadura. Agregá el agua y el aceite y amasá 5 minutos.',
      'Tapá con un repasador y dejá descansar 40 minutos.',
      'Estirá en una asadera aceitada, poné la salsa y horneá 8 minutos a horno fuerte.',
      'Agregá la mozzarella y lo que quieras (tomate, cebolla, morrón, jamón) y horneá 5 a 7 minutos más.',
    ],
  },
  'pizza-pan-arabe': {
    nombre: 'Pizza rápida en pan árabe',
    tipo: 'plato',
    emoji: '🫓',
    ingredientes: ['2 panes árabes', '4 cucharadas de salsa de tomate', 'Un puñado de mozzarella por pan', 'Orégano'],
    pasos: [
      'Poné 2 cucharadas de salsa y la mozzarella en cada pan.',
      'Air fryer a 180 °C, 4 a 5 minutos.',
    ],
  },
  bauru: {
    nombre: 'Bauru casero',
    tipo: 'plato',
    emoji: '🥪',
    ingredientes: [
      '1 pan tortuga o 2 rebanadas de pan',
      '1 bife fino del tamaño de la palma',
      '1 feta de queso',
      '2 rodajas de tomate',
      'Orégano',
      'Sal',
    ],
    pasos: [
      'Cociná el bife en sartén caliente, 2 minutos por lado, con sal.',
      'Armá el pan con el bife, el queso, el tomate y orégano.',
      'Tostalo en la sartén tapada, o en air fryer a 180 °C 3 minutos, hasta que se derrita el queso.',
    ],
  },
  'pollo-horno': {
    nombre: 'Pollo al horno con papas y zapallo',
    tipo: 'plato',
    emoji: '🍗',
    rinde: '3 porciones',
    ingredientes: [
      '3 patas con muslo sin piel o 2 supremas',
      '2 papas',
      '1 trozo de zapallo o 1 boniato',
      '1 cebolla',
      '1 cucharada de aceite',
      'Sal',
      'Pimentón',
      'Orégano',
      'Jugo de ½ limón',
    ],
    pasos: [
      'Cortá las verduras en trozos grandes y ponelas en una asadera.',
      'Poné el pollo arriba y condimentá todo con el aceite, la sal, el pimentón, el orégano y el limón.',
      'Horno medio-fuerte, 45 a 50 minutos, dando vuelta el pollo a la mitad. Está listo cuando, al pincharlo, sale jugo transparente.',
    ],
    nota: 'Porción: 1 presa, 1 puño de papa y zapallo, y ensalada.',
  },
  'arroz-pollo': {
    nombre: 'Arroz con pollo',
    tipo: 'plato',
    emoji: '🍛',
    ingredientes: [
      '1 taza de arroz cocido (o ½ taza crudo)',
      '1 presa de pollo cocida y desmenuzada',
      '½ cebolla',
      '½ zanahoria rallada',
      '½ morrón (opcional)',
      '1 cucharadita de aceite',
      'Sal',
      'Pimentón',
    ],
    pasos: [
      'Si el arroz está crudo: hervilo en 1 taza de agua con sal, tapado y a fuego bajo, 15 minutos.',
      'Dorá la cebolla picada y la zanahoria en el aceite, 5 minutos.',
      'Agregá el pollo y el arroz, condimentá y revolvé 3 minutos.',
    ],
  },
  'arroz-salteado': {
    nombre: 'Arroz salteado con huevo y verduras',
    tipo: 'plato',
    emoji: '🍚',
    basadaEn: 'arroz-pollo',
    ingredientes: [
      '1 taza de arroz cocido (o ½ taza crudo)',
      '2 huevos',
      '½ cebolla',
      '½ zanahoria rallada',
      '½ morrón (opcional)',
      '1 cucharadita de aceite',
      'Sal',
      'Pimentón',
    ],
    pasos: [
      'Igual que el arroz con pollo, pero en vez de pollo sumás 2 huevos batidos al final y revolvés hasta que se cocinen.',
    ],
  },
  'fideos-tuco': {
    nombre: 'Fideos con tuco de carne',
    tipo: 'plato',
    emoji: '🍝',
    rinde: 'La salsa rinde 4 porciones',
    ingredientes: [
      {
        titulo: 'Salsa (4 porciones)',
        items: [
          '250 g de carne picada magra',
          '1 cebolla',
          '1 zanahoria rallada',
          '1 caja de pulpa de tomate',
          '1 cucharada de aceite',
          'Sal',
          'Orégano',
          '1 hoja de laurel',
        ],
      },
      { titulo: 'Fideos', items: ['1 taza de fideos secos cortos por porción'] },
    ],
    pasos: [
      'Dorá la cebolla picada y la zanahoria en el aceite.',
      'Sumá la carne y revolvé hasta que cambie de color.',
      'Agregá la pulpa, ½ taza de agua y los condimentos. Fuego bajo, 20 minutos.',
      'Herví los fideos en agua con sal el tiempo que diga el paquete.',
      'Serví con 3 o 4 cucharadas grandes de salsa y 1 cucharada de queso rallado suave.',
    ],
  },
  'fideos-pollo': {
    nombre: 'Fideos con pollo y verduras',
    tipo: 'plato',
    emoji: '🍜',
    basadaEn: 'fideos-tuco',
    ingredientes: [
      {
        titulo: 'Salsa (4 porciones)',
        items: [
          '1 suprema en cubos',
          'Zapallito o morrón',
          '1 cebolla',
          '1 zanahoria rallada',
          '1 caja de pulpa de tomate',
          '1 cucharada de aceite',
          'Sal',
          'Orégano',
          '1 hoja de laurel',
        ],
      },
      { titulo: 'Fideos', items: ['1 taza de fideos secos cortos por porción'] },
    ],
    pasos: [
      'Igual que los fideos con tuco, pero en vez de carne picada usás 1 suprema en cubos y sumás zapallito o morrón.',
    ],
  },
  'guiso-lentejas': {
    nombre: 'Guiso de lentejas',
    tipo: 'plato',
    emoji: '🍲',
    rinde: '4 porciones',
    ingredientes: [
      '1½ taza de lentejas secas',
      '1 cebolla',
      '1 zanahoria',
      '1 papa',
      '1 trozo de zapallo',
      '½ caja de pulpa de tomate',
      '1 cucharada de aceite',
      'Sal',
      'Pimentón',
      'Comino',
      'Laurel',
      'Opcional: 1 suprema en cubos',
    ],
    pasos: [
      'Remojá las lentejas desde la noche anterior (o al menos 2 horas) y escurrilas.',
      'Dorá la cebolla y la zanahoria picadas en el aceite. Si usás pollo, doralo acá.',
      'Sumá las lentejas, la papa y el zapallo en cubos, la pulpa, los condimentos y agua hasta taparlas dos dedos.',
      'Fuego bajo, 35 a 40 minutos, hasta que estén tiernas. Agregá agua si se seca.',
    ],
    nota: 'Porción: 1 plato hondo. Dura 3 días en la heladera y se puede congelar. Acordate de poner las lentejas en remojo con tiempo.',
  },
  omelette: {
    nombre: 'Omelette de queso y tomate',
    tipo: 'plato',
    emoji: '🍳',
    ingredientes: [
      '2 huevos',
      '1 feta de queso o 2 cucharadas de mozzarella',
      '½ tomate en cubos',
      'Sal',
      'Orégano',
      '1 cucharadita de aceite',
    ],
    pasos: [
      'Batí los huevos con sal.',
      'Calentá el aceite en la sartén a fuego medio y volcá los huevos.',
      'Cuando esté casi cuajado, poné el queso y el tomate en una mitad y doblalo. Un minuto más.',
    ],
  },
  'tortilla-papa': {
    nombre: 'Tortilla de papa',
    tipo: 'plato',
    emoji: '🥘',
    rinde: '2 porciones',
    ingredientes: ['2 papas medianas', '½ cebolla', '3 huevos', '1 cucharada de aceite', 'Sal'],
    pasos: [
      'Cortá las papas en rodajas finas y hervilas 8 minutos. Escurrilas bien.',
      'Dorá la cebolla con la mitad del aceite.',
      'Batí los huevos con sal y mezclalos con la papa y la cebolla.',
      'Sartén con el resto del aceite, fuego bajo y tapada, 6 minutos. Dala vuelta con un plato y cociná 4 minutos más.',
    ],
  },
  'pollo-plancha': {
    nombre: 'Pollo a la plancha',
    tipo: 'plato',
    emoji: '🍖',
    ingredientes: ['1 suprema fina del tamaño de la palma', 'Jugo de ½ limón', 'Ajo en polvo', 'Sal', 'Orégano'],
    pasos: [
      'Condimentá el pollo y dejalo 10 minutos.',
      'Sartén bien caliente, apenas aceitada, 4 a 5 minutos por lado.',
    ],
  },
  'ensalada-completa': {
    nombre: 'Ensalada completa',
    tipo: 'plato',
    emoji: '🥗',
    ingredientes: [
      '1 taza de arroz cocido',
      '2 huevos duros',
      '3 cucharadas de choclo en lata',
      '1 tomate',
      '½ zanahoria rallada',
      '1 cucharada de aceite',
      'Sal',
      'Limón',
    ],
    pasos: [
      'Herví los huevos 10 minutos desde que rompe el hervor, enfrialos y pelalos.',
      'Cortá todo, mezclá y condimentá.',
    ],
  },
  panchos: {
    nombre: 'Panchos mejorados',
    tipo: 'plato',
    emoji: '🌭',
    ingredientes: ['2 panchos', '2 panes de pancho', 'Tomate y cebolla picados', 'Mostaza', 'Ensalada grande al costado'],
    pasos: [
      'Calentá los panchos en agua 5 minutos, sin que hierva fuerte.',
      'Armalos con el picadillo de tomate y cebolla y la mostaza. Sin papitas ni mayonesa.',
    ],
  },
  'kebab-pollo': {
    nombre: 'Kebab o burrito de pollo en air fryer',
    tipo: 'plato',
    emoji: '🥙',
    rinde: '2 porciones, 2 por persona',
    ingredientes: [
      {
        titulo: 'Relleno y panes',
        items: [
          '2 supremas medianas',
          '1 cucharada de aceite',
          '1 cucharadita de pimentón',
          '1 cucharadita de comino u orégano',
          '1 cucharadita de ajo en polvo',
          '½ cucharadita de sal',
          '1 limón',
          '1 cebolla',
          '1 morrón',
          '4 panes árabes o tortillas de trigo',
          '2 tomates',
          '2 tazas de lechuga picada',
        ],
      },
      {
        titulo: 'Salsa',
        items: ['¾ taza de yogur natural sin azúcar', '½ cucharadita de ajo en polvo', 'El resto del limón', 'Una pizca de sal'],
      },
    ],
    pasos: [
      'Cortá el pollo en tiras y mezclalo con el aceite, los condimentos y la mitad del jugo de limón. Dejalo 15 minutos.',
      'Cortá la cebolla y el morrón en tiras, el tomate en cubos, y lavá la lechuga.',
      'Mezclá los ingredientes de la salsa y guardala en la heladera.',
      'Air fryer a 200 °C, 12 a 14 minutos, con el pollo, la cebolla y el morrón, sacudiendo a la mitad.',
      'Calentá los panes 1 minuto en una sartén seca.',
      'Armá: lechuga, pollo con verduras, tomate y 2 cucharadas de salsa. Enrollá como cono (kebab) o doblando los costados (burrito).',
    ],
  },
  'burritos-churrasco': {
    nombre: 'Burritos de churrasco',
    tipo: 'plato',
    emoji: '🌯',
    rinde: 'Ingredientes por burrito',
    ingredientes: [
      'Tiras de churrasco del tamaño de la palma',
      '¼ cebolla',
      '¼ morrón',
      'Tomate en cubitos',
      'Lechuga o repollo picado',
      '1 feta o 1 cucharada de cheddar',
      '1 tortilla de trigo',
      'Sal, pimentón, ajo en polvo, comino u orégano',
      'Opcional: 2 cucharadas de arroz cocido',
    ],
    pasos: [
      'Condimentá las tiras de churrasco.',
      'Sartén bien caliente con 1 cucharadita de aceite: cebolla y morrón 4 minutos, después la carne 3 a 4 minutos más.',
      'Calentá la tortilla 30 segundos por lado en la sartén seca.',
      'Rellená con la carne, las verduras, los frescos y el cheddar.',
      'Doblá los costados y enrollá. Si los querés crocantes: 1 minuto en la sartén o 3 minutos en air fryer a 180 °C.',
    ],
    nota: 'Porción: 2 burritos y ensalada.',
  },
  ensalada: {
    nombre: 'Ensalada (acompañamiento)',
    tipo: 'plato',
    emoji: '🥬',
    ingredientes: [
      'La que guste: tomate, lechuga, zanahoria rallada, repollo, pepino, remolacha',
      '1 cucharada de aceite',
      'Sal',
      'Limón o vinagre',
    ],
    pasos: ['Cortá las verduras y condimentá con el aceite, la sal y el limón o vinagre.'],
  },

  // ------------------------------------------------------------------
  // COMIDAS EN FAMILIA: guía para armar el plato
  // ------------------------------------------------------------------
  'guia-plato': {
    nombre: 'Cómo armar el plato',
    tipo: 'guia',
    emoji: '🍽️',
    ingredientes: [],
    pasos: GUIA_DEL_PLATO,
    nota: 'Comé lo que haya en la mesa, usando esta guía como referencia. Es una comida más del plan, sin culpa.',
  },
};
