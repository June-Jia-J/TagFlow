import * as fabric from 'fabric'
import JsBarcode from 'jsbarcode'
import type { BarcodeElementProps, PartialElementProps } from '../../types'
import type { ElementAdapter } from '../ElementAdapter'
import { generateId } from '../../utils'

interface FabricBarcodeImage extends fabric.Image {
  elementId?: string
  barcodeValue?: string
  barcodeFormat?: string
}

export class BarcodeElementAdapter implements ElementAdapter<BarcodeElementProps> {
  type = 'barcode' as const

  async create(options: PartialElementProps, canvasWidth: number, canvasHeight: number): Promise<fabric.Object> {
    const props = this.getDefaultProps()
    const merged = { ...props, ...options }

    const img = document.createElement('img')
    JsBarcode(img, merged.barcodeValue || '123456', {
      format: merged.barcodeFormat || 'CODE128',
      width: 2,
      height: 40,
      displayValue: true,
    })

    const fabricImg = await fabric.Image.fromURL(img.src)
    fabricImg.set({
      left: merged.left ?? canvasWidth / 2,
      top: merged.top ?? canvasHeight / 2,
      originX: 'center',
      originY: 'center',
      opacity: merged.opacity ?? 1,
      angle: merged.angle || 0,
      visible: merged.visible ?? true,
    })

    const barcodeImg = fabricImg as FabricBarcodeImage
    barcodeImg.elementId = merged.id || generateId()
    barcodeImg.barcodeValue = merged.barcodeValue || '123456'
    barcodeImg.barcodeFormat = merged.barcodeFormat || 'CODE128'

    return barcodeImg
  }

  read(fabricObject: fabric.Object): Partial<BarcodeElementProps> {
    const obj = fabricObject as fabric.Image
    const barcodeImg = fabricObject as FabricBarcodeImage
    return {
      id: barcodeImg.elementId,
      type: 'barcode',
      left: obj.left || 0,
      top: obj.top || 0,
      width: (obj.width || 0) * (obj.scaleX || 1),
      height: (obj.height || 0) * (obj.scaleY || 1),
      angle: obj.angle || 0,
      opacity: obj.opacity ?? 1,
      visible: obj.visible ?? true,
      barcodeValue: barcodeImg.barcodeValue || '123456',
      barcodeFormat: barcodeImg.barcodeFormat || 'CODE128',
      fill: '',
      stroke: '',
      strokeWidth: 0,
    }
  }

  async apply(fabricObject: fabric.Object, props: Partial<BarcodeElementProps>): Promise<void> {
    const obj = fabricObject as fabric.Image
    const barcodeImg = fabricObject as FabricBarcodeImage

    if (props.barcodeValue !== undefined || props.barcodeFormat !== undefined) {
      const currentValue = props.barcodeValue ?? barcodeImg.barcodeValue ?? '123456'
      const currentFormat = props.barcodeFormat ?? barcodeImg.barcodeFormat ?? 'CODE128'

      const img = document.createElement('img')
      JsBarcode(img, currentValue, {
        format: currentFormat,
        width: 2,
        height: 40,
        displayValue: true,
      })

      const newImg = await fabric.Image.fromURL(img.src)
      obj.setElement(newImg.getElement()!)
      barcodeImg.barcodeValue = currentValue
      barcodeImg.barcodeFormat = currentFormat
    }

    if (props.opacity !== undefined) obj.set('opacity', props.opacity)
    if (props.left !== undefined) obj.set('left', props.left)
    if (props.top !== undefined) obj.set('top', props.top)
    if (props.angle !== undefined) obj.set('angle', props.angle)
    if (props.visible !== undefined) obj.set('visible', props.visible)

    obj.setCoords()
  }

  getDefaultProps(): Partial<BarcodeElementProps> {
    return {
      type: 'barcode',
      barcodeValue: '123456',
      barcodeFormat: 'CODE128',
      opacity: 1,
      left: 0,
      top: 0,
      width: 100,
      height: 50,
      angle: 0,
      visible: true,
      fill: '',
      stroke: '',
      strokeWidth: 0,
    }
  }
}
