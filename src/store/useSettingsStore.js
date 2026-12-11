import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** Rango de la sensibilidad del mouse (1 = la de fábrica). */
export const SENSITIVITY_RANGE = { min: 0.3, max: 2.5 };

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * Almacenamiento de las preferencias en el navegador. Si no está disponible
 * (modo privado, sin permisos o en las pruebas), las preferencias funcionan
 * igual pero no se recuerdan.
 */
const safeStorage = {
  getItem: (name) => {
    try {
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // Sin almacenamiento: la preferencia dura solo esta visita
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name);
    } catch {
      // Nada que borrar
    }
  },
};

/**
 * Preferencias del visitante (menú de opciones): volumen de la audioguía y
 * los videos (0 a 1), sensibilidad del mouse y subtítulos de la audioguía.
 * Se recuerdan entre visitas.
 */
export const useSettingsStore = create(
  persist(
    (set) => ({
      volume: 0.8,
      mouseSensitivity: 1,
      subtitles: true,

      setVolume: (volume) => set({ volume: clamp(volume, 0, 1) }),
      setMouseSensitivity: (value) =>
        set({
          mouseSensitivity: clamp(
            value,
            SENSITIVITY_RANGE.min,
            SENSITIVITY_RANGE.max
          ),
        }),
      setSubtitles: (subtitles) => set({ subtitles }),
    }),
    {
      name: 'museo-preferencias',
      storage: createJSONStorage(() => safeStorage),
    }
  )
);
