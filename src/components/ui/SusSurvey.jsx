import { useEffect, useState } from 'react';
import { SUS_ITEMS, SUS_SCALE } from '../../data/usabilityTasks';
import { useUsabilityTest } from '../../store/useUsabilityTest';

/**
 * Cuestionario SUS al terminar las tareas. Libera el cursor para poder
 * responder, y sus clics no llegan al museo (no lo recapturan).
 */
export default function SusSurvey() {
  const status = useUsabilityTest((s) => s.status);
  const submitSurvey = useUsabilityTest((s) => s.submitSurvey);
  const [answers, setAnswers] = useState(() => Array(SUS_ITEMS.length).fill(0));

  useEffect(() => {
    if (status === 'survey') document.exitPointerLock?.();
  }, [status]);

  if (status !== 'survey' && status !== 'done') return null;

  if (status === 'done') {
    return (
      <div
        className="survey"
        role="dialog"
        aria-labelledby="survey-done"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="survey__panel">
          <h2 id="survey-done">Gracias por participar</h2>
          <p>Tus respuestas quedaron registradas.</p>
        </div>
      </div>
    );
  }

  const isComplete = answers.every((answer) => answer > 0);
  const answer = (item, value) =>
    setAnswers((current) => current.map((a, i) => (i === item ? value : a)));

  return (
    <div
      className="survey"
      role="dialog"
      aria-labelledby="survey-title"
      onClick={(event) => event.stopPropagation()}
    >
      <form
        className="survey__panel"
        onSubmit={(event) => {
          event.preventDefault();
          submitSurvey(answers);
        }}
      >
        <h2 id="survey-title">Cuéntanos cómo te fue</h2>
        <p>
          Indica qué tan de acuerdo estás con cada frase, de 1 (totalmente en
          desacuerdo) a 5 (totalmente de acuerdo).
        </p>
        <ol className="survey__items">
          {SUS_ITEMS.map((item, i) => (
            <li key={item}>
              <fieldset>
                <legend>
                  {i + 1}. {item}
                </legend>
                <div className="survey__scale">
                  {SUS_SCALE.map(({ value, label }) => (
                    <label key={value} title={label}>
                      <input
                        type="radio"
                        name={`sus-${i}`}
                        value={value}
                        checked={answers[i] === value}
                        onChange={() => answer(i, value)}
                        aria-label={`${value}, ${label}`}
                      />
                      <span>{value}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </li>
          ))}
        </ol>
        <button
          type="submit"
          className="button button--primary"
          disabled={!isComplete}
        >
          Enviar respuestas
        </button>
      </form>
    </div>
  );
}
