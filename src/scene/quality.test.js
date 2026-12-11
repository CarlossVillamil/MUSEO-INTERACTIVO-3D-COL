import { describe, expect, it } from 'vitest';
import { MIN_FPS, QUALITY, getFpsBounds } from './quality';

// Escenario: Rendimiento en recorrido
describe('calidad de render', () => {
  it('la calidad baja reduce los píxeles por cuadro y apaga la oclusión ambiental', () => {
    expect(QUALITY.low.dpr).toBe(1);
    expect(QUALITY.low.ambientOcclusion).toBe(false);
    expect(Math.max(...QUALITY.high.dpr)).toBeGreaterThan(QUALITY.low.dpr);
  });

  it('considera insuficiente cualquier tasa por debajo de 30 FPS', () => {
    expect(MIN_FPS).toBe(30);
    expect(getFpsBounds(144)).toEqual([30, 144]);
    expect(getFpsBounds(30)).toEqual([30, 60]);
  });
});
