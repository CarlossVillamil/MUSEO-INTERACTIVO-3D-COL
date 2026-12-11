import { getWallSegments } from './layout';

// Medio grosor de un muro: sus dos caras juntas miden 0,2 m
const WALL_HALF_THICKNESS = 0.1;

/**
 * Colliders estáticos de los muros (cajas), uno por tramo de
 * `getWallSegments`: los mismos tramos que se dibujan, así que la física
 * coincide siempre con lo que se ve. Los vanos de las puertas quedan libres.
 */
export function getWallColliders(segments = getWallSegments()) {
  return segments.map(({ axis, at, from, to, bottom, top }) => {
    const halfLength = (to - from) / 2;
    const halfHeight = (top - bottom) / 2;
    const middle = (from + to) / 2;
    const y = bottom + halfHeight;
    return axis === 'x'
      ? {
          position: [at, y, middle],
          halfExtents: [WALL_HALF_THICKNESS, halfHeight, halfLength],
        }
      : {
          position: [middle, y, at],
          halfExtents: [halfLength, halfHeight, WALL_HALF_THICKNESS],
        };
  });
}
