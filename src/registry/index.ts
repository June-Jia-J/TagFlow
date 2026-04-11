/**
 * Element Registry
 * Central registry for all element handlers
 */

import type { ElementHandler, GenericElementHandler } from './types'
import type { ElementTypeValue, ElementModel, ElementPatch } from '@/domain/types'
import { textHandler } from './handlers/textHandler'
import { rectHandler } from './handlers/rectHandler'
import { circleHandler } from './handlers/circleHandler'
import { imageHandler } from './handlers/imageHandler'
import { barcodeHandler } from './handlers/barcodeHandler'
import { qrcodeHandler } from './handlers/qrcodeHandler'
import * as fabric from 'fabric'

// Registry storage
const registry = new Map<ElementTypeValue, GenericElementHandler>()

/**
 * Register an element handler
 */
export function registerHandler(handler: GenericElementHandler): void {
    registry.set(handler.type, handler)
}

/**
 * Get handler for element type
 */
export function getHandler(type: ElementTypeValue): GenericElementHandler | undefined {
    return registry.get(type)
}

/**
 * Get handler that can handle a Fabric object
 */
export function getHandlerForFabricObject(obj: fabric.Object): GenericElementHandler | undefined {
    for (const handler of registry.values()) {
        if (handler.canHandle(obj)) {
            return handler
        }
    }
    return undefined
}

/**
 * Get default data for element type
 */
export function getDefaultData(
    type: ElementTypeValue,
    canvasWidth: number,
    canvasHeight: number
): Omit<ElementModel, 'id' | 'type'> {
    const handler = getHandler(type)
    if (!handler) {
        throw new Error(`No handler registered for type: ${type}`)
    }
    return handler.getDefaultData(canvasWidth, canvasHeight)
}

/**
 * Create a Fabric object from element data
 */
export async function createFabricObject(data: ElementModel): Promise<fabric.Object> {
    const handler = getHandler(data.type)
    if (!handler) {
        throw new Error(`No handler registered for type: ${data.type}`)
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const obj = await handler.createFabricObject(data as any)
    // Store element ID and type on the Fabric object
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ;(obj as unknown as { elementId: string }).elementId = data.id
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ;(obj as unknown as { elementType: ElementTypeValue }).elementType = data.type
    return obj
}

/**
 * Extract element data from Fabric object
 */
export function extractFromFabricObject(obj: fabric.Object, id: string): ElementModel | null {
    const handler = getHandlerForFabricObject(obj)
    if (!handler) {
        return null
    }
    const data = handler.extractFromFabricObject(obj)
    const type = (obj as unknown as { elementType?: ElementTypeValue }).elementType ?? handler.type
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return { ...data, id, type } as ElementModel
}

/**
 * Apply patch to Fabric object
 */
export function applyPatchToFabricObject(obj: fabric.Object, patch: ElementPatch): void {
    const handler = getHandlerForFabricObject(obj)
    if (!handler) {
        console.warn('No handler found for Fabric object')
        return
    }
    handler.applyPatch(obj, patch)
}

// Initialize default handlers
export function initializeRegistry(): void {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    registerHandler(textHandler as any)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    registerHandler(rectHandler as any)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    registerHandler(circleHandler as any)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    registerHandler(imageHandler as any)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    registerHandler(barcodeHandler as any)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    registerHandler(qrcodeHandler as any)
}

// Auto-initialize
initializeRegistry()

// Export handlers for direct access if needed
export { textHandler, rectHandler, circleHandler, imageHandler, barcodeHandler, qrcodeHandler }

// Export types
export type { ElementHandler, GenericElementHandler }
