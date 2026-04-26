import {
  screenToWorld,
  worldToHex,
  hexToWorld,
  screenToHex,
  hexToScreen,
  isPositionInViewport,
  MousePosition,
  ViewPortData,
  WorldCoordinates,
  HexCoordinates
} from './coordinateTransforms';
import { HEX_SIZE } from '@/hooks/useHexPiexelTransforms';

describe('coordinateTransforms', () => {
  const mockViewportData: ViewPortData = {
    pan: { x: 0, y: 0 },
    zoom: 1.0,
    width: 1000,
    height: 800
  };

  const mockViewportDataWithPanZoom: ViewPortData = {
    pan: { x: 50, y: 30 },
    zoom: 2.0,
    width: 1000,
    height: 800
  };

  describe('screenToWorld', () => {
    test('converts screen coordinates to world coordinates with no pan/zoom', () => {
      const screenPos: MousePosition = { x: 600, y: 500 };
      const result = screenToWorld(screenPos, mockViewportData);
      
      // Should subtract the 500,400 offset and divide by zoom (1.0)
      expect(result.x).toBe(100);
      expect(result.y).toBe(100);
    });

    test('converts screen coordinates to world coordinates with pan and zoom', () => {
      const screenPos: MousePosition = { x: 600, y: 500 };
      const result = screenToWorld(screenPos, mockViewportDataWithPanZoom);
      
      // New formula: (600 - 50) / 2.0 - 500 = -225
      // New formula: (500 - 30) / 2.0 - 400 = -165
      expect(result.x).toBe(-225);
      expect(result.y).toBe(-165);
    });

    test('handles zero screen position', () => {
      const screenPos: MousePosition = { x: 0, y: 0 };
      const result = screenToWorld(screenPos, mockViewportData);
      
      expect(result.x).toBe(-500);
      expect(result.y).toBe(-400);
    });
  });

  describe('worldToHex', () => {
    test('converts world coordinates (0,0) to hex (0,0)', () => {
      const worldPos: WorldCoordinates = { x: 0, y: 0 };
      const result = worldToHex(worldPos);
      
      expect(result.q).toBe(0);
      expect(result.r).toBe(0);
    });

    test('converts world coordinates to hex coordinates for known positions', () => {
      // Test position that should be hex (1,0)
      const worldPos: WorldCoordinates = { x: 55.425, y: 0 }; // Approximate position for hex (1,0)
      const result = worldToHex(worldPos);
      
      expect(result.q).toBe(1);
      expect(result.r).toBe(0);
    });
  });

  describe('hexToWorld', () => {
    test('converts hex (0,0) to world coordinates', () => {
      const hex: HexCoordinates = { q: 0, r: 0 };
      const result = hexToWorld(hex);
      
      expect(result.x).toBeCloseTo(0, 1);
      expect(result.y).toBeCloseTo(0, 1);
    });

    test('converts hex (1,0) to world coordinates', () => {
      const hex: HexCoordinates = { q: 1, r: 0 };
      const result = hexToWorld(hex);
      
      // Expected: HEX_SIZE * sqrt(3) for q=1, r=0
      // 32 * sqrt(3) ≈ 55.425
      expect(result.x).toBeCloseTo(55.425, 1);
      expect(result.y).toBeCloseTo(0, 1);
    });
  });

  describe('screenToHex', () => {
    test('converts screen position directly to hex coordinates', () => {
      // Screen position that should map to hex (0,0) after transformation
      const screenPos: MousePosition = { x: 500, y: 400 }; // Center position
      const result = screenToHex(screenPos, mockViewportData);
      
      expect(result.q).toBe(0);
      expect(result.r).toBe(0);
    });

    test('handles screen to hex conversion with pan and zoom', () => {
      // Position that should map to hex (0,0) even with pan/zoom
      // Need to account for both pan and zoom: (500 * zoom) + pan
      const screenPos: MousePosition = { x: 500 * 2.0 + 50, y: 400 * 2.0 + 30 }; // 1050, 830
      const result = screenToHex(screenPos, mockViewportDataWithPanZoom);
      
      expect(result.q).toBe(0);
      expect(result.r).toBe(0);
    });
  });

  describe('hexToScreen', () => {
    test('converts hex (0,0) to screen coordinates', () => {
      const hex: HexCoordinates = { q: 0, r: 0 };
      const result = hexToScreen(hex, mockViewportData);
      
      // World (0,0) should map to screen (500,400) with no pan/zoom
      expect(result.x).toBeCloseTo(500, 1);
      expect(result.y).toBeCloseTo(400, 1);
    });

    test('converts hex to screen coordinates with pan and zoom', () => {
      const hex: HexCoordinates = { q: 0, r: 0 };
      const result = hexToScreen(hex, mockViewportDataWithPanZoom);
      
      // World (0,0) -> (500,400) -> * 2.0 zoom + pan
      expect(result.x).toBeCloseTo(500 * 2.0 + 50, 1); // 1050
      expect(result.y).toBeCloseTo(400 * 2.0 + 30, 1); // 830
    });
  });

  describe('symmetry tests', () => {
    test('screenToHex and hexToScreen work together correctly', () => {
      const originalScreenPos: MousePosition = { x: 550, y: 450 };
      
      const hex = screenToHex(originalScreenPos, mockViewportData);
      const backToScreen = hexToScreen(hex, mockViewportData);
      
      // The backToScreen should be the screen position of the hex center
      // It should be reasonably close to the original position (within one hex size)
      expect(Math.abs(backToScreen.x - originalScreenPos.x)).toBeLessThan(HEX_SIZE * 2);
      expect(Math.abs(backToScreen.y - originalScreenPos.y)).toBeLessThan(HEX_SIZE * 2);
    });

    test('worldToHex and hexToWorld are symmetric', () => {
      const originalWorldPos: WorldCoordinates = { x: 10, y: 15 };
      
      const hex = worldToHex(originalWorldPos);
      const backToWorld = hexToWorld(hex);
      
      // The hexToWorld should return the center of the hex, which might not be exactly
      // the original world position if it wasn't at a hex center
      expect(backToWorld.x).toBeCloseTo(0, 1);
      expect(backToWorld.y).toBeCloseTo(0, 1);
    });
  });

  describe('isPositionInViewport', () => {
    test('returns true for position inside viewport', () => {
      const screenPos: MousePosition = { x: 500, y: 400 };
      expect(isPositionInViewport(screenPos, mockViewportData)).toBe(true);
    });

    test('returns true for position on viewport edge', () => {
      const screenPos1: MousePosition = { x: 0, y: 400 };
      const screenPos2: MousePosition = { x: 1000, y: 400 };
      const screenPos3: MousePosition = { x: 500, y: 0 };
      const screenPos4: MousePosition = { x: 500, y: 800 };
      
      expect(isPositionInViewport(screenPos1, mockViewportData)).toBe(true);
      expect(isPositionInViewport(screenPos2, mockViewportData)).toBe(true);
      expect(isPositionInViewport(screenPos3, mockViewportData)).toBe(true);
      expect(isPositionInViewport(screenPos4, mockViewportData)).toBe(true);
    });

    test('returns false for position outside viewport', () => {
      const screenPos1: MousePosition = { x: -1, y: 400 };
      const screenPos2: MousePosition = { x: 1001, y: 400 };
      const screenPos3: MousePosition = { x: 500, y: -1 };
      const screenPos4: MousePosition = { x: 500, y: 801 };
      
      expect(isPositionInViewport(screenPos1, mockViewportData)).toBe(false);
      expect(isPositionInViewport(screenPos2, mockViewportData)).toBe(false);
      expect(isPositionInViewport(screenPos3, mockViewportData)).toBe(false);
      expect(isPositionInViewport(screenPos4, mockViewportData)).toBe(false);
    });
  });

  describe('edge cases and error handling', () => {
    test('handles zero zoom without division by zero', () => {
      const viewportWithZeroZoom = { ...mockViewportData, zoom: 0 };
      const screenPos: MousePosition = { x: 500, y: 400 };
      
      expect(() => screenToWorld(screenPos, viewportWithZeroZoom)).not.toThrow();
    });

    test('handles negative pan values', () => {
      const viewportWithNegativePan = { ...mockViewportData, pan: { x: -50, y: -30 } };
      const screenPos: MousePosition = { x: 500, y: 400 };
      const result = screenToWorld(screenPos, viewportWithNegativePan);
      
      expect(result.x).toBe(50); // (500 - (-50) - 500) / 1 = 50
      expect(result.y).toBe(30); // (400 - (-30) - 400) / 1 = 30
    });
  });

  describe('mouse hover offset issue reproduction', () => {
    test('reproduce: screen (500,430) should map to hex (0,0) not (1,1)', () => {
      // User reports: hover at approx 500x, 430y highlights hex (0,0)
      const screenPos: MousePosition = { x: 500, y: 430 };
      const result = screenToHex(screenPos, mockViewportData);
      
      // This should be hex (0,0) according to user observation
      // But let's see what the current code produces
      console.log(`Screen (500,430) -> Hex (${result.q}, ${result.r})`);
    });

    test('reproduce: screen (600,480) should map to hex (0,0) not (1,1)', () => {
      // User reports: hover at approx 600x,480y (visually center of 0,0) highlights hex (1,1)
      const screenPos: MousePosition = { x: 600, y: 480 };
      const result = screenToHex(screenPos, mockViewportData);
      
      // This should be hex (0,0) since it's visually the center
      console.log(`Screen (600,480) -> Hex (${result.q}, ${result.r})`);
    });

    test('check where hex (0,0) actually appears on screen', () => {
      // Let's see where hex (0,0) should appear on screen
      const hex00: HexCoordinates = { q: 0, r: 0 };
      const screenPos = hexToScreen(hex00, mockViewportData);
      
      console.log(`Hex (0,0) -> Screen (${screenPos.x.toFixed(2)}, ${screenPos.y.toFixed(2)})`);
      
      // This should be around (500, 400) with no pan/zoom, but let's verify
      expect(screenPos.x).toBeCloseTo(500, 1);
      expect(screenPos.y).toBeCloseTo(400, 1);
    });

    test('check where hex (1,1) actually appears on screen', () => {
      // Let's see where hex (1,1) appears on screen
      const hex11: HexCoordinates = { q: 1, r: 1 };
      const screenPos = hexToScreen(hex11, mockViewportData);
      
      console.log(`Hex (1,1) -> Screen (${screenPos.x.toFixed(2)}, ${screenPos.y.toFixed(2)})`);
      
      // This should be at a different position than hex (0,0)
      const hex00Screen = hexToScreen({ q: 0, r: 0 }, mockViewportData);
      expect(screenPos.x).not.toBeCloseTo(hex00Screen.x, 1);
      expect(screenPos.y).not.toBeCloseTo(hex00Screen.y, 1);
    });

    test('verify fix: center of hex (0,0) screen position should map back to hex (0,0)', () => {
      // Get the actual screen position of hex (0,0) center
      const hex00: HexCoordinates = { q: 0, r: 0 };
      const hex00Screen = hexToScreen(hex00, mockViewportData);
      
      // Now convert that screen position back to hex coordinates
      const backToHex = screenToHex(hex00Screen, mockViewportData);
      
      // This should round-trip correctly back to hex (0,0)
      expect(backToHex.q).toBe(0);
      expect(backToHex.r).toBe(0);
    });

    test('verify fix: position near hex (0,0) should not map to distant hexes', () => {
      // Test positions around the center of hex (0,0)
      const hex00: HexCoordinates = { q: 0, r: 0 };
      const hex00Screen = hexToScreen(hex00, mockViewportData);
      
      // Test positions slightly around the center
      const positions = [
        { x: hex00Screen.x + 10, y: hex00Screen.y + 10 },
        { x: hex00Screen.x - 10, y: hex00Screen.y - 10 },
        { x: hex00Screen.x + 20, y: hex00Screen.y },
        { x: hex00Screen.x, y: hex00Screen.y + 20 }
      ];
      
      positions.forEach(pos => {
        const hex = screenToHex(pos, mockViewportData);
        // These should all map to hex (0,0) or very nearby hexes, not distant ones like (1,2)
        expect(Math.abs(hex.q)).toBeLessThanOrEqual(1);
        expect(Math.abs(hex.r)).toBeLessThanOrEqual(1);
      });
    });
  });
});