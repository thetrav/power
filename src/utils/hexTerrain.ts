import { HexTerrain } from "@/hooks/useGameTypes";

export function generateTerrainForRadius(centerQ: number, centerR: number, radius: number): Map<string, HexTerrain> {
  const terrain = new Map<string, HexTerrain>();

  for (let q = centerQ - radius; q <= centerQ + radius; q++) {
    const r1 = Math.max(centerR - radius, centerQ + centerR - q - radius);
    const r2 = Math.min(centerR + radius, centerQ + centerR - q + radius);
    
    for (let r = r1; r <= r2; r++) {
      const key = `${q},${r}`;
      const terrainType =
        Math.abs(q + r) % 8 < 2
          ? "ocean-deep"
          : Math.abs(q + r) % 8 < 4
            ? "ocean-mid"
            : Math.abs(q + r) % 8 < 6
              ? "ocean-light"
              : "ocean-shallow";
      terrain.set(key, { q, r, type: terrainType });
    }
  }

  return terrain;
}
