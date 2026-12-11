import { useState } from 'react';
import { downloadSession } from '../../store/sessionRecorder';
import { useSessionStore } from '../../store/useSessionStore';

/**
 * Barra del facilitador en el modo de prueba: código del participante y
 * «Exportar sesión», que descarga los eventos registrados en JSON. Sus
 * clics no llegan al museo (no recapturan el cursor).
 */
export default function FacilitatorBar() {
  const [participant, setParticipant] = useState('');
  const eventCount = useSessionStore((s) => s.events.length);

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
      <span className="facilitator__count">{eventCount} eventos</span>
      <button
        type="button"
        className="button button--quiet"
        onClick={() => downloadSession({ participant })}
      >
        Exportar sesión
      </button>
    </div>
  );
}
