/**
 * useEditor Hook
 * Bridge between UI components and EditorService
 * Handles service initialization and command dispatching
 */

import { useEffect, useRef, useCallback, useState } from 'react'
import { EditorService, resetEditorService } from '@/services/editorService'
import { useEditorStore } from '@/store/editorStore'
import type { ElementTypeValue, ElementPatch } from '@/domain/types'
import { AlignmentType } from '@/domain/types'
import { downloadCanvasAsBMP } from '@/utils/bmpEncoder'
import { createDefaultCanvasConfig } from '@/utils/unitConversion'

export function useEditor() {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const serviceRef = useRef<EditorService | null>(null)
    const initializedRef = useRef(false)

    // Use state to track initialization, but don't cause re-renders
    const [, setInitialized] = useState(false)

    // Initialize service and set up callbacks
    useEffect(() => {
        // Prevent double initialization in React StrictMode
        if (!canvasRef.current || initializedRef.current) return

        initializedRef.current = true

        // Create service instance with default config
        const config = createDefaultCanvasConfig()
        serviceRef.current = new EditorService(config)

        const service = serviceRef.current

        // Initialize canvas
        service.initialize(canvasRef.current)

        // Set up callbacks - get fresh store state each time
        service.onSelection((id, element) => {
            useEditorStore.getState().setSelection(id, element)
        })

        service.onModified((id, element) => {
            useEditorStore.getState().updateElement(id, element)
        })

        // Trigger a re-render to indicate initialization is complete
        setInitialized(true)

        // Cleanup
        return () => {
            serviceRef.current?.dispose()
            serviceRef.current = null
            initializedRef.current = false
            resetEditorService()
        }
    }, []) // Empty dependency array - only run once

    // Commands
    const addText = useCallback(async () => {
        await serviceRef.current?.addElement('text' as ElementTypeValue)
    }, [])

    const addRect = useCallback(async () => {
        await serviceRef.current?.addElement('rect' as ElementTypeValue)
    }, [])

    const addCircle = useCallback(async () => {
        await serviceRef.current?.addElement('circle' as ElementTypeValue)
    }, [])

    const addImage = useCallback(async (file: File) => {
        await serviceRef.current?.addImageFromFile(file)
    }, [])

    const addBarcode = useCallback(async () => {
        await serviceRef.current?.addElement('barcode' as ElementTypeValue)
    }, [])

    const addQRCode = useCallback(async () => {
        await serviceRef.current?.addElement('qrcode' as ElementTypeValue)
    }, [])

    const alignCenterHorizontal = useCallback(() => {
        const selectedId = useEditorStore.getState().selectedId
        if (selectedId) {
            serviceRef.current?.align(selectedId, AlignmentType.CENTER_HORIZONTAL)
        }
    }, [])

    const alignCenterVertical = useCallback(() => {
        const selectedId = useEditorStore.getState().selectedId
        if (selectedId) {
            serviceRef.current?.align(selectedId, AlignmentType.CENTER_VERTICAL)
        }
    }, [])

    const updateCanvasSize = useCallback((widthMm: number, heightMm: number) => {
        serviceRef.current?.setCanvasSize(widthMm, heightMm)
        useEditorStore.getState().setCanvasSize(widthMm, heightMm)
    }, [])

    const applyElementPatch = useCallback((id: string, patch: ElementPatch) => {
        serviceRef.current?.applyPatch(id, patch)
        useEditorStore.getState().updateElement(id, patch)
    }, [])

    const exportBMP = useCallback(() => {
        const canvas = serviceRef.current?.getCanvas()
        if (canvas) {
            downloadCanvasAsBMP(canvas, 'tagflow-label.bmp')
        }
    }, [])

    return {
        canvasRef,
        commands: {
            addText,
            addRect,
            addCircle,
            addImage,
            addBarcode,
            addQRCode,
            alignCenterHorizontal,
            alignCenterVertical,
            updateCanvasSize,
            applyElementPatch,
            exportBMP,
        },
    }
}
