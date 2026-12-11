import {
  SENSITIVITY_RANGE,
  useSettingsStore,
} from '../../store/useSettingsStore';

const percent = (value) => `${Math.round(value * 100)} %`;

/**
 * Menú de opciones: volumen de la audioguía y los videos, sensibilidad del
 * mouse y subtítulos. Los cambios se aplican al momento y se recuerdan
 * entre visitas.
 */
export default function OptionsPanel({ onClose }) {
  const {
    volume,
    mouseSensitivity,
    subtitles,
    setVolume,
    setMouseSensitivity,
    setSubtitles,
  } = useSettingsStore();

  return (
    <section className="options" aria-labelledby="options-title">
      <h3 id="options-title">Opciones</h3>

      <label className="options__row">
        <span>Volumen</span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={volume}
          onChange={(event) => setVolume(Number(event.target.value))}
        />
        <output>{percent(volume)}</output>
      </label>

      <label className="options__row">
        <span>Sensibilidad del mouse</span>
        <input
          type="range"
          min={SENSITIVITY_RANGE.min}
          max={SENSITIVITY_RANGE.max}
          step="0.1"
          value={mouseSensitivity}
          onChange={(event) => setMouseSensitivity(Number(event.target.value))}
        />
        <output>{mouseSensitivity.toFixed(1).replace('.', ',')}×</output>
      </label>

      <label className="options__row options__row--check">
        <span>Subtítulos de la audioguía</span>
        <input
          type="checkbox"
          checked={subtitles}
          onChange={(event) => setSubtitles(event.target.checked)}
        />
        <output>{subtitles ? 'Activados' : 'Desactivados'}</output>
      </label>

      <button type="button" className="button button--quiet" onClick={onClose}>
        Listo
      </button>
    </section>
  );
}
