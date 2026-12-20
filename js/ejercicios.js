// =====================================================================
// ejercicios.js — Los ejercicios del plan.
// Por ahora solo la rutina de cuello y columna (Parte 2).
// En la Parte 3 se suman el calentamiento y las sesiones A, B y C.
// =====================================================================

export const CUELLO = {
  nombre: 'Cuello y columna',
  cuando: 'Todas las noches, 5 minutos',
  pasos: [
    {
      nombre: 'Retracción de mentón',
      cantidad: '10 veces, 3 segundos cada una',
      tecnica: 'Sentado con la espalda recta, llevar el mentón hacia atrás como haciendo papada, sin bajar la cabeza. 3 segundos, 10 veces.',
    },
    {
      nombre: 'Giros de cuello',
      cantidad: '5 por lado',
      tecnica: 'Girar la cabeza despacio a la derecha y a la izquierda, solo hasta donde empieza la molestia.',
    },
    {
      nombre: 'Inclinación lateral',
      cantidad: '20 a 30 segundos por lado',
      tecnica: 'Llevar la oreja hacia el hombro sin subir el hombro, con la mano apoyada encima de la cabeza sin tirar.',
    },
    {
      nombre: 'Gato-vaca',
      cantidad: '10 veces, lento',
      tecnica: 'En cuatro apoyos, redondear la espalda mirando al ombligo y después arquearla mirando adelante.',
    },
    {
      nombre: 'Rotación de la parte alta de la espalda',
      cantidad: '8 por lado',
      tecnica: 'En cuatro apoyos, con una mano en la nuca, llevar el codo hacia el techo girando el pecho.',
    },
    {
      nombre: 'Postura del niño',
      cantidad: '30 segundos',
      tecnica: 'De rodillas, con la cola hacia los talones, los brazos estirados adelante y la frente apoyada. Respirar lento.',
    },
  ],
  aviso:
    'Consultá a un médico si el dolor de cuello sigue después de 2 semanas, baja al brazo, o hay hormigueo, falta de fuerza o dolor de cabeza fuerte.',
};
