import * as fabric from 'fabric'
import type { TextElementProps, PartialElementProps } from '../../types'
import type { ElementAdapter } from '../ElementAdapter'
import { generateId } from '../../utils'

interface FabricTextWithId extends fabric.IText {
  elementId?: string
}

export class TextElementAdapter implements ElementAdapter<TextElementProps> {
  type = 'text' as const

  create(options: PartialElementProps, canvasWidth: number, canvasHeight: number): fabric.Object {
    const props = this.getDefaultProps()
    const merged = { ...props, ...options }

    const text = new fabric.IText(merged.text || '文本', {
      left: merged.left ?? canvasWidth / 2,
      top: merged.top ?? canvasHeight / 2,
      originX: 'center',
      originY: 'center',
      fontSize: merged.fontSize || 20,
      fontFamily: merged.fontFamily || 'Arial',
      fontWeight: merged.fontWeight || 'normal',
      fontStyle: merged.fontStyle as 'normal' | 'italic' | 'oblique' || 'normal',
      fill: merged.fill || 'black',
      opacity: merged.opacity ?? 1,
      angle: merged.angle || 0,
      visible: merged.visible ?? true,
    }) as FabricTextWithId

    text.elementId = merged.id || generateId()
    return text
  }

  read(fabricObject: fabric.Object): Partial<TextElementProps> {
    const obj = fabricObject as fabric.IText
    const objWithId = fabricObject as FabricTextWithId
    return {
      id: objWithId.elementId,
      type: 'text',
      left: obj.left || 0,
      top: obj.top || 0,
      width: (obj.width || 0) * (obj.scaleX || 1),
      height: (obj.height || 0) * (obj.scaleY || 1),
      angle: obj.angle || 0,
      opacity: obj.opacity ?? 1,
      fill: obj.fill as string || 'black',
      stroke: obj.stroke as string || '',
      strokeWidth: obj.strokeWidth || 0,
      visible: obj.visible ?? true,
      text: obj.text || '',
      fontSize: obj.fontSize || 20,
      fontFamily: obj.fontFamily || 'Arial',
      fontWeight: obj.fontWeight?.toString() || 'normal',
      fontStyle: obj.fontStyle || 'normal',
      textAlign: obj.textAlign || 'left',
    }
  }

  apply(fabricObject: fabric.Object, props: Partial<TextElementProps>): void {
    const obj = fabricObject as fabric.IText

    if (props.text !== undefined) obj.set('text', props.text)
    if (props.fontSize !== undefined) obj.set('fontSize', props.fontSize)
    if (props.fontFamily !== undefined) obj.set('fontFamily', props.fontFamily)
    if (props.fontWeight !== undefined) obj.set('fontWeight', props.fontWeight)
    if (props.fontStyle !== undefined) obj.set('fontStyle', props.fontStyle)
    if (props.textAlign !== undefined) obj.set('textAlign', props.textAlign)
    if (props.fill !== undefined) obj.set('fill', props.fill)
    if (props.opacity !== undefined) obj.set('opacity', props.opacity)
    if (props.left !== undefined) obj.set('left', props.left)
    if (props.top !== undefined) obj.set('top', props.top)
    if (props.angle !== undefined) obj.set('angle', props.angle)
    if (props.visible !== undefined) obj.set('visible', props.visible)

    obj.setCoords()
  }

  getDefaultProps(): Partial<TextElementProps> {
    return {
      type: 'text',
      text: '文本',
      fontSize: 20,
      fontFamily: 'Arial',
      fontWeight: 'normal',
      fontStyle: 'normal',
      textAlign: 'left',
      fill: 'black',
      stroke: '',
      strokeWidth: 0,
      opacity: 1,
      left: 0,
      top: 0,
      width: 0,
      height: 0,
      angle: 0,
      visible: true,
    }
  }
}
