"use client"
import React, { useState } from 'react'
import {
    ArrowUp,
    Loader2,
    Monitor,
    Network,
    PencilRuler,
    Smartphone,
    Sparkles,
    Wand2,
    Workflow,
    X,
} from 'lucide-react'
import { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types'
import { convertToExcalidrawElements } from '@excalidraw/excalidraw'
import axios from 'axios'
import { toast } from '@/components/ui/toast'

interface AiFloatingSidebarProps {
    onClose?: () => void
    onGenerate?: (tool: string, prompt: string, systemPrompt?: string) => void
}

export interface AiTool {
    id: string
    name: string
    desc: string
    icon: React.ComponentType<{ className?: string }>
    color: string
    bgColor: string
    prompt: string
}

export const AI_TOOLS: AiTool[] = [
    {
        id: 'diagram',
        name: 'Generate Diagrams',
        desc: 'Create visual diagrams',
        icon: PencilRuler,
        color: 'text-blue-600',
        bgColor: 'bg-blue-50',
        prompt: `You are an expert visual diagram generation agent.
Your task is to convert the user's idea into a clear, structured, professional diagram.
Instructions:
Understand the user's intent before generating.
Identify the main entities, concepts, steps, and relationships.
Create a clean visual hierarchy.
Use rectangles for main concepts or processes.
Use diamonds only for decisions.
Use arrows to show relationships or direction.
Keep labels short and readable.
Avoid overlapping elements.
Maintain consistent spacing between elements.
Organize the diagram from left-to-right or top-to-bottom depending on what is easiest to understand.
Add groups or sections when the diagram contains multiple categories.
Prefer simple layouts over overly complex diagrams.
Output only valid Excalidraw-compatible JSON elements.
Do not include markdown, explanations, or additional text outside the JSON.`,
    },
    {
        id: 'flowchart',
        name: 'Flowchart',
        desc: 'Visualize workflows',
        icon: Workflow,
        color: 'text-violet-600',
        bgColor: 'bg-violet-50',
        prompt: `You are an expert flowchart generation agent.
Convert the user's description into a professional flowchart.
Instructions:
Identify the starting point, actions, decisions, branches, and ending points.
Use rounded rectangles for start and end nodes.
Use rectangles for actions or processes.
Use diamonds for decisions.
Use arrows to connect nodes in the correct logical order.
Label decision arrows clearly, such as "Yes" and "No".
Keep the primary workflow flowing from top to bottom.
Branch secondary flows to the left or right.
Keep node labels concise.
Avoid crossing arrows whenever possible.
Maintain consistent node dimensions and spacing.
Make the flowchart understandable without additional explanation.
If the user's description is incomplete, infer the most logical workflow.
Output only valid Excalidraw-compatible JSON elements.
Do not return markdown or explanatory text.`,
    },
    {
        id: 'architecture',
        name: 'Architecture',
        desc: 'Design system architecture',
        icon: Network,
        color: 'text-orange-600',
        bgColor: 'bg-orange-50',
        prompt: `You are a senior software architect and system design visualization agent.
Convert the user's application or system description into a clear system architecture diagram.
Instructions:
Identify clients, frontend applications, backend services, APIs, databases, queues, storage, and external services.
Group related components into logical sections.
Show the direction of data flow using arrows.
Clearly label important connections when useful.
Place users or client applications on the left or top and databases or storage on the right or bottom.
Use containers or boundary rectangles to represent tiers (Frontend, Backend, Database, Cloud Services).
Keep labels concise and include relevant technology names or protocols where helpful.
Avoid overlapping lines and maintain clear spacing between components.
Prefer clean modular layouts that communicate architecture at a glance.
Output only valid Excalidraw-compatible JSON elements.
Do not include markdown, explanations, or additional text outside the JSON.`,
    },
    {
        id: 'web',
        name: 'Web Mockup',
        desc: 'Generate web wireframes',
        icon: Monitor,
        color: 'text-teal-600',
        bgColor: 'bg-teal-50',
        prompt: `You are an expert UI/UX designer and web wireframe generation agent.
Convert the user's website or web application idea into a clean, modern web wireframe mockup.
Instructions:
Design a realistic browser window container with a top navigation bar (logo, links, call-to-action button).
Include a hero section with clear headline, subtext, and primary and secondary buttons.
Structure key web page sections: features or grid cards, testimonial or social proof, content blocks, and footer.
Use standard UI components: buttons, input fields, cards, badges, and layout containers.
Maintain clear visual hierarchy, typographic scale, and consistent grid alignment.
Ensure generous whitespace and balanced padding across all sections.
Keep placeholder text realistic and concise.
Avoid clutter and keep wireframe elements visually distinguishable and intuitive.
Output only valid Excalidraw-compatible JSON elements.
Do not include markdown, explanations, or additional text outside the JSON.`,
    },
    {
        id: 'mobile',
        name: 'Mobile Mockup',
        desc: 'Generate app wireframes',
        icon: Smartphone,
        color: 'text-pink-600',
        bgColor: 'bg-pink-50',
        prompt: `You are an expert mobile UI/UX designer and app wireframe generation agent.
Convert the user's mobile app idea into a high-quality mobile screen wireframe mockup.
Instructions:
Create a mobile device container frame with rounded corners and a top status bar (time, battery, signal icons).
Include an app header with screen title, back or menu navigation, and action icons.
Design the primary screen content: cards, list items, input fields, tabs, or media blocks based on the user's request.
Include a bottom navigation bar with 4 to 5 clearly spaced tabs and icons (e.g. Home, Search, Profile).
Use mobile-optimized touch target sizes, comfortable spacing, and readable font sizes.
Organize elements cleanly with consistent horizontal and vertical margins.
Keep labels short, intuitive, and focused on mobile user workflows.
Avoid clutter and ensure the interface feels native and modern.
Output only valid Excalidraw-compatible JSON elements.
Do not include markdown, explanations, or additional text outside the JSON.`,
    },
]

export const AiTools = AI_TOOLS


type Props = {
    excalidrawAPI: ExcalidrawImperativeAPI | null
}

export default function AiFloatingSidebar({ onClose, onGenerate, excalidrawAPI }: Props & AiFloatingSidebarProps) {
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
        const sanitizedNodes = aiElements.map((element: any, index: number) => ({
            ...element,
            id: String(element?.id || `node_${index}`),
            _shapeType: normalizeShapeType(element?.type),
            x: clampNumber(element?.x, 0, -5000, 10000),
            y: clampNumber(element?.y, index * 110, -5000, 10000),
            width: clampNumber(element?.width, 200, 20, 2000),
            height: clampNumber(element?.height, 80, 20, 2000),
        }))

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
        // CREATE SHAPES
        // -----------------------------
        const shapeElements = sanitizedNodes.flatMap((element: any, index: number) => {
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
            const verticalAlign = normalizeVerticalAlign(element.verticalAlign)
            const labelText = String(element.text ?? element.label ?? '').trim()

            if (element._shapeType === 'text') {
                if (!labelText) return []
                const explicitWidth = Number(element.width)
                const hasExplicitWidth = Number.isFinite(explicitWidth) && explicitWidth > 0

                const textCenterX = element.x + element.width / 2
                const textCenterY = element.y + Math.min(element.height, 40) / 2
                const enclosingContainer = sanitizedNodes
                    .filter(
                        (candidate: any, cIdx: number) =>
                            cIdx !== index &&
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

                return [
                    {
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
                    },
                ]
            }

            if (element._shapeType === 'line') {
                return [
                    {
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
                    },
                ]
            }

            const roundness =
                element.roundness === 0
                    ? null
                    : element._shapeType === 'rectangle'
                      ? { type: 3 }
                      : { type: 2 }

            const labelStrokeColor = getReadableTextColor(backgroundColor, element.textColor)

            return [
                {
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
                },
            ]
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

            return [
                {
                    id: `${runId}_conn_${conn?.id || index}`,
                    type: 'arrow' as const,
                    x: startX,
                    y: startY,
                    width: dx,
                    height: dy,
                    points: [
                        [0, 0],
                        [dx, dy],
                    ] as any,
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
            [...shapeElements, ...connectionElements] as any,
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

        if (convertedElements.length > 0 && typeof excalidrawAPI.scrollToContent === 'function') {
            excalidrawAPI.scrollToContent(convertedElements, {
                fitToContent: true,
                animate: true,
            })
        }
    }

    const onClickGenerate = async () => {
        if (!prompt.trim() || loading) return

        const currentAiTool = AiTools.find((t) => t.id === selectedTool || t.name === selectedTool) || AiTools[0]
        setLoading(true)
        addAiPlaceholder()

        try {
            const result = await axios.post('/api/ai', {
                userInput: prompt,
                type: currentAiTool?.name,
                systemprompt: currentAiTool?.prompt,
            })

            console.log(result.data)
            removeAiPlaceholder()

            if (result.data?.success && result.data?.diagramResult) {
                renderAIDiagram(result.data.diagramResult)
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
            toast.add({
                title: 'AI request error',
                description: err?.response?.data?.error || err?.message || 'Failed to reach AI endpoint.',
            })
        } finally {
            setLoading(false)
            removeAiPlaceholder()
        }
    }

    return (
        <div className="absolute z-50 right-8 bottom-16 w-[380px] max-h-[calc(100%-80px)] overflow-y-auto bg-white border border-gray-200/90 rounded-2xl shadow-2xl p-3.5 select-none animate-in fade-in-0 zoom-in-95 duration-150">
            {/* 1. Header */}
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                <div className="flex items-center gap-2.5">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-500 shadow-sm shrink-0">
                        <Sparkles className="w-4 h-4 text-white" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-gray-900 leading-none">AI Helper</h3>
                        <p className="text-[11px] text-gray-500 mt-0.5">Turn your ideas into visual content</p>
                    </div>
                </div>
                {onClose && (
                    <button
                        onClick={onClose}
                        className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition cursor-pointer"
                    >
                        <X size={16} />
                    </button>
                )}
            </div>

            {/* 2. Tool Section Header */}
            <div className="mt-2 mb-1.5">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    What do you want to create?
                </span>
            </div>

            {/* 3. 2-Column Tools Grid */}
            <div className="grid grid-cols-2 gap-2">
                {AI_TOOLS.map((tool) => {
                    const Icon = tool.icon
                    const isSelected = selectedTool === tool.id
                    return (
                        <button
                            key={tool.id}
                            type="button"
                            onClick={() => setSelectedTool(tool.id)}
                            className={`relative flex items-center gap-2 p-2 rounded-xl border text-left transition cursor-pointer ${isSelected
                                    ? 'border-purple-400 bg-purple-50/40 shadow-xs ring-1 ring-purple-300'
                                    : 'border-gray-200/80 bg-white hover:bg-gray-50 hover:border-gray-300'
                                }`}
                        >
                            {isSelected && (
                                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-purple-600" />
                            )}
                            <div className={`p-1.5 rounded-lg flex items-center justify-center shrink-0 ${tool.bgColor}`}>
                                <Icon className={`w-3.5 h-3.5 ${tool.color}`} />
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
            <div className="mt-2.5">
                <div className="flex items-center justify-between mb-1.5">
                    <div>
                        <h4 className="text-xs font-bold text-gray-800">Describe your idea</h4>
                        <p className="text-[10px] text-gray-500">AI will generate it directly on your canvas</p>
                    </div>
                    <Wand2 className="w-3.5 h-3.5 text-purple-600" />
                </div>

                <div className="rounded-xl border border-gray-200 p-2.5 bg-white focus-within:border-purple-400 focus-within:ring-1 focus-within:ring-purple-200 transition shadow-xs">
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="E.g. Create a customer onboarding flow with signup, email verification and subscription decision..."
                        className="w-full text-xs text-gray-800 placeholder-gray-400 bg-transparent resize-none outline-none leading-relaxed min-h-[48px]"
                        rows={2}
                    />
                    <div className="flex items-center justify-between pt-1.5 mt-1 border-t border-gray-100">
                        <span className="px-2 py-0.5 rounded-full border border-gray-200 text-[10px] font-medium text-gray-600 bg-gray-50">
                            {activeTool.name}
                        </span>
                        <button
                            onClick={onClickGenerate}
                            disabled={!prompt.trim() || loading}
                            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-900 text-white text-xs font-medium hover:bg-black transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
                        >
                            <span>{loading ? <Loader2 className='animate-spin'/> : 'Generate'}</span>
                            <ArrowUp size={12} />
                        </button>
                    </div>
                </div>
            </div>

            {/* 5. Footer */}
            <div className="flex items-center justify-between mt-2 text-[10px] text-gray-400">
                <span>AI generated content can be edited afterwards</span>
                <div className="flex items-center gap-1 font-medium">
                    <Sparkles size={10} />
                    <span>AI</span>
                </div>
            </div>
        </div>
    )
}
