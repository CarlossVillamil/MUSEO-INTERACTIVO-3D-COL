/**
 * Sonido de un paso, sintetizado con Web Audio (sin archivos): un golpe
 * grave breve (el talón) y un roce de ruido filtrado cuyo timbre depende del
 * piso. Cada paso varía un poco para que no suene repetido.
 */
const SURFACES = {
  // frecuencia del roce (Hz), su ancho (Q), duración (s) y nivel
  piedra: { frequency: 1500, q: 0.9, duration: 0.11, level: 0.5 },
  baldosa: { frequency: 2300, q: 1.4, duration: 0.08, level: 0.55 },
  concreto: { frequency: 900, q: 0.7, duration: 0.12, level: 0.45 },
};
const THUMP_FREQUENCY = 85;
// Los pasos son ambiente: bastante más suaves que la audioguía
const MASTER_LEVEL = 0.35;

let context = null;
let noise = null;

/** Contexto de audio y un segundo de ruido blanco, creados al primer uso. */
function getAudio() {
  if (!context) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    context = new AudioContextClass();
    noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  // El navegador lo crea suspendido hasta un gesto del visitante (el clic
  // que captura el cursor ya ocurrió cuando se camina)
  if (context.state === 'suspended') context.resume();
  return context;
}

/** Reproduce un paso sobre `surface` con el volumen `volume` (0 a 1). */
export function playFootstep(surface, volume, running = false) {
  const settings = SURFACES[surface];
  const audio = settings && volume > 0 ? getAudio() : null;
  if (!audio) return;

  const now = audio.currentTime;
  const variation = 0.85 + Math.random() * 0.3;
  const level = MASTER_LEVEL * volume * settings.level * (running ? 1.25 : 1);

  const output = audio.createGain();
  output.connect(audio.destination);

  // Roce: ruido filtrado con una envolvente corta
  const scrape = audio.createBufferSource();
  scrape.buffer = noise;
  scrape.playbackRate.value = variation;
  const filter = audio.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = settings.frequency * variation;
  filter.Q.value = settings.q;
  const scrapeGain = audio.createGain();
  scrapeGain.gain.setValueAtTime(0, now);
  scrapeGain.gain.linearRampToValueAtTime(level, now + 0.006);
  scrapeGain.gain.exponentialRampToValueAtTime(0.0001, now + settings.duration);
  scrape.connect(filter).connect(scrapeGain).connect(output);
  scrape.start(now, Math.random() * 0.5, settings.duration + 0.02);

  // Talón: un seno grave que cae rápido
  const thump = audio.createOscillator();
  thump.frequency.setValueAtTime(THUMP_FREQUENCY * variation, now);
  thump.frequency.exponentialRampToValueAtTime(45, now + 0.08);
  const thumpGain = audio.createGain();
  thumpGain.gain.setValueAtTime(level * 0.9, now);
  thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
  thump.connect(thumpGain).connect(output);
  thump.start(now);
  thump.stop(now + 0.1);
}
