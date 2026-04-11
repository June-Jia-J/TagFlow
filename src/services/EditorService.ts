import * as fabric from 'fabric'
import type { CanvasConfig, CanvasDimensions, ElementModel, PartialElementProps, ElementType } from '@/core/types'
import { calculateCanvasDimensions } from '@/core/types'
import { elementRegistry } from '@/core/elements'
import { generateId } from '@/core/utils'

export interface EditorEvents {
  'selection:changed': { elementId: string | null; element: Partial<ElementModel> | null }
  'canvas:resized': { dimensions: CanvasDimensions }
  'element:added': { elementId: string }
  'element:updated': { elementId: string; props: PartialElementProps }
  'element:deleted': { elementId: string }
}

type EventCallback<T = unknown> = (data: T) => void

interface FabricObjectWithMetadata extends fabric.Object {
  elementId?: string
  qrValue?: string
  barcodeValue?: string
  barcodeFormat?: string
  imageSrc?: string
}

export class EditorService {
  private canvas: fabric.Canvas | null = null
  private canvasConfig: CanvasConfig
  private eventListeners: Map<string, Set<EventCallback>> = new Map()

  constructor(config?: Partial<CanvasConfig>) {
    this.canvasConfig = {
      width: config?.width ?? 40,
      height: config?.height ?? 30,
      dpi: config?.dpi ?? 8,
    }
  }

  initializeCanvas(canvasEl: HTMLCanvasElement): fabric.Canvas {
    const dimensions = calculateCanvasDimensions(this.canvasConfig)

    this.canvas = new fabric.Canvas(canvasEl, {
      width: dimensions.widthPx,
      height: dimensions.heightPx,
      backgroundColor: '#ffffff',
      selection: true,
      preserveObjectStacking: true,
    })

    this.setupEventListeners()
    return this.canvas
  }

  private setupEventListeners(): void {
    if (!this.canvas) return

    const handleSelection = () => {
      const active = this.canvas?.getActiveObject()
      if (active) {
        const elementId = this.getElementId(active)
        const props = this.readElement(active)
        this.emit('selection:changed', { elementId, element: props })
      } else {
        this.emit('selection:changed', { elementId: null, element: null })
      }
    }

    this.canvas.on('selection:created', handleSelection)
    this.canvas.on('selection:updated', handleSelection)
    this.canvas.on('selection:cleared', () => {
      this.emit('selection:changed', { elementId: null, element: null })
    })

    this.canvas.on('object:modified', (e) => {
      const active = e.target
      if (active) {
        const elementId = this.getElementId(active)
        const props = this.readElement(active)
        this.emit('element:updated', { elementId, props })
      }
    })
  }

  private getElementId(obj: fabric.Object): string {
    const objWithMeta = obj as FabricObjectWithMetadata
    if (!objWithMeta.elementId) {
      objWithMeta.elementId = generateId()
    }
    return objWithMeta.elementId
  }

  getCanvasDimensions(): CanvasDimensions {
    return calculateCanvasDimensions(this.canvasConfig)
  }

  getCanvasConfig(): CanvasConfig {
    return { ...this.canvasConfig }
  }

  setCanvasSize(width: number, height: number): void {
    this.canvasConfig.width = width
    this.canvasConfig.height = height

    if (this.canvas) {
      const dimensions = calculateCanvasDimensions(this.canvasConfig)
      this.canvas.setDimensions({ width: dimensions.widthPx, height: dimensions.heightPx })
      this.emit('canvas:resized', { dimensions })
    }
  }

  async addElement(elementType: ElementType, options?: PartialElementProps): Promise<string> {
    if (!this.canvas) throw new Error('Canvas not initialized')

    const adapter = elementRegistry.get(elementType)
    if (!adapter) throw new Error(`Unknown element type: ${elementType}`)

    const dimensions = this.getCanvasDimensions()
    const fabricObject = await adapter.create(options || {}, dimensions.widthPx, dimensions.heightPx)

    this.canvas.add(fabricObject)
    this.canvas.setActiveObject(fabricObject)
    this.canvas.requestRenderAll()

    const elementId = this.getElementId(fabricObject)
    this.emit('element:added', { elementId })

    return elementId
  }

