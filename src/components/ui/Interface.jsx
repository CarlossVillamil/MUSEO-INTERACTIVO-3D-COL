import ArtifactCard from './ArtifactCard';
import Crosshair from './Crosshair';
import FacilitatorBar from './FacilitatorBar';
import InspectionPanel from './InspectionPanel';
import Minimap from './Minimap';
import PauseMenu from './PauseMenu';
import RoomBanner from './RoomBanner';
import WelcomeScreen from './WelcomeScreen';

/**
 * Capa 2D superpuesta a la escena. Con `testMode` (prueba de usabilidad)
 * muestra además la barra del facilitador, por encima de todo.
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
      {testMode && <FacilitatorBar />}
    </div>
  );
}
