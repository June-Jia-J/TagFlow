import { useStore } from '@/store/useStore'
import { useCanvas } from '@/context/CanvasContext'


export function PropertiesPanel() {
    const { canvasConfig, selectedElementId, selectedObject, setCanvasSize, updateSelectedObject } = useStore()
    const { canvasRef } = useCanvas()

    // Local state for inputs to avoid stuttering, but using store directly is also fine for simple apps.
    // We'll try direct store first, but actually we need to sync back to Fabric object.

    const handleChange = (key: string, value: any) => {
        const canvas = canvasRef.current
        if (!canvas) return
        const activeObj = canvas.getActiveObject()
        if (!activeObj) return

        if (key === 'width' || key === 'height') {
            if (activeObj.type === 'rect' || activeObj.type === 'image') {
                activeObj.set(key, Number(value) / activeObj.scaleX!)
            }
        } else {
            activeObj.set(key, value)
        }

        activeObj.setCoords()
        canvas.requestRenderAll()

        // Manually update store to reflect change immediately
        updateSelectedObject({ [key]: value })
    }

    if (!selectedElementId) {
        return (
            <div className="p-4 space-y-6">
                <section>
                    <h3 className="font-semibold mb-3 text-sm uppercase text-slate-500 tracking-wider">画布设置</h3>
                    <div className="space-y-3">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">宽度 (mm)</label>
                            <input
                                type="number"
                                value={canvasConfig.width}
                                onChange={(e) => setCanvasSize(Number(e.target.value), canvasConfig.height)}
                                className="w-full px-3 py-2 border rounded-md text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">高度 (mm)</label>
                            <input
                                type="number"
                                value={canvasConfig.height}
                                onChange={(e) => setCanvasSize(canvasConfig.width, Number(e.target.value))}
                                className="w-full px-3 py-2 border rounded-md text-sm"
                            />
                        </div>
                    </div>
                </section>
            </div>
        )
    }

    if (!selectedObject) return <div className="p-4">加载中...</div>

    return (
        <div className="p-4 space-y-6">
            <section>
                <h3 className="font-semibold mb-3 text-sm uppercase text-slate-500 tracking-wider">属性</h3>
                <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="text-xs text-slate-500">X (左边距)</label>
                            <input type="number"
                                value={Math.round(selectedObject.left)}
                                onChange={(e) => handleChange('left', Number(e.target.value))}
                                className="w-full border rounded px-2 py-1 text-sm"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-slate-500">Y (顶边距)</label>
                            <input type="number"
                                value={Math.round(selectedObject.top)}
                                onChange={(e) => handleChange('top', Number(e.target.value))}
                                className="w-full border rounded px-2 py-1 text-sm"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-slate-500">宽 (W)</label>
                            <input type="number"
                                value={Math.round(selectedObject.width)}
                                readOnly
                                className="w-full border rounded px-2 py-1 text-sm bg-slate-50"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-slate-500">高 (H)</label>
                            <input type="number"
                                value={Math.round(selectedObject.height)}
                                readOnly
                                className="w-full border rounded px-2 py-1 text-sm bg-slate-50"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-slate-500">旋转 (Angle)</label>
                            <input type="number"
                                value={Math.round(selectedObject.angle)}
                                onChange={(e) => handleChange('angle', Number(e.target.value))}
                                className="w-full border rounded px-2 py-1 text-sm"
                            />
                        </div>
                    </div>

                    {selectedObject.text !== undefined && (
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">内容</label>
                            <textarea
                                value={selectedObject.text}
                                onChange={(e) => handleChange('text', e.target.value)}
                                className="w-full border rounded px-2 py-1 text-sm"
                            />
                            <div className="mt-2">
                                <label className="block text-sm font-medium text-slate-700 mb-1">字号</label>
                                <input type="number"
                                    value={selectedObject.fontSize}
                                    onChange={(e) => handleChange('fontSize', Number(e.target.value))}
                                    className="w-full border rounded px-2 py-1 text-sm"
                                />
                            </div>
                        </div>
                    )}

                    {(selectedObject.type === 'rect' || selectedObject.type === 'circle') && (
                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">填充色</label>
                                <input type="text"
                                    value={selectedObject.fill}
                                    onChange={(e) => handleChange('fill', e.target.value)}
                                    className="w-full border rounded px-2 py-1 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">描边色</label>
                                <input type="text"
                                    value={selectedObject.stroke || ''}
                                    onChange={(e) => handleChange('stroke', e.target.value)}
                                    className="w-full border rounded px-2 py-1 text-sm"
                                />
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </div>
    )
}
