/**
 * Text Element Handler
 */

import * as fabric from 'fabric'
import type { ElementHandler } from '../types'
import type { TextElementModel, ElementPatch } from '@/domain/types'
import { ElementType } from '@/domain/types'

export const textHandler: ElementHandler<TextElementModel> = {
    type: ElementType.TEXT,

    getDefaultData(canvasWidth: number, canvasHeight: number) {
        return {
            left: canvasWidth / 2,
            top: canvasHeight / 2,
            width: 100,
            height: 30,
            angle: 0,
            opacity: 1,
            text: '文本',
            fontSize: 20,
            fontFamily: 'Arial',
            fill: '#000000',
        }
    },

    createFabricObject(data: TextElementModel): fabric.Object {
        return new fabric.IText(data.text, {
            left: data.left,
            top: data.top,
            width: data.width,
            height: data.height,
            angle: data.angle,
            opacity: data.opacity,
            fontSize: data.fontSize,
            fontFamily: data.fontFamily,
            fill: data.fill,
            originX: 'center',
            originY: 'center',
        })
    },

    extractFromFabricObject(obj: fabric.Object): Omit<TextElementModel, 'id' | 'type'> {
        const textObj = obj as fabric.IText
        return {
            left: obj.left ?? 0,
            top: obj.top ?? 0,
            width: (obj.width ?? 0) * (obj.scaleX ?? 1),
            height: (obj.height ?? 0) * (obj.scaleY ?? 1),
            angle: obj.angle ?? 0,
            opacity: obj.opacity ?? 1,
            text: textObj.text ?? '',
            fontSize: textObj.fontSize ?? 20,
            fontFamily: textObj.fontFamily ?? 'Arial',
            fill: (obj.fill as string) ?? '#000000',
        }
    },

    applyPatch(obj: fabric.Object, patch: ElementPatch): void {
        const textObj = obj as fabric.IText

        if (patch.left !== undefined) obj.set('left', patch.left)
        if (patch.top !== undefined) obj.set('top', patch.top)
        if (patch.angle !== undefined) obj.set('angle', patch.angle)
        if (patch.opacity !== undefined) obj.set('opacity', patch.opacity)
        if ('text' in patch && patch.text !== undefined) textObj.set('text', patch.text)
        if ('fontSize' in patch && patch.fontSize !== undefined) textObj.set('fontSize', patch.fontSize)
        if ('fontFamily' in patch && patch.fontFamily !== undefined) textObj.set('fontFamily', patch.fontFamily)
        if ('fill' in patch && patch.fill !== undefined) obj.set('fill', patch.fill)
    },

    canHandle(obj: fabric.Object): boolean {
        return obj.type === 'i-text'
    },
}
