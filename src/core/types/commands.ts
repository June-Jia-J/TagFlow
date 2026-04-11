import type { ElementType, PartialElementProps } from './elements'

export interface AddElementCommand {
  type: 'ADD_ELEMENT'
  payload: {
    elementType: ElementType
    options?: PartialElementProps
  }
}

export interface UpdateElementCommand {
  type: 'UPDATE_ELEMENT'
  payload: {
    elementId: string
    props: PartialElementProps
  }
}

export interface DeleteElementCommand {
  type: 'DELETE_ELEMENT'
  payload: {
    elementId: string
  }
}

export interface SetCanvasSizeCommand {
  type: 'SET_CANVAS_SIZE'
  payload: {
    width: number
    height: number
  }
}

export interface AlignElementCommand {
  type: 'ALIGN_ELEMENT'
  payload: {
    elementId: string
    alignment: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom'
  }
}

export interface SelectElementCommand {
  type: 'SELECT_ELEMENT'
  payload: {
    elementId: string | null
  }
}

export interface ExportCommand {
  type: 'EXPORT'
  payload: {
    format: 'bmp'
    filename: string
  }
}

export type EditorCommand =
  | AddElementCommand
  | UpdateElementCommand
  | DeleteElementCommand
  | SetCanvasSizeCommand
  | AlignElementCommand
  | SelectElementCommand
  | ExportCommand
