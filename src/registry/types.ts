/**
 * Element Registry Types
 * Plugin-based element management
 */

import type * as fabric from 'fabric'
import type {
    ElementModel,
    ElementPatch,
    ElementTypeValue,
} from '@/domain/types'

/**
 * Element handler interface - each element type implements this
 */
export interface ElementHandler<T extends ElementModel = ElementModel> {
    /** Element type identifier */
    type: ElementTypeValue

    /** Default values for creating new element */
    getDefaultData: (canvasWidth: number, canvasHeight: number) => Omit<T, 'id' | 'type'>

    /**
     * Create a Fabric object from element data
     * @returns Fabric object or Promise<Fabric object>
     */
    createFabricObject: (data: T) => fabric.Object | Promise<fabric.Object>

    /**
     * Extract element data from Fabric object
     */
    extractFromFabricObject: (obj: fabric.Object) => Omit<T, 'id' | 'type'>

    /**
     * Apply patch to existing Fabric object
     */
    applyPatch: (obj: fabric.Object, patch: ElementPatch) => void

    /**
     * Check if this handler can handle the given Fabric object
     */
    canHandle: (obj: fabric.Object) => boolean
}

/**
 * Generic element handler type for registry storage
 */
export type GenericElementHandler = ElementHandler<ElementModel>

/**
 * Factory function type for creating handlers
 */
export type ElementHandlerFactory = () => GenericElementHandler

/**
 * Registry entry
 */
export interface RegistryEntry {
    type: ElementTypeValue
    handler: GenericElementHandler
}
