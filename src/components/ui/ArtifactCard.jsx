import { useEffect } from 'react';
import { getAudioGuide } from '../../data/audioguides';
import { getRoomById } from '../../data/rooms';
import {
  useMuseumStore,
  selectSelectedArtifact,
} from '../../store/useMuseumStore';
import { useSettingsStore } from '../../store/useSettingsStore';

/**
 * Ficha técnica del artefacto seleccionado: nombre, época, cultura y
 * descripción. Desde ella se escucha su audioguía con subtítulos, se abre
 * el modo de inspección, y se cierra con el botón Cerrar o con Esc (lo que
 * también detiene la audioguía). Solo lee y escribe en el store global; no
 * depende de la escena 3D.
 */
const AUDIO_LABELS = {
  idle: 'Escuchar audioguía',
  playing: 'Pausar audioguía',
  paused: 'Continuar audioguía',
};

/** Botón de la audioguía y subtítulos de la frase que suena. */
function AudioGuideControls({ artifact }) {
  const status = useMuseumStore((s) => s.audioStatus);
  const cueIndex = useMuseumStore((s) => s.audioCueIndex);
  const playAudioGuide = useMuseumStore((s) => s.playAudioGuide);
  const pauseAudioGuide = useMuseumStore((s) => s.pauseAudioGuide);
  // Los subtítulos se pueden desactivar en el menú de opciones
  const subtitles = useSettingsStore((s) => s.subtitles);
  const guide = getAudioGuide(artifact.id);

  if (!guide) return null;

  const caption = cueIndex >= 0 ? guide.cues[cueIndex].text : '';
  const handleClick = status === 'playing' ? pauseAudioGuide : playAudioGuide;

  return (
    <div className="sheet__audio">
      <button
        type="button"
        className="button button--quiet"
        onClick={handleClick}
        aria-pressed={status === 'playing'}
      >
        {AUDIO_LABELS[status]}
      </button>
      {subtitles && status !== 'idle' && (
        <p className="sheet__caption" aria-live="polite">
          {caption}
        </p>
      )}
    </div>
  );
}

export default function ArtifactCard() {
  const artifact = useMuseumStore(selectSelectedArtifact);
  const clearSelection = useMuseumStore((s) => s.clearSelection);
  const startInspection = useMuseumStore((s) => s.startInspection);
  // Durante la inspección la ficha se oculta (y Esc vuelve a ella)
  const isInspecting = useMuseumStore((s) => s.isInspecting);
  const isOpen = artifact !== null && !isInspecting;

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') clearSelection();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, clearSelection]);

  if (!isOpen) return null;

  const room = getRoomById(artifact.roomId);

  return (
    <aside
      className="sheet"
      role="dialog"
      aria-labelledby="artifact-card-title"
      style={{ '--room-color': room.color }}
    >
      <h2 id="artifact-card-title" className="sheet__title">
        {artifact.name}
      </h2>
      <dl className="sheet__facts">
        <div>
          <dt>Cultura</dt>
          <dd>{artifact.culture}</dd>
        </div>
        <div>
          <dt>Época</dt>
          <dd>{artifact.period}</dd>
        </div>
      </dl>
      <p className="sheet__description">{artifact.description}</p>
      <AudioGuideControls artifact={artifact} />
      <div className="sheet__actions">
        <button
          type="button"
          className="button button--primary"
          onClick={startInspection}
          autoFocus
        >
          Inspeccionar en 3D
        </button>
        <button
          type="button"
          className="button button--quiet"
          onClick={clearSelection}
        >
          Cerrar
        </button>
      </div>
    </aside>
  );
}
