import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Text } from '@react-three/drei';
import titleFontUrl from '@fontsource/newsreader/files/newsreader-latin-500-normal.woff?url';
import { MEDIA_BASE_URL } from '../../data/panels';
import { PALETTE, mixColors } from '../../scene/palette';
import { getHorizontalDistance } from '../../scene/proximity';
import { useMuseumStore } from '../../store/useMuseumStore';
import { useSessionStore } from '../../store/useSessionStore';
import { useSettingsStore } from '../../store/useSettingsStore';

// A menos de 2 m el panel se abre; se cierra al alejarse un poco más, para
// que no parpadee justo en el límite
export const READ_DISTANCE = 2;
const CLOSE_DISTANCE = 2.3;

const BOARD_WIDTH = 1.3;
const BOARD_HEIGHT = 1.6;
const BOARD_DEPTH = 0.03;
// El panel HTML mide 480 px de ancho: con distanceFactor 1, drei dibuja 400
// px por metro, así que ocupa 1,2 m sobre la placa
const HTML_DISTANCE_FACTOR = 1;

/** Contenido HTML del panel: título, imagen o video, texto y crédito. */
function PanelContent({ panel, videoRef, isPlaying }) {
  return (
    <article className="info-panel">
      <h3>{panel.title}</h3>
      {panel.image && (
        <img src={MEDIA_BASE_URL + panel.image.file} alt={panel.image.alt} />
      )}
      {panel.video && (
        <div className="info-panel__video">
          <video
            ref={videoRef}
            src={MEDIA_BASE_URL + panel.video.file}
            preload="none"
            playsInline
            aria-label={panel.video.alt}
          />
          <p className="info-panel__control">
            {isPlaying ? 'Clic para pausar' : 'Clic para reproducir el video'}
          </p>
        </div>
      )}
      <p>{panel.text}</p>
      <p className="info-panel__credit">
        {panel.credit.author}, {panel.credit.license}
      </p>
    </article>
  );
}

/**
 * Panel informativo de una sala: una placa sobre el muro con su título,
 * legible de lejos. Cuando el visitante está a menos de 2 m se abre encima
 * el panel HTML 3D con el texto y la imagen o el video. El video se
 * reproduce o pausa apuntando a la placa con la mira y haciendo clic (con
 * el cursor capturado, los clics llegan a la escena, no al HTML).
 */
export default function InfoPanel({ panel, placement, color }) {
  const [isNear, setIsNear] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef(null);
  const nearRef = useRef(false);

  useFrame(({ camera }) => {
    const distance = getHorizontalDistance(camera.position, placement);
    const near = nearRef.current
      ? distance < CLOSE_DISTANCE
      : distance < READ_DISTANCE;
    if (near === nearRef.current) return;
    nearRef.current = near;
    setIsNear(near);
    if (near)
      useSessionStore.getState().logEvent('panel-open', { panelId: panel.id });
    // Al alejarse, el video se detiene donde iba
    if (!near) {
      videoRef.current?.pause();
      setIsPlaying(false);
    }
  });

  const handleClick = (event) => {
    if (!panel.video || !nearRef.current) return;
    event.stopPropagation();
    const { currentRoomId } = useMuseumStore.getState();
    if (currentRoomId !== panel.roomId) return;
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.volume = useSettingsStore.getState().volume;
      useSessionStore.getState().logEvent('video-play', { panelId: panel.id });
      video.play().then(
        () => setIsPlaying(true),
        () => setIsPlaying(false)
      );
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  return (
    <group
      name={panel.id}
      position={[placement.x, placement.y, placement.z]}
      rotation={[0, placement.rotationY, 0]}
    >
      <mesh onClick={handleClick} receiveShadow>
        <boxGeometry args={[BOARD_WIDTH, BOARD_HEIGHT, BOARD_DEPTH]} />
        <meshStandardMaterial
          color={mixColors(color, '#000000', 0.35)}
          roughness={0.85}
        />
      </mesh>
      {!isNear && (
        <>
          <Text
            font={titleFontUrl}
            position={[0, 0.12, BOARD_DEPTH / 2 + 0.002]}
            fontSize={0.09}
            maxWidth={BOARD_WIDTH - 0.2}
            textAlign="center"
            color={PALETTE.cal}
            anchorX="center"
            anchorY="bottom"
          >
            {panel.title}
          </Text>
          <Text
            font={titleFontUrl}
            position={[0, 0.02, BOARD_DEPTH / 2 + 0.002]}
            fontSize={0.045}
            color={PALETTE.cal}
            fillOpacity={0.7}
            anchorX="center"
            anchorY="top"
          >
            Acércate para leer
          </Text>
        </>
      )}
      {isNear && (
        <Html
          transform
          distanceFactor={HTML_DISTANCE_FACTOR}
          position={[0, 0, BOARD_DEPTH / 2 + 0.004]}
          pointerEvents="none"
        >
          <PanelContent
            panel={panel}
            videoRef={videoRef}
            isPlaying={isPlaying}
          />
        </Html>
      )}
    </group>
  );
}
