import { Suspense, useState } from 'react';
import { Canvas, events } from '@react-three/fiber';
import { NeutralToneMapping } from 'three';
import {
  KeyboardControls,
  PerformanceMonitor,
  Preload,
} from '@react-three/drei';
import { Physics } from '@react-three/rapier';
import { SPAWN_POINT } from '../data/rooms';
import { ROOM_COMPONENTS } from '../rooms';
import ExhibitLights from '../components/three/ExhibitLights';
import MuseumColliders from '../components/three/MuseumColliders';
import MuseumShell from '../components/three/MuseumShell';
import AudioGuide from './AudioGuide';
import DebugPanel from './DebugPanel';
import { LoadingTracker, SceneReady } from './LoadingTracker';
import MuseumEnvironment from './MuseumEnvironment';
import PatioLight from './PatioLight';
import SkyDome from './SkyDome';
import { useMuseumStore } from '../store/useMuseumStore';
import PostEffects from './PostEffects';
import { QUALITY, getFpsBounds } from './quality';
import { PALETTE } from './palette';
import { EYE_HEIGHT } from './movement';
import Player from './Player';

// Campo de visión vertical cercano al de una cámara de arquitectura: sin la
// deformación de los gran angulares en los bordes
const CAMERA_FOV = 60;
// Distancia máxima (m) a la que el visitante alcanza una vitrina con el clic
const REACH_DISTANCE = 4;

const KEYBOARD_MAP = [
  { name: 'forward', keys: ['KeyW'] },
  { name: 'backward', keys: ['KeyS'] },
  { name: 'left', keys: ['KeyA'] },
  { name: 'right', keys: ['KeyD'] },
  { name: 'run', keys: ['ShiftLeft', 'ShiftRight'] },
];

/**
 * Con el cursor capturado no hay puntero sobre la pantalla: el visitante
 * apunta con el centro de la vista, así que los clics se lanzan desde ahí.
 */
const createCenterEvents = (store) => ({
  ...events(store),
  compute: (event, state) => {
    state.pointer.set(0, 0);
    state.raycaster.setFromCamera(state.pointer, state.camera);
    state.raycaster.far = REACH_DISTANCE;
  },
});

/** Lienzo 3D: el recinto del museo con todas sus salas y el visitante. */
export default function MuseumScene() {
  const [quality, setQuality] = useState('high');
  // Se mide solo durante el recorrido: mientras carga, los FPS bajan por las
  // descargas y no por el equipo
  const hasEntered = useMuseumStore((s) => s.hasEntered);
  const lowerQuality = () => setQuality('low');
  const { dpr, ambientOcclusion } = QUALITY[quality];

  return (
    <KeyboardControls map={KEYBOARD_MAP}>
      <Canvas
        shadows="percentage"
        dpr={dpr}
        events={createCenterEvents}
        camera={{
          position: [SPAWN_POINT.x, EYE_HEIGHT, SPAWN_POINT.z],
          fov: CAMERA_FOV,
          // Con una rotación explícita R3F no orienta la cámara hacia el
          // origen: el visitante empieza mirando al frente (hacia el patio)
          rotation: [0, 0, 0],
        }}
        gl={{ toneMapping: NeutralToneMapping }}
      >
        <LoadingTracker />
        {hasEntered && (
          <PerformanceMonitor
            bounds={getFpsBounds}
            onDecline={lowerQuality}
            onFallback={lowerQuality}
          />
        )}
        <color attach="background" args={[PALETTE.cielo]} />
        <ambientLight intensity={0.3} color="#fff4e6" />
        <directionalLight position={[3, 5, 4]} intensity={0.35} />
        <PatioLight />
        <ExhibitLights />
        <AudioGuide />
        <Suspense fallback={null}>
          <Physics>
            <MuseumColliders />
            <Player />
          </Physics>
          <MuseumEnvironment />
          <SkyDome />
          <MuseumShell />
          {Object.entries(ROOM_COMPONENTS).map(([roomId, RoomComponent]) => (
            <RoomComponent key={roomId} />
          ))}
          {/* Compila los shaders y sube las texturas a la GPU durante la
              carga, no la primera vez que cada pieza entra en cuadro */}
          <Preload all />
          <SceneReady />
        </Suspense>
        {ambientOcclusion && <PostEffects />}
        <DebugPanel />
      </Canvas>
    </KeyboardControls>
  );
}
