export interface CanvasConfig {
  width: number
  height: number
  dpi: number
}

export const DEFAULT_CANVAS_CONFIG: CanvasConfig = {
  width: 40,
  height: 30,
  dpi: 8,
}

export interface CanvasDimensions {
  widthPx: number
  heightPx: number
}

export function calculateCanvasDimensions(config: CanvasConfig): CanvasDimensions {
  return {
    widthPx: Math.round(config.width * config.dpi),
    heightPx: Math.round(config.height * config.dpi),
  }
}

export function mmToPx(mm: number, dpi: number): number {
  return Math.round(mm * dpi)
}

export function pxToMm(px: number, dpi: number): number {
  return px / dpi
}
