import { useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { AudioListener, Object3D, PositionalAudio } from 'three';
import { getArtifactById } from '../data/artifacts';
import {
  AUDIO_BASE_URL,
  getAudioGuide,
  getCueIndexAt,
} from '../data/audioguides';
import { useMuseumStore } from '../store/useMuseumStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { getArtifactPosition } from './layout';

// La voz se oye con todo su volumen hasta 1,5 m de la pieza y se atenúa al
// alejarse, como si saliera de la vitrina
const REF_DISTANCE = 1.5;
const ROLLOFF = 1;

/**
 * Reproductor de audio posicional: un elemento <audio> (el MP3 suena
 * mientras se descarga y su reloj sincroniza los subtítulos) conectado a un
 * PositionalAudio de three, con el oyente en la cámara.
 */
function createPlayer(onEnded) {
  const listener = new AudioListener();
  const element = new Audio();
  element.preload = 'auto';
  element.addEventListener('ended', onEnded);
  const sound = new PositionalAudio(listener);
  sound.setMediaElementSource(element);
  sound.setRefDistance(REF_DISTANCE);
  sound.setRolloffFactor(ROLLOFF);
  const anchor = new Object3D();
  anchor.add(sound);

  return {
    listener,
    anchor,
    /** Reproduce `url` desde `position`; si ya estaba cargado, continúa. */
    play(url, { x, y, z }) {
      const src = new URL(url, window.location.href).href;
      if (element.src !== src) {
        element.src = src;
        anchor.position.set(x, y, z);
      }
      // El navegador crea el audio suspendido hasta un gesto del visitante:
      // el clic en «Escuchar audioguía» lo es
      listener.context.resume();
      return element.play();
    },
    pause() {
      element.pause();
    },
    /** Detiene el audio y lo deja listo para empezar desde el principio. */
    stop() {
      element.pause();
      if (element.src) element.currentTime = 0;
    },
    setVolume(volume) {
      listener.setMasterVolume(volume);
    },
    currentTime: () => element.currentTime,
  };
}

function useAudioPlayer(camera, scene) {
  const [player] = useState(() =>
    createPlayer(() => useMuseumStore.getState().finishAudioGuide())
  );

  useEffect(() => {
    camera.add(player.listener);
    scene.add(player.anchor);
    return () => {
      player.stop();
      camera.remove(player.listener);
      scene.remove(player.anchor);
    };
  }, [camera, scene, player]);

  return player;
}

/**
 * Audioguía de la pieza seleccionada: suena desde la vitrina (audio
 * posicional) y sigue lo que pide la ficha a través del store (reproducir,
 * pausar, detener al cerrarla). En cada cuadro informa al store qué frase
 * suena, para los subtítulos sincronizados.
 */
export default function AudioGuide() {
  const camera = useThree((state) => state.camera);
  const scene = useThree((state) => state.scene);
  const player = useAudioPlayer(camera, scene);
  const artifactId = useMuseumStore((s) => s.selectedArtifactId);
  const status = useMuseumStore((s) => s.audioStatus);
  const volume = useSettingsStore((s) => s.volume);

  useEffect(() => {
    player.setVolume(volume);
  }, [player, volume]);

  useEffect(() => {
    const guide = artifactId && getAudioGuide(artifactId);
    if (status === 'idle' || !guide) {
      player.stop();
    } else if (status === 'paused') {
      player.pause();
    } else {
      const position = getArtifactPosition(getArtifactById(artifactId));
      player
        .play(AUDIO_BASE_URL + guide.file, position)
        .catch(() => useMuseumStore.getState().finishAudioGuide());
    }
  }, [player, artifactId, status]);

  useFrame(() => {
    const { selectedArtifactId, audioStatus, audioCueIndex, setAudioCue } =
      useMuseumStore.getState();
    if (audioStatus !== 'playing' || !selectedArtifactId) return;
    const guide = getAudioGuide(selectedArtifactId);
    const index = getCueIndexAt(guide, player.currentTime());
    // Entre frases se mantiene la anterior en pantalla
    if (index !== -1 && index !== audioCueIndex) setAudioCue(index);
  });

  return null;
}
