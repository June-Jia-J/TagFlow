/**
 * Domain Types - Core type definitions for TagFlow
 */

// Element Types
export const ElementType = {
    TEXT: 'text',
    RECT: 'rect',
    CIRCLE: 'circle',
    IMAGE: 'image',
    BARCODE: 'barcode',
    QRCODE: 'qrcode',
} as const

export type ElementTypeValue = typeof ElementType[keyof typeof ElementType]

// Canvas Configuration
export interface CanvasConfig {
    widthMm: number
    heightMm: number
    dpi: number
}

export interface CanvasSize {
    widthPx: number
    heightPx: number
}

// Base Element Model - All elements share these properties
export interface BaseElementModel {
    id: string
    type: ElementTypeValue
    left: number
    top: number
    width: number
    height: number
    angle: number
    opacity: number
}

// Text Element
export interface TextElementModel extends BaseElementModel {
    type: typeof ElementType.TEXT
    text: string
    fontSize: number
    fontFamily: string
    fill: string
}

// Rectangle Element
export interface RectElementModel extends BaseElementModel {
    type: typeof ElementType.RECT
    fill: string
    stroke: string
    strokeWidth: number
}

// Circle Element
export interface CircleElementModel extends BaseElementModel {
    type: typeof ElementType.CIRCLE
    fill: string
    stroke: string
    strokeWidth: number
    radius: number
}

// Image Element
export interface ImageElementModel extends BaseElementModel {
    type: typeof ElementType.IMAGE
    src: string
}

// Barcode Element
export interface BarcodeElementModel extends BaseElementModel {
    type: typeof ElementType.BARCODE
    value: string
    format: string
    displayValue: boolean
}

// QR Code Element
export interface QRCodeElementModel extends BaseElementModel {
    type: typeof ElementType.QRCODE
    value: string
}

// Union type for all element models
export type ElementModel =
    | TextElementModel
    | RectElementModel
    | CircleElementModel
    | ImageElementModel
    | BarcodeElementModel
    | QRCodeElementModel

// Element Creation Data (without id)
export type ElementCreateData = Omit<ElementModel, 'id'>

// Element Patch for updates - allow any partial properties
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ElementPatch = Partial<Record<string, any>>

// Selection State
export interface SelectionState {
    selectedId: string | null
    selectedElement: ElementModel | null
}

// Editor State
export interface EditorState {
    canvasConfig: CanvasConfig
    elements: ElementModel[]
    selection: SelectionState
}

// Alignment Types
export const AlignmentType = {
    CENTER_HORIZONTAL: 'center-horizontal',
    CENTER_VERTICAL: 'center-vertical',
} as const

export type AlignmentTypeValue = typeof AlignmentType[keyof typeof AlignmentType]

// Export Options
export interface ExportOptions {
    filename?: string
}
