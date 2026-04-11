import { elementRegistry } from './ElementAdapter'
import { TextElementAdapter } from './adapters/TextElementAdapter'
import { RectElementAdapter } from './adapters/RectElementAdapter'
import { CircleElementAdapter } from './adapters/CircleElementAdapter'
import { ImageElementAdapter } from './adapters/ImageElementAdapter'
import { BarcodeElementAdapter } from './adapters/BarcodeElementAdapter'
import { QRCodeElementAdapter } from './adapters/QRCodeElementAdapter'

export function initializeElementAdapters(): void {
  elementRegistry.register(new TextElementAdapter())
  elementRegistry.register(new RectElementAdapter())
  elementRegistry.register(new CircleElementAdapter())
  elementRegistry.register(new ImageElementAdapter())
  elementRegistry.register(new BarcodeElementAdapter())
  elementRegistry.register(new QRCodeElementAdapter())
}

export * from './ElementAdapter'
export * from './adapters/TextElementAdapter'
export * from './adapters/RectElementAdapter'
export * from './adapters/CircleElementAdapter'
export * from './adapters/ImageElementAdapter'
export * from './adapters/BarcodeElementAdapter'
export * from './adapters/QRCodeElementAdapter'
