import { create } from 'zustand'
import type { CanvasConfig, ElementModel, PartialElementProps } from '@/core/types'
import { DEFAULT_CANVAS_CONFIG } from '@/core/types'
import { editorService } from '@/services'

interface EditorState {
  canvasConfig: CanvasConfig
  selectedElementId: string | null
  selectedElement: Partial<ElementModel> | null

  setCanvasSize: (width: number, height: number) => void
  setSelectedElement: (id: string | null, element?: Partial<ElementModel> | null) => void
  updateSelectedElement: (props: PartialElementProps) => void
}

export const useEditorStore = create<EditorState>((set, get) => ({
  canvasConfig: DEFAULT_CANVAS_CONFIG,
  selectedElementId: null,
  selectedElement: null,

  setCanvasSize: (width: number, height: number) => {
    set((state) => ({
      canvasConfig: { ...state.canvasConfig, width, height },
    }))
    editorService.setCanvasSize(width, height)
  },

  setSelectedElement: (id: string | null, element: Partial<ElementModel> | null = null) => {
    set({
      selectedElementId: id,
      selectedElement: element,
    })
  },

  updateSelectedElement: (props: PartialElementProps) => {
    const { selectedElementId, selectedElement } = get()
    if (!selectedElementId || !selectedElement) return

    set({
      selectedElement: { ...selectedElement, ...props } as Partial<ElementModel>,
    })

    editorService.updateElement(selectedElementId, props)
  },
}))

export function initializeEditorStore(): () => void {
  const unsubscribeSelection = editorService.on('selection:changed', ({ elementId, element }) => {
    useEditorStore.getState().setSelectedElement(elementId, element)
  })

  const unsubscribeUpdated = editorService.on('element:updated', ({ elementId, props }) => {
    const { selectedElementId } = useEditorStore.getState()
    if (selectedElementId === elementId) {
      useEditorStore.getState().setSelectedElement(elementId, props as Partial<ElementModel>)
    }
  })

  return () => {
    unsubscribeSelection()
    unsubscribeUpdated()
  }
}
