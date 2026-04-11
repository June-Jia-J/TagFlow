/**
 * Editor Service
 * Central service for managing the canvas and elements
 * UI components interact with Fabric only through this service
 */

import * as fabric from 'fabric'
import type {
    CanvasConfig,
    ElementModel,
    ElementCreateData,
    ElementPatch,
    ElementTypeValue,
    AlignmentTypeValue,
} from '@/domain/types'
import { AlignmentType } from '@/domain/types'
import { calculateCanvasSize } from '@/utils/unitConversion'
import {
    createFabricObject,
    extractFromFabricObject,
    applyPatchToFabricObject,
    getDefaultData,
} from '@/registry'

// Event callbacks type
type SelectionCallback = (id: string | null, element: ElementModel | null) => void
type ElementModifiedCallback = (id: string, element: ElementModel) => void

// Custom event types for Fabric events
interface FabricSelectionEvent {
    selected?: fabric.Object[]
    deselected?: fabric.Object[]
    e?: Event
}

interface FabricObjectEvent {
    target: fabric.Object | undefined
    e?: Event
}

export class EditorService {
    private canvas: fabric.Canvas | null = null
    private config: CanvasConfig
    private onSelectionChange: SelectionCallback | null = null
    private onElementModified: ElementModifiedCallback | null = null

    constructor(config: CanvasConfig) {
        this.config = config
    }

    /**
     * Initialize the canvas
     */
    initialize(canvasElement: HTMLCanvasElement): void {
        const size = calculateCanvasSize(this.config)

        this.canvas = new fabric.Canvas(canvasElement, {
            width: size.widthPx,
            height: size.heightPx,
            backgroundColor: '#ffffff',
            selection: true,
            preserveObjectStacking: true,
        })

        this.setupEventListeners()
    }

    /**
     * Set up canvas event listeners
     */
    private setupEventListeners(): void {
        if (!this.canvas) return

        // Selection events
        this.canvas.on('selection:created', (e: unknown) => this.handleSelection(e as FabricSelectionEvent))
        this.canvas.on('selection:updated', (e: unknown) => this.handleSelection(e as FabricSelectionEvent))
        this.canvas.on('selection:cleared', () => {
            this.onSelectionChange?.(null, null)
        })

        // Modification events
        this.canvas.on('object:modified', (e: unknown) => this.handleObjectModified(e as FabricObjectEvent))
        this.canvas.on('object:moving', (e: unknown) => this.handleObjectMoving(e as FabricObjectEvent))
        this.canvas.on('object:scaling', (e: unknown) => this.handleObjectScaling(e as FabricObjectEvent))
        this.canvas.on('object:rotating', (e: unknown) => this.handleObjectRotating(e as FabricObjectEvent))
    }

    /**
     * Handle selection change
     */
    private handleSelection(e: FabricSelectionEvent): void {
        if (!this.canvas) return

        const activeObj = e.selected?.[0] || this.canvas.getActiveObject()
        if (activeObj) {
            const id = this.getElementId(activeObj)
            const element = extractFromFabricObject(activeObj, id)
            if (element) {
                this.onSelectionChange?.(id, element)
            }
        }
    }

    /**
     * Handle object modified
     */
    private handleObjectModified(e: FabricObjectEvent): void {
        const obj = e.target
        if (!obj) return

        const id = this.getElementId(obj)
        const element = extractFromFabricObject(obj, id)
        if (element) {
            this.onElementModified?.(id, element)
        }
    }

    /**
     * Handle object moving (real-time updates)
     */
    private handleObjectMoving(e: FabricObjectEvent): void {
        const obj = e.target
        if (!obj) return

        const id = this.getElementId(obj)
        const element = extractFromFabricObject(obj, id)
        if (element) {
            this.onElementModified?.(id, element)
        }
    }

    /**
     * Handle object scaling (real-time updates)
     */
    private handleObjectScaling(e: FabricObjectEvent): void {
        const obj = e.target
        if (!obj) return

        const id = this.getElementId(obj)
        const element = extractFromFabricObject(obj, id)
        if (element) {
            this.onElementModified?.(id, element)
        }
    }

    /**
     * Handle object rotating (real-time updates)
     */
    private handleObjectRotating(e: FabricObjectEvent): void {
        const obj = e.target
        if (!obj) return

        const id = this.getElementId(obj)
        const element = extractFromFabricObject(obj, id)
        if (element) {
            this.onElementModified?.(id, element)
        }
    }

