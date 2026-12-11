/**
 * Cadencia de los pasos: un paso cada `STEP_LENGTH` metros recorridos,
 * más largos al correr.
 */
export const STEP_LENGTH = { walk: 0.75, run: 1.05 };

/**
 * Contador de distancia: `advance(metros, corriendo)` devuelve true cada vez
 * que se completa un paso. `reset()` lo pone en cero (al detenerse, el
 * siguiente paso suena enseguida).
 */
export function createStepCounter() {
  // Empieza casi en un paso completo: el primer paso suena al arrancar
  let walked = STEP_LENGTH.walk * 0.8;
  return {
    advance(distance, running = false) {
      walked += distance;
      const length = running ? STEP_LENGTH.run : STEP_LENGTH.walk;
      if (walked < length) return false;
      walked -= length;
      return true;
    },
    reset() {
      walked = STEP_LENGTH.walk * 0.8;
    },
  };
}
