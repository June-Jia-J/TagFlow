/**
 * Circle Element Handler
 */

import * as fabric from 'fabric'
import type { ElementHandler } from '../types'
import type { CircleElementModel, ElementPatch } from '@/domain/types'
import { ElementType } from '@/domain/types'

export const circleHandler: ElementHandler<CircleElementModel> = {
    type: ElementType.CIRCLE,

    getDefaultData(canvasWidth: number, canvasHeight: number) {
        return {
            left: canvasWidth / 2,
            top: canvasHeight / 2,
            width: 60,
            height: 60,
            radius: 30,
            angle: 0,
            opacity: 1,
            fill: 'transparent',
            stroke: '#000000',
            strokeWidth: 2,
        }
    },

    createFabricObject(data: CircleElementModel): fabric.Object {
        return new fabric.Circle({
            left: data.left,
            top: data.top,
            radius: data.radius,
            angle: data.angle,
            opacity: data.opacity,
            fill: data.fill,
            stroke: data.stroke,
            strokeWidth: data.strokeWidth,
            originX: 'center',
            originY: 'center',
        })
    },

    extractFromFabricObject(obj: fabric.Object): Omit<CircleElementModel, 'id' | 'type'> {
        const circleObj = obj as fabric.Circle
        const radius = circleObj.radius ?? 30
        return {
            left: obj.left ?? 0,
            top: obj.top ?? 0,
            width: radius * 2 * (obj.scaleX ?? 1),
            height: radius * 2 * (obj.scaleY ?? 1),
            radius: radius * (obj.scaleX ?? 1),
            angle: obj.angle ?? 0,
            opacity: obj.opacity ?? 1,
            fill: (obj.fill as string) ?? 'transparent',
            stroke: (obj.stroke as string) ?? '#000000',
            strokeWidth: obj.strokeWidth ?? 2,
        }
    },

    applyPatch(obj: fabric.Object, patch: ElementPatch): void {
        if (patch.left !== undefined) obj.set('left', patch.left)
        if (patch.top !== undefined) obj.set('top', patch.top)
        if (patch.angle !== undefined) obj.set('angle', patch.angle)
        if (patch.opacity !== undefined) obj.set('opacity', patch.opacity)
        if ('fill' in patch && patch.fill !== undefined) obj.set('fill', patch.fill)
        if ('stroke' in patch && patch.stroke !== undefined) obj.set('stroke', patch.stroke)
        if ('strokeWidth' in patch && patch.strokeWidth !== undefined) obj.set('strokeWidth', patch.strokeWidth)
    },

    canHandle(obj: fabric.Object): boolean {
        return obj.type === 'circle'
    },
}
