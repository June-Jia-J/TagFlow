import { create } from 'zustand'
import {
  ElementType,
  type EditorState,
  type ElementModel,
  type ElementPatch,
} from '@/types'
import { DEFAULT_CANVAS_CONFIG } from '@/utils/units'
import { getElementHandler, generateElementId } from '@/services/elementRegistry'
import type { CanvasAdapter } from '@/services/CanvasAdapter'

interface EditorActions {
  setCanvasAdapter: (adapter: CanvasAdapter) => void
  setCanvasSize: (width: number, height: number) => void
  addElement: (type: ElementType, contentProps?: Record<string, unknown>) => Promise<void>
  selectElement: (id: string | null) => void
  updateElement: (id: string, patch: ElementPatch) => void
  alignSelected: (alignType: 'center-h' | 'center-v') => void
  exportCanvas: (filename: string) => void
  getSelectedElement: () => ElementModel | undefined
}

export type EditorStore = EditorState & EditorActions

export const useEditorStore = create<EditorStore>((set, get) => ({
  canvasConfig: DEFAULT_CANVAS_CONFIG,
  elements: [],
  selectedElementId: null,
  canvasAdapter: null,

  setCanvasAdapter: (adapter: CanvasAdapter) => {
    set({ canvasAdapter: adapter })
  },

  setCanvasSize: (width: number, height: number) =>
    set((state) => ({
      canvasConfig: { ...state.canvasConfig, width, height },
    })),

  addElement: async (type: ElementType, contentProps?: Record<string, unknown>) => {
    const state = get()
    const handler = getElementHandler(type)
    if (!handler) return

    const center = state.canvasAdapter?.getCenter() ?? { x: 200, y: 150 }
    const defaults = handler.getDefaults(center)
    const id = generateElementId()

    const element: ElementModel = {
      id,
      type,
      geometry: defaults.geometry,
      style: defaults.style,
      content: 'content' in defaults
        ? (contentProps
            ? { ...((defaults as unknown as { content: Record<string, unknown> }).content), ...contentProps }
            : ((defaults as unknown as { content: Record<string, unknown> }).content)) as never
        : undefined,
    } as ElementModel

    set((state) => ({
      elements: [...state.elements, element],
      selectedElementId: id,
    }))

    await state.canvasAdapter?.addElement(element)
  },

  selectElement: (id: string | null) => {
    set({ selectedElementId: id })
  },

  updateElement: (id: string, patch: ElementPatch) => {
    const state = get()

    set((s) => ({
      elements: s.elements.map((el) => {
        if (el.id !== id) return el

        const updated = { ...el }

        if (patch.left !== undefined) updated.geometry.left = patch.left
        if (patch.top !== undefined) updated.geometry.top = patch.top
        if (patch.width !== undefined) updated.geometry.width = patch.width
        if (patch.height !== undefined) updated.geometry.height = patch.height
        if (patch.angle !== undefined) updated.geometry.angle = patch.angle

        if (patch.opacity !== undefined) updated.style.opacity = patch.opacity
        if (patch.fill !== undefined) updated.style.fill = patch.fill
        if (patch.stroke !== undefined) updated.style.stroke = patch.stroke
        if (patch.strokeWidth !== undefined) updated.style.strokeWidth = patch.strokeWidth

        if ('content' in updated && updated.content) {
          if (patch.text !== undefined) (updated.content as { text: string }).text = patch.text
          if (patch.fontSize !== undefined)
            (updated.content as { fontSize: number }).fontSize = patch.fontSize
        }

        return updated
      }),
    }))

    state.canvasAdapter?.applyPatch(id, patch)
  },

  alignSelected: (alignType: 'center-h' | 'center-v') => {
    const state = get()
    if (!state.selectedElementId) return
    state.canvasAdapter?.align(state.selectedElementId, alignType)
  },

  exportCanvas: async (filename: string) => {
    const state = get()
    const canvas = state.canvasAdapter?.getFabricCanvas()
    if (!canvas) return

    const { downloadCanvasAsBMP } = await import('@/utils/bmpEncoder')
    downloadCanvasAsBMP(canvas, filename)
  },

  getSelectedElement: () => {
    const state = get()
    return state.elements.find((el) => el.id === state.selectedElementId)
  },
}))
