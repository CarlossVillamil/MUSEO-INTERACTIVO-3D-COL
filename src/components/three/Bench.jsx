import { BENCH } from '../../scene/layout';
import { PALETTE } from '../../scene/palette';

const SEAT_THICKNESS = 0.06;
const LEG_WIDTH = 0.05;
const LEG_INSET = 0.12;

/** Banca de museo: asiento de madera sobre dos patas de metal oscuro. */
export default function Bench({ placement }) {
  const legHeight = BENCH.height - SEAT_THICKNESS;
  const legX = BENCH.length / 2 - LEG_INSET;

  return (
    <group
      position={[placement.x, 0, placement.z]}
      rotation={[0, placement.rotationY, 0]}
    >
      <mesh
        position={[0, BENCH.height - SEAT_THICKNESS / 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[BENCH.length, SEAT_THICKNESS, BENCH.depth]} />
        <meshStandardMaterial color={PALETTE.madera} roughness={0.6} />
      </mesh>
      {[-legX, legX].map((x) => (
        <mesh key={x} position={[x, legHeight / 2, 0]} castShadow>
          <boxGeometry args={[LEG_WIDTH, legHeight, BENCH.depth - 0.06]} />
          <meshStandardMaterial
            color="#1c1c1c"
            metalness={0.6}
            roughness={0.4}
          />
        </mesh>
      ))}
    </group>
  );
}
