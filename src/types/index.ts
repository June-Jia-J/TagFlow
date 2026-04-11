import type { CanvasAdapter } from '@/services/CanvasAdapter'

export const ElementType = {
  TEXT: 'text',
  RECT: 'rect',
  CIRCLE: 'circle',
  IMAGE: 'image',
  BARCODE: 'barcode',
  QRCODE: 'qrcode',
} as const

export type ElementType = typeof ElementType[keyof typeof ElementType]

export interface GeometryProps {
  left: number
  top: number
  width: number
  height: number
  angle: number
}

export interface StyleProps {
  opacity: number
  fill: string
  stroke: string
  strokeWidth: number
}

export interface TextContentProps {
  text: string
  fontSize: number
  fontFamily: string
}

export interface ImageContentProps {
  src: string
}

export interface BarcodeContentProps {
  value: string
  format: string
}

export interface QRCodeContentProps {
  value: string
}

export interface BaseElementModel {
  id: string
  type: ElementType
  geometry: GeometryProps
  style: Partial<StyleProps>
  content?: TextContentProps | ImageContentProps | BarcodeContentProps | QRCodeContentProps
}

export interface TextElementModel extends BaseElementModel {
  type: typeof ElementType.TEXT
  content: TextContentProps
}

export interface RectElementModel extends BaseElementModel {
  type: typeof ElementType.RECT
  content?: never
}

export interface CircleElementModel extends BaseElementModel {
  type: typeof ElementType.CIRCLE
  content?: never
}

export interface ImageElementModel extends BaseElementModel {
  type: typeof ElementType.IMAGE
  content: ImageContentProps
}

export interface BarcodeElementModel extends BaseElementModel {
  type: typeof ElementType.BARCODE
  content: BarcodeContentProps
}

export interface QRCodeElementModel extends BaseElementModel {
  type: typeof ElementType.QRCODE
  content: QRCodeContentProps
}

export type ElementModel =
  | TextElementModel
  | RectElementModel
  | CircleElementModel
  | ImageElementModel
  | BarcodeElementModel
  | QRCodeElementModel

export interface CanvasConfig {
  width: number
  height: number
  dpi: number
}

export type ElementPatch = Partial<GeometryProps & StyleProps & TextContentProps & ImageContentProps & BarcodeContentProps & QRCodeContentProps>

export type AlignType = 'center-h' | 'center-v'

export interface EditorState {
  canvasConfig: CanvasConfig
  elements: ElementModel[]
  selectedElementId: string | null
  canvasAdapter: CanvasAdapter | null
}
