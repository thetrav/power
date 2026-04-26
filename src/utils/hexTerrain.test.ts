import { describe, it, expect } from "vitest";
import { generateTerrainForRadius } from "./hexTerrain";

describe('hexTerrain', () => {
  describe('generateTerrainForRadius', () => {
    it('generates 37 hexes for radius 3 centered at 0,0', () => {
      const terrain = generateTerrainForRadius(0, 0, 3);
      expect(terrain.size).toBe(37);
    });

    it('generates correct hexes at radius 3 for center 0,0', () => {
      const terrain = generateTerrainForRadius(0, 0, 3);
      
      expect(terrain.has("0,0")).toBe(true);
      expect(terrain.has("1,0")).toBe(true);
      expect(terrain.has("0,1")).toBe(true);
      expect(terrain.has("-1,1")).toBe(true);
      expect(terrain.has("-1,0")).toBe(true);
      expect(terrain.has("0,-1")).toBe(true);
      expect(terrain.has("1,-1")).toBe(true);
      
      expect(terrain.has("3,0")).toBe(true);
      expect(terrain.has("0,3")).toBe(true);
      expect(terrain.has("-3,0")).toBe(true);
      expect(terrain.has("0,-3")).toBe(true);
      
      expect(terrain.has("3,-3")).toBe(true);
      expect(terrain.has("-3,3")).toBe(true);
    });

    it('generates 37 hexes for radius 3 centered at 1,0', () => {
      const terrain = generateTerrainForRadius(1, 0, 3);
      expect(terrain.size).toBe(37);
    });

    it('generates 37 hexes for radius 3 centered at 0,1', () => {
      const terrain = generateTerrainForRadius(0, 1, 3);
      expect(terrain.size).toBe(37);
    });

    it('generates 37 hexes for radius 3 centered at -1,1', () => {
      const terrain = generateTerrainForRadius(-1, 1, 3);
      expect(terrain.size).toBe(37);
    });

    it('generates 37 hexes for radius 3 centered at -1,0', () => {
      const terrain = generateTerrainForRadius(-1, 0, 3);
      expect(terrain.size).toBe(37);
    });

    it('generates 37 hexes for radius 3 centered at 0,-1', () => {
      const terrain = generateTerrainForRadius(0, -1, 3);
      expect(terrain.size).toBe(37);
    });

    it('generates 37 hexes for radius 3 centered at 1,-1', () => {
      const terrain = generateTerrainForRadius(1, -1, 3);
      expect(terrain.size).toBe(37);
    });

    it('has symmetric hex distribution for adjacent centers', () => {
      const centers = [
        { q: 0, r: 0 },
        { q: 1, r: 0 },
        { q: 0, r: 1 },
        { q: -1, r: 1 },
        { q: -1, r: 0 },
        { q: 0, r: -1 },
        { q: 1, r: -1 },
      ];

      for (const center of centers) {
        const terrain = generateTerrainForRadius(center.q, center.r, 3);
        expect(terrain.size).toBe(37);
      }
    });
  });
});
