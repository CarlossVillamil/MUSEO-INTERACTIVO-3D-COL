import { describe, expect, it } from 'vitest';
import { DOORS } from '../data/rooms';
import { getWallColliders } from './colliders';
import { getWallSegments } from './layout';

const colliders = getWallColliders();

/** Colliders que contienen el punto (x, y, z). */
const collidersAt = (x, y, z) =>
  colliders.filter(
    ({ position: [cx, cy, cz], halfExtents: [hx, hy, hz] }) =>
      Math.abs(x - cx) <= hx && Math.abs(y - cy) <= hy && Math.abs(z - cz) <= hz
  );

const doorPoint = ({ axis, at, center }) =>
  axis === 'x' ? [at, center] : [center, at];

describe('getWallColliders', () => {
  it('crea un collider por cada tramo de muro dibujado', () => {
    expect(colliders).toHaveLength(getWallSegments().length);
  });

  it('cubre los muros a la altura del visitante', () => {
    // Muro exterior oeste de la Sala Precolombina
    expect(collidersAt(-18, 1, -6)).toHaveLength(1);
    // Muro entre la Precolombina y el patio, lejos de la puerta
    expect(collidersAt(-6, 1, -1)).toHaveLength(1);
  });

  it('deja libre el vano de cada puerta a la altura del visitante', () => {
    DOORS.forEach((door) => {
      const [x, z] = doorPoint(door);
      expect(collidersAt(x, 1, z), JSON.stringify(door)).toHaveLength(0);
    });
  });
});
