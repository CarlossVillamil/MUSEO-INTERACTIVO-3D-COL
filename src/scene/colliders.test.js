import { describe, expect, it } from 'vitest';
import { ARTIFACTS } from '../data/artifacts';
import { DOORS } from '../data/rooms';
import { getObjectColliders, getWallColliders } from './colliders';
import { PATIO_CENTER, getWallSegments } from './layout';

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

// Escenario: Chocar con una vitrina
describe('getObjectColliders', () => {
  const objects = getObjectColliders();
  const pedestals = objects.filter(
    (o) => o.shape === 'cuboid' && o.position[1] === 0.5
  );

  it('cada pieza exhibida tiene el collider de su pedestal', () => {
    // Más los dos pedestales de los enlaces de contacto del vestíbulo
    expect(pedestals).toHaveLength(ARTIFACTS.length + 2);
  });

  it('el pedestal llega a la altura del cuerpo del visitante y sigue el giro de su vitrina', () => {
    pedestals.forEach(({ position, halfExtents }) => {
      expect(position[1] + halfExtents[1]).toBeGreaterThan(0.9);
    });
    expect(pedestals.some((p) => p.rotationY !== 0)).toBe(true);
  });

  it('incluye las 12 columnas de la galería y la fuente del patio', () => {
    const columns = objects.filter(
      (o) => o.shape === 'cuboid' && o.position[1] > 1.5
    );
    const [fountain] = objects.filter((o) => o.shape === 'cylinder');
    expect(columns).toHaveLength(12);
    expect(fountain.position[0]).toBe(PATIO_CENTER.x);
    expect(fountain.position[2]).toBe(PATIO_CENTER.z);
  });
});

describe('muebles de las salas', () => {
  it('cada sala tiene el collider de su muro exento y de su banca', () => {
    const objects = getObjectColliders();
    const centralWalls = objects.filter(
      (o) => Math.abs(o.position[1] - 1.4) < 1e-9
    );
    const benches = objects.filter(
      (o) => Math.abs(o.position[1] - 0.225) < 1e-9
    );
    expect(centralWalls).toHaveLength(4);
    expect(benches).toHaveLength(4);
  });
});

describe('vestíbulo y patio', () => {
  it('cada maceta tiene un collider cilíndrico apoyado en el piso', () => {
    const pots = getObjectColliders().filter(
      (o) => o.shape === 'cylinder' && o.radius < 0.5
    );
    expect(pots).toHaveLength(10);
    pots.forEach((pot) => expect(pot.position[1]).toBeCloseTo(pot.halfHeight));
  });
});
