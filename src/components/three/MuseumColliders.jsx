import { useMemo } from 'react';
import {
  CuboidCollider,
  CylinderCollider,
  RigidBody,
} from '@react-three/rapier';
import { getObjectColliders, getWallColliders } from '../../scene/colliders';

/**
 * Colliders estáticos (fijos) del museo: los muros y los objetos que el
 * visitante no debe atravesar (pedestales, columnas y la fuente).
 */
export default function MuseumColliders() {
  const walls = useMemo(() => getWallColliders(), []);
  const objects = useMemo(() => getObjectColliders(), []);

  return (
    <RigidBody type="fixed" colliders={false}>
      {walls.map(({ position, halfExtents }, i) => (
        <CuboidCollider key={i} position={position} args={halfExtents} />
      ))}
      {objects.map((object, i) =>
        object.shape === 'cylinder' ? (
          <CylinderCollider
            key={i}
            position={object.position}
            args={[object.halfHeight, object.radius]}
          />
        ) : (
          <CuboidCollider
            key={i}
            position={object.position}
            rotation={[0, object.rotationY, 0]}
            args={object.halfExtents}
          />
        )
      )}
    </RigidBody>
  );
}
