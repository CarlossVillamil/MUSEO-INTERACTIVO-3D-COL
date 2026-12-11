/**
 * Guion de la prueba de usabilidad: las tareas que el participante realiza
 * dentro del museo, en orden. Cada una se da por cumplida sola cuando se
 * cumple su `goal` sobre el estado del museo o los eventos de la sesión.
 *
 * Tipos de `goal`:
 * - `room`: estar en la sala `roomId`.
 * - `artifact`: tener abierta la ficha de `artifactId`.
 * - `state`: que el estado del museo tenga `key` igual a `value`.
 * - `event`: que ocurra un evento de la sesión de tipo `eventType` (y, si se
 *   indica, con `field` igual a `value`).
 */
export const USABILITY_TASKS = [
  {
    id: 'entrar-precolombina',
    instruction: 'Entra a la Sala Precolombina.',
    goal: { type: 'room', roomId: 'sala-precolombina' },
  },
  {
    id: 'ficha-poporo',
    instruction: 'Abre la ficha del Poporo de oro.',
    goal: { type: 'artifact', artifactId: 'popora-de-oro' },
  },
  {
    id: 'audioguia',
    instruction: 'Escucha la audioguía de una pieza.',
    goal: { type: 'state', key: 'audioStatus', value: 'playing' },
  },
  {
    id: 'inspeccionar',
    instruction: 'Mira una pieza en 3D desde todos sus ángulos.',
    goal: { type: 'state', key: 'isInspecting', value: true },
  },
  {
    id: 'plano-independencia',
    instruction:
      'Usa el plano para ubicar la Sala de la Independencia y llega hasta ella.',
    goal: { type: 'room', roomId: 'sala-independencia' },
  },
  {
    id: 'video-cafe',
    instruction:
      'En la Sala de la República, reproduce el video sobre el café.',
    goal: {
      type: 'event',
      eventType: 'video-play',
      field: 'panelId',
      value: 'panel-cafe',
    },
  },
];

/**
 * Cuestionario SUS (System Usability Scale) en español. Escala de 1
 * (totalmente en desacuerdo) a 5 (totalmente de acuerdo). Los ítems
 * impares son positivos y los pares, negativos.
 */
export const SUS_ITEMS = [
  'Creo que me gustaría visitar este museo virtual con frecuencia.',
  'Encontré el museo innecesariamente complejo.',
  'Pensé que el museo era fácil de usar.',
  'Creo que necesitaría la ayuda de una persona experta para poder usarlo.',
  'Encontré que las distintas funciones del museo estaban bien integradas.',
  'Pensé que había demasiada inconsistencia en el museo.',
  'Imagino que la mayoría de las personas aprendería a usarlo muy rápido.',
  'Encontré el museo muy engorroso de usar.',
  'Me sentí muy seguro o segura usando el museo.',
  'Necesité aprender muchas cosas antes de poder usarlo.',
];

export const SUS_SCALE = [
  { value: 1, label: 'Totalmente en desacuerdo' },
  { value: 2, label: 'En desacuerdo' },
  { value: 3, label: 'Neutral' },
  { value: 4, label: 'De acuerdo' },
  { value: 5, label: 'Totalmente de acuerdo' },
];
