import * as fabric from 'fabric'
import QRCode from 'qrcode'
import type { QRCodeElementProps, PartialElementProps } from '../../types'
import type { ElementAdapter } from '../ElementAdapter'
import { generateId } from '../../utils'

interface FabricQRCodeImage extends fabric.Image {
  elementId?: string
  qrValue?: string
}

export class QRCodeElementAdapter implements ElementAdapter<QRCodeElementProps> {
  type = 'qrcode' as const

  async create(options: PartialElementProps, canvasWidth: number, canvasHeight: number): Promise<fabric.Object> {
    const props = this.getDefaultProps()
    const merged = { ...props, ...options }

    const url = await QRCode.toDataURL(merged.qrValue || 'https://example.com')
    const img = await fabric.Image.fromURL(url)
    img.set({
      left: merged.left ?? canvasWidth / 2,
      top: merged.top ?? canvasHeight / 2,
      originX: 'center',
      originY: 'center',
      opacity: merged.opacity ?? 1,
      angle: merged.angle || 0,
      visible: merged.visible ?? true,
    })

    const qrImg = img as FabricQRCodeImage
    qrImg.elementId = merged.id || generateId()
    qrImg.qrValue = merged.qrValue || 'https://example.com'

    return qrImg
  }

  read(fabricObject: fabric.Object): Partial<QRCodeElementProps> {
    const obj = fabricObject as fabric.Image
    const qrImg = fabricObject as FabricQRCodeImage
    return {
      id: qrImg.elementId,
      type: 'qrcode',
      left: obj.left || 0,
      top: obj.top || 0,
      width: (obj.width || 0) * (obj.scaleX || 1),
      height: (obj.height || 0) * (obj.scaleY || 1),
      angle: obj.angle || 0,
      opacity: obj.opacity ?? 1,
      visible: obj.visible ?? true,
      qrValue: qrImg.qrValue || 'https://example.com',
      fill: '',
      stroke: '',
      strokeWidth: 0,
    }
  }

  async apply(fabricObject: fabric.Object, props: Partial<QRCodeElementProps>): Promise<void> {
    const obj = fabricObject as fabric.Image
    const qrImg = fabricObject as FabricQRCodeImage

    if (props.qrValue !== undefined) {
      const currentValue = props.qrValue
      const url = await QRCode.toDataURL(currentValue)
      const newImg = await fabric.Image.fromURL(url)
      obj.setElement(newImg.getElement()!)
      qrImg.qrValue = currentValue
    }

    if (props.opacity !== undefined) obj.set('opacity', props.opacity)
    if (props.left !== undefined) obj.set('left', props.left)
    if (props.top !== undefined) obj.set('top', props.top)
    if (props.angle !== undefined) obj.set('angle', props.angle)
    if (props.visible !== undefined) obj.set('visible', props.visible)

    obj.setCoords()
  }

  getDefaultProps(): Partial<QRCodeElementProps> {
    return {
      type: 'qrcode',
      qrValue: 'https://example.com',
      opacity: 1,
      left: 0,
      top: 0,
      width: 100,
      height: 100,
      angle: 0,
      visible: true,
      fill: '',
      stroke: '',
      strokeWidth: 0,
    }
  }
}
