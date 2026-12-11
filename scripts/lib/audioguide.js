/**
 * Guion de la audioguía de cada artefacto: qué se dice (frase por frase,
 * para sincronizar los subtítulos) y cómo debe leerlo la voz sintética.
 * Sin dependencias: lo usa `scripts/generate-audioguides.js` y sus pruebas.
 */

const ROMAN_VALUES = { I: 1, V: 5, X: 10 };

/** Número romano (I, V, X) a entero: XVIII → 18. */
export function romanToNumber(roman) {
  let total = 0;
  for (let i = 0; i < roman.length; i++) {
    const value = ROMAN_VALUES[roman[i]];
    const next = ROMAN_VALUES[roman[i + 1]] ?? 0;
    total += value < next ? -value : value;
  }
  return total;
}

/**
 * Texto tal como debe pronunciarlo la voz: abreviaturas desarrolladas,
 * siglos en números y rangos con «a» en lugar del guion.
 */
export function normalizeForSpeech(text) {
  return (
    text
      .replace(/\bd\.\s?C\./g, 'después de Cristo')
      .replace(/\ba\.\s?C\./g, 'antes de Cristo')
      .replace(/\bc\.\s(?=\d)/g, 'hacia ')
      // Siglos: «siglo XVIII», «siglos XVI – XVII», «del XIX»
      .replace(/\b[XVI]{2,}\b|\b(?<=(siglo|siglos|del) )[XVI]\b/g, (roman) =>
        String(romanToNumber(roman))
      )
      .replace(/\s*–\s*/g, ' a ')
      .replace(/\s+/g, ' ')
      .trim()
  );
}

/**
 * Divide un texto en frases: corta tras un punto seguido de espacio y una
 * mayúscula (no tras «d.C.» o «c.» dentro de una frase).
 */
export function splitSentences(text) {
  return text
    .split(/(?<=[.!?])\s+(?=[¿¡A-ZÁÉÍÓÚÑ])/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

/** Agrega el punto final si la línea no lo trae («… d.C.» ya lo tiene). */
const withPeriod = (text) => (/[.!?]$/.test(text) ? text : `${text}.`);

/**
 * Guion de la audioguía de un artefacto: su nombre, su cultura y época, y
 * su descripción. Cada línea lleva el texto del subtítulo (`text`) y el que
 * lee la voz (`speech`).
 */
export function buildScript({ name, culture, period, description }) {
  const lines = [
    withPeriod(name),
    withPeriod(`${culture}, ${period}`),
    ...splitSentences(description),
  ];
  return lines.map((text) => ({ text, speech: normalizeForSpeech(text) }));
}

/**
 * Tiempos de los subtítulos a partir de la duración (s) de cada línea
 * locutada y la pausa entre líneas.
 */
export function buildCues(lines, durations, gap) {
  let start = 0;
  return lines.map(({ text }, i) => {
    const cue = {
      start: Math.round(start * 100) / 100,
      end: Math.round((start + durations[i]) * 100) / 100,
      text,
    };
    start += durations[i] + gap;
    return cue;
  });
}
