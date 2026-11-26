"use client"
import React, { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { convertToExcalidrawElements } from '@excalidraw/excalidraw'
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types'
import { getViewportCenterPosition } from './canvasHelpers'

interface EmojiIconsPickerProps {
    excalidrawAPI: ExcalidrawImperativeAPI | null
    onClose: () => void
}

type IconMap = Record<string, React.ComponentType<{ className?: string }>>

const EMOJI_LIST = [
    '😀', '😄', '😁', '😂', '🥰', '😎', '🤩', '🤔',
    '🤯', '🥳', '🙌', '👏', '👍', '👎', '👌', '✌️',
    '🚀', '✨', '🔥', '💡', '⚡', '🎯', '🏆', '🎉',
    '✅', '❌', '⚠️', '❓', '❗', '💬', '📌', '📍',
    '📝', '📋', '📊', '📈', '📉', '🗂️', '📁', '🔗',
    '💻', '📱', '🖥️', '⚙️', '🔒', '🔑', '🛡️', '🌐',
    '❤️', '💜', '💙', '💚', '💛', '🧡', '⭐', '🌟',
    '➡️', '⬅️', '⬆️', '⬇️', '🔄', '➕', '➖', '🔔',
]

const ICON_BADGE_THEMES = [
    { bg: 'bg-amber-50', text: 'text-amber-600' },
    { bg: 'bg-violet-50', text: 'text-violet-600' },
    { bg: 'bg-rose-50', text: 'text-rose-600' },
    { bg: 'bg-cyan-50', text: 'text-cyan-600' },
    { bg: 'bg-emerald-50', text: 'text-emerald-600' },
    { bg: 'bg-orange-50', text: 'text-orange-600' },
    { bg: 'bg-teal-50', text: 'text-teal-600' },
    { bg: 'bg-indigo-50', text: 'text-indigo-600' },
]

const INITIAL_ICON_COUNT = 80
let cachedIconsMap: IconMap | null = null
let cachedIconNames: string[] = []

function formatIconLabel(name: string) {
    return name.replace(/([a-z0-9])([A-Z])/g, '$1 $2')
}

export default function EmojiIconsPicker({ excalidrawAPI, onClose }: EmojiIconsPickerProps) {
    const [activeTab, setActiveTab] = useState<'emoji' | 'icons'>('emoji')
    const [search, setSearch] = useState('')
    const [visibleCount, setVisibleCount] = useState(INITIAL_ICON_COUNT)
    const [iconsMap, setIconsMap] = useState<IconMap | null>(cachedIconsMap)
    const [iconNames, setIconNames] = useState<string[]>(cachedIconNames)

    // Lazy-load the 1,500+ Lucide icons only when the Icons tab is opened
    useEffect(() => {
        if (activeTab !== 'icons' || cachedIconsMap) return

        let mounted = true
        import('lucide-react').then((mod) => {
            const loaded = mod.icons as unknown as IconMap
            const names = Object.keys(loaded).sort()
            cachedIconsMap = loaded
            cachedIconNames = names
            if (mounted) {
                setIconsMap(loaded)
                setIconNames(names)
            }
        })

        return () => {
            mounted = false
        }
    }, [activeTab])

    const filteredIcons = useMemo(() => {
        const query = search.trim().toLowerCase()
        if (!query) return iconNames
        return iconNames.filter((name) => name.toLowerCase().includes(query))
    }, [iconNames, search])

    const handleInsertEmoji = (emoji: string) => {
        if (!excalidrawAPI) return

        const { x, y } = getViewportCenterPosition(excalidrawAPI, 56, 56)
        const [emojiElement] = convertToExcalidrawElements([
            {
                type: 'text',
                x,
                y,
                text: emoji,
                fontSize: 48,
                fontFamily: 2,
                strokeColor: '#1e293b',
            },
        ])

        const currentElements = excalidrawAPI.getSceneElements()
        excalidrawAPI.updateScene({
            elements: [...currentElements, emojiElement],
            appState: {
                selectedElementIds: { [emojiElement.id]: true },
            },
        })

        onClose()
    }

    const handleInsertIcon = (iconName: string, svgElement: SVGSVGElement | null) => {
        if (!excalidrawAPI || !svgElement) return

        const cloned = svgElement.cloneNode(true) as SVGSVGElement
        cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
        cloned.setAttribute('width', '96')
        cloned.setAttribute('height', '96')
        cloned.setAttribute('stroke', '#1e293b')
        cloned.removeAttribute('class')

        const svgString = new XMLSerializer().serializeToString(cloned)
        const base64Svg = window.btoa(unescape(encodeURIComponent(svgString)))
        const dataURL = `data:image/svg+xml;base64,${base64Svg}`
        const fileId = `icon_${iconName}_${Date.now().toString(36)}`

        excalidrawAPI.addFiles([
            {
                id: fileId as any,
                dataURL: dataURL as any,
                mimeType: 'image/svg+xml',
                created: Date.now(),
            },
        ])

        const { x, y } = getViewportCenterPosition(excalidrawAPI, 64, 64)
        const [imageElement] = convertToExcalidrawElements([
            {
                type: 'image',
                fileId: fileId as any,
                x,
                y,
                width: 64,
                height: 64,
                status: 'saved',
            },
        ])

        const currentElements = excalidrawAPI.getSceneElements()
        excalidrawAPI.updateScene({
            elements: [...currentElements, imageElement],
            appState: {
                selectedElementIds: { [imageElement.id]: true },
            },
        })

        onClose()
    }

    const handleIconsScroll = (e: React.UIEvent<HTMLDivElement>) => {
        const el = e.currentTarget
        if (el.scrollHeight - el.scrollTop - el.clientHeight < 80) {
            setVisibleCount((prev) => Math.min(prev + 80, filteredIcons.length))
        }
    }

    return (
        <div className="w-[min(360px,calc(100vw-1.5rem))] max-h-[65dvh] overflow-y-auto bg-white border border-gray-200/90 rounded-2xl shadow-2xl p-4 select-none">
            {/* Header */}
            <div className="mb-3">
                <h3 className="text-sm font-bold text-gray-900">Emoji and icons</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                    Choose from the picker or scroll the icon library.
                </p>
            </div>

            {/* Tabs */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-gray-100/90 mb-3">
                <button
                    type="button"
                    onClick={() => setActiveTab('emoji')}
                    className={`py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                        activeTab === 'emoji'
                            ? 'bg-white text-gray-900 shadow-xs border border-gray-200/70'
                            : 'text-gray-500 hover:text-gray-800'
                    }`}
                >
                    Emoji
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('icons')}
                    className={`py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                        activeTab === 'icons'
                            ? 'bg-white text-gray-900 shadow-xs border border-gray-200/70'
                            : 'text-gray-500 hover:text-gray-800'
                    }`}
                >
                    Icons
                </button>
            </div>

            {/* Emoji Grid */}
            {activeTab === 'emoji' ? (
                <div className="grid grid-cols-8 gap-1.5 max-h-[280px] overflow-y-auto pr-1">
                    {EMOJI_LIST.map((emoji) => (
                        <button
                            key={emoji}
                            type="button"
                            onClick={() => handleInsertEmoji(emoji)}
                            className="h-9 flex items-center justify-center rounded-xl text-xl hover:bg-gray-100 active:scale-95 transition cursor-pointer"
                            title={emoji}
                        >
                            {emoji}
                        </button>
                    ))}
                </div>
            ) : (
                <div>
                    {/* Quick Icon Filter */}
                    <div className="flex items-center gap-2 px-2.5 py-1.5 mb-2.5 rounded-xl border border-gray-200 bg-gray-50/70 focus-within:bg-white focus-within:border-gray-300 transition">
                        <Search className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value)
                                setVisibleCount(INITIAL_ICON_COUNT)
                            }}
                            placeholder="Search icons..."
                            className="w-full text-xs text-gray-800 placeholder-gray-400 bg-transparent outline-none"
                        />
                    </div>

                    {!iconsMap ? (
                        <p className="text-xs text-gray-400 text-center py-8">
                            Loading icon library...
                        </p>
                    ) : (
                        <>
                            {/* Scrollable 4-Column Icons Grid */}
                            <div
                                onScroll={handleIconsScroll}
                                className="grid grid-cols-4 gap-2 max-h-[260px] overflow-y-auto pr-1"
                            >
                                {filteredIcons.slice(0, visibleCount).map((iconName, idx) => {
                                    const IconComponent = iconsMap[iconName]
                                    const theme = ICON_BADGE_THEMES[idx % ICON_BADGE_THEMES.length]
                                    if (!IconComponent) return null

                                    return (
                                        <button
                                            key={iconName}
                                            type="button"
                                            onClick={(e) =>
                                                handleInsertIcon(
                                                    iconName,
                                                    e.currentTarget.querySelector('svg')
                                                )
                                            }
                                            title={formatIconLabel(iconName)}
                                            className="flex flex-col items-center justify-center gap-1.5 p-2 rounded-xl border border-gray-200/80 bg-white hover:bg-gray-50 hover:border-gray-300 transition cursor-pointer group"
                                        >
                                            <div
                                                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 group-hover:scale-105 transition ${theme.bg}`}
                                            >
                                                <IconComponent className={`w-4 h-4 ${theme.text}`} />
                                            </div>
                                            <span className="w-full text-[10px] font-medium text-gray-700 truncate text-center">
                                                {formatIconLabel(iconName)}
                                            </span>
                                        </button>
                                    )
                                })}
                            </div>

                            {filteredIcons.length === 0 && (
                                <p className="text-xs text-gray-400 text-center py-6">
                                    No matching icons found.
                                </p>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    )
}
