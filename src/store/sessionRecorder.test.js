import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  isTestMode,
  startClickRecorder,
  startSessionRecorder,
} from './sessionRecorder';
import { useMuseumStore } from './useMuseumStore';
import { summarizeEvents, useSessionStore } from './useSessionStore';

const initialMuseum = useMuseumStore.getState();
const types = () => useSessionStore.getState().events.map((e) => e.type);

describe('registro de la sesión de prueba', () => {
  let stop;
  let clock;

  beforeEach(() => {
    useMuseumStore.setState(initialMuseum, true);
    useSessionStore.getState().resetSession();
    clock = 0;
    stop = startSessionRecorder(useMuseumStore, useSessionStore, () => clock);
  });

  afterEach(() => stop());

  it('se activa con ?prueba en la URL', () => {
    expect(isTestMode('?prueba')).toBe(true);
    expect(isTestMode('')).toBe(false);
  });

  it('registra la entrada, las salas con su tiempo y las fichas abiertas', () => {
    const { enterMuseum, enterRoom, selectArtifact, clearSelection } =
      useMuseumStore.getState();

    enterMuseum();
    enterRoom('sala-precolombina');
    clock = 42000;
    selectArtifact('popora-de-oro');
    clearSelection();
    enterRoom(null);

    expect(types()).toEqual([
      'enter-museum',
      'room-enter',
      'artifact-open',
      'artifact-close',
      'room-leave',
    ]);
    const leave = useSessionStore.getState().events.at(-1);
    expect(leave).toMatchObject({
      roomId: 'sala-precolombina',
      durationMs: 42000,
    });
  });

  it('registra la inspección, la audioguía y el plano', () => {
    const { selectArtifact, startInspection, playAudioGuide, toggleMap } =
      useMuseumStore.getState();
    selectArtifact('popora-de-oro');
    startInspection();
    playAudioGuide();
    toggleMap();
    expect(types()).toEqual([
      'artifact-open',
      'inspection-start',
      'audio-play',
      'map-open',
    ]);
  });

  it('registra los clics en la escena (con la pieza apuntada) y en la interfaz', () => {
    const target = new EventTarget();
    const stopClicks = startClickRecorder(
      target,
      useMuseumStore,
      useSessionStore
    );
    useMuseumStore.getState().aimArtifact('popora-de-oro');

    const sceneClick = new Event('click');
    Object.defineProperty(sceneClick, 'target', {
      value: { closest: () => null },
    });
    target.dispatchEvent(sceneClick);

    const uiClick = new Event('click');
    Object.defineProperty(uiClick, 'target', {
      value: { closest: () => ({ textContent: ' Cerrar ' }) },
    });
    target.dispatchEvent(uiClick);
    stopClicks();

    const clicks = useSessionStore
      .getState()
      .events.filter((event) => event.type === 'click');
    expect(clicks[0]).toMatchObject({
      on: 'escena',
      aimedArtifactId: 'popora-de-oro',
    });
    expect(clicks[1]).toMatchObject({ on: 'interfaz', label: 'Cerrar' });
  });
});

// Escenario: Exportar sesión
describe('exportación de la sesión', () => {
  it('incluye los eventos y un resumen con el tiempo por sala', () => {
    const events = [
      { t: 0, type: 'room-enter', roomId: 'sala-colonia' },
      { t: 1000, type: 'room-leave', roomId: 'sala-colonia', durationMs: 1000 },
      { t: 2000, type: 'room-enter', roomId: 'sala-colonia' },
      { t: 2500, type: 'room-leave', roomId: 'sala-colonia', durationMs: 500 },
      { t: 2600, type: 'click', on: 'escena' },
      { t: 3000, type: 'room-enter', roomId: 'sala-republica' },
      { t: 3100, type: 'artifact-open', artifactId: 'botija' },
      { t: 3200, type: 'artifact-open', artifactId: 'botija' },
    ];
    // La República sigue abierta al exportar (t = 5000): cuenta hasta ahí
    expect(summarizeEvents(events, 5000)).toEqual({
      timePerRoomMs: { 'sala-colonia': 1500, 'sala-republica': 2000 },
      clicks: 1,
      artifactsOpened: ['botija'],
    });

    useSessionStore.setState({ events });
    const session = useSessionStore
      .getState()
      .getSessionExport({ participant: 'P1' });
    expect(session.participant).toBe('P1');
    expect(session.events).toHaveLength(8);
    expect(session.summary.clicks).toBe(1);
    expect(session.startedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });
});
