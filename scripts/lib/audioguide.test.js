import { describe, expect, it } from 'vitest';
import {
  buildCues,
  buildScript,
  normalizeForSpeech,
  romanToNumber,
  splitSentences,
} from './audioguide.js';

describe('normalizeForSpeech', () => {
  it('desarrolla las abreviaturas de las fechas', () => {
    expect(normalizeForSpeech('900 – 1600 d.C.')).toBe(
      '900 a 1600 después de Cristo'
    );
    expect(normalizeForSpeech('300 a.C. – 600 d.C.')).toBe(
      '300 antes de Cristo a 600 después de Cristo'
    );
    expect(normalizeForSpeech('c. 1789')).toBe('hacia 1789');
  });

  it('lee los siglos en números', () => {
    expect(normalizeForSpeech('Siglos XVI – XVII')).toBe('Siglos 16 a 17');
    expect(
      normalizeForSpeech('Finales del siglo XVIII – comienzos del XIX')
    ).toBe('Finales del siglo 18 a comienzos del 19');
    expect(romanToNumber('XIV')).toBe(14);
  });

  it('no toca el resto del texto', () => {
    expect(normalizeForSpeech('Tunjo muisca.')).toBe('Tunjo muisca.');
  });
});

describe('splitSentences', () => {
  it('corta en cada frase, no en las abreviaturas', () => {
    expect(
      splitSentences(
        'Pieza de porcelana (c. 1789). Usada en la época colonial. Fin del texto.'
      )
    ).toEqual([
      'Pieza de porcelana (c. 1789).',
      'Usada en la época colonial.',
      'Fin del texto.',
    ]);
    expect(splitSentences('Adorno de oro (900 – 1600 d.C.).')).toHaveLength(1);
  });
});

// Escenario: Reproducir audioguía
describe('buildScript y buildCues', () => {
  const artifact = {
    name: 'Tunjo muisca',
    culture: 'Muisca',
    period: '600 – 1600 d.C.',
    description: 'Figura votiva. Se ofrendaba en rituales.',
  };

  it('el guion dice el nombre, la cultura y época, y la descripción', () => {
    const script = buildScript(artifact);
    expect(script.map((line) => line.text)).toEqual([
      'Tunjo muisca.',
      'Muisca, 600 – 1600 d.C.',
      'Figura votiva.',
      'Se ofrendaba en rituales.',
    ]);
    expect(script[1].speech).toBe('Muisca, 600 a 1600 después de Cristo');
    expect(buildScript({ ...artifact, period: 'Siglo XX' })[1].text).toBe(
      'Muisca, Siglo XX.'
    );
  });

  it('cada subtítulo empieza cuando termina el anterior más la pausa', () => {
    const lines = [{ text: 'Uno.' }, { text: 'Dos.' }];
    expect(buildCues(lines, [1.5, 2], 0.4)).toEqual([
      { start: 0, end: 1.5, text: 'Uno.' },
      { start: 1.9, end: 3.9, text: 'Dos.' },
    ]);
  });
});
