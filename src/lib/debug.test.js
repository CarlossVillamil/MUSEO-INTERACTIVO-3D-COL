import { describe, expect, it } from 'vitest';
import { isDebugEnabled } from './debug';

// Escenario: Panel de depuración
describe('isDebugEnabled', () => {
  it('se activa en desarrollo con el parámetro ?debug', () => {
    expect(isDebugEnabled('?debug')).toBe(true);
    expect(isDebugEnabled('?sala=1&debug')).toBe(true);
  });

  it('sin el parámetro no se activa', () => {
    expect(isDebugEnabled('')).toBe(false);
    expect(isDebugEnabled('?depurar')).toBe(false);
  });
});
