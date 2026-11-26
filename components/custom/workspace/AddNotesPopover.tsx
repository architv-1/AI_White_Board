"use client"
import React from 'react'
import { convertToExcalidrawElements } from '@excalidraw/excalidraw'
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types'
import { getViewportCenterPosition } from './canvasHelpers'

interface AddNotesPopoverProps {
    excalidrawAPI: ExcalidrawImperativeAPI | null
    onClose: () => void
}

interface NoteStyle {
    id: 'sticky' | 'glass' | 'task'
    title: string
    desc: string
    cardBg: string
    cardStroke: string
    pillBg: string
    shadowBg: string
    previewWrapBg: string
    previewCardBg: string
    previewCardBorder: string
    previewBadgeBg: string
    previewBadgeText: string
    previewBarBg: string
}

const NOTE_STYLES: NoteStyle[] = [
    {
        id: 'sticky',
        title: 'Sticky Note',
        desc: 'Warm idea card',
        cardBg: '#fef9c3',
        cardStroke: '#eab308',
        pillBg: '#fde68a',
        shadowBg: '#fef08a',
        previewWrapBg: 'bg-amber-50/70',
        previewCardBg: 'bg-amber-100/90',
        previewCardBorder: 'border-amber-300',
        previewBadgeBg: 'bg-amber-300/80',
        previewBadgeText: 'text-amber-950',
        previewBarBg: 'bg-amber-500',
    },
    {
        id: 'glass',
        title: 'Glass Note',
        desc: 'Polished meeting note',
        cardBg: '#eff6ff',
        cardStroke: '#60a5fa',
        pillBg: '#bfdbfe',
        shadowBg: '#dbeafe',
        previewWrapBg: 'bg-blue-50/70',
        previewCardBg: 'bg-blue-50',
        previewCardBorder: 'border-blue-300',
        previewBadgeBg: 'bg-blue-200/80',
        previewBadgeText: 'text-blue-950',
        previewBarBg: 'bg-blue-600',
    },
    {
        id: 'task',
        title: 'Task Card',
        desc: 'Structured checklist tile',
        cardBg: '#ecfdf5',
        cardStroke: '#34d399',
        pillBg: '#a7f3d0',
        shadowBg: '#d1fae5',
        previewWrapBg: 'bg-emerald-50/70',
        previewCardBg: 'bg-emerald-50',
        previewCardBorder: 'border-emerald-300',
        previewBadgeBg: 'bg-emerald-200/80',
        previewBadgeText: 'text-emerald-950',
        previewBarBg: 'bg-emerald-500',
    },
]

