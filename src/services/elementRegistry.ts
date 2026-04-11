import * as fabric from 'fabric'
import JsBarcode from 'jsbarcode'
import QRCode from 'qrcode'
import {
  ElementType,
  type ElementModel,
  type ElementPatch,
  type TextElementModel,
  type RectElementModel,
  type CircleElementModel,
  type ImageElementModel,
  type BarcodeElementModel,
  type QRCodeElementModel,
} from '@/types'

export interface ElementHandler<T extends ElementModel = ElementModel> {
  type: ElementType
  getDefaults: (canvasCenter: { x: number; y: number }) => Omit<T, 'id' | 'type'>
  createFabricObject: (model: T) => Promise<fabric.Object> | fabric.Object
  readFromFabric: (obj: fabric.Object) => Partial<T['geometry'] & T['style'] & (T extends { content: infer C } ? C : object)>
  applyPatchToFabric: (obj: fabric.Object, patch: ElementPatch) => void
}

const elementRegistry = new Map<ElementType, ElementHandler>()

export function registerElement<T extends ElementModel>(handler: ElementHandler<T>): void {
  elementRegistry.set(handler.type, handler as unknown as ElementHandler)
}

export function getElementHandler(type: ElementType): ElementHandler | undefined {
  return elementRegistry.get(type)
}

export function getAllElementTypes(): ElementType[] {
  return Array.from(elementRegistry.keys())
}

registerElement<TextElementModel>({
  type: ElementType.TEXT,
  getDefaults: (canvasCenter) => ({
    geometry: {
      left: canvasCenter.x,
      top: canvasCenter.y,
      width: 50,
      height: 24,
      angle: 0,
    },
    style: {
      opacity: 1,
      fill: '#000000',
    },
    content: {
      text: '文本',
      fontSize: 20,
      fontFamily: 'Arial',
    },
  }),
  createFabricObject: (model) => {
    return new fabric.IText(model.content.text, {
      left: model.geometry.left,
      top: model.geometry.top,
      angle: model.geometry.angle,
      opacity: model.style.opacity ?? 1,
      fill: model.style.fill ?? '#000000',
      fontSize: model.content.fontSize,
      fontFamily: model.content.fontFamily,
      originX: 'center',
      originY: 'center',
    })
  },
  readFromFabric: (obj) => {
    const textObj = obj as fabric.IText
    return {
      left: obj.left,
      top: obj.top,
      width: (obj.width ?? 0) * (obj.scaleX ?? 1),
      height: (obj.height ?? 0) * (obj.scaleY ?? 1),
      angle: obj.angle ?? 0,
      opacity: obj.opacity,
      fill: obj.fill as string,
      text: textObj.text,
      fontSize: textObj.fontSize,
      fontFamily: textObj.fontFamily,
    }
  },
  applyPatchToFabric: (obj, patch) => {
    const textObj = obj as fabric.IText
    if (patch.left !== undefined) obj.set('left', patch.left)
    if (patch.top !== undefined) obj.set('top', patch.top)
    if (patch.angle !== undefined) obj.set('angle', patch.angle)
    if (patch.opacity !== undefined) obj.set('opacity', patch.opacity)
    if (patch.fill !== undefined) obj.set('fill', patch.fill)
    if (patch.text !== undefined) textObj.set('text', patch.text)
    if (patch.fontSize !== undefined) textObj.set('fontSize', patch.fontSize)
  },
})

