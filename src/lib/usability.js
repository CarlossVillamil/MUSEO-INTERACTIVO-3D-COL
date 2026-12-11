/**
 * Reglas de la prueba de usabilidad, sin estado: cuándo se cumple una
 * tarea, qué cuenta como error y cómo se calcula el puntaje SUS.
 */

/**
 * ¿Se cumplió el objetivo de la tarea? `museum` es el estado del museo y
 * `events` los eventos de la sesión desde que empezó la tarea.
 */
export function isTaskGoalMet(goal, museum, events) {
  switch (goal.type) {
    case 'room':
      return museum.currentRoomId === goal.roomId;
    case 'artifact':
      return museum.selectedArtifactId === goal.artifactId;
    case 'state':
      return museum[goal.key] === goal.value;
    case 'event':
      return events.some(
        (event) =>
          event.type === goal.eventType &&
          (!goal.field || event[goal.field] === goal.value)
      );
    default:
      return false;
  }
}

/**
 * Errores automáticos de una tarea: clics en la escena que no apuntaban a
 * ninguna pieza (el participante intentó interactuar con algo que no
 * responde).
 */
export const countMisclicks = (events) =>
  events.filter(
    (event) =>
      event.type === 'click' && event.on === 'escena' && !event.aimedArtifactId
  ).length;

/**
 * Puntaje SUS (0–100) a partir de las 10 respuestas (1–5): los ítems
 * impares aportan (respuesta − 1) y los pares (5 − respuesta); la suma se
 * multiplica por 2,5. Devuelve null si falta alguna respuesta.
 */
export function computeSusScore(answers) {
  if (answers.length !== 10 || answers.some((a) => !(a >= 1 && a <= 5))) {
    return null;
  }
  const sum = answers.reduce(
    (total, answer, i) => total + (i % 2 === 0 ? answer - 1 : 5 - answer),
    0
  );
  return sum * 2.5;
}
