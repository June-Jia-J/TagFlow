import * as fabric from 'fabric'
import type { ElementModel, ElementPatch, AlignType, ElementType } from '@/types'
import { getElementHandler, generateElementId } from './elementRegistry'

export type SelectionChangedCallback = (elementId: string | null, elementType?: ElementType) => void
export type ObjectModifiedCallback = (elementId: string, patch: ElementPatch) => void

interface FabricEvent {
  selected?: fabric.Object[]
  target?: fabric.Object
}

type FabricObjectWithId = fabric.Object & { id?: string }

export class CanvasAdapter {
  private canvas: fabric.Canvas | null = null
  private onSelectionChanged?: SelectionChangedCallback
  private onObjectModified?: ObjectModifiedCallback

  init(canvasElement: HTMLCanvasElement, width: number, height: number): void {
    this.canvas = new fabric.Canvas(canvasElement, {
      width,
      height,
      backgroundColor: '#ffffff',
      selection: true,
      preserveObjectStacking: true,
    })

    this.setupEventListeners()
  }

  destroy(): void {
    if (this.canvas) {
      this.canvas.dispose()
      this.canvas = null
    }
  }

  setDimensions(width: number, height: number): void {
    if (!this.canvas) return
    this.canvas.setDimensions({ width, height })
  }

  getCenter(): { x: number; y: number } {
    if (!this.canvas) return { x: 0, y: 0 }
    return {
      x: this.canvas.width! / 2,
      y: this.canvas.height! / 2,
    }
  }

  setSelectionChangedCallback(callback: SelectionChangedCallback): void {
    this.onSelectionChanged = callback
  }

  setObjectModifiedCallback(callback: ObjectModifiedCallback): void {
    this.onObjectModified = callback
  }

  private setupEventListeners(): void {
    if (!this.canvas) return

    const handleSelection = (e: FabricEvent) => {
      const active = e.selected?.[0] || this.canvas!.getActiveObject()
      if (active) {
        const activeWithId = active as FabricObjectWithId
        if (!activeWithId.id) {
          activeWithId.id = generateElementId()
        }
        this.onSelectionChanged?.(
          activeWithId.id,
          (active as fabric.Object & { type: ElementType }).type as ElementType
        )
      } else {
        this.onSelectionChanged?.(null)
      }
    }

    this.canvas.on('selection:created', handleSelection)
    this.canvas.on('selection:updated', handleSelection)
    this.canvas.on('selection:cleared', () => this.onSelectionChanged?.(null))

    this.canvas.on('object:modified', (e: FabricEvent) => {
      const active = e.target
      const activeWithId = active as FabricObjectWithId
      if (active && activeWithId.id) {
        const elementId = activeWithId.id
        const elementType = (active as fabric.Object & { type: ElementType }).type as ElementType
        const handler = getElementHandler(elementType)
        if (handler) {
          const patch = handler.readFromFabric(active)
          this.onObjectModified?.(elementId, patch as ElementPatch)
        }
      }
    })
  }

  async addElement(model: ElementModel): Promise<void> {
    if (!this.canvas) return

    const handler = getElementHandler(model.type)
    if (!handler) {
      throw new Error(`No handler registered for element type: ${model.type}`)
    }

    const fabricObject = await handler.createFabricObject(model)
    ;(fabricObject as FabricObjectWithId).id = model.id

    this.canvas.add(fabricObject)
    this.canvas.setActiveObject(fabricObject)
  }

  applyPatch(elementId: string, patch: ElementPatch): void {
    if (!this.canvas) return

    const fabricObject = this.findObjectById(elementId)
    if (!fabricObject) return

    const elementType = (fabricObject as fabric.Object & { type: ElementType }).type as ElementType
    const handler = getElementHandler(elementType)
    if (handler) {
      handler.applyPatchToFabric(fabricObject, patch)
      fabricObject.setCoords()
      this.canvas.requestRenderAll()
    }
  }

  align(elementId: string, alignType: AlignType): void {
    if (!this.canvas) return

    const fabricObject = this.findObjectById(elementId)
    if (!fabricObject) return

    switch (alignType) {
      case 'center-h':
        this.canvas.centerObjectH(fabricObject)
        break
      case 'center-v':
        this.canvas.centerObjectV(fabricObject)
        break
    }

    fabricObject.setCoords()
    this.canvas.requestRenderAll()

    const elementType = (fabricObject as fabric.Object & { type: ElementType }).type as ElementType
    const handler = getElementHandler(elementType)
    if (handler) {
      const patch = handler.readFromFabric(fabricObject)
      this.onObjectModified?.(elementId, patch as ElementPatch)
    }
  }

  getFabricCanvas(): fabric.Canvas | null {
    return this.canvas
  }

  private findObjectById(id: string): fabric.Object | null {
    if (!this.canvas) return null
    return this.canvas.getObjects().find((obj) => (obj as FabricObjectWithId).id === id) || null
  }
}
