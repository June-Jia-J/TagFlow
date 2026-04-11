import { useEditor } from '@/hooks/useEditor'
import { useEditorStore } from '@/store/editorStore'
import { calculateCanvasSize } from '@/utils/unitConversion'

export function CanvasArea() {
    const { canvasRef } = useEditor()
    const canvasConfig = useEditorStore((state) => state.canvasConfig)

    const size = calculateCanvasSize(canvasConfig)

    return (
        <div
            style={{
                width: size.widthPx,
                height: size.heightPx,
            }}
            className="shadow-lg bg-white relative"
        >
            <canvas ref={canvasRef} />
        </div>
    )
}
