import { useMuseumStore } from './useMuseumStore';
import { useSessionStore } from './useSessionStore';

/** Modo de prueba de usabilidad: `?prueba` en la URL. */
export const isTestMode = (search = window.location.search) =>
  new URLSearchParams(search).has('prueba');

/**
 * Traduce los cambios del estado del museo en eventos de la sesión:
 * entrada, llegada y salida de cada sala (con el tiempo que se estuvo en
 * ella), fichas abiertas, inspección y audioguía. Devuelve la función que
 * deja de registrar.
 */
export function startSessionRecorder(
  museumStore = useMuseumStore,
  sessionStore = useSessionStore,
  now = () => Date.now()
) {
  const { logEvent } = sessionStore.getState();
  let roomEnteredAt = null;

  return museumStore.subscribe((state, previous) => {
    if (state.hasEntered && !previous.hasEntered) logEvent('enter-museum');

    if (state.currentRoomId !== previous.currentRoomId) {
      if (previous.currentRoomId) {
        logEvent('room-leave', {
          roomId: previous.currentRoomId,
          durationMs: now() - roomEnteredAt,
        });
      }
      if (state.currentRoomId) {
        roomEnteredAt = now();
        logEvent('room-enter', { roomId: state.currentRoomId });
      }
    }

    if (state.selectedArtifactId !== previous.selectedArtifactId) {
      if (state.selectedArtifactId) {
        logEvent('artifact-open', { artifactId: state.selectedArtifactId });
      } else {
        logEvent('artifact-close', { artifactId: previous.selectedArtifactId });
      }
    }

    if (state.isInspecting && !previous.isInspecting) {
      logEvent('inspection-start', { artifactId: state.selectedArtifactId });
    }

    if (state.audioStatus === 'playing' && previous.audioStatus !== 'playing') {
      logEvent('audio-play', { artifactId: state.selectedArtifactId });
    }

    if (state.isMapOpen && !previous.isMapOpen) logEvent('map-open');
  });
}

/**
 * Registra cada clic del participante: sobre la escena (y si apuntaba a una
 * pieza) o sobre un botón de la interfaz. Devuelve la función que deja de
 * registrar.
 */
export function startClickRecorder(
  target = document,
  museumStore = useMuseumStore,
  sessionStore = useSessionStore
) {
  const handleClick = (event) => {
    const button = event.target.closest?.('button');
    sessionStore.getState().logEvent('click', {
      on: button ? 'interfaz' : 'escena',
      label: button?.textContent.trim() || undefined,
      aimedArtifactId:
        (!button && museumStore.getState().aimedArtifactId) || undefined,
    });
  };
  target.addEventListener('click', handleClick, true);
  return () => target.removeEventListener('click', handleClick, true);
}

/** Descarga la sesión registrada como archivo JSON. */
export function downloadSession(meta = {}) {
  const session = useSessionStore.getState().getSessionExport(meta);
  const blob = new Blob([JSON.stringify(session, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const stamp = session.startedAt.replace(/[:.]/g, '-');
  link.href = url;
  link.download = `sesion-museo-${meta.participant || 'participante'}-${stamp}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
