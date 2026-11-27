"use client"
import React, { useState } from 'react'
import {
    ArrowUp,
    Loader2,
    Sparkles,
    Wand2,
    X,
} from 'lucide-react'
import { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types'
import { convertToExcalidrawElements } from '@excalidraw/excalidraw'
import axios from 'axios'
import { toast } from '@/components/ui/toast'
import { AI_TOOLS, AiTools, type AiTool } from './aiTools'
import { validateAndCorrectDiagram } from './diagramValidation'

export type { AiTool }
export { AI_TOOLS, AiTools }

interface AiFloatingSidebarProps {
    onClose?: () => void
    onGenerate?: (tool: string, prompt: string, systemPrompt?: string) => void
    projectId?: string
    aiCredits?: number | null
    onAiCreditsChange?: (credits: number) => void
}

type Props = {
    excalidrawAPI: ExcalidrawImperativeAPI | null
}

export default function AiFloatingSidebar({
    onClose,
    onGenerate,
    excalidrawAPI,
    projectId,
    aiCredits = null,
    onAiCreditsChange,
}: Props & AiFloatingSidebarProps) {
    const [selectedTool, setSelectedTool] = useState<string>('mobile')
    const [prompt, setPrompt] = useState<string>('')
    const [loading,setLoading]=useState(false)
  

    const AI_Placeholder_ID = 'ai_generation_placeholder'
    const AI_PLACEHOLDER_IDS = {
        card: AI_Placeholder_ID,
        title: `${AI_Placeholder_ID}_title`,
        subtitle: `${AI_Placeholder_ID}_subtitle`,
        bar1: `${AI_Placeholder_ID}_bar1`,
        bar2: `${AI_Placeholder_ID}_bar2`,
        bar3: `${AI_Placeholder_ID}_bar3`,
    }
    const activeTool = AI_TOOLS.find((t) => t.id === selectedTool) || AI_TOOLS[0]

    const getEmptyCanvasPosition = () => {
        if (!excalidrawAPI) {
            return { x: 100, y: 100 }
        }

        const placeholderIds = Object.values(AI_PLACEHOLDER_IDS)
        const elements = excalidrawAPI
            .getSceneElements()
            .filter((element) => !element.isDeleted && !placeholderIds.includes(element.id))

        if (elements.length === 0) {
            return { x: 100, y: 100 }
        }

        const maxRight = Math.max(...elements.map((el) => el.x + (el.width || 0)))
        const minTop = Math.min(...elements.map((el) => el.y))

        return {
            x: maxRight + 50,
            y: minTop,
        }
    }

    const addAiPlaceholder = () => {
        if (!excalidrawAPI) return

        const position = getEmptyCanvasPosition()

        const placeholderElements = convertToExcalidrawElements(
            [
                // 1. Outer AI Card Container
                {
                    type: 'rectangle',
                    id: AI_PLACEHOLDER_IDS.card,
                    x: position.x,
                    y: position.y,
                    width: 368,
                    height: 220,
                    fillStyle: 'solid',
                    strokeColor: '#8b5cf6',
                    strokeWidth: 2,
                    roughness: 1,
                    backgroundColor: '#ffffff',
                    roundness: { type: 3 },
                },
                // 2. Title Text
                {
                    type: 'text',
                    id: AI_PLACEHOLDER_IDS.title,
                    x: position.x + 24,
                    y: position.y + 24,
                    width: 320,
                    text: '✨ Generating with AI',
                    fontSize: 20,
                    fontFamily: 1,
                    textAlign: 'left',
                    autoResize: false,
                    strokeColor: '#6d28d9',
                },
                // 3. Subtitle Text
                {
                    type: 'text',
                    id: AI_PLACEHOLDER_IDS.subtitle,
                    x: position.x + 24,
                    y: position.y + 58,
                    width: 320,
                    text: 'Preparing your diagram...',
                    fontSize: 14,
                    fontFamily: 1,
                    textAlign: 'left',
                    autoResize: false,
                    strokeColor: '#475569',
                },
                // 4. Skeleton Loading Bar 1
                {
                    type: 'rectangle',
                    id: AI_PLACEHOLDER_IDS.bar1,
                    x: position.x + 24,
                    y: position.y + 102,
                    width: 190,
                    height: 18,
                    fillStyle: 'solid',
                    strokeColor: '#ddd6fe',
                    backgroundColor: '#ddd6fe',
                    roundness: { type: 3 },
                },
                // 5. Skeleton Loading Bar 2
                {
                    type: 'rectangle',
                    id: AI_PLACEHOLDER_IDS.bar2,
                    x: position.x + 24,
                    y: position.y + 134,
                    width: 260,
                    height: 18,
                    fillStyle: 'solid',
                    strokeColor: '#ddd6fe',
                    backgroundColor: '#ddd6fe',
                    roundness: { type: 3 },
                },
                // 6. Skeleton Loading Bar 3
                {
                    type: 'rectangle',
                    id: AI_PLACEHOLDER_IDS.bar3,
                    x: position.x + 24,
                    y: position.y + 166,
                    width: 145,
                    height: 18,
                    fillStyle: 'solid',
                    strokeColor: '#ddd6fe',
                    backgroundColor: '#ddd6fe',
                    roundness: { type: 3 },
                },
            ],
            { regenerateIds: false }
        )

        const placeholderIds = Object.values(AI_PLACEHOLDER_IDS)
        const currentElements = excalidrawAPI
            .getSceneElements()
            .filter((el) => !placeholderIds.includes(el.id))

        excalidrawAPI.updateScene({
            elements: [...currentElements, ...placeholderElements],
            appState: {
                selectedElementIds: { [AI_PLACEHOLDER_IDS.card]: true },
            },
        })
    }

    const removeAiPlaceholder = () => {
        if (!excalidrawAPI) return

        const placeholderIds = Object.values(AI_PLACEHOLDER_IDS)
        const elements = excalidrawAPI.getSceneElements()
        const updatedElements = elements.filter((element) => !placeholderIds.includes(element.id))

        excalidrawAPI.updateScene({ elements: updatedElements })
    }

    const clampNumber = (value: any, fallback: number, min = -10000, max = 10000) => {
        const num = Number(value)
        if (!Number.isFinite(num)) return fallback
        return Math.min(Math.max(num, min), max)
    }

    const normalizeShapeType = (rawType: any): 'rectangle' | 'diamond' | 'ellipse' | 'text' | 'line' => {
        const t = String(rawType || 'rectangle').toLowerCase().trim()
        if (t === 'ellipse' || t === 'circle' || t === 'oval') return 'ellipse'
        if (t === 'diamond' || t === 'decision') return 'diamond'
        if (t === 'text' || t === 'heading' || t === 'label') return 'text'
        if (t === 'line' || t === 'divider') return 'line'
        return 'rectangle'
    }

    const getConnectionPoints = (
        fromNode: any,
        toNode: any,
        origin: { x: number; y: number } = { x: 0, y: 0 }
    ) => {
        const fromX = origin.x + clampNumber(fromNode.x, 0)
        const fromY = origin.y + clampNumber(fromNode.y, 0)
        const fromWidth = clampNumber(fromNode.width, 200, 20, 2000)
        const fromHeight = clampNumber(fromNode.height, 80, 20, 2000)

        const toX = origin.x + clampNumber(toNode.x, 0)
        const toY = origin.y + clampNumber(toNode.y, 0)
        const toWidth = clampNumber(toNode.width, 200, 20, 2000)
        const toHeight = clampNumber(toNode.height, 80, 20, 2000)

        const fromCenterX = fromX + fromWidth / 2
        const fromCenterY = fromY + fromHeight / 2
        const toCenterX = toX + toWidth / 2
        const toCenterY = toY + toHeight / 2

        const dx = toCenterX - fromCenterX
        const dy = toCenterY - fromCenterY

        // -----------------------------
        // Vertical connection
        // -----------------------------
        if (Math.abs(dy) >= Math.abs(dx)) {
            // Target below source
            if (dy > 0) {
                return {
                    startX: fromCenterX,
                    startY: fromY + fromHeight,
                    endX: toCenterX,
                    endY: toY,
                }
            }

            // Target above source
            return {
                startX: fromCenterX,
                startY: fromY,
                endX: toCenterX,
                endY: toY + toHeight,
            }
        }

        // -----------------------------
        // Horizontal connection
        // -----------------------------
        // Target right of source
        if (dx > 0) {
            return {
                startX: fromX + fromWidth,
                startY: fromCenterY,
                endX: toX,
                endY: toCenterY,
            }
        }

        // Target left of source
        return {
            startX: fromX,
            startY: fromCenterY,
            endX: toX + toWidth,
            endY: toCenterY,
        }
    }

    const renderAIDiagram = (diagram: any) => {
        if (!excalidrawAPI) return

        // -----------------------------
        // DIAGRAM ORIGIN
        // -----------------------------
        const origin = getEmptyCanvasPosition()
        const aiElements = Array.isArray(diagram?.elements) ? diagram.elements : []
        const connections = Array.isArray(diagram?.connections) ? diagram.connections : []

        if (!aiElements.length) return

        const runId = Date.now().toString(36)

        // Pre-normalize nodes so shapes & connection geometry share exact coordinates
        const sanitizedNodes: any[] = aiElements.map((element: any, index: number) => ({
            ...element,
            id: String(element?.id || `node_${index}`),
            _shapeType: normalizeShapeType(element?.type),
            x: clampNumber(element?.x, 0, -5000, 10000),
            y: clampNumber(element?.y, index * 110, -5000, 10000),
            width: clampNumber(element?.width, 200, 20, 2000),
            height: clampNumber(element?.height, 80, 20, 2000),
        }))

        const isPointInsideNode = (px: number, py: number, box: any) =>
            px >= box.x && px <= box.x + box.width && py >= box.y && py <= box.y + box.height

        // Identify container boxes that enclose other non-text shapes
        const containerIds = new Set<string>()
        sanitizedNodes.forEach((candidate) => {
            if (candidate._shapeType !== 'rectangle') return
            const enclosesChild = sanitizedNodes.some((other) => {
                if (other.id === candidate.id || other._shapeType === 'text' || other._shapeType === 'line') {
                    return false
                }
                const cx = other.x + other.width / 2
                const cy = other.y + other.height / 2
                return isPointInsideNode(cx, cy, candidate) && candidate.width * candidate.height > other.width * other.height * 1.4
            })
            if (enclosesChild || (candidate.strokeStyle === 'dashed' && candidate.width >= 240 && candidate.height >= 200)) {
                containerIds.add(candidate.id)
            }
        })

        // Merge orphan standalone text sitting inside a blank non-container shape, and auto-size nodes
        const consumedTextIds = new Set<string>()
        sanitizedNodes.forEach((node) => {
            if (node._shapeType === 'text' || node._shapeType === 'line' || containerIds.has(node.id)) return

            let text = String(node.text ?? node.label ?? '').trim()
            if (!text) {
                const insideText = sanitizedNodes.find((t) => {
                    if (t._shapeType !== 'text' || consumedTextIds.has(t.id)) return false
                    const tx = t.x + (t.width || 80) / 2
                    const ty = t.y + Math.min(t.height || 30, 36) / 2
                    return isPointInsideNode(tx, ty, node)
                })
                if (insideText) {
                    text = String(insideText.text ?? insideText.label ?? '').trim()
                    consumedTextIds.add(insideText.id)
                }
            }

            // Fallback to readable name from id if AI still omitted text on a node
            if (!text && node.id) {
                const prettyId = node.id
                    .replace(/^(node|box|shape|step)_/i, '')
                    .replace(/[_-]+/g, ' ')
                    .trim()
                if (prettyId && !/^\d+$/.test(prettyId)) {
                    text = prettyId.replace(/\b\w/g, (ch: string) => ch.toUpperCase())
                }
            }

            node._resolvedText = text
            if (text) {
                const fs = clampNumber(node.fontSize, 16, 10, 64)
                const longestLine = Math.max(...text.split('\n').map((l: string) => l.length), 1)
                const minWidthForText = Math.min(340, Math.max(150, Math.round(longestLine * (fs * 0.62) + 40)))
                node.width = Math.max(node.width, minWidthForText)
            }
        })

        // Push apart overlapping non-container nodes so boxes never collide
        const innerNodes = sanitizedNodes.filter(
            (n) => n._shapeType !== 'text' && n._shapeType !== 'line' && !containerIds.has(n.id)
        )
        const minGap = 32
        for (let pass = 0; pass < 3; pass++) {
            for (let i = 0; i < innerNodes.length; i++) {
                for (let j = i + 1; j < innerNodes.length; j++) {
                    const a = innerNodes[i]
                    const b = innerNodes[j]
                    const overlapX = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) + minGap
                    const overlapY = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) + minGap
                    if (overlapX > 0 && overlapY > 0) {
                        if (overlapY <= overlapX) {
                            const shift = Math.ceil(overlapY / 2)
                            if (a.y <= b.y) {
                                a.y -= shift
                                b.y += shift
                            } else {
                                b.y -= shift
                                a.y += shift
                            }
                        } else {
                            const shift = Math.ceil(overlapX / 2)
                            if (a.x <= b.x) {
                                a.x -= shift
                                b.x += shift
                            } else {
                                b.x -= shift
                                a.x += shift
                            }
                        }
                    }
                }
            }
        }

        // -----------------------------
        // HELPER - FIND AI NODE
        // -----------------------------
        const getNode = (id: string) => {
            return sanitizedNodes.find((element: any) => element.id === id)
        }

        const normalizeColor = (val: any, fallback: string) => {
            if (typeof val === 'string' && val.trim() && val.trim() !== 'none') {
                return val.trim()
            }
            return fallback
        }

        const getHexLuminance = (color: string): number | null => {
            const raw = color.trim().toLowerCase()
            if (raw === 'transparent') return 1
            if (!raw.startsWith('#')) return null
            let hex = raw.slice(1)
            if (hex.length === 3) {
                hex = hex
                    .split('')
                    .map((c) => c + c)
                    .join('')
            }
            if (hex.length !== 6) return null
            const r = parseInt(hex.slice(0, 2), 16)
            const g = parseInt(hex.slice(2, 4), 16)
            const b = parseInt(hex.slice(4, 6), 16)
            if ([r, g, b].some(Number.isNaN)) return null
            return (0.299 * r + 0.587 * g + 0.114 * b) / 255
        }

        const getReadableTextColor = (bgColor: string, preferredTextColor?: any) => {
            const bgLum = getHexLuminance(bgColor) ?? 1
            const fallback = bgLum < 0.55 ? '#ffffff' : '#1e293b'

            if (typeof preferredTextColor === 'string' && preferredTextColor.trim()) {
                const candidate = preferredTextColor.trim()
                const candidateLum = getHexLuminance(candidate)
                if (candidateLum !== null && Math.abs(bgLum - candidateLum) >= 0.35) {
                    return candidate
                }
            }

            return fallback
        }

        const normalizeStrokeStyle = (val: any): 'solid' | 'dashed' | 'dotted' => {
            if (val === 'dashed' || val === 'dotted') return val
            return 'solid'
        }

        const normalizeFillStyle = (val: any): 'solid' | 'hachure' | 'cross-hatch' => {
            if (val === 'hachure' || val === 'cross-hatch') return val
            return 'solid'
        }

        const normalizeFontFamily = (val: any): 1 | 2 | 3 => {
            if (val === 2 || val === 3) return val
            return 1
        }

        const normalizeTextAlign = (val: any): 'left' | 'center' | 'right' => {
            if (val === 'left' || val === 'right') return val
            return 'center'
        }

        const normalizeVerticalAlign = (val: any): 'top' | 'middle' | 'bottom' => {
            if (val === 'top' || val === 'bottom') return val
            return 'middle'
        }

        // -----------------------------
        // CREATE SHAPES (Z-ORDERED)
        // -----------------------------
        const containerElements: any[] = []
        const innerShapeElements: any[] = []
        const standaloneTextElements: any[] = []

        const orderedNodes = [...sanitizedNodes].sort((a, b) => {
            const aCont = containerIds.has(a.id) ? 0 : 1
            const bCont = containerIds.has(b.id) ? 0 : 1
            if (aCont !== bCont) return aCont - bCont
            if (aCont === 0) return b.width * b.height - a.width * a.height
            return 0
        })

        orderedNodes.forEach((element: any, index: number) => {
            if (element._shapeType === 'text' && consumedTextIds.has(element.id)) return

            const x = origin.x + element.x
            const y = origin.y + element.y
            const width = element.width
            const height = element.height
            const elementId = `${runId}_${element.id}_${index}`
            const strokeColor = normalizeColor(element.strokeColor, '#1e293b')
            const backgroundColor = normalizeColor(element.backgroundColor, '#ffffff')
            const strokeWidth = clampNumber(element.strokeWidth, 2, 1, 8)
            const strokeStyle = normalizeStrokeStyle(element.strokeStyle)
            const fillStyle = normalizeFillStyle(element.fillStyle)
            const roughness = clampNumber(element.roughness, 1, 0, 2)
            const opacity = clampNumber(element.opacity, 100, 10, 100)
            const fontSize = clampNumber(element.fontSize, 16, 10, 64)
            const fontFamily = normalizeFontFamily(element.fontFamily)
            const textAlign = normalizeTextAlign(element.textAlign)
            const verticalAlign = containerIds.has(element.id)
                ? 'top'
                : normalizeVerticalAlign(element.verticalAlign)
            const labelText = String(element._resolvedText ?? element.text ?? element.label ?? '').trim()

            if (element._shapeType === 'text') {
                if (!labelText) return
                const explicitWidth = Number(element.width)
                const hasExplicitWidth = Number.isFinite(explicitWidth) && explicitWidth > 0

                const textCenterX = element.x + element.width / 2
                const textCenterY = element.y + Math.min(element.height, 40) / 2
                const enclosingContainer = sanitizedNodes
                    .filter(
                        (candidate: any) =>
                            candidate.id !== element.id &&
                            candidate._shapeType !== 'text' &&
                            candidate._shapeType !== 'line' &&
                            textCenterX >= candidate.x &&
                            textCenterX <= candidate.x + candidate.width &&
                            textCenterY >= candidate.y &&
                            textCenterY <= candidate.y + candidate.height
                    )
                    .sort((a: any, b: any) => a.width * a.height - b.width * b.height)[0]

                const effectiveBg = enclosingContainer
                    ? normalizeColor(enclosingContainer.backgroundColor, '#ffffff')
                    : '#ffffff'

                const standaloneTextColor = getReadableTextColor(
                    effectiveBg,
                    element.textColor ?? (strokeColor !== 'transparent' ? strokeColor : undefined)
                )

                standaloneTextElements.push({
                    id: elementId,
                    type: 'text' as const,
                    x,
                    y,
                    ...(hasExplicitWidth ? { width, autoResize: false } : {}),
                    text: labelText,
                    fontSize,
                    fontFamily,
                    textAlign,
                    strokeColor: standaloneTextColor,
                    opacity,
                })
                return
            }

            if (element._shapeType === 'line') {
                innerShapeElements.push({
                    id: elementId,
                    type: 'line' as const,
                    x,
                    y,
                    width,
                    height: 0,
                    points: [
                        [0, 0],
                        [width, 0],
                    ] as any,
                    strokeColor: strokeColor === 'transparent' ? '#64748b' : strokeColor,
                    strokeWidth,
                    strokeStyle,
                    roughness,
                    opacity,
                })
                return
            }

            const roundness =
                element.roundness === 0
                    ? null
                    : element._shapeType === 'rectangle'
                      ? { type: 3 }
                      : { type: 2 }

            const labelStrokeColor = getReadableTextColor(backgroundColor, element.textColor)

            const shapeObj = {
                id: elementId,
                type: element._shapeType,
                x,
                y,
                width,
                height,
                strokeColor,
                backgroundColor,
                fillStyle,
                strokeWidth,
                strokeStyle,
                roughness,
                opacity,
                roundness,
                ...(labelText
                    ? {
                          label: {
                              text: labelText,
                              fontSize,
                              fontFamily,
                              textAlign,
                              verticalAlign,
                              strokeColor: labelStrokeColor,
                          },
                      }
                    : {}),
            }

            if (containerIds.has(element.id)) {
                containerElements.push(shapeObj)
            } else {
                innerShapeElements.push(shapeObj)
            }
        })

        // -----------------------------
        // CREATE CONNECTIONS
        // -----------------------------
        const connectionElements = connections.flatMap((conn: any, index: number) => {
            const fromNode = getNode(String(conn?.from || ''))
            const toNode = getNode(String(conn?.to || ''))

            if (!fromNode || !toNode) return []

            const { startX, startY, endX, endY } = getConnectionPoints(fromNode, toNode, origin)
            const dx = endX - startX
            const dy = endY - startY

            if (dx === 0 && dy === 0) return []

            const arrowStrokeColor = normalizeColor(conn?.strokeColor, '#475569')
            const arrowLabel = String(conn?.label || '').trim()

            // Use orthogonal elbow routing when connecting across both columns and rows
            const points: [number, number][] =
                Math.abs(dx) > 60 && Math.abs(dy) > 36
                    ? [
                          [0, 0],
                          [Math.round(dx / 2), 0],
                          [Math.round(dx / 2), dy],
                          [dx, dy],
                      ]
                    : [
                          [0, 0],
                          [dx, dy],
                      ]

            // Keep points[0] at [0, 0] and ensure width/height are non-negative for Excalidraw LinearElementEditor
            const xs = points.map((p) => p[0])
            const ys = points.map((p) => p[1])
            const boxWidth = Math.max(1, Math.max(...xs) - Math.min(...xs))
            const boxHeight = Math.max(0, Math.max(...ys) - Math.min(...ys))

            return [
                {
                    id: `${runId}_conn_${conn?.id || index}`,
                    type: 'arrow' as const,
                    x: startX,
                    y: startY,
                    width: boxWidth,
                    height: boxHeight,
                    points: points as any,
                    strokeColor: arrowStrokeColor,
                    strokeWidth: clampNumber(conn?.strokeWidth, 2, 1, 8),
                    strokeStyle: normalizeStrokeStyle(conn?.strokeStyle),
                    roughness: 1,
                    endArrowhead: 'arrow' as const,
                    ...(arrowLabel
                        ? {
                              label: {
                                  text: arrowLabel,
                                  fontSize: 12,
                                  fontFamily: 1 as const,
                                  strokeColor: arrowStrokeColor === 'transparent' ? '#334155' : arrowStrokeColor,
                              },
                          }
                        : {}),
                },
            ]
        })

        const convertedElements = convertToExcalidrawElements(
            [
                ...containerElements,
                ...innerShapeElements,
                ...connectionElements,
                ...standaloneTextElements,
            ] as any,
            { regenerateIds: false }
        )

        const placeholderIds = Object.values(AI_PLACEHOLDER_IDS)
        const existingElements = excalidrawAPI
            .getSceneElements()
            .filter((el) => !placeholderIds.includes(el.id))

        const selectedIds: Record<string, true> = {}
        convertedElements.forEach((el) => {
            selectedIds[el.id] = true
        })

        excalidrawAPI.updateScene({
            elements: [...existingElements, ...convertedElements],
            appState: {
                selectedElementIds: selectedIds,
            },
        })
        excalidrawAPI.setActiveTool({ type: 'selection' })

        if (convertedElements.length > 0 && typeof excalidrawAPI.scrollToContent === 'function') {
            excalidrawAPI.scrollToContent(convertedElements, {
                fitToContent: true,
                animate: true,
            })
        }
    }

    const isOutOfCredits = aiCredits !== null && aiCredits <= 0

    const onClickGenerate = async () => {
        if (!prompt.trim() || loading || isOutOfCredits) return

        const currentAiTool = AiTools.find((t) => t.id === selectedTool || t.name === selectedTool) || AiTools[0]
        setLoading(true)
        addAiPlaceholder()

        try {
            const result = await axios.post('/api/ai', {
                userInput: prompt,
                toolId: currentAiTool?.id,
                type: currentAiTool?.name,
                projectId,
            })

            console.log(result.data)
            removeAiPlaceholder()

            if (typeof result.data?.aiCredits === 'number') {
                onAiCreditsChange?.(result.data.aiCredits)
            }

            if (result.data?.success && result.data?.diagramResult) {
                const validated = validateAndCorrectDiagram(result.data.diagramResult)
                if (validated.issues.length > 0) {
                    console.debug('[DiagramValidation]', validated.stats, validated.issues)
                }
                renderAIDiagram(validated.diagram)
                if (onGenerate) {
                    onGenerate(currentAiTool.name, prompt, currentAiTool.prompt)
                }
            } else {
                toast.add({
                    title: 'Generation failed',
                    description: result.data?.error || 'Could not generate diagram from AI response.',
                })
            }
        } catch (err: any) {
            console.error('Error in AI generate:', err)
            if (typeof err?.response?.data?.aiCredits === 'number') {
                onAiCreditsChange?.(err.response.data.aiCredits)
            }
            toast.add({
                title: err?.response?.status === 403 ? 'AI Limit Reached' : 'AI request error',
                description: err?.response?.data?.error || err?.message || 'Failed to reach AI endpoint.',
            })
        } finally {
            setLoading(false)
            removeAiPlaceholder()
        }
    }

    return (
        <div className="absolute z-[999] mt-10 right-3 sm:right-6 bottom-16 sm:bottom-20 w-[min(410px,calc(100vw-1.5rem))] max-h-[calc(100%-84px)] sm:max-h-[calc(100%-85px)] overflow-y-auto bg-white border border-gray-200/90 rounded-2xl shadow-2xl p-4 select-none animate-in fade-in-0 zoom-in-95 duration-150">
            {/* 1. Header */}
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2.5">
                    <div className="flex items-center justify-center w-9 h-9 rounded-full bg-[#7ee0b3] border border-[#5fc797] shadow-xs shrink-0">
                        <Sparkles className="w-4 h-4 text-[#0d2e22]" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-gray-900 leading-none">AI Helper</h3>
                        <p className="text-[11px] text-gray-500 mt-1">Turn your ideas into visual content</p>
                    </div>
                </div>
                {onClose && (
                    <button
                        onClick={onClose}
                        className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition cursor-pointer"
                    >
                        <X size={16} />
                    </button>
                )}
            </div>

            {/* 2. Tool Section Header */}
            <div className="mt-3.5 mb-2 ">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    What do you want to create?
                </span>
            </div>

            {/* 3. 2-Column Tools Grid */}
            <div className="grid grid-cols-2 gap-2.5">
                {AI_TOOLS.map((tool) => {
                    const Icon = tool.icon
                    const isSelected = selectedTool === tool.id
                    return (
                        <button
                            key={tool.id}
                            type="button"
                            onClick={() => setSelectedTool(tool.id)}
                            className={`relative flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition cursor-pointer ${isSelected
                                    ? 'border-[#5fc797] bg-[#eef9f3]/70 shadow-xs ring-1 ring-[#7ee0b3]'
                                    : 'border-gray-200/80 bg-white hover:bg-gray-50 hover:border-gray-300'
                                }`}
                        >
                            {isSelected && (
                                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#1f7a58]" />
                            )}
                            <div className={`p-2 rounded-lg flex items-center justify-center shrink-0 ${tool.bgColor}`}>
                                <Icon className={`w-4 h-4 ${tool.color}`} />
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="text-[11px] font-bold text-gray-800 truncate leading-tight">
                                    {tool.name}
                                </div>
                                <div className="text-[10px] text-gray-500 truncate leading-tight mt-0.5">
                                    {tool.desc}
                                </div>
                            </div>
                        </button>
                    )
                })}
            </div>

            {/* 4. Prompt Section */}
            <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                    <div>
                        <h4 className="text-xs font-bold text-gray-800">Describe your idea</h4>
                        <p className="text-[11px] text-gray-500">AI will generate it directly on your canvas</p>
                    </div>
                    <Wand2 className="w-3.5 h-3.5 text-[#1f7a58]" />
                </div>

                <div className="rounded-xl border border-gray-200 p-3 bg-white focus-within:border-[#5fc797] focus-within:ring-1 focus-within:ring-[#7ee0b3] transition shadow-xs">
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="E.g. Create a customer onboarding flow with signup, email verification and subscription decision..."
                        className="w-full text-xs text-gray-800 placeholder-gray-400 bg-transparent resize-none outline-none leading-relaxed min-h-[92px]"
                        rows={4}
                    />
                    <div className="flex items-center justify-between pt-2.5 mt-2 border-t border-gray-100">
                        <span className="px-2.5 py-0.5 rounded-full border border-[#c3e6d4] text-[10px] font-medium text-[#17523c] bg-[#eef9f3]">
                            {activeTool.name}
                        </span>
                        <button
                            onClick={onClickGenerate}
                            disabled={!prompt.trim() || loading || isOutOfCredits}
                            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#7ee0b3] hover:bg-[#69d4a3] border border-[#5fc797] text-[#0d2e22] text-xs font-bold transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
                        >
                            <span>{loading ? <Loader2 className='w-3.5 h-3.5 animate-spin'/> : isOutOfCredits ? 'Limit reached' : 'Generate'}</span>
                            <ArrowUp size={12} />
                        </button>
                    </div>
                </div>
            </div>

            {/* 5. Footer */}
            <div className="flex items-center justify-between mt-3 text-[10px] text-gray-400">
                <span>
                    {aiCredits !== null
                        ? isOutOfCredits
                            ? '0 Credit Left'
                            : `${aiCredits} AI ${aiCredits === 1 ? 'use' : 'uses'} left for this project`
                        : 'AI generated content can be edited afterwards'}
                </span>
                <div className="flex items-center gap-1 font-medium">
                    <Sparkles size={10} />
                    <span>AI</span>
                </div>
            </div>
        </div>
    )
}
