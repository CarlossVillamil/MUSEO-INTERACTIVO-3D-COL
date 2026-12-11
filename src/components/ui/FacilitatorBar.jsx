import { useState } from 'react';
import { USABILITY_TASKS } from '../../data/usabilityTasks';
import { downloadSession } from '../../store/sessionRecorder';
import { useSessionStore } from '../../store/useSessionStore';
import { useUsabilityTest } from '../../store/useUsabilityTest';

/**
 * Barra del facilitador en el modo de prueba: código del participante,
 * control de la prueba guiada (iniciar, marcar un error, dar una tarea por
 * no lograda) y «Exportar sesión», que descarga los eventos, los resultados
 * de cada tarea y el SUS en JSON. Sus clics no llegan al museo (no
 * recapturan el cursor).
 */
export default function FacilitatorBar() {
  const [participant, setParticipant] = useState('');
  const eventCount = useSessionStore((s) => s.events.length);
  const { status, taskIndex, results, sus, startTest, markError, finishTask } =
    useUsabilityTest();

  const exportSession = () =>
    downloadSession({ participant, tasks: results, sus });

  return (
    <div
      className="facilitator"
      role="region"
      aria-label="Modo de prueba"
      onClick={(event) => event.stopPropagation()}
    >
      <label className="facilitator__field">
        Participante
        <input
          type="text"
          value={participant}
          onChange={(event) => setParticipant(event.target.value.trim())}
          placeholder="P1"
          size={6}
        />
      </label>

      {status === 'idle' && (
        <button
          type="button"
          className="button button--quiet"
          onClick={startTest}
        >
          Iniciar prueba
        </button>
      )}
      {status === 'running' && (
        <>
          <span className="facilitator__count">
            Tarea {taskIndex + 1}/{USABILITY_TASKS.length}
          </span>
          <button
            type="button"
            className="button button--quiet"
            onClick={markError}
          >
            Marcar error
          </button>
          <button
            type="button"
            className="button button--quiet"
            onClick={() => finishTask(false)}
          >
            No la logró
          </button>
        </>
      )}
      {status === 'survey' && (
        <span className="facilitator__count">Cuestionario SUS</span>
      )}
      {status === 'done' && (
        <span className="facilitator__count">
          SUS {sus.score}, {results.filter((r) => r.success).length}/
          {results.length} tareas logradas
        </span>
      )}

      <span className="facilitator__count">{eventCount} eventos</span>
      <button
        type="button"
        className="button button--quiet"
        onClick={exportSession}
      >
        Exportar sesión
      </button>
    </div>
  );
}
