import type { CanvasConfig } from '@/types'

export const mmToPx = (mm: number, dpi: number): number => {
  return mm * dpi
}

export const pxToMm = (px: number, dpi: number): number => {
  return px / dpi
}

export const canvasSizeToPixel = (config: CanvasConfig): { width: number; height: number } => {
  return {
    width: mmToPx(config.width, config.dpi),
    height: mmToPx(config.height, config.dpi),
  }
}

export const DEFAULT_DPI = 8

export const DEFAULT_CANVAS_CONFIG: CanvasConfig = {
  width: 40,
  height: 30,
  dpi: DEFAULT_DPI,
}
