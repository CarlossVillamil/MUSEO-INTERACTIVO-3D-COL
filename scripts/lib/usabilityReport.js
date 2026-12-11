/**
 * Resumen de las sesiones exportadas en la prueba de usabilidad (archivos
 * `sesion-museo-*.json`): por tarea, la tasa de éxito, el tiempo medio y los
 * errores medios; por participante, su SUS; y el SUS promedio.
 */

const mean = (values) =>
  values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;

/** Agrega las sesiones (objetos ya leídos del JSON) en un resumen. */
export function summarizeSessions(sessions) {
  const byTask = new Map();
  sessions.forEach(({ tasks = [] }) =>
    tasks.forEach((task) => {
      if (!byTask.has(task.taskId)) byTask.set(task.taskId, []);
      byTask.get(task.taskId).push(task);
    })
  );

  const tasks = [...byTask.entries()].map(([taskId, results]) => ({
    taskId,
    participants: results.length,
    successRate: results.filter((r) => r.success).length / results.length,
    meanSeconds: mean(results.map((r) => r.durationMs / 1000)),
    meanErrors: mean(results.map((r) => r.errors)),
  }));

  const participants = sessions.map((session) => ({
    participant: session.participant || 'sin código',
    sus: session.sus?.score ?? null,
    tasksDone: (session.tasks ?? []).filter((t) => t.success).length,
    tasksTotal: (session.tasks ?? []).length,
  }));

  const scores = participants.map((p) => p.sus).filter((s) => s !== null);
  return { tasks, participants, meanSus: mean(scores) };
}

const fixed = (value, digits = 1) =>
  value === null ? '—' : value.toFixed(digits).replace('.', ',');

/** Resumen en Markdown, listo para el README o el informe. */
export function formatReport({ tasks, participants, meanSus }) {
  const lines = [
    `Participantes: ${participants.length}. SUS promedio: ${fixed(meanSus)} (objetivo: 68 o más).`,
    '',
    '| Tarea | Participantes | Éxito | Tiempo medio (s) | Errores medios |',
    '| --- | --- | --- | --- | --- |',
    ...tasks.map(
      (t) =>
        `| ${t.taskId} | ${t.participants} | ${Math.round(t.successRate * 100)} % | ${fixed(t.meanSeconds)} | ${fixed(t.meanErrors)} |`
    ),
    '',
    '| Participante | SUS | Tareas logradas |',
    '| --- | --- | --- |',
    ...participants.map(
      (p) =>
        `| ${p.participant} | ${fixed(p.sus)} | ${p.tasksDone}/${p.tasksTotal} |`
    ),
  ];
  return `${lines.join('\n')}\n`;
}
