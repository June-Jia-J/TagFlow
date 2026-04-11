/**
 * Unit Conversion Utilities
 * Handles mm/px conversion based on DPI
 */

import type { CanvasConfig, CanvasSize } from '@/domain/types'

// Default DPI: 203 DPI = 8 dots per mm (203/25.4 ≈ 8)
export const DEFAULT_DPI = 8

/**
 * Convert millimeters to pixels
 */
export function mmToPx(mm: number, dpi: number = DEFAULT_DPI): number {
    return Math.round(mm * dpi)
}

/**
 * Convert pixels to millimeters
 */
export function pxToMm(px: number, dpi: number = DEFAULT_DPI): number {
    return Math.round((px / dpi) * 100) / 100
}

/**
 * Calculate canvas size in pixels from config
 */
export function calculateCanvasSize(config: CanvasConfig): CanvasSize {
    return {
        widthPx: mmToPx(config.widthMm, config.dpi),
        heightPx: mmToPx(config.heightMm, config.dpi),
    }
}

/**
 * Create default canvas config
 */
export function createDefaultCanvasConfig(): CanvasConfig {
    return {
        widthMm: 40,
        heightMm: 30,
        dpi: DEFAULT_DPI,
    }
}
