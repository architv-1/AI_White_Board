"use client"
import React, { useState } from 'react'
import {
    ArrowUp,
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
import { convertToExcalidrawElements } from '@excalidraw/excalidraw/'

interface AiFloatingSidebarProps {
    onClose?: () => void
    onGenerate?: (tool: string, prompt: string) => void
}

const AI_TOOLS = [
    {
        id: 'diagram',
        name: 'Generate Diagrams',
        desc: 'Create visual diagrams',
        icon: PencilRuler,
        color: 'text-blue-600',
        bgColor: 'bg-blue-50',
    },
    {
        id: 'flowchart',
        name: 'Flowchart',
        desc: 'Visualize workflows',
        icon: Workflow,
        color: 'text-purple-600',
        bgColor: 'bg-purple-50',
    },
    {
        id: 'architecture',
        name: 'Architecture',
        desc: 'Design system arch...',
        icon: Network,
        color: 'text-amber-600',
        bgColor: 'bg-amber-50',
    },
    {
        id: 'web',
        name: 'Web Mockup',
        desc: 'Generate web wire...',
        icon: Monitor,
        color: 'text-teal-600',
        bgColor: 'bg-teal-50',
    },
    {
        id: 'mobile',
        name: 'Mobile Mockup',
        desc: 'Generate app wiref...',
        icon: Smartphone,
        color: 'text-pink-600',
        bgColor: 'bg-pink-50',
    },
]

type Props = {
    excalidrawAPI: ExcalidrawImperativeAPI | null
}

export default function AiFloatingSidebar({ onClose, onGenerate, excalidrawAPI }: Props & AiFloatingSidebarProps) {
    const [selectedTool, setSelectedTool] = useState<string>('mobile')
    const [prompt, setPrompt] = useState<string>('')
    const [loading, setLoading] = useState<boolean>(false)
    const AI_Placeholder_ID= 'ai_generation_placeholder'
    const activeTool = AI_TOOLS.find((t) => t.id === selectedTool) || AI_TOOLS[0]

    const handleGenerate = () => {
        if (!prompt.trim() || loading) return
        setLoading(true)
        if (onGenerate) {
            onGenerate(activeTool.name, prompt)
        }
        setTimeout(() => {
            setLoading(false)
        }, 1500)
    }

    const getEmptyCanvasPosition=()=>{
        if(!excalidrawAPI){
            return {x:100,y:100}
        }

        const elements = excalidrawAPI.getSceneElements().filter(element=>!element.isDeleted)

        if(elements.length===0){
             return {x:100,y:100}
        }

        const maxRight = Math.max(...elements.map(el=>el.x+el.width))
        const minTop = Math.min(...elements.map(el=>el.y))

        return {
            x:maxRight+50,
            y:minTop
        }
    }

    const addAiPlaceholder=()=>{
        if(!excalidrawAPI) return

        const position = getEmptyCanvasPosition()
        const placeholderElements = convertToExcalidrawElements([
           {
            type:'rectangle',
            id:AI_Placeholder_ID,
            x:position.x,
            y:position.y,
            width:420,
            height:350,
            fillStyle:'solid',
            strokeColor:'#0f172a',
            roughness:2,
            color:'red'
           },
        ])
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
                            onClick={handleGenerate}
                            disabled={!prompt.trim() || loading}
                            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-900 text-white text-xs font-medium hover:bg-black transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
                        >
                            <span>{loading ? 'Generating...' : 'Generate'}</span>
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
