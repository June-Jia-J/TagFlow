import { useEffect, useRef } from 'react'
import * as fabric from 'fabric' // v6/v7 import
import { useStore } from '@/store/useStore'
import { useCanvas } from '@/context/CanvasContext'

export function CanvasArea() {
    const canvasEl = useRef<HTMLCanvasElement>(null)
    const { canvasRef } = useCanvas()
    const { canvasConfig, setSelectedElement } = useStore()

    // Calculate pixel dimensions based on mm and dpi
    const widthPx = canvasConfig.width * canvasConfig.dpi
    const heightPx = canvasConfig.height * canvasConfig.dpi

    useEffect(() => {
        if (!canvasEl.current) return

        // Initialize Fabric Canvas
        const canvas = new fabric.Canvas(canvasEl.current, {
            width: widthPx,
            height: heightPx,
            backgroundColor: '#ffffff',
            selection: true,
            preserveObjectStacking: true, // Select object under another easily
        })

        // Store in Context Ref
        canvasRef.current = canvas

        // Helper to extract props
        const getProps = (obj: fabric.Object): any => {
            return {
                type: obj.type,
                left: obj.left,
                top: obj.top,
                width: obj.width! * obj.scaleX!,
                height: obj.height! * obj.scaleY!,
                angle: obj.angle,
                opacity: obj.opacity,
                fill: obj.fill as string,
                stroke: obj.stroke as string,
                strokeWidth: obj.strokeWidth,
                // Text specific
                text: (obj as fabric.IText).text,
                fontSize: (obj as fabric.IText).fontSize,
                fontFamily: (obj as fabric.IText).fontFamily,
            }
        }

        const handleSelection = (e: any) => {
            const active = e.selected?.[0] || canvas.getActiveObject()
            if (active) {
                // Assign an ID if not exists (simple random for now)
                // In a real app we might use uuid
                if (!(active as any).id) {
                    (active as any).id = Math.random().toString(36).substr(2, 9)
                }
                setSelectedElement((active as any).id, getProps(active))
            } else {
                setSelectedElement(null, null)
            }
        }

        // Event Listeners
        canvas.on('selection:created', handleSelection)
        canvas.on('selection:updated', handleSelection)
        canvas.on('selection:cleared', () => setSelectedElement(null, null))

        canvas.on('object:modified', (e) => {
            const active = e.target
            if (active) {
                // Update store
                useStore.getState().updateSelectedObject(getProps(active))
            }
        })

        // Cleanup
        return () => {
            canvas.dispose()
            canvasRef.current = null
        }
    }, []) // Initialize once

    // Update Dimensions when config changes
    useEffect(() => {
        if (canvasRef.current) {
            canvasRef.current.setDimensions({ width: widthPx, height: heightPx })
        }
    }, [widthPx, heightPx])

    return (
        <div style={{ width: widthPx, height: heightPx }}>
            <canvas ref={canvasEl} />
        </div>
    )
}
