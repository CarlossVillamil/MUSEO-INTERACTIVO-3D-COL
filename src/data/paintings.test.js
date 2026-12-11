import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  PAINTINGS,
  getCentralPainting,
  getPaintingsByRoom,
  getWallPaintingsByRoom,
} from './paintings';
import { ROOMS } from './rooms';

describe('cuadros de las salas', () => {
  it('cada sala tiene cuadros', () => {
    ROOMS.forEach((room) => {
      expect(getPaintingsByRoom(room.id).length, room.id).toBeGreaterThan(0);
    });
  });

  it('cada sala tiene un cuadro en su muro exento y el resto en los muros libres', () => {
    ROOMS.forEach((room) => {
      expect(getCentralPainting(room.id), room.id).not.toBeNull();
      expect(
        getPaintingsByRoom(room.id).filter((p) => p.wall === 'central'),
        room.id
      ).toHaveLength(1);
      expect(getWallPaintingsByRoom(room.id).length, room.id).toBeGreaterThan(
        0
      );
    });
  });

  it('cada cuadro tiene título, autor, fecha, licencia e imagen liviana', () => {
    PAINTINGS.forEach((painting) => {
      expect(painting.title, painting.id).toBeTruthy();
      expect(painting.author, painting.id).toBeTruthy();
      expect(painting.date, painting.id).toBeTruthy();
      expect(painting.license, painting.id).toBeTruthy();
      expect(painting.url, painting.id).toMatch(
        /^https:\/\/commons\.wikimedia\.org\//
      );
      expect(painting.aspect, painting.id).toBeGreaterThan(0);
      const file = path.join('public', 'media', 'cuadros', painting.file);
      expect(existsSync(file), file).toBe(true);
      expect(statSync(file).size, file).toBeLessThan(400 * 1024);
    });
  });
});