registerElement<RectElementModel>({
  type: ElementType.RECT,
  getDefaults: (canvasCenter) => ({
    geometry: {
      left: canvasCenter.x,
      top: canvasCenter.y,
      width: 50,
      height: 50,
      angle: 0,
    },
    style: {
      opacity: 1,
      fill: 'transparent',
      stroke: '#000000',
      strokeWidth: 2,
    },
  }),
  createFabricObject: (model) => {
    return new fabric.Rect({
      width: model.geometry.width,
      height: model.geometry.height,
      left: model.geometry.left,
      top: model.geometry.top,
      angle: model.geometry.angle,
      opacity: model.style.opacity ?? 1,
      fill: model.style.fill ?? 'transparent',
      stroke: model.style.stroke ?? '#000000',
      strokeWidth: model.style.strokeWidth ?? 2,
      originX: 'center',
      originY: 'center',
    })
  },
  readFromFabric: (obj) => {
    return {
      left: obj.left,
      top: obj.top,
      width: (obj.width ?? 0) * (obj.scaleX ?? 1),
      height: (obj.height ?? 0) * (obj.scaleY ?? 1),
      angle: obj.angle ?? 0,
      opacity: obj.opacity,
      fill: obj.fill as string,
      stroke: obj.stroke as string,
      strokeWidth: obj.strokeWidth,
    }
  },
  applyPatchToFabric: (obj, patch) => {
    if (patch.left !== undefined) obj.set('left', patch.left)
    if (patch.top !== undefined) obj.set('top', patch.top)
    if (patch.angle !== undefined) obj.set('angle', patch.angle)
    if (patch.opacity !== undefined) obj.set('opacity', patch.opacity)
    if (patch.fill !== undefined) obj.set('fill', patch.fill)
    if (patch.stroke !== undefined) obj.set('stroke', patch.stroke)
    if (patch.strokeWidth !== undefined) obj.set('strokeWidth', patch.strokeWidth)
  },
})

registerElement<CircleElementModel>({
  type: ElementType.CIRCLE,
  getDefaults: (canvasCenter) => ({
    geometry: {
      left: canvasCenter.x,
      top: canvasCenter.y,
      width: 60,
      height: 60,
      angle: 0,
    },
    style: {
      opacity: 1,
      fill: 'transparent',
      stroke: '#000000',
      strokeWidth: 2,
    },
  }),
  createFabricObject: (model) => {
    return new fabric.Circle({
      radius: model.geometry.width / 2,
      left: model.geometry.left,
      top: model.geometry.top,
      angle: model.geometry.angle,
      opacity: model.style.opacity ?? 1,
      fill: model.style.fill ?? 'transparent',
      stroke: model.style.stroke ?? '#000000',
      strokeWidth: model.style.strokeWidth ?? 2,
      originX: 'center',
      originY: 'center',
    })
  },
  readFromFabric: (obj) => {
    return {
      left: obj.left,
      top: obj.top,
      width: ((obj as fabric.Circle).radius ?? 0) * 2 * (obj.scaleX ?? 1),
      height: ((obj as fabric.Circle).radius ?? 0) * 2 * (obj.scaleY ?? 1),
      angle: obj.angle ?? 0,
      opacity: obj.opacity,
      fill: obj.fill as string,
      stroke: obj.stroke as string,
      strokeWidth: obj.strokeWidth,
    }
  },
  applyPatchToFabric: (obj, patch) => {
    if (patch.left !== undefined) obj.set('left', patch.left)
    if (patch.top !== undefined) obj.set('top', patch.top)
    if (patch.angle !== undefined) obj.set('angle', patch.angle)
    if (patch.opacity !== undefined) obj.set('opacity', patch.opacity)
    if (patch.fill !== undefined) obj.set('fill', patch.fill)
    if (patch.stroke !== undefined) obj.set('stroke', patch.stroke)
    if (patch.strokeWidth !== undefined) obj.set('strokeWidth', patch.strokeWidth)
  },
})

