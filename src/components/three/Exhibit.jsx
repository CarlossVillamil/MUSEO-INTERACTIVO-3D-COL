import { Suspense } from 'react';
import { PEDESTAL_HEIGHT, PEDESTAL_WIDTH } from '../../scene/layout';
import Artifact from './Artifact';
import Pedestal from './Pedestal';

/**
 * Vitrina: pedestal y artefacto, ubicada y orientada según `slot`. Su luz
 * la gestiona `ExhibitLights` para toda la sala actual.
 *
 * Carga diferida: la pieza tiene su propio <Suspense>, así que su modelo no
 * retrasa la entrada al museo; aparece sobre el pedestal cuando termina de
 * descargarse.
 */
export default function Exhibit({ artifact, slot, color, detailed }) {
  return (
    <group position={[slot.x, 0, slot.z]} rotation={[0, slot.rotationY, 0]}>
      <Pedestal height={PEDESTAL_HEIGHT} width={PEDESTAL_WIDTH} color={color} />
      <Suspense fallback={null}>
        <Artifact
          artifact={artifact}
          position={[0, PEDESTAL_HEIGHT, 0]}
          detailed={detailed}
        />
      </Suspense>
    </group>
  );
}
