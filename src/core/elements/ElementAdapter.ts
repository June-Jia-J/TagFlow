import * as fabric from 'fabric'
import type { ElementModel, PartialElementProps, ElementType } from '../types'

export interface ElementAdapter<T extends ElementModel = ElementModel> {
  type: T['type']

  create(options: PartialElementProps, canvasWidth: number, canvasHeight: number): Promise<fabric.Object> | fabric.Object

  read(fabricObject: fabric.Object): Partial<T>

  apply(fabricObject: fabric.Object, props: Partial<T>): void

  getDefaultProps(): Partial<T>
}

export interface ElementRegistry {
  register(adapter: ElementAdapter): void
  get(type: ElementType): ElementAdapter | undefined
  getAllTypes(): ElementType[]
}

class ElementRegistryImpl implements ElementRegistry {
  private adapters: Map<ElementType, ElementAdapter> = new Map()

  register(adapter: ElementAdapter): void {
    this.adapters.set(adapter.type, adapter)
  }

  get(type: ElementType): ElementAdapter | undefined {
    return this.adapters.get(type)
  }

  getAllTypes(): ElementType[] {
    return Array.from(this.adapters.keys())
  }
}

export const elementRegistry = new ElementRegistryImpl()
