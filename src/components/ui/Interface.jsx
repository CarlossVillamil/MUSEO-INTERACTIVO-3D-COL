import ArtifactCard from './ArtifactCard';
import Crosshair from './Crosshair';
import FacilitatorBar from './FacilitatorBar';
import InspectionPanel from './InspectionPanel';
import Minimap from './Minimap';
import PauseMenu from './PauseMenu';
import RoomBanner from './RoomBanner';
import SusSurvey from './SusSurvey';
import TaskCard from './TaskCard';
import WelcomeScreen from './WelcomeScreen';

/**
 * Capa 2D superpuesta a la escena. Con `testMode` (prueba de usabilidad)
 * muestra además la tarea en curso, el cuestionario SUS y la barra del
 * facilitador, por encima de todo.
 */
export default function Interface({ testMode = false }) {
  return (
    <div className="interface">
      <RoomBanner />
      <Minimap />
      <Crosshair />
      <ArtifactCard />
      <InspectionPanel />
      <PauseMenu />
      <WelcomeScreen />
      {testMode && (
        <>
          <TaskCard />
          <SusSurvey />
          <FacilitatorBar />
        </>
      )}
    </div>
  );
}
