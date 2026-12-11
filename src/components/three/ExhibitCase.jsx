import { useMemo } from 'react';
import { BoxGeometry, EdgesGeometry } from 'three';

/**
 * Vitrina de vidrio sobre el pedestal: un cubo transparente con un leve
 * reflejo del entorno y sus aristas marcadas, como el canto del vidrio. No
 * recibe clics (la pieza de adentro sí), así que no estorba a la mira.
 */
export default function ExhibitCase({ width, height, base }) {
  const edges = useMemo(
    () => new EdgesGeometry(new BoxGeometry(width, height, width)),
    [width, height]
  );

  return (
    <group position={[0, base + height / 2, 0]}>
      <mesh renderOrder={1}>
        <boxGeometry args={[width, height, width]} />
        <meshStandardMaterial
          color="#dfe9ee"
          transparent
          opacity={0.08}
          roughness={0.05}
          metalness={0}
          envMapIntensity={2}
          depthWrite={false}
        />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color="#cfd8dc" transparent opacity={0.35} />
      </lineSegments>
    </group>
  );
}
