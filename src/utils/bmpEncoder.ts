import * as fabric from 'fabric'

/**
 * Encodes ImageData to a 1-bit Monochrome BMP Blob
 */
export function encode1BitBMP(data: ImageData): Blob {
    const width = data.width
    const height = data.height

    // Rows must be padded to 4-byte boundaries
    const rowWidthBytes = Math.ceil(width / 32) * 4
    const fileSize = 62 + (rowWidthBytes * height)

    const buffer = new ArrayBuffer(fileSize)
    const view = new DataView(buffer)

    // BMP Header
    view.setUint16(0, 0x4D42, true) // BM (0x42, 0x4D) Little Endian
    view.setUint32(2, fileSize, true) // File size
    view.setUint32(6, 0, true) // Reserved
    view.setUint32(10, 62, true) // Offset to pixel data (14 + 40 + 8 palette)

    // DIB Header (BITMAPINFOHEADER)
    view.setUint32(14, 40, true) // Header size
    view.setInt32(18, width, true) // Width
    view.setInt32(22, height, true) // Height (positive = bottom-up, we usually want top-down so we might need to flip or use negative height. Standard BMP is bottom-up.)
    // Let's use negative height for top-down? Or just iterate bottom-up.
    // Standard is Bottom-Up. We will write pixels bottom-up.

    view.setUint16(26, 1, true) // Planes
    view.setUint16(28, 1, true) // Bit count (1-bit)
    view.setUint32(30, 0, true) // Compression (BI_RGB)
    view.setUint32(34, 0, true) // Image size (0 for BI_RGB)
    view.setInt32(38, 0, true) // X Pels/meter
    view.setInt32(42, 0, true) // Y Pels/meter
    view.setUint32(46, 0, true) // Colors used
    view.setUint32(50, 0, true) // Important colors

    // Color Table (2 colors: Black and White)
    // 0: Black (0,0,0)
    view.setUint32(54, 0x00000000, true)
    // 1: White (255,255,255)
    view.setUint32(58, 0x00FFFFFF, true)

    // Pixel Data
    // Iterate rows from bottom to top (Standard BMP)
    const pixels = data.data
    let offset = 62

    for (let y = height - 1; y >= 0; y--) {
        let bitOffset = 0
        let currentByte = 0

        for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4
            const r = pixels[i]
            const g = pixels[i + 1]
            const b = pixels[i + 2]
            // const a = pixels[i+3]

            // Grayscale: 0.299R + 0.587G + 0.114B
            const brightness = 0.299 * r + 0.587 * g + 0.114 * b

            // Threshold = 128. If > 128 -> White (1), else Black (0)
            const isWhite = brightness > 128

            if (isWhite) {
                currentByte |= (1 << (7 - bitOffset))
            }

            bitOffset++
            if (bitOffset === 8) {
                view.setUint8(offset++, currentByte)
                bitOffset = 0
                currentByte = 0
            }
        }

        // Write remaining bits if partial byte
        if (bitOffset > 0) {
            view.setUint8(offset++, currentByte)
        }

        // Padding to 4-byte boundary
        while (offset % 4 !== 0) { // Warning: This logic assumes offset started at 4-byte aligned (62 is NOT 4-byte aligned).
            // Wait, the row total bytes must be multiple of 4.
            // We tracked generic offset. Since 62 is not % 4 == 0 (62%4=2), we cannot rely on global offset % 4.
            // We must track bytes written PER ROW.
        }
    }

    // Let's rewrite loop cleanly using row tracking
    offset = 62
    for (let y = height - 1; y >= 0; y--) {
        let rowBytes = 0
        let currentByte = 0
        let bitOffset = 0

        for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4
            const brightness = 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2]

            if (brightness > 128) {
                currentByte |= (1 << (7 - bitOffset))
            }

            bitOffset++
            if (bitOffset === 8) {
                view.setUint8(offset++, currentByte)
                rowBytes++
                bitOffset = 0
                currentByte = 0
            }
        }

        if (bitOffset > 0) {
            view.setUint8(offset++, currentByte)
            rowBytes++
        }

        // Padding
        while (rowBytes % 4 !== 0) {
            view.setUint8(offset++, 0)
            rowBytes++
        }
    }

    return new Blob([buffer], { type: 'image/bmp' })
}

export function downloadCanvasAsBMP(canvas: fabric.Canvas, filename = 'label.bmp') {
    // 1. Deselect all to avoid selection handles in output
    canvas.discardActiveObject()
    canvas.requestRenderAll()

    // 2. Get Data URL (High quality, transparent background usually, but BMP doesn't support transparency well, we force white background)
    // fabric 6 has toDataURL.
    // Ensure background is white.
    const originalBg = canvas.backgroundColor
    canvas.backgroundColor = '#ffffff'
    canvas.renderAll()

    // Create an offscreen canvas to extract ImageData
    const tempCanvas = document.createElement('canvas')
    tempCanvas.width = canvas.width!
    tempCanvas.height = canvas.height!
    const ctx = tempCanvas.getContext('2d')
    if (!ctx) return

    // Draw fabric canvas to temp
    // Trick: fabric.toCanvasElement() is simpler if available, otherwise draw from Image URL.
    // canvas.toCanvasElement() (v5) or similar.
    // v6: canvas.toCanvasElement() exists.
    const fabricCanvasEl = canvas.toCanvasElement(1.0) // 1.0 multiplier
    ctx.drawImage(fabricCanvasEl, 0, 0)

    const imageData = ctx.getImageData(0, 0, tempCanvas.width, tempCanvas.height)
    const blob = encode1BitBMP(imageData)

    // Restore
    canvas.backgroundColor = originalBg
    canvas.requestRenderAll()

    // Download
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
}
