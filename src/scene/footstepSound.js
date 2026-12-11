/**
 * Sonido de los pasos: grabaciones reales de pasos sobre concreto (paquete
 * «Impact Sounds» de Kenney, licencia CC0) en `public/audio/pasos/`. Cada
 * paso usa una toma al azar, distinta de la anterior, con una variación
 * leve de tono; el piso cambia apenas el tono (la piedra y la baldosa son
 * superficies duras como el concreto).
 */
const STEP_FILES = [0, 1, 2, 3, 4].map((i) => `/audio/pasos/paso-${i}.ogg`);

// Tono por piso (1 = la grabación tal cual)
const SURFACE_RATE = { concreto: 1, piedra: 0.94, baldosa: 1.06 };
// Los pasos son ambiente: más suaves que la audioguía
const MASTER_LEVEL = 0.55;

let context = null;
let buffers = null;
let loading = null;
let lastTake = -1;

/** Contexto de audio, creado al primer paso (tras el clic de entrada). */
function getContext() {
  if (!context) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    context = new AudioContextClass();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

/** Descarga y decodifica las tomas una sola vez. */
function loadBuffers(audio) {
  loading ??= Promise.all(
    STEP_FILES.map((file) =>
      fetch(file)
        .then((response) => response.arrayBuffer())
        .then((data) => audio.decodeAudioData(data))
    )
  )
    .then((decoded) => {
      buffers = decoded;
    })
    .catch(() => {
      // Sin audio de pasos: el recorrido sigue igual, en silencio
      loading = null;
    });
  return loading;
}

/** Elige una toma distinta de la última, para que no suene repetido. */
function pickTake(count) {
  let take = Math.floor(Math.random() * count);
  if (take === lastTake) take = (take + 1) % count;
  lastTake = take;
  return take;
}

/** Reproduce un paso sobre `surface` con el volumen `volume` (0 a 1). */
export function playFootstep(surface, volume, running = false) {
  if (!(surface in SURFACE_RATE) || volume <= 0) return;
  const audio = getContext();
  if (!audio) return;
  if (!buffers) {
    // El primer paso dispara la carga; los siguientes ya suenan
    loadBuffers(audio);
    return;
  }

  const source = audio.createBufferSource();
  source.buffer = buffers[pickTake(buffers.length)];
  source.playbackRate.value =
    SURFACE_RATE[surface] * (0.93 + Math.random() * 0.14);
  const gain = audio.createGain();
  gain.gain.value = MASTER_LEVEL * volume * (running ? 1.2 : 1);
  source.connect(gain).connect(audio.destination);
  source.start();
}
