/**
 * Image Element Handler
 */

import * as fabric from 'fabric'
import type { ElementHandler } from '../types'
import type { ImageElementModel, ElementPatch } from '@/domain/types'
import { ElementType } from '@/domain/types'

export const imageHandler: ElementHandler<ImageElementModel> = {
    type: ElementType.IMAGE,

    getDefaultData(canvasWidth: number, canvasHeight: number) {
        return {
            left: canvasWidth / 2,
            top: canvasHeight / 2,
            width: 100,
            height: 100,
            angle: 0,
            opacity: 1,
            src: '',
        }
    },

    async createFabricObject(data: ImageElementModel): Promise<fabric.Object> {
        const img = await fabric.Image.fromURL(data.src)
        img.set({
            left: data.left,
            top: data.top,
            angle: data.angle,
            opacity: data.opacity,
            originX: 'center',
            originY: 'center',
        })

        // Scale to fit if larger than default
        if (img.width && img.width > 100) {
            img.scaleToWidth(100)
        }

        return img
    },

    extractFromFabricObject(obj: fabric.Object): Omit<ImageElementModel, 'id' | 'type'> {
        const imgObj = obj as fabric.Image
        return {
            left: obj.left ?? 0,
            top: obj.top ?? 0,
            width: (imgObj.width ?? 0) * (obj.scaleX ?? 1),
            height: (imgObj.height ?? 0) * (obj.scaleY ?? 1),
            angle: obj.angle ?? 0,
            opacity: obj.opacity ?? 1,
            src: imgObj.getSrc() ?? '',
        }
    },

    applyPatch(obj: fabric.Object, patch: ElementPatch): void {
        if (patch.left !== undefined) obj.set('left', patch.left)
        if (patch.top !== undefined) obj.set('top', patch.top)
        if (patch.angle !== undefined) obj.set('angle', patch.angle)
        if (patch.opacity !== undefined) obj.set('opacity', patch.opacity)
    },

    canHandle(obj: fabric.Object): boolean {
        return obj.type === 'image'
    },
}
