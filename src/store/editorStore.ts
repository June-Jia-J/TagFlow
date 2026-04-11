/**
 * Editor Store
 * Zustand store for editor state management
 * Only stores domain data, no Fabric objects
 */

import { create } from 'zustand'
import type {
    CanvasConfig,
    ElementModel,
    ElementPatch,
} from '@/domain/types'
import { createDefaultCanvasConfig } from '@/utils/unitConversion'

// Store State Interface
interface EditorState {
    // Canvas configuration
    canvasConfig: CanvasConfig

    // Elements (domain models only)
    elements: ElementModel[]

    // Selection state
    selectedId: string | null
    selectedElement: ElementModel | null

    // Actions
    setCanvasSize: (widthMm: number, heightMm: number) => void
    setCanvasConfig: (config: CanvasConfig) => void

    // Element actions
    addElement: (element: ElementModel) => void
    updateElement: (id: string, patch: ElementPatch) => void
    removeElement: (id: string) => void

    // Selection actions
    setSelection: (id: string | null, element: ElementModel | null) => void
    clearSelection: () => void

    // Getters
    getElementById: (id: string) => ElementModel | undefined
}

// Create store
export const useEditorStore = create<EditorState>((set, get) => ({
    // Initial state
    canvasConfig: createDefaultCanvasConfig(),
    elements: [],
    selectedId: null,
    selectedElement: null,

    // Canvas actions
    setCanvasSize: (widthMm, heightMm) =>
        set((state) => ({
            canvasConfig: {
                ...state.canvasConfig,
                widthMm,
                heightMm,
            },
        })),

    setCanvasConfig: (config) =>
        set({
            canvasConfig: config,
        }),

    // Element actions
    addElement: (element) =>
        set((state) => ({
            elements: [...state.elements, element],
        })),

    updateElement: (id, patch) =>
        set((state) => ({
            elements: state.elements.map((el) =>
                el.id === id ? { ...el, ...patch } : el
            ),
            // Also update selected element if it's the one being updated
            selectedElement:
                state.selectedId === id && state.selectedElement
                    ? { ...state.selectedElement, ...patch }
                    : state.selectedElement,
        })),

    removeElement: (id) =>
        set((state) => ({
            elements: state.elements.filter((el) => el.id !== id),
            selectedId: state.selectedId === id ? null : state.selectedId,
            selectedElement: state.selectedId === id ? null : state.selectedElement,
        })),

    // Selection actions
    setSelection: (id, element) =>
        set({
            selectedId: id,
            selectedElement: element,
        }),

    clearSelection: () =>
        set({
            selectedId: null,
            selectedElement: null,
        }),

    // Getters
    getElementById: (id) => {
        return get().elements.find((el) => el.id === id)
    },
}))

// Selector hooks for better performance
export function useCanvasConfig() {
    return useEditorStore((state) => state.canvasConfig)
}

export function useSelectedElement() {
    return useEditorStore((state) => ({
        selectedId: state.selectedId,
        selectedElement: state.selectedElement,
    }))
}

export function useElements() {
    return useEditorStore((state) => state.elements)
}

// Action hooks
export function useCanvasActions() {
    return useEditorStore((state) => ({
        setCanvasSize: state.setCanvasSize,
        setCanvasConfig: state.setCanvasConfig,
    }))
}

export function useElementActions() {
    return useEditorStore((state) => ({
        addElement: state.addElement,
        updateElement: state.updateElement,
        removeElement: state.removeElement,
    }))
}

export function useSelectionActions() {
    return useEditorStore((state) => ({
        setSelection: state.setSelection,
        clearSelection: state.clearSelection,
    }))
}