  updateElement(elementId: string, props: PartialElementProps): void {
    if (!this.canvas) return

    const fabricObject = this.findObjectById(elementId)
    if (!fabricObject) return

    const elementType = this.detectElementType(fabricObject)
    const adapter = elementRegistry.get(elementType)

    if (adapter) {
      adapter.apply(fabricObject, props)
      this.canvas.requestRenderAll()
      this.emit('element:updated', { elementId, props })
    }
  }

  deleteElement(elementId: string): void {
    if (!this.canvas) return

    const fabricObject = this.findObjectById(elementId)
    if (fabricObject) {
      this.canvas.remove(fabricObject)
      this.canvas.requestRenderAll()
      this.emit('element:deleted', { elementId })
    }
  }

  alignElement(elementId: string, alignment: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom'): void {
    if (!this.canvas) return

    const fabricObject = this.findObjectById(elementId)
    if (!fabricObject) return

    switch (alignment) {
      case 'left':
        fabricObject.set({ left: 0 })
        break
      case 'center':
        this.canvas.centerObjectH(fabricObject)
        break
      case 'right':
        fabricObject.set({ left: this.canvas.width! - (fabricObject.width! * fabricObject.scaleX!) / 2 })
        break
      case 'top':
        fabricObject.set({ top: 0 })
        break
      case 'middle':
        this.canvas.centerObjectV(fabricObject)
        break
      case 'bottom':
        fabricObject.set({ top: this.canvas.height! - (fabricObject.height! * fabricObject.scaleY!) / 2 })
        break
    }

    fabricObject.setCoords()
    this.canvas.requestRenderAll()

    const props = this.readElement(fabricObject)
    this.emit('element:updated', { elementId, props })
  }

  selectElement(elementId: string | null): void {
    if (!this.canvas) return

    if (elementId === null) {
      this.canvas.discardActiveObject()
      this.canvas.requestRenderAll()
      this.emit('selection:changed', { elementId: null, element: null })
    } else {
      const fabricObject = this.findObjectById(elementId)
      if (fabricObject) {
        this.canvas.setActiveObject(fabricObject)
        this.canvas.requestRenderAll()
        const props = this.readElement(fabricObject)
        this.emit('selection:changed', { elementId, element: props })
      }
    }
  }

  getSelectedElementId(): string | null {
    if (!this.canvas) return null
    const active = this.canvas.getActiveObject()
    return active ? this.getElementId(active) : null
  }

  readElement(fabricObject: fabric.Object): Partial<ElementModel> {
    const elementType = this.detectElementType(fabricObject)
    const adapter = elementRegistry.get(elementType)

    if (adapter) {
      return adapter.read(fabricObject) as Partial<ElementModel>
    }

    return {
      id: this.getElementId(fabricObject),
      type: elementType,
      left: fabricObject.left || 0,
      top: fabricObject.top || 0,
      width: (fabricObject.width || 0) * (fabricObject.scaleX || 1),
      height: (fabricObject.height || 0) * (fabricObject.scaleY || 1),
      angle: fabricObject.angle || 0,
      opacity: fabricObject.opacity ?? 1,
      visible: fabricObject.visible ?? true,
      fill: fabricObject.fill as string || '',
      stroke: fabricObject.stroke as string || '',
      strokeWidth: fabricObject.strokeWidth || 0,
    }
  }

  private detectElementType(obj: fabric.Object): ElementType {
    const fabricType = obj.type
    const objWithMeta = obj as FabricObjectWithMetadata

    if (fabricType === 'i-text' || fabricType === 'text' || fabricType === 'textbox') {
      return 'text'
    }

    if (objWithMeta.qrValue) {
      return 'qrcode'
    }

    if (objWithMeta.barcodeValue) {
      return 'barcode'
    }

    if (objWithMeta.imageSrc || fabricType === 'image') {
      return 'image'
    }

    if (fabricType === 'rect') {
      return 'rect'
    }

    if (fabricType === 'circle') {
      return 'circle'
    }

    return 'rect'
  }

