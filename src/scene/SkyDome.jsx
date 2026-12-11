import { useMemo } from 'react';
import { Cloud, Clouds, Sky } from '@react-three/drei';
import { MeshBasicMaterial } from 'three';
import { PATIO_CENTER } from './layout';
import { getCloudTextureUrl } from './textures';

// Sol de media tarde, alto y hacia el occidente: ilumina el patio sin
// encandilar al mirar hacia arriba
const SUN_POSITION = [-60, 90, -40];

// Nubes repartidas sobre el patio, lo bastante altas para verse por encima
// de los techos de la galería
const CLOUDS = [
  { seed: 1, position: [-22, 46, -30], bounds: [14, 2.5, 6], volume: 10 },
  { seed: 2, position: [18, 52, -14], bounds: [16, 3, 7], volume: 12 },
  { seed: 3, position: [-6, 58, 18], bounds: [12, 2, 6], volume: 9 },
  { seed: 4, position: [30, 48, -48], bounds: [18, 3, 8], volume: 12 },
  { seed: 5, position: [-36, 55, 6], bounds: [14, 2.5, 7], volume: 10 },
  { seed: 6, position: [2, 50, -40], bounds: [16, 3, 7], volume: 12 },
  { seed: 7, position: [-30, 44, -56], bounds: [14, 2.5, 6], volume: 10 },
  { seed: 8, position: [40, 54, 10], bounds: [16, 3, 7], volume: 11 },
  { seed: 9, position: [8, 62, 4], bounds: [10, 2, 5], volume: 8 },
  { seed: 10, position: [-14, 48, -10], bounds: [12, 2.5, 6], volume: 9 },
  { seed: 11, position: [24, 46, 30], bounds: [14, 2.5, 6], volume: 10 },
  { seed: 12, position: [-44, 50, -24], bounds: [16, 3, 7], volume: 11 },
];

/**
 * Cielo sobre el claustro: el cielo físico de drei (dispersión de la luz
 * según la posición del sol) y nubes blancas que se mueven despacio.
 */
export default function SkyDome() {
  const texture = useMemo(() => getCloudTextureUrl(), []);

  return (
    <>
      <Sky
        distance={900}
        sunPosition={SUN_POSITION}
        turbidity={4}
        rayleigh={1.2}
        mieCoefficient={0.004}
        mieDirectionalG={0.85}
      />
      <Clouds
        material={MeshBasicMaterial}
        texture={texture}
        limit={500}
        // La malla instanciada calcula sus límites en el origen: sin esto se
        // descarta al mirar hacia arriba
        frustumCulled={false}
        position={[PATIO_CENTER.x, 0, PATIO_CENTER.z]}
      >
        {CLOUDS.map(({ seed, position, bounds, volume }) => (
          <Cloud
            key={seed}
            seed={seed}
            position={position}
            bounds={bounds}
            volume={volume}
            segments={60}
            speed={0.08}
            growth={5}
            opacity={0.65}
            color="#ffffff"
            fade={10}
          />
        ))}
      </Clouds>
    </>
  );
}
