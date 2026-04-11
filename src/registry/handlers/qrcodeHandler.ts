/**
 * QR Code Element Handler
 */

import * as fabric from 'fabric'
import QRCode from 'qrcode'
import type { ElementHandler } from '../types'
import type { QRCodeElementModel, ElementPatch } from '@/domain/types'
import { ElementType } from '@/domain/types'

export const qrcodeHandler: ElementHandler<QRCodeElementModel> = {
    type: ElementType.QRCODE,

    getDefaultData(canvasWidth: number, canvasHeight: number) {
        return {
            left: canvasWidth / 2,
            top: canvasHeight / 2,
            width: 100,
            height: 100,
            angle: 0,
            opacity: 1,
            value: 'https://example.com',
        }
    },

    async createFabricObject(data: QRCodeElementModel): Promise<fabric.Object> {
        const url = await QRCode.toDataURL(data.value, {
            width: 100,
            margin: 1,
        })

        const fabricImg = await fabric.Image.fromURL(url)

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

    extractFromFabricObject(obj: fabric.Object): Omit<QRCodeElementModel, 'id' | 'type'> {
        return {
            left: obj.left ?? 0,
            top: obj.top ?? 0,
            width: (obj.width ?? 0) * (obj.scaleX ?? 1),
            height: (obj.height ?? 0) * (obj.scaleY ?? 1),
            angle: obj.angle ?? 0,
            opacity: obj.opacity ?? 1,
            value: (obj as unknown as { qrValue?: string }).qrValue ?? 'https://example.com',
        }
    },

    applyPatch(obj: fabric.Object, patch: ElementPatch): void {
        if (patch.left !== undefined) obj.set('left', patch.left)
        if (patch.top !== undefined) obj.set('top', patch.top)
        if (patch.angle !== undefined) obj.set('angle', patch.angle)
        if (patch.opacity !== undefined) obj.set('opacity', patch.opacity)
    },

    canHandle(obj: fabric.Object): boolean {
        // QR Code is stored as image with custom property
        return obj.type === 'image' && !!(obj as unknown as { isQRCode?: boolean }).isQRCode
    },
}