export default function AddNotesPopover({ excalidrawAPI, onClose }: AddNotesPopoverProps) {
    const handleAddNote = (style: NoteStyle) => {
        if (!excalidrawAPI) return

        const width = 240
        const height = 195
        const { x, y } = getViewportCenterPosition(excalidrawAPI, width, height)
        const idPrefix = `note_${style.id}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`
        const groupId = `${idPrefix}_group`

        const extraTaskElements =
            style.id === 'task'
                ? [
                      {
                          type: 'rectangle' as const,
                          id: `${idPrefix}_check1`,
                          x: x + 20,
                          y: y + 66,
                          width: 16,
                          height: 16,
                          fillStyle: 'solid' as const,
                          strokeColor: style.cardStroke,
                          backgroundColor: '#ffffff',
                          strokeWidth: 1.5,
                          roughness: 0,
                          roundness: { type: 3 as const },
                          groupIds: [groupId],
                      },
                      {
                          type: 'rectangle' as const,
                          id: `${idPrefix}_line1`,
                          x: x + 46,
                          y: y + 70,
                          width: 140,
                          height: 8,
                          fillStyle: 'solid' as const,
                          strokeColor: 'transparent',
                          backgroundColor: style.pillBg,
                          roughness: 0,
                          roundness: { type: 3 as const },
                          groupIds: [groupId],
                      },
                      {
                          type: 'rectangle' as const,
                          id: `${idPrefix}_check2`,
                          x: x + 20,
                          y: y + 98,
                          width: 16,
                          height: 16,
                          fillStyle: 'solid' as const,
                          strokeColor: style.cardStroke,
                          backgroundColor: '#ffffff',
                          strokeWidth: 1.5,
                          roughness: 0,
                          roundness: { type: 3 as const },
                          groupIds: [groupId],
                      },
                      {
                          type: 'rectangle' as const,
                          id: `${idPrefix}_line2`,
                          x: x + 46,
                          y: y + 102,
                          width: 112,
                          height: 8,
                          fillStyle: 'solid' as const,
                          strokeColor: 'transparent',
                          backgroundColor: style.pillBg,
                          roughness: 0,
                          roundness: { type: 3 as const },
                          groupIds: [groupId],
                      },
                  ]
                : []

        const noteElements = convertToExcalidrawElements(
            [
                // Soft shadow layer behind the note
                {
                    type: 'rectangle',
                    id: `${idPrefix}_shadow`,
                    x: x + 12,
                    y: y + 14,
                    width,
                    height,
                    fillStyle: 'solid',
                    strokeColor: 'transparent',
                    backgroundColor: style.shadowBg,
                    opacity: 60,
                    roughness: 0,
                    roundness: { type: 3 },
                    groupIds: [groupId],
                },
                // Main note card
                {
                    type: 'rectangle',
                    id: `${idPrefix}_card`,
                    x,
                    y,
                    width,
                    height,
                    fillStyle: 'solid',
                    strokeColor: style.cardStroke,
                    backgroundColor: style.cardBg,
                    strokeWidth: 1.5,
                    roughness: 0,
                    roundness: { type: 3 },
                    groupIds: [groupId],
                },
                // Top-left accent tag pill
                {
                    type: 'rectangle',
                    id: `${idPrefix}_pill`,
                    x: x + 18,
                    y: y + 18,
                    width: 68,
                    height: 26,
                    fillStyle: 'solid',
                    strokeColor: 'transparent',
                    backgroundColor: style.pillBg,
                    roughness: 0,
                    roundness: { type: 3 },
                    groupIds: [groupId],
                },
                ...extraTaskElements,
            ],
            { regenerateIds: false }
        ).map((el) => ({
            ...el,
            groupIds: el.groupIds?.length ? el.groupIds : [groupId],
        }))

        const selectedElementIds = noteElements.reduce<Record<string, true>>((acc, el) => {
            acc[el.id] = true
            return acc
        }, {})

        const currentElements = excalidrawAPI.getSceneElements()
        excalidrawAPI.updateScene({
            elements: [...currentElements, ...noteElements],
            appState: {
                selectedElementIds,
                selectedGroupIds: { [groupId]: true },
                editingGroupId: null,
            },
        })
        excalidrawAPI.setActiveTool({ type: 'selection' })

        onClose()
    }

    return (
        <div className="w-[min(340px,calc(100vw-1.5rem))] max-h-[65dvh] overflow-y-auto bg-white border border-gray-200/90 rounded-2xl shadow-2xl p-4 select-none">
            <div className="mb-3">
                <h3 className="text-sm font-bold text-gray-900">Add notes</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                    Pick a blank note style for the whiteboard.
                </p>
            </div>

            <div className="flex flex-col gap-2.5">
                {NOTE_STYLES.map((style) => (
                    <button
                        key={style.id}
                        type="button"
                        onClick={() => handleAddNote(style)}
                        className="flex items-center gap-3.5 p-2.5 rounded-2xl border border-gray-200/80 bg-white hover:bg-gray-50 hover:border-gray-300 transition text-left cursor-pointer group"
                    >
                        {/* Mini card thumbnail matching note style */}
                        <div className={`w-16 h-14 rounded-xl flex items-center justify-center shrink-0 ${style.previewWrapBg}`}>
                            <div
                                className={`w-12 h-11 rounded-lg border p-1.5 flex flex-col justify-between shadow-xs group-hover:scale-105 transition ${style.previewCardBg} ${style.previewCardBorder}`}
                            >
                                <span
                                    className={`inline-block w-fit px-1.5 py-0.5 rounded-full text-[7px] font-bold leading-none ${style.previewBadgeBg} ${style.previewBadgeText}`}
                                >
                                    New
                                </span>
                                <div className={`h-1.5 w-8 rounded-full ${style.previewBarBg}`} />
                                <div className="h-1 w-9 rounded-full bg-gray-200/80" />
                            </div>
                        </div>

                        <div>
                            <div className="text-sm font-bold text-gray-900 leading-tight">
                                {style.title}
                            </div>
                            <div className="text-xs text-gray-500 mt-0.5">{style.desc}</div>
                        </div>
                    </button>
                ))}
            </div>
        </div>
    )
}
