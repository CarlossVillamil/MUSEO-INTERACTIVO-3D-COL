import { useMemo } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { getWallColliders } from '../../scene/colliders';

/** Colliders estáticos (fijos) de los muros del museo. */
export default function MuseumColliders() {
  const walls = useMemo(() => getWallColliders(), []);

  return (
    <RigidBody type="fixed" colliders={false}>
      {walls.map(({ position, halfExtents }, i) => (
        <CuboidCollider key={i} position={position} args={halfExtents} />
      ))}
    </RigidBody>
  );
}
