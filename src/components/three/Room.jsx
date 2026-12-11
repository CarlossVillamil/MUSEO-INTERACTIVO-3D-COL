import { getArtifactsByRoom } from '../../data/artifacts';
import { getPaintingsByRoom } from '../../data/paintings';
import { getPanelsByRoom } from '../../data/panels';
import { getRoomById } from '../../data/rooms';
import {
  getExhibitSlots,
  getPaintingPlacements,
  getPanelPlacements,
} from '../../scene/layout';
import { useMuseumStore } from '../../store/useMuseumStore';
import Exhibit from './Exhibit';
import InfoPanel from './InfoPanel';
import Painting from './Painting';
import RoomSign from './RoomSign';

/**
 * Contenedor común de una sala: su señalética en la entrada, una vitrina
 * por cada artefacto del catálogo (en el orden de `data/artifacts.js`) y sus
 * paneles informativos (`data/panels.js`) y sus cuadros (`data/paintings.js`).
 * Las piezas pasan a su modelo completo solo mientras el visitante está en
 * la sala.
 */
export default function Room({ roomId }) {
  const room = getRoomById(roomId);
  const slots = getExhibitSlots(room);
  const artifacts = getArtifactsByRoom(roomId);
  const panels = getPanelsByRoom(roomId);
  const panelPlacements = getPanelPlacements(room, panels.length);
  const paintings = getPaintingsByRoom(roomId);
  const paintingPlacements = getPaintingPlacements(room, paintings.length);
  const isCurrentRoom = useMuseumStore((s) => s.currentRoomId === roomId);

  return (
    <group name={roomId}>
      <RoomSign room={room} />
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
