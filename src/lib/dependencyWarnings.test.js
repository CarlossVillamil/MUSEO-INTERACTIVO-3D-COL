import { describe, expect, it, vi } from 'vitest';
import { filterDependencyWarnings } from './dependencyWarnings';

describe('filterDependencyWarnings', () => {
  it('omite la advertencia de inicialización de Rapier y deja pasar las demás', () => {
    const warn = vi.fn();
    const fakeConsole = { warn };
    const restore = filterDependencyWarnings(fakeConsole);

    fakeConsole.warn(
      'using deprecated parameters for the initialization function; pass a single object instead'
    );
    fakeConsole.warn('Otra advertencia', 1);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith('Otra advertencia', 1);

    restore();
    expect(fakeConsole.warn).toBe(warn);
  });
});