    /**
     * Get element ID from Fabric object
     */
    private getElementId(obj: fabric.Object): string {
        const id = (obj as unknown as { elementId?: string }).elementId
        if (!id) {
            // Generate new ID if not exists
            const newId = crypto.randomUUID()
            ;(obj as unknown as { elementId: string }).elementId = newId
            return newId
        }
        return id
    }

    /**
     * Set selection change callback
     */
    onSelection(callback: SelectionCallback): void {
        this.onSelectionChange = callback
    }

    /**
     * Set element modified callback
     */
    onModified(callback: ElementModifiedCallback): void {
        this.onElementModified = callback
    }

    /**
     * Set canvas size
     */
    setCanvasSize(widthMm: number, heightMm: number): void {
        this.config.widthMm = widthMm
        this.config.heightMm = heightMm

        if (this.canvas) {
            const size = calculateCanvasSize(this.config)
            this.canvas.setDimensions({ width: size.widthPx, height: size.heightPx })
        }
    }

    /**
     * Get canvas config
     */
    getCanvasConfig(): CanvasConfig {
        return { ...this.config }
    }

    /**
     * Get canvas size in pixels
     */
    getCanvasSize(): { width: number; height: number } {
        if (!this.canvas) {
            return { width: 0, height: 0 }
        }
        return {
            width: this.canvas.width ?? 0,
            height: this.canvas.height ?? 0,
        }
    }

    /**
     * Add a new element
     */
    async addElement(type: ElementTypeValue, customData?: Partial<ElementCreateData>): Promise<string> {
        if (!this.canvas) {
            throw new Error('Canvas not initialized')
        }

        const size = this.getCanvasSize()
        const defaultData = getDefaultData(type, size.width, size.height)
        const id = crypto.randomUUID()

        const elementData: ElementModel = {
            ...defaultData,
            ...customData,
            id,
            type,
        } as ElementModel

        const fabricObj = await createFabricObject(elementData)
        this.canvas.add(fabricObj)
        this.canvas.setActiveObject(fabricObj)
        this.canvas.requestRenderAll()

        return id
    }

    /**
     * Add image element from file
     */
    async addImageFromFile(file: File): Promise<string> {
        return new Promise((resolve, reject) => {
            if (!this.canvas) {
                reject(new Error('Canvas not initialized'))
                return
            }

            const reader = new FileReader()
            reader.onload = async (f) => {
                const data = f.target?.result as string
                try {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    const id = await this.addElement('image' as ElementTypeValue, { src: data } as any)
                    resolve(id)
                } catch (err) {
                    reject(err)
                }
            }
            reader.onerror = reject
            reader.readAsDataURL(file)
        })
    }

    /**
     * Apply patch to element
     */
    applyPatch(id: string, patch: ElementPatch): void {
        if (!this.canvas) return

        const obj = this.findObjectById(id)
        if (!obj) return

        applyPatchToFabricObject(obj, patch)
        obj.setCoords()
        this.canvas.requestRenderAll()
    }

    /**
     * Find Fabric object by element ID
     */
    private findObjectById(id: string): fabric.Object | undefined {
        if (!this.canvas) return undefined

        return this.canvas.getObjects().find((obj) => {
            return (obj as unknown as { elementId?: string }).elementId === id
        })
    }

    /**
     * Align element
     */
    align(id: string, alignment: AlignmentTypeValue): void {
        if (!this.canvas) return

        const obj = this.findObjectById(id)
        if (!obj) return

        switch (alignment) {
            case AlignmentType.CENTER_HORIZONTAL:
                this.canvas.centerObjectH(obj)
                break
            case AlignmentType.CENTER_VERTICAL:
                this.canvas.centerObjectV(obj)
                break
        }

        obj.setCoords()
        this.canvas.requestRenderAll()

        // Notify modification
        const element = extractFromFabricObject(obj, id)
        if (element) {
            this.onElementModified?.(id, element)
        }
    }

    /**
     * Get the Fabric canvas instance (for export purposes only)
     */
    getCanvas(): fabric.Canvas | null {
        return this.canvas
    }

    /**
     * Dispose the service
     */
    dispose(): void {
        if (this.canvas) {
            this.canvas.dispose()
            this.canvas = null
        }
    }
}

// Singleton instance
let editorServiceInstance: EditorService | null = null

/**
 * Get or create editor service instance
 */
export function getEditorService(config?: CanvasConfig): EditorService {
    if (!editorServiceInstance && config) {
        editorServiceInstance = new EditorService(config)
    }
    if (!editorServiceInstance) {
        throw new Error('EditorService not initialized')
    }
    return editorServiceInstance
}

/**
 * Reset editor service (for testing)
 */
export function resetEditorService(): void {
    editorServiceInstance?.dispose()
    editorServiceInstance = null
}
