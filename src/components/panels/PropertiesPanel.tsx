import { useEditorStore } from '@/store'
import type { PartialElementProps } from '@/core/types'

export function PropertiesPanel() {
  const { canvasConfig, selectedElementId, selectedElement, setCanvasSize, updateSelectedElement } = useEditorStore()

  const handleChange = (key: keyof PartialElementProps, value: string | number) => {
    if (!selectedElementId || !selectedElement) return

    const numericKeys = ['left', 'top', 'width', 'height', 'angle', 'fontSize', 'strokeWidth', 'radius', 'rx', 'ry']
    const processedValue = numericKeys.includes(key) ? Number(value) : value

    updateSelectedElement({ [key]: processedValue } as PartialElementProps)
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

  if (!selectedElement) return <div className="p-4">加载中...</div>

  const element = selectedElement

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
                value={Math.round(element.left || 0)}
                onChange={(e) => handleChange('left', e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500">Y (顶边距)</label>
              <input
                type="number"
                value={Math.round(element.top || 0)}
                onChange={(e) => handleChange('top', e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500">宽 (W)</label>
              <input
                type="number"
                value={Math.round(element.width || 0)}
                readOnly
                className="w-full border rounded px-2 py-1 text-sm bg-slate-50"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500">高 (H)</label>
              <input
                type="number"
                value={Math.round(element.height || 0)}
                readOnly
                className="w-full border rounded px-2 py-1 text-sm bg-slate-50"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500">旋转 (Angle)</label>
              <input
                type="number"
                value={Math.round(element.angle || 0)}
                onChange={(e) => handleChange('angle', e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm"
              />
            </div>
          </div>

          {element.type === 'text' && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">内容</label>
              <textarea
                value={element.text || ''}
                onChange={(e) => handleChange('text', e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm"
              />
              <div className="mt-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">字号</label>
                <input
                  type="number"
                  value={element.fontSize || 20}
                  onChange={(e) => handleChange('fontSize', e.target.value)}
                  className="w-full border rounded px-2 py-1 text-sm"
                />
              </div>
            </div>
          )}

          {(element.type === 'rect' || element.type === 'circle') && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">填充色</label>
                <input
                  type="text"
                  value={element.fill || ''}
                  onChange={(e) => handleChange('fill', e.target.value)}
                  className="w-full border rounded px-2 py-1 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">描边色</label>
                <input
                  type="text"
                  value={element.stroke || ''}
                  onChange={(e) => handleChange('stroke', e.target.value)}
                  className="w-full border rounded px-2 py-1 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">描边宽度</label>
                <input
                  type="number"
                  value={element.strokeWidth || 0}
                  onChange={(e) => handleChange('strokeWidth', e.target.value)}
                  className="w-full border rounded px-2 py-1 text-sm"
                />
              </div>
            </div>
          )}

          {element.type === 'barcode' && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">条形码内容</label>
              <input
                type="text"
                value={element.barcodeValue || ''}
                onChange={(e) => handleChange('barcodeValue', e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm"
              />
            </div>
          )}

          {element.type === 'qrcode' && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">二维码内容</label>
              <input
                type="text"
                value={element.qrValue || ''}
                onChange={(e) => handleChange('qrValue', e.target.value)}
                className="w-full border rounded px-2 py-1 text-sm"
              />
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
