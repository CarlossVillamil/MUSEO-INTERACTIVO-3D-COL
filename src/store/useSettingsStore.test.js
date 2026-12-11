import { beforeEach, describe, expect, it } from 'vitest';
import { SENSITIVITY_RANGE, useSettingsStore } from './useSettingsStore';

const initial = useSettingsStore.getState();

describe('preferencias del visitante', () => {
  beforeEach(() => useSettingsStore.setState(initial, true));

  it('empieza con volumen 80 %, sensibilidad normal y subtítulos activos', () => {
    expect(useSettingsStore.getState()).toMatchObject({
      volume: 0.8,
      mouseSensitivity: 1,
      subtitles: true,
    });
  });

  // Escenario: Cambiar sensibilidad
  it('ajusta la sensibilidad del mouse dentro de su rango', () => {
    const { setMouseSensitivity } = useSettingsStore.getState();
    setMouseSensitivity(1.8);
    expect(useSettingsStore.getState().mouseSensitivity).toBe(1.8);
    setMouseSensitivity(10);
    expect(useSettingsStore.getState().mouseSensitivity).toBe(
      SENSITIVITY_RANGE.max
    );
    setMouseSensitivity(0);
    expect(useSettingsStore.getState().mouseSensitivity).toBe(
      SENSITIVITY_RANGE.min
    );
  });

  it('el volumen va de 0 a 1', () => {
    const { setVolume } = useSettingsStore.getState();
    setVolume(0.35);
    expect(useSettingsStore.getState().volume).toBe(0.35);
    setVolume(3);
    expect(useSettingsStore.getState().volume).toBe(1);
  });

  // Escenario: Activar subtítulos
  it('activa y desactiva los subtítulos', () => {
    const { setSubtitles } = useSettingsStore.getState();
    setSubtitles(false);
    expect(useSettingsStore.getState().subtitles).toBe(false);
    setSubtitles(true);
    expect(useSettingsStore.getState().subtitles).toBe(true);
  });

  it('funciona aunque el navegador no permita guardar las preferencias', () => {
    // En las pruebas no hay localStorage: cambiar una preferencia no falla
    expect(() => useSettingsStore.getState().setVolume(0.5)).not.toThrow();
  });
});
