import { Square, Circle, Type, Image as ImageIcon, Barcode, QrCode, AlignCenter, AlignVerticalJustifyCenter } from 'lucide-react'
import { useEditor } from '@/hooks/useEditor'
import { useEditorStore } from '@/store/editorStore'

export function Toolbar() {
    const { commands } = useEditor()
    const selectedId = useEditorStore((state) => state.selectedId)

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        commands.addImage(file)
        e.target.value = ''
    }

    const btnClass = "flex items-center justify-center w-8 h-8 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 transition-colors cursor-pointer shrink-0"
    const alignBtnClass = `${btnClass} ${!selectedId ? 'opacity-50 cursor-not-allowed' : ''}`

    return (
        <div className="flex items-center gap-4 w-full overflow-x-auto no-scrollbar py-2">
            <div className="font-bold text-lg text-blue-600 flex items-center gap-2 shrink-0">
                TagFlow 标签设计
            </div>
            <div className="h-6 w-px bg-slate-300 mx-2 shrink-0" />

            {/* Elements */}
            <div className="flex gap-2 items-center shrink-0">
                <button onClick={commands.addText} className={btnClass} title="文本"><Type size={18} /></button>
                <button onClick={commands.addRect} className={btnClass} title="矩形"><Square size={18} /></button>
                <button onClick={commands.addCircle} className={btnClass} title="圆形"><Circle size={18} /></button>

                <label className={btnClass} title="图片">
                    <ImageIcon size={18} />
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>

                <button onClick={commands.addBarcode} className={btnClass} title="条形码"><Barcode size={18} /></button>
                <button onClick={commands.addQRCode} className={btnClass} title="二维码"><QrCode size={18} /></button>
            </div>

            <div className="h-6 w-px bg-slate-300 mx-2 shrink-0" />

            {/* Alignment */}
            <div className="flex gap-2 items-center shrink-0">
                <button
                    onClick={commands.alignCenterHorizontal}
                    disabled={!selectedId}
                    className={alignBtnClass}
                    title="水平居中"
                >
                    <AlignCenter size={18} />
                </button>
                <button
                    onClick={commands.alignCenterVertical}
                    disabled={!selectedId}
                    className={alignBtnClass}
                    title="垂直居中"
                >
                    <AlignVerticalJustifyCenter size={18} />
                </button>
            </div>

            <div className="h-6 w-px bg-slate-300 mx-2 shrink-0" />

            <button onClick={commands.exportBMP} className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm font-medium transition-colors shadow-sm shrink-0">
                导出 BMP
            </button>
        </div>
    )
}
