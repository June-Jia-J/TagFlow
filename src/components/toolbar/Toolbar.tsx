import { Square, Circle, Type, Image as ImageIcon, Barcode, QrCode, AlignCenter, AlignVerticalJustifyCenter } from 'lucide-react'
import { editorService } from '@/services'
import type { ElementType } from '@/core/types'

export function Toolbar() {
  const addElement = async (type: ElementType) => {
    try {
      await editorService.addElement(type)
    } catch (err) {
      console.error('Failed to add element:', err)
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = async (f) => {
      const src = f.target?.result as string
      if (src) {
        try {
          await editorService.addElement('image', { src })
        } catch (err) {
          console.error('Failed to add image:', err)
        }
      }
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const align = (alignment: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => {
    const selectedId = editorService.getSelectedElementId()
    if (selectedId) {
      editorService.alignElement(selectedId, alignment)
    }
  }

  const handleExport = () => {
    editorService.exportToBMP('tagflow-label.bmp')
  }

  const btnClass =
    'flex items-center justify-center w-8 h-8 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 transition-colors cursor-pointer shrink-0'

  return (
    <div className="flex items-center gap-4 w-full overflow-x-auto no-scrollbar py-2">
      <div className="font-bold text-lg text-blue-600 flex items-center gap-2 shrink-0">
        TagFlow 标签设计
      </div>
      <div className="h-6 w-px bg-slate-300 mx-2 shrink-0" />

      <div className="flex gap-2 items-center shrink-0">
        <button onClick={() => addElement('text')} className={btnClass} title="文本">
          <Type size={18} />
        </button>
        <button onClick={() => addElement('rect')} className={btnClass} title="矩形">
          <Square size={18} />
        </button>
        <button onClick={() => addElement('circle')} className={btnClass} title="圆形">
          <Circle size={18} />
        </button>

        <label className={btnClass} title="图片">
          <ImageIcon size={18} />
          <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
        </label>

        <button onClick={() => addElement('barcode')} className={btnClass} title="条形码">
          <Barcode size={18} />
        </button>
        <button onClick={() => addElement('qrcode')} className={btnClass} title="二维码">
          <QrCode size={18} />
        </button>
      </div>

      <div className="h-6 w-px bg-slate-300 mx-2 shrink-0" />

      <div className="flex gap-2 items-center shrink-0">
        <button onClick={() => align('center')} className={btnClass} title="水平居中">
          <AlignCenter size={18} />
        </button>
        <button onClick={() => align('middle')} className={btnClass} title="垂直居中">
          <AlignVerticalJustifyCenter size={18} />
        </button>
      </div>

      <div className="h-6 w-px bg-slate-300 mx-2 shrink-0" />

      <button
        onClick={handleExport}
        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm font-medium transition-colors shadow-sm shrink-0"
      >
        导出 BMP
      </button>
    </div>
  )
}
