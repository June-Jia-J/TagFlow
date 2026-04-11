import { useEffect, useRef } from 'react'
import { useEditorStore } from '@/store/editorStore'
import { CanvasAdapter } from '@/services/CanvasAdapter'
import { canvasSizeToPixel } from '@/utils/units'

export function CanvasArea() {
  const canvasEl = useRef<HTMLCanvasElement>(null)
  const adapterRef = useRef<CanvasAdapter | null>(null)
  const setCanvasAdapter = useEditorStore((s) => s.setCanvasAdapter)
  const selectElement = useEditorStore((s) => s.selectElement)
  const updateElement = useEditorStore((s) => s.updateElement)
  const canvasConfig = useEditorStore((s) => s.canvasConfig)

  const { width: widthPx, height: heightPx } = canvasSizeToPixel(canvasConfig)

  useEffect(() => {
    if (!canvasEl.current) return

    const adapter = new CanvasAdapter()
    adapterRef.current = adapter

    adapter.init(canvasEl.current, widthPx, heightPx)
    setCanvasAdapter(adapter)

    adapter.setSelectionChangedCallback((id) => {
      selectElement(id)
    })

    adapter.setObjectModifiedCallback((id, patch) => {
      updateElement(id, patch)
    })

    return () => {
      adapter.destroy()
      adapterRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (adapterRef.current) {
      adapterRef.current.setDimensions(widthPx, heightPx)
    }
  }, [widthPx, heightPx])

  return (
    <div style={{ width: widthPx, height: heightPx }}>
      <canvas ref={canvasEl} />
    </div>
  )
}
