import { useMemo } from 'react';
import { Quaternion, Vector3 } from 'three';
import { getArtifactsByRoom } from '../../data/artifacts';
import {
  PEDESTAL_HEIGHT,
  WALL_HEIGHT,
  getExhibitSlots,
  getSpotPlacement,
} from '../../scene/layout';

const HOUSING_RADIUS = 0.07;
const HOUSING_LENGTH = 0.2;
const STEM_RADIUS = 0.012;
const DOWN = new Vector3(0, -1, 0);

/**
 * Luminarias del techo de una sala: un foco negro sobre cada vitrina,
 * colgado de una varilla y orientado hacia la pieza (en el mismo lugar de
 * donde sale la luz de ExhibitLights). Solo geometría: no son luces.
 */
export default function CeilingSpots({ room }) {
  const fixtures = useMemo(() => {
    const slots = getExhibitSlots(room);
    return getArtifactsByRoom(room.id).map((artifact, i) => {
      const { position, target } = getSpotPlacement(
        slots[i],
        PEDESTAL_HEIGHT + artifact.size / 2
      );
      const direction = new Vector3(...target)
        .sub(new Vector3(...position))
        .normalize();
      // El cilindro apunta hacia abajo (-y); se gira hacia la pieza
      const quaternion = new Quaternion().setFromUnitVectors(DOWN, direction);
      return { key: artifact.id, position, quaternion };
    });
  }, [room]);

  return fixtures.map(({ key, position, quaternion }) => {
    const stemLength = WALL_HEIGHT - position[1];
    return (
      <group key={key} position={position}>
        <mesh position={[0, stemLength / 2, 0]}>
          <cylinderGeometry args={[STEM_RADIUS, STEM_RADIUS, stemLength, 6]} />
          <meshStandardMaterial color="#141414" roughness={0.5} />
        </mesh>
        <mesh quaternion={quaternion}>
          <cylinderGeometry
            args={[HOUSING_RADIUS, HOUSING_RADIUS * 0.8, HOUSING_LENGTH, 16]}
          />
          <meshStandardMaterial
            color="#141414"
            metalness={0.5}
            roughness={0.35}
          />
        </mesh>
      </group>
    );
  });
}
