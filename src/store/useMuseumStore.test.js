import { beforeEach, describe, expect, it } from 'vitest';
import {
  useMuseumStore,
  selectCurrentRoom,
  selectIsNavigating,
  selectSelectedArtifact,
} from './useMuseumStore';
import { SPAWN_POINT } from '../data/rooms';

const initialState = useMuseumStore.getState();

describe('useMuseumStore', () => {
  beforeEach(() => {
    useMuseumStore.setState(initialState, true);
  });

  it('inicia en el pasillo, en el punto de inicio, sin artefacto seleccionado', () => {
    const state = useMuseumStore.getState();
    expect(selectCurrentRoom(state)).toBeNull();
    expect(state.playerPosition).toEqual(SPAWN_POINT);
    expect(selectSelectedArtifact(state)).toBeNull();
  });

  // Escenario: Carga en progreso
  it('expone el porcentaje de carga mientras la escena no está lista', () => {
    const state = useMuseumStore.getState();
    expect(state.isSceneReady).toBe(false);
    expect(state.loadProgress).toBe(0);

    state.setLoadProgress(42);
    expect(useMuseumStore.getState().loadProgress).toBe(42);
  });

  // Escenario: Primer ingreso
  it('al terminar la carga permite entrar al museo', () => {
    const { markSceneReady, enterMuseum } = useMuseumStore.getState();
    expect(useMuseumStore.getState().hasEntered).toBe(false);

    markSceneReady();
    expect(useMuseumStore.getState().isSceneReady).toBe(true);

    enterMuseum();
    expect(useMuseumStore.getState().hasEntered).toBe(true);
  });

  // Escenario: Comunicación 2D-3D
  it('al seleccionar un artefacto la ficha correspondiente queda disponible', () => {
    useMuseumStore.getState().selectArtifact('popora-de-oro');

    const artifact = selectSelectedArtifact(useMuseumStore.getState());
    expect(artifact).toMatchObject({
      id: 'popora-de-oro',
      name: 'Poporo de oro',
    });
  });

  it('limpia la selección', () => {
    const { selectArtifact, clearSelection } = useMuseumStore.getState();
    selectArtifact('pechera-tairona');
    clearSelection();

    expect(selectSelectedArtifact(useMuseumStore.getState())).toBeNull();
  });

  // Escenario: Liberar el cursor
  it('pausa al liberar el cursor y reanuda al capturarlo', () => {
    const { pause, resume } = useMuseumStore.getState();
    expect(useMuseumStore.getState().isPaused).toBe(false);

    pause();
    expect(useMuseumStore.getState().isPaused).toBe(true);

    resume();
    expect(useMuseumStore.getState().isPaused).toBe(false);
  });

  // Escenario: Entrar a una sala temática
  it('al entrar a una sala expone su nombre y periodo', () => {
    useMuseumStore.getState().enterRoom('sala-colonia');
    expect(selectCurrentRoom(useMuseumStore.getState())).toMatchObject({
      name: 'Sala de la Colonia',
      period: '1550 – 1810',
    });

    useMuseumStore.getState().enterRoom(null);
    expect(selectCurrentRoom(useMuseumStore.getState())).toBeNull();
  });

  // Escenario: Consultar el mapa
  it('la tecla M alterna el minimapa con la posición del visitante', () => {
    const { toggleMap, setPlayerPosition } = useMuseumStore.getState();
    expect(useMuseumStore.getState().isMapOpen).toBe(false);

    toggleMap();
    setPlayerPosition(-8, -6);
    expect(useMuseumStore.getState()).toMatchObject({
      isMapOpen: true,
      playerPosition: { x: -8, z: -6 },
    });

    toggleMap();
    expect(useMuseumStore.getState().isMapOpen).toBe(false);
  });

  // Escenario: Inspeccionar pieza
  it('inspecciona la pieza seleccionada y vuelve a la ficha', () => {
    const { selectArtifact, startInspection, stopInspection } =
      useMuseumStore.getState();

    startInspection();
    expect(useMuseumStore.getState().isInspecting).toBe(false);

    selectArtifact('popora-de-oro');
    startInspection();
    expect(useMuseumStore.getState().isInspecting).toBe(true);

    stopInspection();
    expect(useMuseumStore.getState().isInspecting).toBe(false);
    expect(useMuseumStore.getState().selectedArtifactId).toBe('popora-de-oro');
  });

  it('al cerrar la ficha también termina la inspección', () => {
    const { selectArtifact, startInspection, clearSelection } =
      useMuseumStore.getState();
    selectArtifact('popora-de-oro');
    startInspection();

    clearSelection();
    expect(useMuseumStore.getState().isInspecting).toBe(false);
  });

  it('cada pedido de restablecer la vista incrementa el contador', () => {
    useMuseumStore.getState().resetInspectionView();
    useMuseumStore.getState().resetInspectionView();
    expect(useMuseumStore.getState().inspectionResetCount).toBe(2);
  });

  // Escenario: Resaltar objeto
  it('registra el artefacto bajo la mira y lo suelta al salir de él', () => {
    const { aimArtifact, clearAim } = useMuseumStore.getState();

    aimArtifact('popora-de-oro');
    expect(useMuseumStore.getState().aimedArtifactId).toBe('popora-de-oro');

    // La salida tardía de otra pieza no borra la actual
    clearAim('pechera-tairona');
    expect(useMuseumStore.getState().aimedArtifactId).toBe('popora-de-oro');

    clearAim('popora-de-oro');
    expect(useMuseumStore.getState().aimedArtifactId).toBeNull();
  });

  it('solo se navega tras entrar, sin pausa y sin ficha abierta', () => {
    const { enterMuseum, pause, resume, selectArtifact } =
      useMuseumStore.getState();
    expect(selectIsNavigating(useMuseumStore.getState())).toBe(false);

    enterMuseum();
    expect(selectIsNavigating(useMuseumStore.getState())).toBe(true);

    pause();
    expect(selectIsNavigating(useMuseumStore.getState())).toBe(false);
    resume();

    selectArtifact('popora-de-oro');
    expect(selectIsNavigating(useMuseumStore.getState())).toBe(false);
  });

  // Escenario: Reproducir audioguía
  it('reproduce y pausa la audioguía solo con una ficha abierta', () => {
    const { playAudioGuide, pauseAudioGuide, selectArtifact } =
      useMuseumStore.getState();

    playAudioGuide();
    expect(useMuseumStore.getState().audioStatus).toBe('idle');

    selectArtifact('popora-de-oro');
    playAudioGuide();
    expect(useMuseumStore.getState().audioStatus).toBe('playing');
    pauseAudioGuide();
    expect(useMuseumStore.getState().audioStatus).toBe('paused');
  });

  // Escenario: Salir de la exhibición
  it('al cerrar la ficha la audioguía se detiene', () => {
    const { selectArtifact, playAudioGuide, setAudioCue, clearSelection } =
      useMuseumStore.getState();
    selectArtifact('popora-de-oro');
    playAudioGuide();
    setAudioCue(1);

    clearSelection();
    expect(useMuseumStore.getState().audioStatus).toBe('idle');
    expect(useMuseumStore.getState().audioCueIndex).toBe(-1);
  });

  it('al terminar el audio vuelve a reposo', () => {
    const { selectArtifact, playAudioGuide, finishAudioGuide } =
      useMuseumStore.getState();
    selectArtifact('popora-de-oro');
    playAudioGuide();
    finishAudioGuide();
    expect(useMuseumStore.getState().audioStatus).toBe('idle');
  });

  it('devuelve null para un artefacto inexistente', () => {
    useMuseumStore.getState().selectArtifact('no-existe');
    expect(selectSelectedArtifact(useMuseumStore.getState())).toBeNull();
  });
});
