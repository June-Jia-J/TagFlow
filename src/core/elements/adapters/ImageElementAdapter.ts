import * as fabric from 'fabric'
import type { ImageElementProps, PartialElementProps } from '../../types'
import type { ElementAdapter } from '../ElementAdapter'
import { generateId } from '../../utils'

interface FabricImageWithId extends fabric.Image {
  elementId?: string
  imageSrc?: string
}

export class ImageElementAdapter implements ElementAdapter<ImageElementProps> {
  type = 'image' as const

  async create(options: PartialElementProps, canvasWidth: number, canvasHeight: number): Promise<fabric.Object> {
    const props = this.getDefaultProps()
    const merged = { ...props, ...options }

    if (!merged.src) {
      throw new Error('Image source is required')
    }

    const img = await fabric.Image.fromURL(merged.src)
    img.set({
      left: merged.left ?? canvasWidth / 2,
      top: merged.top ?? canvasHeight / 2,
      originX: 'center',
      originY: 'center',
      opacity: merged.opacity ?? 1,
      angle: merged.angle || 0,
      visible: merged.visible ?? true,
    })

    if (img.width && img.width > 100) {
      img.scaleToWidth(100)
    }

    const imgWithId = img as FabricImageWithId
    imgWithId.elementId = merged.id || generateId()
    imgWithId.imageSrc = merged.src
    return imgWithId
  }

  read(fabricObject: fabric.Object): Partial<ImageElementProps> {
    const obj = fabricObject as fabric.Image
    const objWithId = fabricObject as FabricImageWithId
    return {
      id: objWithId.elementId,
      type: 'image',
      left: obj.left || 0,
      top: obj.top || 0,
      width: (obj.width || 0) * (obj.scaleX || 1),
      height: (obj.height || 0) * (obj.scaleY || 1),
      angle: obj.angle || 0,
      opacity: obj.opacity ?? 1,
      visible: obj.visible ?? true,
      src: objWithId.imageSrc || '',
      fill: '',
      stroke: '',
      strokeWidth: 0,
    }
  }

  apply(fabricObject: fabric.Object, props: Partial<ImageElementProps>): void {
    const obj = fabricObject as fabric.Image

    if (props.opacity !== undefined) obj.set('opacity', props.opacity)
    if (props.left !== undefined) obj.set('left', props.left)
    if (props.top !== undefined) obj.set('top', props.top)
    if (props.angle !== undefined) obj.set('angle', props.angle)
    if (props.visible !== undefined) obj.set('visible', props.visible)

    obj.setCoords()
  }

  getDefaultProps(): Partial<ImageElementProps> {
    return {
      type: 'image',
      src: '',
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
