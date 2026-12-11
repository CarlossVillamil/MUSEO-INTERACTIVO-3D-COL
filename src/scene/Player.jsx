import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { PointerLockControls, useKeyboardControls } from '@react-three/drei';
import { CapsuleCollider, RigidBody, useRapier } from '@react-three/rapier';
import { Vector3 } from 'three';
import { SPAWN_POINT, getRoomAt } from '../data/rooms';
import { useMuseumStore } from '../store/useMuseumStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { createStepCounter } from '../lib/steps';
import { playFootstep } from './footstepSound';
import { getFloorSurface } from './layout';
import { EYE_HEIGHT, getMoveDirection, getSpeed } from './movement';

// Margen para que la rotación vertical no llegue a los polos ni invierta la cámara
const PITCH_MARGIN = 0.15;
// Desplazamiento mínimo (m) antes de publicar la posición para el minimapa
const POSITION_EPSILON = 0.05;
// Selector sin coincidencias: desactiva la captura automática de drei con
// cualquier clic; la gestionamos nosotros para respetar la pantalla de inicio
const NO_AUTO_LOCK = '#no-auto-pointer-lock';

// Cuerpo del visitante: una cápsula de 0,3 m de radio cuya base queda
// apenas sobre el piso (el museo es plano: no hay gravedad que simular)
const BODY_RADIUS = 0.3;
const BODY_HALF_HEIGHT = 0.55;
const BODY_CENTER_Y = BODY_HALF_HEIGHT + BODY_RADIUS + 0.05;
// Separación que el controlador mantiene con los colliders
const CONTROLLER_OFFSET = 0.02;
// Un cuadro muy largo (pestaña en segundo plano) no debe dar un salto
const MAX_STEP_SECONDS = 0.1;

const direction = new Vector3();
// Distancia mínima por cuadro (m) para considerar que el visitante camina
const MOVING_EPSILON = 0.001;

/**
 * Captura el cursor. Si el navegador lo rechaza (p. ej. sin un gesto del
 * visitante) se queda en pausa y el siguiente clic lo vuelve a intentar.
 */
function requestLock(controls) {
  if (!controls || controls.isLocked) return;
  controls.domElement.requestPointerLock()?.catch?.(() => {});
}

/** Publica en el store la sala actual y la posición del visitante. */
function syncPlayerState({ x, z }) {
  const { currentRoomId, playerPosition, enterRoom, setPlayerPosition } =
    useMuseumStore.getState();

  const roomId = getRoomAt({ x, z });
  if (roomId !== currentRoomId) enterRoom(roomId);

  const moved = Math.hypot(x - playerPosition.x, z - playerPosition.z);
  if (moved > POSITION_EPSILON) setPlayerPosition(x, z);
}

/**
 * Visitante en primera persona: tras entrar al museo, un clic captura el
 * cursor, el mouse rota la vista y W/A/S/D lo desplazan. Es un cuerpo
 * cinemático de Rapier: el controlador de personaje corrige cada paso para
 * que no atraviese ningún collider y lo desliza a lo largo de lo que toca,
 * y la cámara sigue al cuerpo a la altura de los ojos.
 * Al liberar el cursor (Esc o al abrir una ficha) avisa al store de la pausa,
 * y en cada cuadro publica en qué sala se encuentra y su posición.
 */
export default function Player() {
  const controlsRef = useRef(null);
  const bodyRef = useRef(null);
  const colliderRef = useRef(null);
  const controllerRef = useRef(null);
  const { world } = useRapier();
  const [, getKeys] = useKeyboardControls();
  const pause = useMuseumStore((s) => s.pause);
  const resume = useMuseumStore((s) => s.resume);
  // Sensibilidad del mouse elegida en el menú de opciones
  const mouseSensitivity = useSettingsStore((s) => s.mouseSensitivity);
  const steps = useRef(null);

  // El clic en «Entrar al museo» actualiza el store antes de llegar al
  // documento, así que ese mismo clic ya captura el cursor
  // Con la ficha técnica abierta el clic es para la ficha, no para recapturar
  useEffect(() => {
    const handleClick = () => {
      const { hasEntered, selectedArtifactId } = useMuseumStore.getState();
      if (hasEntered && !selectedArtifactId) requestLock(controlsRef.current);
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  // Al abrir una ficha se libera el cursor y la navegación queda en pausa;
  // al cerrarla (Esc o Cerrar) se recaptura y el recorrido sigue desde la
  // misma posición, porque la cámara no se movió mientras tanto
  useEffect(
    () =>
      useMuseumStore.subscribe((state, previous) => {
        if (state.selectedArtifactId && !previous.selectedArtifactId) {
          controlsRef.current?.unlock();
        } else if (!state.selectedArtifactId && previous.selectedArtifactId) {
          requestLock(controlsRef.current);
        }
      }),
    []
  );

  useEffect(() => {
    const controller = world.createCharacterController(CONTROLLER_OFFSET);
    controller.setSlideEnabled(true);
    controllerRef.current = controller;
    return () => world.removeCharacterController(controller);
  }, [world]);

  useFrame((state, delta) => {
    const body = bodyRef.current;
    const collider = colliderRef.current;
    const controller = controllerRef.current;
    if (!controlsRef.current?.isLocked || !body || !collider || !controller) {
      return;
    }

    const keys = getKeys();
    getMoveDirection(keys, state.camera, direction);
    const step = getSpeed(keys) * Math.min(delta, MAX_STEP_SECONDS);
    controller.computeColliderMovement(collider, {
      x: direction.x * step,
      y: 0,
      z: direction.z * step,
    });
    const movement = controller.computedMovement();
    const current = body.translation();
    const next = {
      x: current.x + movement.x,
      y: BODY_CENTER_Y,
      z: current.z + movement.z,
    };
    body.setNextKinematicTranslation(next);
    state.camera.position.set(next.x, EYE_HEIGHT, next.z);
    syncPlayerState(next);

    // Pasos: suenan según la distancia que de verdad se avanzó (contra un
    // muro no se oyen) y el piso bajo el visitante
    steps.current ??= createStepCounter();
    const walked = Math.hypot(movement.x, movement.z);
    if (walked < MOVING_EPSILON) {
      steps.current.reset();
    } else if (steps.current.advance(walked, keys.run)) {
      playFootstep(
        getFloorSurface(next),
        useSettingsStore.getState().volume,
        keys.run
      );
    }
    // Los rayos de la mira solo se recalculan con eventos del puntero; al
    // caminar sin mover el mouse se reevalúa qué objeto queda bajo la mira
    state.events.update?.();
  });

  return (
    <>
      <RigidBody
        ref={bodyRef}
        type="kinematicPosition"
        colliders={false}
        position={[SPAWN_POINT.x, BODY_CENTER_Y, SPAWN_POINT.z]}
        enabledRotations={[false, false, false]}
      >
        <CapsuleCollider
          ref={colliderRef}
          args={[BODY_HALF_HEIGHT, BODY_RADIUS]}
        />
      </RigidBody>
      <PointerLockControls
        ref={controlsRef}
        selector={NO_AUTO_LOCK}
        pointerSpeed={mouseSensitivity}
        minPolarAngle={PITCH_MARGIN}
        maxPolarAngle={Math.PI - PITCH_MARGIN}
        onLock={resume}
        onUnlock={pause}
      />
    </>
  );
}
