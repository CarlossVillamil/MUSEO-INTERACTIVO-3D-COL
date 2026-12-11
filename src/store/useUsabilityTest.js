import { create } from 'zustand';
import { USABILITY_TASKS } from '../data/usabilityTasks';
import {
  computeSusScore,
  countMisclicks,
  isTaskGoalMet,
} from '../lib/usability';
import { useMuseumStore } from './useMuseumStore';
import { useSessionStore } from './useSessionStore';

/**
 * Prueba de usabilidad guiada (modo `?prueba`): el participante recorre las
 * tareas de `USABILITY_TASKS` en orden y al final responde el SUS. Por cada
 * tarea queda su tiempo, si se logró y sus errores (clics que no tocaron
 * nada, más los que marque el facilitador).
 *
 * `status`: idle → running → survey → done.
 */
export const useUsabilityTest = create((set, get) => ({
  status: 'idle',
  taskIndex: 0,
  // Momento (t de la sesión) e índice del primer evento de la tarea actual
  taskStartT: 0,
  taskStartEvent: 0,
  manualErrors: 0,
  results: [],
  sus: null,

  startTest: () => {
    const { events, startedAt } = useSessionStore.getState();
    useSessionStore.getState().logEvent('test-start');
    set({
      status: 'running',
      taskIndex: 0,
      taskStartT: Date.now() - startedAt,
      taskStartEvent: events.length,
      manualErrors: 0,
      results: [],
      sus: null,
    });
  },

  /** El facilitador observa un error que el registro no detecta solo. */
  markError: () =>
    set((state) =>
      state.status === 'running' ? { manualErrors: state.manualErrors + 1 } : {}
    ),

  /** Cierra la tarea actual (lograda o no) y pasa a la siguiente. */
  finishTask: (success) => {
    const { status, taskIndex, taskStartT, taskStartEvent, manualErrors } =
      get();
    if (status !== 'running') return;
    const { events, startedAt, logEvent } = useSessionStore.getState();
    const taskEvents = events.slice(taskStartEvent);
    const misclicks = countMisclicks(taskEvents);
    const result = {
      taskId: USABILITY_TASKS[taskIndex].id,
      success,
      durationMs: Date.now() - startedAt - taskStartT,
      errors: misclicks + manualErrors,
      misclicks,
      manualErrors,
    };
    const isLast = taskIndex === USABILITY_TASKS.length - 1;
    set((state) => ({
      results: [...state.results, result],
      status: isLast ? 'survey' : 'running',
      taskIndex: isLast ? taskIndex : taskIndex + 1,
      taskStartT: Date.now() - startedAt,
      // +1: el evento task-result de esta tarea no cuenta para la siguiente
      taskStartEvent: useSessionStore.getState().events.length + 1,
      manualErrors: 0,
    }));
    // Se registra después de avanzar: el registro dispara una nueva revisión
    // de objetivos, que ya debe ver la tarea siguiente
    logEvent('task-result', result);
  },

  /** Registra las respuestas del SUS (1–5 por ítem) y su puntaje. */
  submitSurvey: (answers) => {
    const score = computeSusScore(answers);
    if (score === null) return;
    const sus = { answers, score };
    useSessionStore.getState().logEvent('sus-result', sus);
    set({ status: 'done', sus });
  },
}));

/** Tarea en curso, o null si la prueba no está corriendo. */
export const selectCurrentTask = (state) =>
  state.status === 'running' ? USABILITY_TASKS[state.taskIndex] : null;

/**
 * Da por lograda la tarea en curso apenas el museo cumple su objetivo.
 * Escucha los cambios del museo y de la sesión; devuelve la función que deja
 * de escuchar.
 */
export function startUsabilityRunner(
  testStore = useUsabilityTest,
  museumStore = useMuseumStore,
  sessionStore = useSessionStore
) {
  const check = () => {
    const test = testStore.getState();
    const task = selectCurrentTask(test);
    if (!task) return;
    const events = sessionStore.getState().events.slice(test.taskStartEvent);
    if (isTaskGoalMet(task.goal, museumStore.getState(), events)) {
      test.finishTask(true);
    }
  };
  const stopMuseum = museumStore.subscribe(check);
  const stopSession = sessionStore.subscribe(check);
  const stopTest = testStore.subscribe(check);
  return () => {
    stopMuseum();
    stopSession();
    stopTest();
  };
}
