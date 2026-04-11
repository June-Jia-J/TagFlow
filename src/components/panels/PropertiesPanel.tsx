import { useEditorStore } from '@/store/editorStore'
import { useEditor } from '@/hooks/useEditor'
import type { ElementPatch } from '@/domain/types'
import { ElementType } from '@/domain/types'

export function PropertiesPanel() {
    const { canvasConfig, selectedId, selectedElement } = useEditorStore((state) => ({
        canvasConfig: state.canvasConfig,
        selectedId: state.selectedId,
        selectedElement: state.selectedElement,
    }))
    const { commands } = useEditor()

    const handleCanvasSizeChange = (widthMm: number, heightMm: number) => {
        commands.updateCanvasSize(widthMm, heightMm)
    }

    const handlePropertyChange = (patch: ElementPatch) => {
        if (selectedId) {
            commands.applyElementPatch(selectedId, patch)
        }
    }

    // Canvas settings view (no selection)
    if (!selectedId) {
        return (
            <div className="p-4 space-y-6">
                <section>
                    <h3 className="font-semibold mb-3 text-sm uppercase text-slate-500 tracking-wider">画布设置</h3>
                    <div className="space-y-3">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">宽度 (mm)</label>
                            <input
                                type="number"
                                value={canvasConfig.widthMm}
                                onChange={(e) => handleCanvasSizeChange(Number(e.target.value), canvasConfig.heightMm)}
                                className="w-full px-3 py-2 border rounded-md text-sm"
                                min={1}
                                max={500}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">高度 (mm)</label>
                            <input
                                type="number"
                                value={canvasConfig.heightMm}
                                onChange={(e) => handleCanvasSizeChange(canvasConfig.widthMm, Number(e.target.value))}
                                className="w-full px-3 py-2 border rounded-md text-sm"
                                min={1}
                                max={500}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">DPI (dots/mm)</label>
                            <input
                                type="number"
                                value={canvasConfig.dpi}
                                disabled
                                className="w-full px-3 py-2 border rounded-md text-sm bg-slate-50"
                            />
                            <p className="text-xs text-slate-500 mt-1">默认 8 (203 DPI)</p>
                        </div>
                    </div>
                </section>
            </div>
        )
    }

    // Loading state
    if (!selectedElement) {
        return <div className="p-4">加载中...</div>
    }

    // Element properties view
    return (
        <div className="p-4 space-y-6">
            <section>
                <h3 className="font-semibold mb-3 text-sm uppercase text-slate-500 tracking-wider">属性</h3>
                <div className="space-y-3">
                    {/* Position */}
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="text-xs text-slate-500">X (左边距)</label>
                            <input
                                type="number"
                                value={Math.round(selectedElement.left)}
                                onChange={(e) => handlePropertyChange({ left: Number(e.target.value) })}
                                className="w-full border rounded px-2 py-1 text-sm"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-slate-500">Y (顶边距)</label>
                            <input
                                type="number"
                                value={Math.round(selectedElement.top)}
                                onChange={(e) => handlePropertyChange({ top: Number(e.target.value) })}
                                className="w-full border rounded px-2 py-1 text-sm"
                            />
                        </div>
                    </div>

                    {/* Size */}
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="text-xs text-slate-500">宽 (W)</label>
                            <input
                                type="number"
                                value={Math.round(selectedElement.width)}
                                readOnly
                                className="w-full border rounded px-2 py-1 text-sm bg-slate-50"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-slate-500">高 (H)</label>
                            <input
                                type="number"
                                value={Math.round(selectedElement.height)}
                                readOnly
                                className="w-full border rounded px-2 py-1 text-sm bg-slate-50"
                            />
                        </div>
                    </div>

                    {/* Rotation */}
                    <div>
                        <label className="text-xs text-slate-500">旋转 (Angle)</label>
                        <input
                            type="number"
                            value={Math.round(selectedElement.angle)}
                            onChange={(e) => handlePropertyChange({ angle: Number(e.target.value) })}
                            className="w-full border rounded px-2 py-1 text-sm"
                        />
                    </div>

                    {/* Opacity */}
                    <div>
                        <label className="text-xs text-slate-500">不透明度</label>
                        <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.1}
                            value={selectedElement.opacity}
                            onChange={(e) => handlePropertyChange({ opacity: Number(e.target.value) })}
                            className="w-full"
                        />
                    </div>

                    {/* Text specific properties */}
                    {selectedElement.type === ElementType.TEXT && (
                        <div className="space-y-3 pt-3 border-t">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">内容</label>
                                <textarea
                                    value={(selectedElement as { text: string }).text}
                                    onChange={(e) => handlePropertyChange({ text: e.target.value })}
                                    className="w-full border rounded px-2 py-1 text-sm"
                                    rows={3}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="text-xs text-slate-500">字号</label>
                                    <input
                                        type="number"
                                        value={(selectedElement as { fontSize: number }).fontSize}
                                        onChange={(e) => handlePropertyChange({ fontSize: Number(e.target.value) })}
                                        className="w-full border rounded px-2 py-1 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-slate-500">字体</label>
                                    <input
                                        type="text"
                                        value={(selectedElement as { fontFamily: string }).fontFamily}
                                        onChange={(e) => handlePropertyChange({ fontFamily: e.target.value })}
                                        className="w-full border rounded px-2 py-1 text-sm"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="text-xs text-slate-500">颜色</label>
                                <div className="flex gap-2">
                                    <input
                                        type="color"
                                        value={(selectedElement as { fill: string }).fill}
                                        onChange={(e) => handlePropertyChange({ fill: e.target.value })}
                                        className="w-10 h-8 border rounded cursor-pointer"
                                    />
                                    <input
                                        type="text"
                                        value={(selectedElement as { fill: string }).fill}
                                        onChange={(e) => handlePropertyChange({ fill: e.target.value })}
                                        className="flex-1 border rounded px-2 py-1 text-sm"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Rectangle and Circle specific properties */}
                    {(selectedElement.type === ElementType.RECT || selectedElement.type === ElementType.CIRCLE) && (
                        <div className="space-y-3 pt-3 border-t">
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="text-xs text-slate-500">填充色</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="color"
                                            value={(selectedElement as { fill: string }).fill}
                                            onChange={(e) => handlePropertyChange({ fill: e.target.value })}
                                            className="w-10 h-8 border rounded cursor-pointer"
                                        />
                                        <input
                                            type="text"
                                            value={(selectedElement as { fill: string }).fill}
                                            onChange={(e) => handlePropertyChange({ fill: e.target.value })}
                                            className="flex-1 border rounded px-2 py-1 text-sm"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs text-slate-500">描边色</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="color"
                                            value={(selectedElement as { stroke: string }).stroke || '#000000'}
                                            onChange={(e) => handlePropertyChange({ stroke: e.target.value })}
                                            className="w-10 h-8 border rounded cursor-pointer"
                                        />
                                        <input
                                            type="text"
                                            value={(selectedElement as { stroke: string }).stroke || ''}
                                            onChange={(e) => handlePropertyChange({ stroke: e.target.value })}
                                            className="flex-1 border rounded px-2 py-1 text-sm"
                                        />
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="text-xs text-slate-500">描边宽度</label>
                                <input
                                    type="number"
                                    value={(selectedElement as { strokeWidth: number }).strokeWidth}
                                    onChange={(e) => handlePropertyChange({ strokeWidth: Number(e.target.value) })}
                                    className="w-full border rounded px-2 py-1 text-sm"
                                    min={0}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </div>
    )
}
