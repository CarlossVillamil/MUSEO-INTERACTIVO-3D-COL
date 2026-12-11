import { Suspense, lazy } from 'react';
import { isDebugEnabled } from '../lib/debug';

/**
 * Panel de rendimiento (FPS, draw calls, memoria de GPU y de JS) de
 * r3f-perf, solo en modo desarrollo y con `?debug` en la URL. En el build de
 * producción `import.meta.env.DEV` es falso y la librería ni se empaqueta.
 */
const Perf = import.meta.env.DEV
  ? lazy(() => import('r3f-perf').then((module) => ({ default: module.Perf })))
  : null;

export default function DebugPanel() {
  if (!Perf || !isDebugEnabled()) return null;

  return (
    <Suspense fallback={null}>
      <Perf position="bottom-right" />
    </Suspense>
  );
}
