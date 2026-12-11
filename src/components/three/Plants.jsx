import { useMemo } from 'react';
import { POT_HEIGHT, POT_RADIUS, getPlantPlacements } from '../../scene/layout';
import { PALETTE } from '../../scene/palette';

const LEAF_COLORS = ['#3f6b35', '#4b7a3a', '#365e2e'];

/** Número pseudoaleatorio estable a partir de una semilla. */
function random(seed) {
  const x = Math.sin(seed * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

function Pot({ radius }) {
  return (
    <>
      <mesh position={[0, POT_HEIGHT / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius * 0.75, POT_HEIGHT, 20]} />
        <meshStandardMaterial color={PALETTE.baldosa} roughness={0.85} />
      </mesh>
      {/* Borde del tiesto y la tierra */}
      <mesh position={[0, POT_HEIGHT - 0.03, 0]}>
        <cylinderGeometry args={[radius + 0.03, radius + 0.03, 0.07, 20]} />
        <meshStandardMaterial color={PALETTE.baldosa} roughness={0.85} />
      </mesh>
      <mesh
        position={[0, POT_HEIGHT - 0.04, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[radius - 0.01, 20]} />
        <meshStandardMaterial color="#3a2a1e" roughness={1} />
      </mesh>
    </>
  );
}

/** Palma: tallo delgado y hojas largas que se abren y caen hacia afuera. */
function Palm({ seed }) {
  const leaves = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => ({
        yaw: (i / 9) * Math.PI * 2 + random(seed + i) * 0.4,
        tilt: 0.7 + random(seed + i * 3) * 0.5,
        length: 1 + random(seed + i * 7) * 0.4,
        color: LEAF_COLORS[i % LEAF_COLORS.length],
      })),
    [seed]
  );
  const top = POT_HEIGHT + 1.3;
  return (
    <>
      <mesh position={[0, POT_HEIGHT + 0.65, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.06, 1.3, 8]} />
        <meshStandardMaterial color="#6b5236" roughness={0.9} />
      </mesh>
      {leaves.map(({ yaw, tilt, length, color }, i) => (
        <group key={i} position={[0, top, 0]} rotation={[0, yaw, 0]}>
          <mesh
            rotation={[tilt, 0, 0]}
            position={[
              0,
              Math.cos(tilt) * length * 0.5,
              Math.sin(tilt) * length * 0.5,
            ]}
            castShadow
          >
            <coneGeometry args={[0.13, length, 4, 1]} />
            <meshStandardMaterial color={color} roughness={0.7} flatShading />
          </mesh>
        </group>
      ))}
    </>
  );
}

/** Arbusto: un grupo de esferas facetadas. */
function Shrub({ seed }) {
  const blobs = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const angle = (i / 7) * Math.PI * 2;
        const spread = i === 0 ? 0 : 0.2;
        return {
          position: [
            Math.cos(angle) * spread,
            POT_HEIGHT + 0.3 + random(seed + i) * 0.25 + (i === 0 ? 0.2 : 0),
            Math.sin(angle) * spread,
          ],
          radius: 0.2 + random(seed + i * 5) * 0.1,
          color: LEAF_COLORS[i % LEAF_COLORS.length],
        };
      }),
    [seed]
  );
  return blobs.map(({ position, radius, color }, i) => (
    <mesh key={i} position={position} castShadow>
      <icosahedronGeometry args={[radius, 1]} />
      <meshStandardMaterial color={color} roughness={0.8} flatShading />
    </mesh>
  ));
}

/** Macetas del patio y de la entrada (ver getPlantPlacements). */
export default function Plants() {
  return getPlantPlacements().map(({ kind, x, z }, i) => (
    <group key={`${kind}-${i}`} position={[x, 0, z]}>
      <Pot radius={POT_RADIUS[kind]} />
      {kind === 'palma' ? <Palm seed={i + 1} /> : <Shrub seed={i + 1} />}
    </group>
  ));
}
