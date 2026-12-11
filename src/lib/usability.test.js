import { describe, expect, it } from 'vitest';
import { SUS_ITEMS, USABILITY_TASKS } from '../data/usabilityTasks';
import { computeSusScore, countMisclicks, isTaskGoalMet } from './usability';

describe('guion de la prueba', () => {
  it('tiene al menos 5 tareas con instrucción y objetivo', () => {
    expect(USABILITY_TASKS.length).toBeGreaterThanOrEqual(5);
    USABILITY_TASKS.forEach((task) => {
      expect(task.instruction, task.id).toBeTruthy();
      expect(task.goal.type, task.id).toMatch(/^(room|artifact|state|event)$/);
    });
  });

  it('el cuestionario SUS tiene sus 10 ítems', () => {
    expect(SUS_ITEMS).toHaveLength(10);
  });
});

describe('isTaskGoalMet', () => {
  const museum = {
    currentRoomId: 'sala-precolombina',
    selectedArtifactId: 'popora-de-oro',
    audioStatus: 'playing',
    isInspecting: false,
  };

  it('evalúa sala, ficha y estado del museo', () => {
    expect(
      isTaskGoalMet({ type: 'room', roomId: 'sala-precolombina' }, museum, [])
    ).toBe(true);
    expect(
      isTaskGoalMet({ type: 'room', roomId: 'sala-colonia' }, museum, [])
    ).toBe(false);
    expect(
      isTaskGoalMet(
        { type: 'artifact', artifactId: 'popora-de-oro' },
        museum,
        []
      )
    ).toBe(true);
    expect(
      isTaskGoalMet(
        { type: 'state', key: 'isInspecting', value: true },
        museum,
        []
      )
    ).toBe(false);
  });

  it('evalúa eventos de la sesión', () => {
    const goal = {
      type: 'event',
      eventType: 'video-play',
      field: 'panelId',
      value: 'panel-cafe',
    };
    expect(isTaskGoalMet(goal, museum, [])).toBe(false);
    expect(
      isTaskGoalMet(goal, museum, [
        { type: 'video-play', panelId: 'panel-cafe' },
      ])
    ).toBe(true);
  });
});

// Escenario: Ejecutar prueba (errores de cada tarea)
describe('countMisclicks', () => {
  it('cuenta los clics en la escena que no apuntaban a una pieza', () => {
    expect(
      countMisclicks([
        { type: 'click', on: 'escena' },
        { type: 'click', on: 'escena', aimedArtifactId: 'botija' },
        { type: 'click', on: 'interfaz', label: 'Cerrar' },
        { type: 'click', on: 'escena' },
      ])
    ).toBe(2);
  });
});

// Escenario: Encuesta final
describe('computeSusScore', () => {
  it('calcula el puntaje con la fórmula estándar', () => {
    expect(computeSusScore([5, 1, 5, 1, 5, 1, 5, 1, 5, 1])).toBe(100);
    expect(computeSusScore([1, 5, 1, 5, 1, 5, 1, 5, 1, 5])).toBe(0);
    expect(computeSusScore([3, 3, 3, 3, 3, 3, 3, 3, 3, 3])).toBe(50);
    expect(computeSusScore([4, 2, 4, 2, 4, 2, 4, 2, 4, 2])).toBe(75);
  });

  it('no calcula con respuestas incompletas', () => {
    expect(computeSusScore([4, 2, 4])).toBeNull();
    expect(computeSusScore([4, 2, 4, 2, 4, 2, 4, 2, 4, 0])).toBeNull();
  });
});
