import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ARTIFACTS } from './artifacts';
import { getAudioGuide, getCueIndexAt } from './audioguides';

describe('audioguías', () => {
  it('cada artefacto tiene su audioguía y su archivo de audio', () => {
    ARTIFACTS.forEach((artifact) => {
      const guide = getAudioGuide(artifact.id);
      expect(guide, artifact.id).toBeTruthy();
      const file = path.join('public', 'audio', guide.file);
      expect(existsSync(file), file).toBe(true);
      expect(statSync(file).size, file).toBeGreaterThan(0);
    });
  });

  it('la audioguía dice el nombre de la pieza y su descripción', () => {
    ARTIFACTS.forEach((artifact) => {
      const texts = getAudioGuide(artifact.id).cues.map((cue) => cue.text);
      expect(texts[0], artifact.id).toContain(artifact.name);
      expect(texts.join(' '), artifact.id).toContain(
        artifact.description.split('.')[0]
      );
    });
  });

  // Escenario: Reproducir audioguía (subtítulos sincronizados)
  it('las frases van en orden y sin superponerse', () => {
    ARTIFACTS.forEach((artifact) => {
      const { cues, duration } = getAudioGuide(artifact.id);
      cues.forEach((cue, i) => {
        expect(cue.end).toBeGreaterThan(cue.start);
        if (i > 0) expect(cue.start).toBeGreaterThanOrEqual(cues[i - 1].end);
      });
      expect(cues.at(-1).end).toBe(duration);
    });
  });

  it('encuentra la frase que suena en cada momento', () => {
    const guide = {
      cues: [
        { start: 0, end: 2, text: 'Uno.' },
        { start: 2.5, end: 4, text: 'Dos.' },
      ],
    };
    expect(getCueIndexAt(guide, 1)).toBe(0);
    expect(getCueIndexAt(guide, 2.2)).toBe(-1);
    expect(getCueIndexAt(guide, 3)).toBe(1);
    expect(getCueIndexAt(guide, 5)).toBe(-1);
  });
});
