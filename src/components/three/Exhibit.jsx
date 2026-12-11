import { Suspense } from 'react';
import { PEDESTAL_HEIGHT, PEDESTAL_WIDTH } from '../../scene/layout';
import Artifact from './Artifact';
import ExhibitCase from './ExhibitCase';
import Pedestal from './Pedestal';

// Aire de la vitrina por encima de la pieza (m)
const CASE_HEADROOM = 0.25;

/**
 * Vitrina: pedestal, caja de vidrio y artefacto, ubicada y orientada según
 * `slot`. Su luz la gestiona `ExhibitLights` para toda la sala actual.
 *
 * Carga diferida: la pieza tiene su propio <Suspense>, así que su modelo no
 * retrasa la entrada al museo; aparece sobre el pedestal cuando termina de
 * descargarse.
 */
export default function Exhibit({ artifact, slot, color, detailed }) {
  return (
    <group position={[slot.x, 0, slot.z]} rotation={[0, slot.rotationY, 0]}>
      <Pedestal height={PEDESTAL_HEIGHT} width={PEDESTAL_WIDTH} color={color} />
      <ExhibitCase
        width={PEDESTAL_WIDTH - 0.04}
        height={artifact.size + CASE_HEADROOM}
        base={PEDESTAL_HEIGHT}
      />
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
