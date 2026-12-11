import { describe, expect, it } from 'vitest';
import { formatReport, summarizeSessions } from './usabilityReport.js';

const sessions = [
  {
    participant: 'P1',
    sus: { score: 80 },
    tasks: [
      {
        taskId: 'entrar-precolombina',
        success: true,
        durationMs: 10000,
        errors: 0,
      },
      { taskId: 'ficha-poporo', success: false, durationMs: 60000, errors: 3 },
    ],
  },
  {
    participant: 'P2',
    sus: { score: 60 },
    tasks: [
      {
        taskId: 'entrar-precolombina',
        success: true,
        durationMs: 20000,
        errors: 2,
      },
      { taskId: 'ficha-poporo', success: true, durationMs: 40000, errors: 1 },
    ],
  },
];

describe('resumen de las sesiones de usabilidad', () => {
  it('calcula éxito, tiempo y errores por tarea, y el SUS promedio', () => {
    const summary = summarizeSessions(sessions);
    expect(summary.meanSus).toBe(70);
    expect(summary.tasks).toEqual([
      {
        taskId: 'entrar-precolombina',
        participants: 2,
        successRate: 1,
        meanSeconds: 15,
        meanErrors: 1,
      },
      {
        taskId: 'ficha-poporo',
        participants: 2,
        successRate: 0.5,
        meanSeconds: 50,
        meanErrors: 2,
      },
    ]);
    expect(summary.participants[1]).toEqual({
      participant: 'P2',
      sus: 60,
      tasksDone: 2,
      tasksTotal: 2,
    });
  });

  it('genera las tablas en Markdown', () => {
    const report = formatReport(summarizeSessions(sessions));
    expect(report).toContain('SUS promedio: 70,0');
    expect(report).toContain('| ficha-poporo | 2 | 50 % | 50,0 | 2,0 |');
    expect(report).toContain('| P1 | 80,0 | 1/2 |');
  });
});
