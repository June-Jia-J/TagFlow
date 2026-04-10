import { useCanvas } from '@/context/CanvasContext'
import * as fabric from 'fabric'
import { Square, Circle, Type, Image as ImageIcon, Barcode, QrCode, AlignCenter, AlignVerticalJustifyCenter } from 'lucide-react'
import JsBarcode from 'jsbarcode'
import QRCode from 'qrcode'
import { downloadCanvasAsBMP } from '@/utils/bmpEncoder'

export function Toolbar() {
    const { canvasRef } = useCanvas()

    const addText = () => {
        const canvas = canvasRef.current
        if (!canvas) return

        const text = new fabric.IText('文本', {
            left: canvas.width! / 2,
            top: canvas.height! / 2,
            originX: 'center',
            originY: 'center',
            fontSize: 20,
        })
        canvas.add(text)
        canvas.setActiveObject(text)
    }

    const addRect = () => {
        const canvas = canvasRef.current
        if (!canvas) return

        const rect = new fabric.Rect({
            width: 50,
            height: 50,
            fill: 'transparent',
            stroke: 'black',
            strokeWidth: 2,
            left: canvas.width! / 2,
            top: canvas.height! / 2,
            originX: 'center',
            originY: 'center',
        })
        canvas.add(rect)
        canvas.setActiveObject(rect)
    }

    const addCircle = () => {
        const canvas = canvasRef.current
        if (!canvas) return

        const circle = new fabric.Circle({
            radius: 30,
            fill: 'transparent',
            stroke: 'black',
            strokeWidth: 2,
            left: canvas.width! / 2,
            top: canvas.height! / 2,
            originX: 'center',
            originY: 'center',
        })
        canvas.add(circle)
        canvas.setActiveObject(circle)
    }

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        const reader = new FileReader()
        reader.onload = (f) => {
            const data = f.target?.result as string
            const canvas = canvasRef.current
            if (!canvas) return

            fabric.Image.fromURL(data).then((img) => {
                img.set({
                    left: canvas.width! / 2,
                    top: canvas.height! / 2,
                    originX: 'center',
                    originY: 'center',
                })
                if (img.width! > 100) {
                    img.scaleToWidth(100)
                }
                canvas.add(img)
                canvas.setActiveObject(img)
            })
        }
        reader.readAsDataURL(file)
        e.target.value = ''
    }

    const addBarcode = () => {
        const canvas = canvasRef.current
        if (!canvas) return

        const img = document.createElement('img')
        JsBarcode(img, "123456", {
            format: "CODE128",
            width: 2,
            height: 40,
            displayValue: true
        })

        const src = img.src
        fabric.Image.fromURL(src).then((fImg) => {
            fImg.set({
                left: canvas.width! / 2,
                top: canvas.height! / 2,
                originX: 'center',
                originY: 'center',
            })
            canvas.add(fImg)
            canvas.setActiveObject(fImg)
        })
    }

    const addQRCode = async () => {
        const canvas = canvasRef.current
        if (!canvas) return

        try {
            const url = await QRCode.toDataURL("https://example.com")
            fabric.Image.fromURL(url).then((img) => {
                img.set({
                    left: canvas.width! / 2,
                    top: canvas.height! / 2,
                    originX: 'center',
                    originY: 'center',
                })
                canvas.add(img)
                canvas.setActiveObject(img)
            })
        } catch (err) {
            console.error(err)
        }
    }

    // Alignment
    const align = (position: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => {
        const canvas = canvasRef.current
        if (!canvas) return
        const activeObj = canvas.getActiveObject()
        if (!activeObj) return

        switch (position) {
            case 'left':
                activeObj.set({ left: 0 })
                break
            case 'center':
                canvas.centerObjectH(activeObj)
                break
            case 'middle':
                canvas.centerObjectV(activeObj)
                break
        }
        activeObj.setCoords()
        canvas.requestRenderAll()
    }

    const handleExport = () => {
        const canvas = canvasRef.current
        if (canvas) {
            downloadCanvasAsBMP(canvas, 'tagflow-label.bmp')
        }
    }

    const btnClass = "flex items-center justify-center w-8 h-8 bg-slate-100 hover:bg-slate-200 rounded text-slate-700 transition-colors cursor-pointer shrink-0"

    return (
        <div className="flex items-center gap-4 w-full overflow-x-auto no-scrollbar py-2">
            <div className="font-bold text-lg text-blue-600 flex items-center gap-2 shrink-0">
                TagFlow 标签设计
            </div>
            <div className="h-6 w-px bg-slate-300 mx-2 shrink-0" />

            {/* Elements */}
            <div className="flex gap-2 items-center shrink-0">
                <button onClick={addText} className={btnClass} title="文本"><Type size={18} /></button>
                <button onClick={addRect} className={btnClass} title="矩形"><Square size={18} /></button>
                <button onClick={addCircle} className={btnClass} title="圆形"><Circle size={18} /></button>

                <label className={btnClass} title="图片">
                    <ImageIcon size={18} />
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>

                <button onClick={addBarcode} className={btnClass} title="条形码"><Barcode size={18} /></button>
                <button onClick={addQRCode} className={btnClass} title="二维码"><QrCode size={18} /></button>
            </div>

            <div className="h-6 w-px bg-slate-300 mx-2 shrink-0" />

            {/* Alignment */}
            <div className="flex gap-2 items-center shrink-0">
                <button onClick={() => align('center')} className={btnClass} title="水平居中"><AlignCenter size={18} /></button>
                <button onClick={() => align('middle')} className={btnClass} title="垂直居中"><AlignVerticalJustifyCenter size={18} /></button>
            </div>

            <div className="h-6 w-px bg-slate-300 mx-2 shrink-0" />

            <button onClick={handleExport} className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm font-medium transition-colors shadow-sm shrink-0">
                导出 BMP
            </button>
        </div>
    )
}
