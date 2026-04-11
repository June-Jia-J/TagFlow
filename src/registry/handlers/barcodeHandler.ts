/**
 * Barcode Element Handler
 */

import * as fabric from 'fabric'
import JsBarcode from 'jsbarcode'
import type { ElementHandler } from '../types'
import type { BarcodeElementModel, ElementPatch } from '@/domain/types'
import { ElementType } from '@/domain/types'

export const barcodeHandler: ElementHandler<BarcodeElementModel> = {
    type: ElementType.BARCODE,

    getDefaultData(canvasWidth: number, canvasHeight: number) {
        return {
            left: canvasWidth / 2,
            top: canvasHeight / 2,
            width: 120,
            height: 60,
            angle: 0,
            opacity: 1,
            value: '123456',
            format: 'CODE128',
            displayValue: true,
        }
    },

    async createFabricObject(data: BarcodeElementModel): Promise<fabric.Object> {
        const img = document.createElement('img')

        JsBarcode(img, data.value, {
            format: data.format,
            width: 2,
            height: 40,
            displayValue: data.displayValue,
        })

        const src = img.src
        const fabricImg = await fabric.Image.fromURL(src)

        fabricImg.set({
            left: data.left,
            top: data.top,
            angle: data.angle,
            opacity: data.opacity,
            originX: 'center',
            originY: 'center',
        })

        return fabricImg
    },

    extractFromFabricObject(obj: fabric.Object): Omit<BarcodeElementModel, 'id' | 'type'> {
        return {
            left: obj.left ?? 0,
            top: obj.top ?? 0,
            width: (obj.width ?? 0) * (obj.scaleX ?? 1),
            height: (obj.height ?? 0) * (obj.scaleY ?? 1),
            angle: obj.angle ?? 0,
            opacity: obj.opacity ?? 1,
            value: (obj as unknown as { barcodeValue?: string }).barcodeValue ?? '123456',
            format: 'CODE128',
            displayValue: true,
        }
    },

    applyPatch(obj: fabric.Object, patch: ElementPatch): void {
        if (patch.left !== undefined) obj.set('left', patch.left)
        if (patch.top !== undefined) obj.set('top', patch.top)
        if (patch.angle !== undefined) obj.set('angle', patch.angle)
        if (patch.opacity !== undefined) obj.set('opacity', patch.opacity)
    },

    canHandle(obj: fabric.Object): boolean {
        // Barcode is stored as image with custom property
        return obj.type === 'image' && !!(obj as unknown as { isBarcode?: boolean }).isBarcode
    },
}
