import { getArtifactsByRoom } from '../data/artifacts';
import { getWallPaintingsByRoom } from '../data/paintings';
import { CONTACT_LINKS } from '../data/portfolio';
import { ROOMS } from '../data/rooms';
import {
  BENCH,
  CENTRAL_WALL,
  FOUNTAIN_RADIUS,
  PATIO_CENTER,
  PEDESTAL_HEIGHT,
  POT_HEIGHT,
  POT_RADIUS,
  PEDESTAL_WIDTH,
  getBenchPlacement,
  getCentralWall,
  getColumnPositions,
  getContactStands,
  getExhibitSlots,
  getPlantPlacements,
  getWallSegments,
} from './layout';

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

// Basa de las columnas (la parte más ancha) y alto de la galería
const COLUMN_HALF_WIDTH = 0.23;
const COLUMN_HALF_HEIGHT = 1.75;
// Brocal de la fuente: un poco más ancho en la base
const FOUNTAIN_COLLIDER_RADIUS = FOUNTAIN_RADIUS + 0.08;
const FOUNTAIN_HALF_HEIGHT = 0.25;

/**
 * Colliders estáticos de los objetos del recorrido: el pedestal de cada
 * vitrina ocupada (girado como su vitrina), el muro exento y la banca de
 * cada sala, las columnas de la galería, el brocal de la fuente, los
 * pedestales de los enlaces de contacto del vestíbulo y las macetas.
 */
export function getObjectColliders() {
  const pedestals = ROOMS.flatMap((room) =>
    getExhibitSlots(room)
      .slice(0, getArtifactsByRoom(room.id).length)
      .map((slot) => ({
        shape: 'cuboid',
        position: [slot.x, PEDESTAL_HEIGHT / 2, slot.z],
        rotationY: slot.rotationY,
        halfExtents: [
          PEDESTAL_WIDTH / 2,
          PEDESTAL_HEIGHT / 2,
          PEDESTAL_WIDTH / 2,
        ],
      }))
  );
  const columns = getColumnPositions().map(({ x, z }) => ({
    shape: 'cuboid',
    position: [x, COLUMN_HALF_HEIGHT, z],
    rotationY: 0,
    halfExtents: [COLUMN_HALF_WIDTH, COLUMN_HALF_HEIGHT, COLUMN_HALF_WIDTH],
  }));
  const fountain = {
    shape: 'cylinder',
    position: [PATIO_CENTER.x, FOUNTAIN_HALF_HEIGHT, PATIO_CENTER.z],
    rotationY: 0,
    halfHeight: FOUNTAIN_HALF_HEIGHT,
    radius: FOUNTAIN_COLLIDER_RADIUS,
  };

  const furniture = ROOMS.flatMap((room) => {
    const wall = getCentralWall(room);
    const bench = getBenchPlacement(
      room,
      getWallPaintingsByRoom(room.id).length
    );
    return [
      {
        shape: 'cuboid',
        position: [wall.x, CENTRAL_WALL.height / 2, wall.z],
        rotationY: wall.rotationY,
        halfExtents: [
          CENTRAL_WALL.width / 2,
          CENTRAL_WALL.height / 2,
          CENTRAL_WALL.depth / 2,
        ],
      },
      ...(bench
        ? [
            {
              shape: 'cuboid',
              position: [bench.x, BENCH.height / 2, bench.z],
              rotationY: bench.rotationY,
              halfExtents: [
                BENCH.length / 2,
                BENCH.height / 2,
                BENCH.depth / 2,
              ],
            },
          ]
        : []),
    ];
  });

  const contactStands = getContactStands(CONTACT_LINKS.length).map(
    ({ x, z, rotationY }) => ({
      shape: 'cuboid',
      position: [x, PEDESTAL_HEIGHT / 2, z],
      rotationY,
      halfExtents: [
        PEDESTAL_WIDTH / 2,
        PEDESTAL_HEIGHT / 2,
        PEDESTAL_WIDTH / 2,
      ],
    })
  );
  const pots = getPlantPlacements().map(({ kind, x, z }) => ({
    shape: 'cylinder',
    position: [x, POT_HEIGHT / 2, z],
    rotationY: 0,
    halfHeight: POT_HEIGHT / 2,
    radius: POT_RADIUS[kind],
  }));

  return [
    ...pedestals,
    ...columns,
    fountain,
    ...furniture,
    ...contactStands,
    ...pots,
  ];
}
