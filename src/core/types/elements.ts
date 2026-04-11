export type ElementType = 'text' | 'rect' | 'circle' | 'image' | 'barcode' | 'qrcode'

export interface BaseElementProps {
  id: string
  type: ElementType
  left: number
  top: number
  width: number
  height: number
  angle: number
  opacity: number
  fill: string
  stroke: string
  strokeWidth: number
  visible: boolean
}

export interface TextElementProps extends BaseElementProps {
  type: 'text'
  text: string
  fontSize: number
  fontFamily: string
  fontWeight: string | number
  fontStyle: string
  textAlign: string
}

export interface RectElementProps extends BaseElementProps {
  type: 'rect'
  rx: number
  ry: number
}

export interface CircleElementProps extends BaseElementProps {
  type: 'circle'
  radius: number
}

export interface ImageElementProps extends BaseElementProps {
  type: 'image'
  src: string
}

export interface BarcodeElementProps extends BaseElementProps {
  type: 'barcode'
  barcodeValue: string
  barcodeFormat: string
}

export interface QRCodeElementProps extends BaseElementProps {
  type: 'qrcode'
  qrValue: string
}

export type ElementModel =
  | TextElementProps
  | RectElementProps
  | CircleElementProps
  | ImageElementProps
  | BarcodeElementProps
  | QRCodeElementProps

export type PartialElementProps = Partial<Omit<BaseElementProps, 'id' | 'type'>> &
  Partial<Omit<TextElementProps, 'id' | 'type'>> &
  Partial<Omit<RectElementProps, 'id' | 'type'>> &
  Partial<Omit<CircleElementProps, 'id' | 'type'>> &
  Partial<Omit<ImageElementProps, 'id' | 'type'>> &
  Partial<Omit<BarcodeElementProps, 'id' | 'type'>> &
  Partial<Omit<QRCodeElementProps, 'id' | 'type'>>