  private findObjectById(id: string): fabric.Object | null {
    if (!this.canvas) return null

    const objects = this.canvas.getObjects()
    return objects.find((obj) => (obj as FabricObjectWithMetadata).elementId === id) || null
  }

  exportToBMP(filename: string = 'tagflow-label.bmp'): void {
    if (!this.canvas) return

    this.canvas.discardActiveObject()
    this.canvas.requestRenderAll()

    const originalBg = this.canvas.backgroundColor
    this.canvas.backgroundColor = '#ffffff'
    this.canvas.renderAll()

    const tempCanvas = document.createElement('canvas')
    tempCanvas.width = this.canvas.width!
    tempCanvas.height = this.canvas.height!
    const ctx = tempCanvas.getContext('2d')
    if (!ctx) return

    const fabricCanvasEl = this.canvas.toCanvasElement(1.0)
    ctx.drawImage(fabricCanvasEl, 0, 0)

    const imageData = ctx.getImageData(0, 0, tempCanvas.width, tempCanvas.height)
    const blob = this.encode1BitBMP(imageData)

    this.canvas.backgroundColor = originalBg
    this.canvas.requestRenderAll()

    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  private encode1BitBMP(data: ImageData): Blob {
    const width = data.width
    const height = data.height
    const rowWidthBytes = Math.ceil(width / 32) * 4
    const fileSize = 62 + rowWidthBytes * height

    const buffer = new ArrayBuffer(fileSize)
    const view = new DataView(buffer)

    view.setUint16(0, 0x4d42, true)
    view.setUint32(2, fileSize, true)
    view.setUint32(6, 0, true)
    view.setUint32(10, 62, true)

    view.setUint32(14, 40, true)
    view.setInt32(18, width, true)
    view.setInt32(22, height, true)
    view.setUint16(26, 1, true)
    view.setUint16(28, 1, true)
    view.setUint32(30, 0, true)
    view.setUint32(34, 0, true)
    view.setInt32(38, 0, true)
    view.setInt32(42, 0, true)
    view.setUint32(46, 0, true)
    view.setUint32(50, 0, true)

    view.setUint32(54, 0x00000000, true)
    view.setUint32(58, 0x00ffffff, true)

    const pixels = data.data
    let offset = 62

    for (let y = height - 1; y >= 0; y--) {
      let rowBytes = 0
      let currentByte = 0
      let bitOffset = 0

      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4
        const brightness = 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2]

        if (brightness > 128) {
          currentByte |= 1 << (7 - bitOffset)
        }

        bitOffset++
        if (bitOffset === 8) {
          view.setUint8(offset++, currentByte)
          rowBytes++
          bitOffset = 0
          currentByte = 0
        }
      }

      if (bitOffset > 0) {
        view.setUint8(offset++, currentByte)
        rowBytes++
      }

      while (rowBytes % 4 !== 0) {
        view.setUint8(offset++, 0)
        rowBytes++
      }
    }

    return new Blob([buffer], { type: 'image/bmp' })
  }

  on<K extends keyof EditorEvents>(event: K, callback: EventCallback<EditorEvents[K]>): () => void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, new Set())
    }
    this.eventListeners.get(event)!.add(callback as EventCallback)

    return () => {
      this.eventListeners.get(event)?.delete(callback as EventCallback)
    }
  }

  private emit<K extends keyof EditorEvents>(event: K, data: EditorEvents[K]): void {
    const listeners = this.eventListeners.get(event)
    if (listeners) {
      listeners.forEach((callback) => callback(data))
    }
  }

  dispose(): void {
    if (this.canvas) {
      this.canvas.dispose()
      this.canvas = null
    }
    this.eventListeners.clear()
  }
}

export const editorService = new EditorService()
