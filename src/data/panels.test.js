import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PANELS, getPanelsByRoom } from './panels';
import { ROOMS } from './rooms';

const mediaPath = (file) => path.join('public', 'media', file);

describe('paneles informativos', () => {
  it('cada sala tiene al menos un panel y caben en su muro (máximo 2)', () => {
    ROOMS.forEach((room) => {
      const count = getPanelsByRoom(room.id).length;
      expect(count, room.id).toBeGreaterThanOrEqual(1);
      expect(count, room.id).toBeLessThanOrEqual(2);
    });
  });

  // Escenario: Leer un panel en la sala
  it('cada panel tiene título, texto, una imagen o un video y su crédito', () => {
    PANELS.forEach((panel) => {
      expect(panel.title, panel.id).toBeTruthy();
      expect(panel.text, panel.id).toBeTruthy();
      expect(panel.image || panel.video, panel.id).toBeTruthy();
      expect(panel.credit.author, panel.id).toBeTruthy();
      expect(panel.credit.license, panel.id).toBeTruthy();
      expect(panel.credit.url, panel.id).toMatch(
        /^https:\/\/commons\.wikimedia\.org\//
      );
    });
  });

  it('cada imagen y video existe en public/media', () => {
    PANELS.forEach((panel) => {
      const media = panel.image ?? panel.video;
      const file = mediaPath(media.file);
      expect(existsSync(file), file).toBe(true);
      expect(statSync(file).size, file).toBeGreaterThan(0);
      expect(media.alt, panel.id).toBeTruthy();
    });
  });

  // Escenario: Reproducir video
  it('al menos un panel contiene un video', () => {
    expect(PANELS.some((panel) => panel.video)).toBe(true);
  });
});
