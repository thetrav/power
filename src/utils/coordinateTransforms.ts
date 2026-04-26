import { pixelToHex, hexToPixel, HEX_SIZE } from '@/hooks/useHexPiexelTransforms';

export interface MousePosition {
  x: number;
  y: number;
}

export interface ViewPortData {
  pan: { x: number; y: number };
  zoom: number;
  width: number;
  height: number;
}

export interface WorldCoordinates {
  x: number;
  y: number;
}

export interface HexCoordinates {
  q: number;
  r: number;
}

/**
 * Convert screen coordinates to world coordinates
 * Screen coordinates: relative to the viewport container (top-left origin)
 * World coordinates: absolute position in the hex grid
 */
export function screenToWorld(screenPos: MousePosition, viewportData: ViewPortData): WorldCoordinates {
  // SVG transform chain (applied in this order):
  // 1. translate(500, 400) - centers hex (0,0) at viewport center
  // 2. scale(zoom) - zooms from origin
  // 3. translate(pan.x, pan.y) - pans the view
   
  // Reverse the transforms in opposite order:
  // 1. Reverse pan: subtract pan
  // 2. Reverse zoom: divide by zoom
  // 3. Reverse center translation: subtract 500,400
  const worldX = (screenPos.x - viewportData.pan.x) / viewportData.zoom - 500;
  const worldY = (screenPos.y - viewportData.pan.y) / viewportData.zoom - 400;
   
  return { x: worldX, y: worldY };
}

/**
 * Convert world coordinates to hex coordinates
 */
export function worldToHex(worldPos: WorldCoordinates): HexCoordinates {
  return pixelToHex(worldPos.x, worldPos.y);
}

/**
 * Convert hex coordinates to world coordinates
 */
export function hexToWorld(hex: HexCoordinates): WorldCoordinates {
  const pixel = hexToPixel(hex.q, hex.r);
  return { x: pixel.x, y: pixel.y };
}

/**
 * Convert screen coordinates directly to hex coordinates
 */
export function screenToHex(screenPos: MousePosition, viewportData: ViewPortData): HexCoordinates {
  const worldPos = screenToWorld(screenPos, viewportData);
  return worldToHex(worldPos);
}

/**
 * Get screen coordinates for a hex's center
 */
export function hexToScreen(hex: HexCoordinates, viewportData: ViewPortData): MousePosition {
  const worldPos = hexToWorld(hex);
  
  // Apply transforms in same order as SVG:
  // 1. Add center translation: +500, +400
  // 2. Apply zoom: * zoom
  // 3. Apply pan: + pan
  const screenX = (worldPos.x + 500) * viewportData.zoom + viewportData.pan.x;
  const screenY = (worldPos.y + 400) * viewportData.zoom + viewportData.pan.y;
  
  return { x: screenX, y: screenY };
}

/**
 * Check if a screen position is within the viewport bounds
 */
export function isPositionInViewport(screenPos: MousePosition, viewportData: ViewPortData): boolean {
  return screenPos.x >= 0 && 
         screenPos.x <= viewportData.width && 
         screenPos.y >= 0 && 
         screenPos.y <= viewportData.height;
}