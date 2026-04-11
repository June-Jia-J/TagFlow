import * as fabric from 'fabric'
import type { RectElementProps, PartialElementProps } from '../../types'
import type { ElementAdapter } from '../ElementAdapter'
import { generateId } from '../../utils'

interface FabricRectWithId extends fabric.Rect {
  elementId?: string
}

export class RectElementAdapter implements ElementAdapter<RectElementProps> {
  type = 'rect' as const

  create(options: PartialElementProps, canvasWidth: number, canvasHeight: number): fabric.Object {
    const props = this.getDefaultProps()
    const merged = { ...props, ...options }

    const rect = new fabric.Rect({
      width: merged.width || 50,
      height: merged.height || 50,
      left: merged.left ?? canvasWidth / 2,
      top: merged.top ?? canvasHeight / 2,
      originX: 'center',
      originY: 'center',
      fill: merged.fill || 'transparent',
      stroke: merged.stroke || 'black',
      strokeWidth: merged.strokeWidth || 2,
      rx: merged.rx || 0,
      ry: merged.ry || 0,
      opacity: merged.opacity ?? 1,
      angle: merged.angle || 0,
      visible: merged.visible ?? true,
    }) as FabricRectWithId

    rect.elementId = merged.id || generateId()
    return rect
  }

  read(fabricObject: fabric.Object): Partial<RectElementProps> {
    const obj = fabricObject as fabric.Rect
    const objWithId = fabricObject as FabricRectWithId
    return {
      id: objWithId.elementId,
      type: 'rect',
      left: obj.left || 0,
      top: obj.top || 0,
      width: (obj.width || 0) * (obj.scaleX || 1),
      height: (obj.height || 0) * (obj.scaleY || 1),
      angle: obj.angle || 0,
      opacity: obj.opacity ?? 1,
      fill: obj.fill as string || 'transparent',
      stroke: obj.stroke as string || 'black',
      strokeWidth: obj.strokeWidth || 2,
      visible: obj.visible ?? true,
      rx: obj.rx || 0,
      ry: obj.ry || 0,
    }
  }

  apply(fabricObject: fabric.Object, props: Partial<RectElementProps>): void {
    const obj = fabricObject as fabric.Rect

    if (props.width !== undefined) obj.set('width', props.width)
    if (props.height !== undefined) obj.set('height', props.height)
    if (props.fill !== undefined) obj.set('fill', props.fill)
    if (props.stroke !== undefined) obj.set('stroke', props.stroke)
    if (props.strokeWidth !== undefined) obj.set('strokeWidth', props.strokeWidth)
    if (props.rx !== undefined) obj.set('rx', props.rx)
    if (props.ry !== undefined) obj.set('ry', props.ry)
    if (props.opacity !== undefined) obj.set('opacity', props.opacity)
    if (props.left !== undefined) obj.set('left', props.left)
    if (props.top !== undefined) obj.set('top', props.top)
    if (props.angle !== undefined) obj.set('angle', props.angle)
    if (props.visible !== undefined) obj.set('visible', props.visible)

    obj.setCoords()
  }

  getDefaultProps(): Partial<RectElementProps> {
    return {
      type: 'rect',
      width: 50,
      height: 50,
      fill: 'transparent',
      stroke: 'black',
      strokeWidth: 2,
      rx: 0,
      ry: 0,
      opacity: 1,
      left: 0,
      top: 0,
      angle: 0,
      visible: true,
    }
  }
}
