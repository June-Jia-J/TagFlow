import { create } from 'zustand'

export interface CanvasConfig {
    width: number // mm
    height: number // mm
    dpi: number // default 203 (8 px/mm)
}

export interface ElementProps {
    id?: string
    type: string
    left: number
    top: number
    width: number
    height: number
    angle: number
    opacity: number
    text?: string
    fontSize?: number
    fontFamily?: string
    fill?: string
    stroke?: string
    strokeWidth?: number
}

interface AppState {
    canvasConfig: CanvasConfig
    selectedElementId: string | null
    selectedObject: ElementProps | null

    // Actions
    setCanvasSize: (width: number, height: number) => void
    setSelectedElement: (id: string | null, props?: ElementProps | null) => void
    updateSelectedObject: (props: Partial<ElementProps>) => void
}

const DEFAULT_CONFIG: CanvasConfig = {
    width: 40,
    height: 30,
    dpi: 8,
}

export const useStore = create<AppState>((set) => ({
    canvasConfig: DEFAULT_CONFIG,
    selectedElementId: null,
    selectedObject: null,

    setCanvasSize: (width, height) =>
        set((state) => ({
            canvasConfig: { ...state.canvasConfig, width, height }
        })),

    setSelectedElement: (id, props = null) =>
        set({ selectedElementId: id, selectedObject: props }),

    updateSelectedObject: (props) =>
        set((state) => ({
            selectedObject: state.selectedObject ? { ...state.selectedObject, ...props } : null
        })),
}))
