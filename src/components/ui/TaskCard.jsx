import { USABILITY_TASKS } from '../../data/usabilityTasks';
import {
  useUsabilityTest,
  selectCurrentTask,
} from '../../store/useUsabilityTest';

/** Tarea en curso de la prueba de usabilidad, visible para el participante. */
export default function TaskCard() {
  const task = useUsabilityTest(selectCurrentTask);
  const taskIndex = useUsabilityTest((s) => s.taskIndex);

  if (!task) return null;

  return (
    <div className="task-card" role="status" key={task.id}>
      <p className="task-card__step">
        Tarea {taskIndex + 1} de {USABILITY_TASKS.length}
      </p>
      <p className="task-card__instruction">{task.instruction}</p>
    </div>
  );
}
