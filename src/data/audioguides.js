import AUDIOGUIDES from './audioguides.json';

/**
 * Audioguías de los artefactos, generadas con `pnpm generate:audioguides`:
 * un MP3 por pieza en `public/audio/` y los tiempos (s) de cada frase para
 * los subtítulos sincronizados. Datos puros.
 */
export const AUDIO_BASE_URL = '/audio/';

export const getAudioGuide = (artifactId) => AUDIOGUIDES[artifactId] ?? null;

/** Índice de la frase que suena en el segundo `time`, o -1 entre frases. */
export const getCueIndexAt = (guide, time) =>
  guide.cues.findIndex(({ start, end }) => time >= start && time < end);
