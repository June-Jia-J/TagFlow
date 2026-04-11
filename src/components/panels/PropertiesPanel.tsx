import { useEditorStore } from '@/store/editorStore'
import { ElementType } from '@/types'

export function PropertiesPanel() {
  const { canvasConfig, setCanvasSize, selectedElementId, getSelectedElement, updateElement } =
    useEditorStore()

  const selectedElement = getSelectedElement()

  const handleChange = (key: string, value: unknown) => {
    if (!selectedElementId) return
    updateElement(selectedElementId, { [key]: value } as never)
  }

  if (!selectedElementId) {
    return (
      <div className="p-4 space-y-6">
        <section>
          <h3 className="font-semibold mb-3 text-sm uppercase text-slate-500 tracking-wider">
            画布设置
          </h3>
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

  if (!selectedElement) return <div className="p-4">加载中...</div>

  const hasTextContent =
    selectedElement.type === ElementType.TEXT && 'content' in selectedElement

  const hasFillStroke =
    selectedElement.type === ElementType.RECT || selectedElement.type === ElementType.CIRCLE

  return (
    <div className="p-4 space-y-6">
      <section>
        <h3 className="font-semibold mb-3 text-sm uppercase text-slate-500 tracking-wider">属性</h3>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-slate-500">X (左边距)</label>
              <input
                type="number"
                value={Math.round(selectedElement.geometry.left)}
                onChange={(e) => handleChange('left', Number(e.target.value))}
                className="w-full border rounded px-2 py-1 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500">Y (顶边距)</label>
              <input
                type="number"
                value={Math.round(selectedElement.geometry.top)}
                onChange={(e) => handleChange('top', Number(e.target.value))}
                className="w-full border rounded px-2 py-1 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500">宽 (W)</label>
              <input
                type="number"
                value={Math.round(selectedElement.geometry.width)}
                readOnly
                className="w-full border rounded px-2 py-1 text-sm bg-slate-50"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500">高 (H)</label>
              <input
                type="number"
                value={Math.round(selectedElement.geometry.height)}
                readOnly
                className="w-full border rounded px-2 py-1 text-sm bg-slate-50"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500">旋转 (Angle)</label>
              <input
                type="number"
                value={Math.round(selectedElement.geometry.angle)}
                onChange={(e) => handleChange('angle', Number(e.target.value))}
                className="w-full border rounded px-2 py-1 text-sm"
              />
            </div>
          </div>

          {hasTextContent && 'content' in selectedElement && selectedElement.content && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">内容</label>
              <textarea
                value={selectedElement.content.text}
                onChange={(e) => handleChange('text', e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm"
              />
              <div className="mt-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">字号</label>
                <input
                  type="number"
                  value={selectedElement.content.fontSize}
                  onChange={(e) => handleChange('fontSize', Number(e.target.value))}
                  className="w-full border rounded px-2 py-1 text-sm"
                />
              </div>
            </div>
          )}

          {hasFillStroke && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">填充色</label>
                <input
                  type="text"
                  value={selectedElement.style.fill || ''}
                  onChange={(e) => handleChange('fill', e.target.value)}
                  className="w-full border rounded px-2 py-1 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">描边色</label>
                <input
                  type="text"
                  value={selectedElement.style.stroke || ''}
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
