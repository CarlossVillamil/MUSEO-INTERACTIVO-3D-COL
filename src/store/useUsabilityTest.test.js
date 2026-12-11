import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { USABILITY_TASKS } from '../data/usabilityTasks';
import { useMuseumStore } from './useMuseumStore';
import { useSessionStore } from './useSessionStore';
import {
  selectCurrentTask,
  startUsabilityRunner,
  useUsabilityTest,
} from './useUsabilityTest';

const initialMuseum = useMuseumStore.getState();
const initialTest = useUsabilityTest.getState();

// Escenario: Ejecutar prueba
describe('prueba de usabilidad guiada', () => {
  let stop;

  beforeEach(() => {
    useMuseumStore.setState(initialMuseum, true);
    useUsabilityTest.setState(initialTest, true);
    useSessionStore.getState().resetSession();
    stop = startUsabilityRunner();
  });

  afterEach(() => stop());

  it('empieza por la primera tarea', () => {
    useUsabilityTest.getState().startTest();
    expect(selectCurrentTask(useUsabilityTest.getState()).id).toBe(
      USABILITY_TASKS[0].id
    );
  });

  it('da la tarea por lograda cuando el museo cumple su objetivo', () => {
    useUsabilityTest.getState().startTest();
    // Un clic al vacío y un error marcado por el facilitador
    useSessionStore.getState().logEvent('click', { on: 'escena' });
    useUsabilityTest.getState().markError();

    useMuseumStore.getState().enterRoom('sala-precolombina');

    const { results, taskIndex } = useUsabilityTest.getState();
    expect(results[0]).toMatchObject({
      taskId: 'entrar-precolombina',
      success: true,
      misclicks: 1,
      manualErrors: 1,
      errors: 2,
    });
    expect(results[0].durationMs).toBeGreaterThanOrEqual(0);
    expect(taskIndex).toBe(1);
  });

  it('registra como no lograda la tarea que el participante abandona', () => {
    useUsabilityTest.getState().startTest();
    useUsabilityTest.getState().finishTask(false);
    expect(useUsabilityTest.getState().results[0].success).toBe(false);
    const logged = useSessionStore
      .getState()
      .events.filter((e) => e.type === 'task-result');
    expect(logged).toHaveLength(1);
  });

  it('los errores se cuentan por tarea, no acumulados', () => {
    useUsabilityTest.getState().startTest();
    useSessionStore.getState().logEvent('click', { on: 'escena' });
    useMuseumStore.getState().enterRoom('sala-precolombina');
    useMuseumStore.getState().selectArtifact('popora-de-oro');
    expect(useUsabilityTest.getState().results[1].errors).toBe(0);
  });

  // Escenario: Encuesta final
  it('tras la última tarea pide el SUS y registra su puntaje', () => {
    useUsabilityTest.getState().startTest();
    USABILITY_TASKS.forEach(() => useUsabilityTest.getState().finishTask(true));
    expect(useUsabilityTest.getState().status).toBe('survey');

    useUsabilityTest.getState().submitSurvey([4, 2, 4, 2, 4, 2, 4, 2, 4, 2]);
    expect(useUsabilityTest.getState()).toMatchObject({
      status: 'done',
      sus: { score: 75 },
    });
    const sus = useSessionStore
      .getState()
      .events.find((e) => e.type === 'sus-result');
    expect(sus.score).toBe(75);
  });

  it('no acepta un SUS incompleto', () => {
    useUsabilityTest.getState().startTest();
    USABILITY_TASKS.forEach(() => useUsabilityTest.getState().finishTask(true));
    useUsabilityTest.getState().submitSurvey([4, 2, 4]);
    expect(useUsabilityTest.getState().status).toBe('survey');
  });
});