registerElement<ImageElementModel>({
  type: ElementType.IMAGE,
  getDefaults: (canvasCenter) => ({
    geometry: {
      left: canvasCenter.x,
      top: canvasCenter.y,
      width: 100,
      height: 100,
      angle: 0,
    },
    style: {
      opacity: 1,
    },
    content: {
      src: '',
    },
  }),
  createFabricObject: async (model) => {
    const img = await fabric.Image.fromURL(model.content.src)
    img.set({
      left: model.geometry.left,
      top: model.geometry.top,
      angle: model.geometry.angle,
      opacity: model.style.opacity ?? 1,
      originX: 'center',
      originY: 'center',
    })
    if ((img.width ?? 0) > 100) {
      img.scaleToWidth(100)
    }
    return img
  },
  readFromFabric: (obj) => {
    return {
      left: obj.left,
      top: obj.top,
      width: (obj.width ?? 0) * (obj.scaleX ?? 1),
      height: (obj.height ?? 0) * (obj.scaleY ?? 1),
      angle: obj.angle ?? 0,
      opacity: obj.opacity,
    }
  },
  applyPatchToFabric: (obj, patch) => {
    if (patch.left !== undefined) obj.set('left', patch.left)
    if (patch.top !== undefined) obj.set('top', patch.top)
    if (patch.angle !== undefined) obj.set('angle', patch.angle)
    if (patch.opacity !== undefined) obj.set('opacity', patch.opacity)
  },
})

registerElement<BarcodeElementModel>({
  type: ElementType.BARCODE,
  getDefaults: (canvasCenter) => ({
    geometry: {
      left: canvasCenter.x,
      top: canvasCenter.y,
      width: 100,
      height: 50,
      angle: 0,
    },
    style: {
      opacity: 1,
    },
    content: {
      value: '123456',
      format: 'CODE128',
    },
  }),
  createFabricObject: async (model) => {
    const img = document.createElement('img')
    JsBarcode(img, model.content.value, {
      format: model.content.format as unknown as string,
      width: 2,
      height: 40,
      displayValue: true,
    })
    const src = img.src
    const fImg = await fabric.Image.fromURL(src)
    fImg.set({
      left: model.geometry.left,
      top: model.geometry.top,
      angle: model.geometry.angle,
      opacity: model.style.opacity ?? 1,
      originX: 'center',
      originY: 'center',
    })
    return fImg
  },
  readFromFabric: (obj) => {
    return {
      left: obj.left,
      top: obj.top,
      width: (obj.width ?? 0) * (obj.scaleX ?? 1),
      height: (obj.height ?? 0) * (obj.scaleY ?? 1),
      angle: obj.angle ?? 0,
      opacity: obj.opacity,
    }
  },
  applyPatchToFabric: (obj, patch) => {
    if (patch.left !== undefined) obj.set('left', patch.left)
    if (patch.top !== undefined) obj.set('top', patch.top)
    if (patch.angle !== undefined) obj.set('angle', patch.angle)
    if (patch.opacity !== undefined) obj.set('opacity', patch.opacity)
  },
})

registerElement<QRCodeElementModel>({
  type: ElementType.QRCODE,
  getDefaults: (canvasCenter) => ({
    geometry: {
      left: canvasCenter.x,
      top: canvasCenter.y,
      width: 80,
      height: 80,
      angle: 0,
    },
    style: {
      opacity: 1,
    },
    content: {
      value: 'https://example.com',
    },
  }),
  createFabricObject: async (model) => {
    const url = await QRCode.toDataURL(model.content.value)
    const img = await fabric.Image.fromURL(url)
    img.set({
      left: model.geometry.left,
      top: model.geometry.top,
      angle: model.geometry.angle,
      opacity: model.style.opacity ?? 1,
      originX: 'center',
      originY: 'center',
    })
    return img
  },
  readFromFabric: (obj) => {
    return {
      left: obj.left,
      top: obj.top,
      width: (obj.width ?? 0) * (obj.scaleX ?? 1),
      height: (obj.height ?? 0) * (obj.scaleY ?? 1),
      angle: obj.angle ?? 0,
      opacity: obj.opacity,
    }
  },
  applyPatchToFabric: (obj, patch) => {
    if (patch.left !== undefined) obj.set('left', patch.left)
    if (patch.top !== undefined) obj.set('top', patch.top)
    if (patch.angle !== undefined) obj.set('angle', patch.angle)
    if (patch.opacity !== undefined) obj.set('opacity', patch.opacity)
  },
})

export function generateElementId(): string {
  return crypto.randomUUID()
}
