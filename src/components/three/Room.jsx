import { getArtifactsByRoom } from '../../data/artifacts';
import {
  getCentralPainting,
  getWallPaintingsByRoom,
} from '../../data/paintings';
import { getPanelsByRoom } from '../../data/panels';
import { getRoomById } from '../../data/rooms';
import {
  getBenchPlacement,
  getExhibitSlots,
  getPaintingPlacements,
  getPanelPlacements,
} from '../../scene/layout';
import { useMuseumStore } from '../../store/useMuseumStore';
import Bench from './Bench';
import CeilingSpots from './CeilingSpots';
import CentralWall from './CentralWall';
import Exhibit from './Exhibit';
import InfoPanel from './InfoPanel';
import Painting from './Painting';
import RoomSign from './RoomSign';

// Cuadro en la cara posterior del muro exento (coordenadas de esa cara)
const CENTRAL_PAINTING_PLACEMENT = { x: 0, y: 1.5, z: 0.03, rotationY: 0 };

/**
 * Contenedor común de una sala, amoblada como una exposición: su
 * señalética en la entrada, el muro exento del centro con el texto de sala,
 * una vitrina por cada artefacto (en el orden de `data/artifacts.js`) con su
 * luminaria en el techo, los paneles informativos (`data/panels.js`), los
 * cuadros (`data/paintings.js`) y una banca frente a ellos.
 * Las piezas pasan a su modelo completo solo mientras el visitante está en
 * la sala.
 */
export default function Room({ roomId }) {
  const room = getRoomById(roomId);
  const slots = getExhibitSlots(room);
  const artifacts = getArtifactsByRoom(roomId);
  const panels = getPanelsByRoom(roomId);
  const panelPlacements = getPanelPlacements(room, panels.length);
  const paintings = getWallPaintingsByRoom(roomId);
  const centralPainting = getCentralPainting(roomId);
  const paintingPlacements = getPaintingPlacements(room, paintings.length);
  const bench = getBenchPlacement(room, paintings.length);
  const isCurrentRoom = useMuseumStore((s) => s.currentRoomId === roomId);

  return (
    <group name={roomId}>
      <RoomSign room={room} />
      <CentralWall room={room}>
        {centralPainting && (
          <Painting
            painting={centralPainting}
            placement={CENTRAL_PAINTING_PLACEMENT}
          />
        )}
      </CentralWall>
      <CeilingSpots room={room} />
      {bench && <Bench placement={bench} />}
      {artifacts.map((artifact, i) => (
        <Exhibit
          key={artifact.id}
          artifact={artifact}
          slot={slots[i]}
          color={room.color}
          detailed={isCurrentRoom}
        />
      ))}
      {panels.map((panel, i) => (
        <InfoPanel
          key={panel.id}
          panel={panel}
          placement={panelPlacements[i]}
          color={room.color}
        />
      ))}
      {paintings.map((painting, i) => (
        <Painting
          key={painting.id}
          painting={painting}
          placement={paintingPlacements[i]}
        />
      ))}
    </group>
  );
}
