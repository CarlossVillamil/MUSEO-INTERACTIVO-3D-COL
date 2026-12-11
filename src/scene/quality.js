/**
 * Niveles de calidad de render. La escena empieza en `high` y pasa a `low`
 * si el equipo no sostiene la tasa de cuadros (PerformanceMonitor de drei):
 * menos píxeles por cuadro y sin el pase de oclusión ambiental, que son lo
 * más costoso en una GPU integrada. El cambio es en un solo sentido, para no
 * alternar mientras el visitante camina.
 */
export const QUALITY = {
  high: { dpr: [1, 1.5], ambientOcclusion: true },
  low: { dpr: 1, ambientOcclusion: false },
};

// Por debajo de este promedio de FPS se considera que el equipo no da abasto
export const MIN_FPS = 30;

/** Rango de FPS que PerformanceMonitor considera aceptable. */
export const getFpsBounds = (refreshRate) => [
  MIN_FPS,
  Math.max(refreshRate, 60),
];
