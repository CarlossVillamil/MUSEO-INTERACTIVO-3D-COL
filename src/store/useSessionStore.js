import { create } from 'zustand';

/**
 * Registro de la sesión de una prueba de usabilidad: los eventos de
 * interacción del participante con el momento en que ocurrieron (ms desde
 * el inicio). Solo se usa en el modo de prueba (`?prueba` en la URL).
 */
export const useSessionStore = create((set, get) => ({
  startedAt: Date.now(),
  events: [],

  /** Agrega un evento `{ t, type, ...data }`. */
  logEvent: (type, data = {}) =>
    set((state) => ({
      events: [
        ...state.events,
        { t: Date.now() - state.startedAt, type, ...data },
      ],
    })),

  resetSession: () => set({ startedAt: Date.now(), events: [] }),

  /** Contenido del archivo de la sesión: eventos y su resumen. */
  getSessionExport: (meta = {}) => {
    const { startedAt, events } = get();
    return {
      ...meta,
      startedAt: new Date(startedAt).toISOString(),
      durationMs: Date.now() - startedAt,
      summary: summarizeEvents(events, Date.now() - startedAt),
      events,
    };
  },
}));

/**
 * Resumen de los eventos de una sesión: tiempo total en cada sala (la sala
 * en la que sigue el participante cuenta hasta `endT`, el momento de
 * exportar), clics y piezas abiertas.
 */
export function summarizeEvents(events, endT = events.at(-1)?.t ?? 0) {
  const timePerRoomMs = {};
  const addTime = (roomId, ms) => {
    timePerRoomMs[roomId] = (timePerRoomMs[roomId] ?? 0) + ms;
  };
  let current = null;
  events.forEach((event) => {
    if (event.type === 'room-enter') current = event;
    if (event.type === 'room-leave' && current) {
      addTime(current.roomId, event.t - current.t);
      current = null;
    }
  });
  if (current) addTime(current.roomId, endT - current.t);

  return {
    timePerRoomMs,
    clicks: events.filter((event) => event.type === 'click').length,
    artifactsOpened: [
      ...new Set(
        events
          .filter((event) => event.type === 'artifact-open')
          .map((event) => event.artifactId)
      ),
    ],
  };
}
