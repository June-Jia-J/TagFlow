import * as fabric from 'fabric'
import type { CircleElementProps, PartialElementProps } from '../../types'
import type { ElementAdapter } from '../ElementAdapter'
import { generateId } from '../../utils'

interface FabricCircleWithId extends fabric.Circle {
  elementId?: string
}

export class CircleElementAdapter implements ElementAdapter<CircleElementProps> {
  type = 'circle' as const

  create(options: PartialElementProps, canvasWidth: number, canvasHeight: number): fabric.Object {
    const props = this.getDefaultProps()
    const merged = { ...props, ...options }

    const circle = new fabric.Circle({
      radius: merged.radius || 30,
      left: merged.left ?? canvasWidth / 2,
      top: merged.top ?? canvasHeight / 2,
      originX: 'center',
      originY: 'center',
      fill: merged.fill || 'transparent',
      stroke: merged.stroke || 'black',
      strokeWidth: merged.strokeWidth || 2,
      opacity: merged.opacity ?? 1,
      angle: merged.angle || 0,
      visible: merged.visible ?? true,
    }) as FabricCircleWithId

    circle.elementId = merged.id || generateId()
    return circle
  }

  read(fabricObject: fabric.Object): Partial<CircleElementProps> {
    const obj = fabricObject as fabric.Circle
    const objWithId = fabricObject as FabricCircleWithId
    const radius = obj.radius || 30
    return {
      id: objWithId.elementId,
      type: 'circle',
      left: obj.left || 0,
      top: obj.top || 0,
      width: radius * 2 * (obj.scaleX || 1),
      height: radius * 2 * (obj.scaleY || 1),
      angle: obj.angle || 0,
      opacity: obj.opacity ?? 1,
      fill: obj.fill as string || 'transparent',
      stroke: obj.stroke as string || 'black',
      strokeWidth: obj.strokeWidth || 2,
      visible: obj.visible ?? true,
      radius: radius,
    }
  }

  apply(fabricObject: fabric.Object, props: Partial<CircleElementProps>): void {
    const obj = fabricObject as fabric.Circle

    if (props.radius !== undefined) obj.set('radius', props.radius)
    if (props.fill !== undefined) obj.set('fill', props.fill)
    if (props.stroke !== undefined) obj.set('stroke', props.stroke)
    if (props.strokeWidth !== undefined) obj.set('strokeWidth', props.strokeWidth)
    if (props.opacity !== undefined) obj.set('opacity', props.opacity)
    if (props.left !== undefined) obj.set('left', props.left)
    if (props.top !== undefined) obj.set('top', props.top)
    if (props.angle !== undefined) obj.set('angle', props.angle)
    if (props.visible !== undefined) obj.set('visible', props.visible)

    obj.setCoords()
  }

  getDefaultProps(): Partial<CircleElementProps> {
    return {
      type: 'circle',
      radius: 30,
      fill: 'transparent',
      stroke: 'black',
      strokeWidth: 2,
      opacity: 1,
      left: 0,
      top: 0,
      width: 60,
      height: 60,
      angle: 0,
      visible: true,
    }
  }
}
