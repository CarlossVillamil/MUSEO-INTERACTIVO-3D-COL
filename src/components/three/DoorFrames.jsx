import { DOORS } from '../../data/rooms';
import { DOOR_HEIGHT } from '../../scene/layout';
import { PALETTE } from '../../scene/palette';

// Marco de madera: más ancho y profundo que el muro (0,2 m), para cubrir
// los cantos de sus dos caras y del zócalo, que si no quedan a la vista
const JAMB_WIDTH = 0.16;
const FRAME_DEPTH = 0.3;
const LINTEL_HEIGHT = 0.16;
// Lo que el marco entra en el vano: evita que su cara coincida con el
// canto del muro (dos superficies en el mismo plano parpadean)
const INSET = 0.02;

/** Caja del marco sobre el muro de la puerta, en coordenadas del museo. */
function frameBox(door, along, alongSize, y, height) {
  return door.axis === 'x'
    ? { position: [door.at, y, along], args: [FRAME_DEPTH, height, alongSize] }
    : { position: [along, y, door.at], args: [alongSize, height, FRAME_DEPTH] };
}

/** Marco de un vano: dos jambas y el dintel. */
function DoorFrame({ door }) {
  const half = door.width / 2;
  // Cada jamba va sobre el muro y entra apenas INSET en el vano
  const jambCenter = half + JAMB_WIDTH / 2 - INSET;
  const parts = [
    frameBox(
      door,
      door.center - jambCenter,
      JAMB_WIDTH,
      DOOR_HEIGHT / 2,
      DOOR_HEIGHT
    ),
    frameBox(
      door,
      door.center + jambCenter,
      JAMB_WIDTH,
      DOOR_HEIGHT / 2,
      DOOR_HEIGHT
    ),
    frameBox(
      door,
      door.center,
      door.width + 2 * (JAMB_WIDTH - INSET),
      DOOR_HEIGHT + LINTEL_HEIGHT / 2 - INSET,
      LINTEL_HEIGHT
    ),
  ];

  return parts.map(({ position, args }, i) => (
    <mesh key={i} position={position} castShadow receiveShadow>
      <boxGeometry args={args} />
      <meshStandardMaterial color={PALETTE.madera} roughness={0.7} />
    </mesh>
  ));
}

/**
 * Marcos de madera de todos los vanos del museo, como las puertas de las
 * casas coloniales.
 */
export default function DoorFrames() {
  return DOORS.map((door) => (
    <DoorFrame key={`${door.axis}${door.at}:${door.center}`} door={door} />
  ));
}
