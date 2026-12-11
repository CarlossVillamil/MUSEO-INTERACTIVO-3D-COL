import { useState } from 'react';
import { useMuseumStore } from '../../store/useMuseumStore';
import ControlsList from './ControlsList';
import OptionsPanel from './OptionsPanel';

/**
 * Pausa: se muestra cuando el visitante libera el cursor con Esc. Un clic
 * en cualquier parte vuelve a capturar el cursor y reanuda, salvo sobre las
 * opciones, que se abren desde aquí. Mientras la ficha técnica está
 * abierta, la pausa no se muestra encima.
 */
export default function PauseMenu() {
  const isPaused = useMuseumStore((s) => s.isPaused && !s.selectedArtifactId);
  const [showOptions, setShowOptions] = useState(false);

  if (!isPaused) return null;

  // Los clics dentro de las opciones no deben reanudar el recorrido
  const keepPaused = (event) => event.stopPropagation();

  return (
    <div className="pause" role="dialog" aria-labelledby="pause-title">
      <div className="pause__content">
        <h2 id="pause-title">Recorrido en pausa</h2>
        {showOptions ? (
          <div onClick={keepPaused}>
            <OptionsPanel onClose={() => setShowOptions(false)} />
          </div>
        ) : (
          <>
            <p>Haz clic en cualquier parte para continuar.</p>
            <ControlsList />
            <button
              type="button"
              className="button button--quiet pause__options"
              onClick={(event) => {
                keepPaused(event);
                setShowOptions(true);
              }}
            >
              Opciones
            </button>
          </>
        )}
      </div>
    </div>
  );
}
