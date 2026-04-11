import { useEffect, useRef } from 'react'
import { editorService } from '@/services'
import { initializeElementAdapters } from '@/core/elements'
import { useEditorStore } from '@/store'
import { calculateCanvasDimensions } from '@/core/types'

export function CanvasArea() {
  const canvasEl = useRef<HTMLCanvasElement>(null)
  const { canvasConfig } = useEditorStore()

  const { widthPx, heightPx } = calculateCanvasDimensions(canvasConfig)

  useEffect(() => {
    if (!canvasEl.current) return

    initializeElementAdapters()

    editorService.initializeCanvas(canvasEl.current)

    return () => {
      editorService.dispose()
    }
  }, [])

  useEffect(() => {
    editorService.setCanvasSize(canvasConfig.width, canvasConfig.height)
  }, [canvasConfig.width, canvasConfig.height])

  return (
    <div style={{ width: widthPx, height: heightPx }}>
      <canvas ref={canvasEl} />
    </div>
  )
}
