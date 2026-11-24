"use client"
import React, { useState } from 'react'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  BringToFront,
  Check,
  Copy,
  Lock,
  MoreHorizontal,
  SendToBack,
  Square,
  Trash2,
  Type,
  Unlock
} from 'lucide-react'
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover'

interface FloatingPropertiesProps {
  selectedElement: any
  position: { left: number; top: number } | null
  onUpdate: (props: Record<string, any>) => void
  onDuplicate: () => void
  onDelete: () => void
  onBringToFront: () => void
  onSendToBack: () => void
  onWrapInContainer?: () => void
}

function HachureIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2.5" y="2.5" width="15" height="15" rx="2.5" />
      <line x1="4" y1="16" x2="16" y2="4" strokeWidth="1.5" />
      <line x1="4" y1="10" x2="10" y2="4" strokeWidth="1.5" />
      <line x1="10" y1="16" x2="16" y2="10" strokeWidth="1.5" />
    </svg>
  )
}

function CrossHatchIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2.5" y="2.5" width="15" height="15" rx="2.5" />
      <line x1="4" y1="16" x2="16" y2="4" strokeWidth="1.5" />
      <line x1="4" y1="10" x2="10" y2="4" strokeWidth="1.5" />
      <line x1="10" y1="16" x2="16" y2="10" strokeWidth="1.5" />
      <line x1="4" y1="4" x2="16" y2="16" strokeWidth="1.5" />
      <line x1="10" y1="4" x2="16" y2="10" strokeWidth="1.5" />
      <line x1="4" y1="10" x2="10" y2="16" strokeWidth="1.5" />
    </svg>
  )
}

function SolidFillIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="currentColor">
      <rect x="2.5" y="2.5" width="15" height="15" rx="2.5" />
    </svg>
  )
}

const FILL_STYLES = [
  { label: 'Hachure', value: 'hachure', icon: HachureIcon },
  { label: 'Cross-hatch', value: 'cross-hatch', icon: CrossHatchIcon },
  { label: 'Solid', value: 'solid', icon: SolidFillIcon },
]

const FONT_FAMILIES = [
  { label: 'Hand-drawn', value: 1, sampleClass: 'font-serif italic' },
  { label: 'Normal', value: 2, sampleClass: 'font-sans' },
  { label: 'Code', value: 3, sampleClass: 'font-mono' },
]

const FONT_SIZES = [
  { label: 'S', size: '16px', value: 16 },
  { label: 'M', size: '20px', value: 20 },
  { label: 'L', size: '28px', value: 28 },
  { label: 'XL', size: '36px', value: 36 },
]

const COLORS = [
  { label: 'Black', value: '#1e1e1e' },
  { label: 'Gray', value: '#868e96' },
  { label: 'Red', value: '#e03131' },
  { label: 'Pink', value: '#d6336c' },
  { label: 'Purple', value: '#9c36b5' },
  { label: 'Blue', value: '#1971c2' },
  { label: 'Cyan', value: '#0ca678' },
  { label: 'Green', value: '#2f9e44' },
  { label: 'Yellow', value: '#f59f00' },
  { label: 'Orange', value: '#f08c00' },
  { label: 'Transparent', value: 'transparent' },
]

const BG_COLORS = [
  { label: 'Transparent', value: 'transparent' },
  { label: 'White', value: '#ffffff' },
  { label: 'Soft Purple', value: '#d0bfff' },
  { label: 'Purple', value: '#9c36b5' },
  { label: 'Soft Blue', value: '#a5d8ff' },
  { label: 'Blue', value: '#1971c2' },
  { label: 'Soft Green', value: '#b2f2bb' },
  { label: 'Green', value: '#2f9e44' },
  { label: 'Soft Yellow', value: '#ffec99' },
  { label: 'Yellow', value: '#ffd43b' },
  { label: 'Soft Red', value: '#ffc9c9' },
  { label: 'Red', value: '#e03131' },
  { label: 'Soft Orange', value: '#ffd8a8' },
  { label: 'Orange', value: '#f08c00' },
  { label: 'Light Gray', value: '#e9ecef' },
  { label: 'Dark', value: '#343a40' },
]

const STROKE_WIDTHS = [
  { label: '1px', value: 1 },
  { label: '2px', value: 2 },
  { label: '4px', value: 4 },
]

const STROKE_STYLES = [
  { label: 'Solid', value: 'solid', display: '—' },
  { label: 'Dashed', value: 'dashed', display: '– –' },
  { label: 'Dotted', value: 'dotted', display: '· · ·' },
]

export default function FloatingProperties({
  selectedElement,
  position,
  onUpdate,
  onDuplicate,
  onDelete,
  onBringToFront,
  onSendToBack,
  onWrapInContainer,
}: FloatingPropertiesProps) {
  const [bgPopoverOpen, setBgPopoverOpen] = useState(false)
  const [fillPopoverOpen, setFillPopoverOpen] = useState(false)
  const [strokePopoverOpen, setStrokePopoverOpen] = useState(false)
  const [widthPopoverOpen, setWidthPopoverOpen] = useState(false)
  const [stylePopoverOpen, setStylePopoverOpen] = useState(false)
  const [fontPopoverOpen, setFontPopoverOpen] = useState(false)
  const [fontSizePopoverOpen, setFontSizePopoverOpen] = useState(false)
  const [morePopoverOpen, setMorePopoverOpen] = useState(false)

  if (!selectedElement || !position) return null

  const isLocked = !!selectedElement.locked
  const isText = selectedElement.type === 'text'
  const currentBg = selectedElement.backgroundColor || 'transparent'
  const currentFillStyle = selectedElement.fillStyle || 'hachure'
  const currentStroke = selectedElement.strokeColor || '#1e1e1e'
  const currentWidth = selectedElement.strokeWidth || 2
  const currentStyle = selectedElement.strokeStyle || 'solid'
  const currentOpacity = selectedElement.opacity ?? 100
  const currentFontFamily = selectedElement.fontFamily ?? 1
  const currentFontSize = Math.round(selectedElement.fontSize ?? 20)
  const currentTextAlign = selectedElement.textAlign || 'left'

  return (
    <div
      style={{
        left: `${position.left}px`,
        top: `${position.top}px`,
        transform: 'translate(-50%, -100%)',
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className="absolute z-50 flex items-center gap-1.5 bg-white border border-gray-200/90 rounded-2xl p-1.5 shadow-xl select-none"
    >
      {/* -------------------- TEXT ELEMENT TOOLS -------------------- */}
      {isText ? (
        <>
          {/* Text Color (Stroke Color) */}
          <Popover open={strokePopoverOpen} onOpenChange={setStrokePopoverOpen}>
            <PopoverTrigger
              render={
                <button
                  title="Text Color"
                  className="flex h-8 w-8 items-center justify-center rounded-xl transition hover:bg-gray-100 cursor-pointer"
                >
                  <div
                    style={{ backgroundColor: currentStroke }}
                    className="w-4 h-4 rounded-md border border-black/20"
                  />
                </button>
              }
            />
            <PopoverContent
              side="top"
              align="center"
              sideOffset={8}
              className="w-48 p-2.5 rounded-2xl shadow-xl bg-white border border-gray-200"
            >
              <div className="text-xs font-semibold text-gray-500 mb-2 px-1">Text Color</div>
              <div className="grid grid-cols-4 gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c.value}
                    title={c.label}
                    onClick={() => {
                      onUpdate({ strokeColor: c.value })
                      setStrokePopoverOpen(false)
                    }}
                    style={{ backgroundColor: c.value === 'transparent' ? 'white' : c.value }}
                    className="relative h-7 w-7 rounded-lg border border-gray-200 flex items-center justify-center transition hover:scale-110 cursor-pointer"
                  >
                    {currentStroke === c.value && (
                      <Check size={14} className={['#1e1e1e', '#9c36b5', '#1971c2'].includes(c.value) ? 'text-white' : 'text-gray-900'} />
                    )}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          <div className="h-4 w-px bg-gray-200" />

          {/* Font Family (Styles) */}
          <Popover open={fontPopoverOpen} onOpenChange={setFontPopoverOpen}>
            <PopoverTrigger
              render={
                <button
                  title="Font Family"
                  className="flex h-8 px-2 items-center gap-1.5 justify-center rounded-xl text-xs font-semibold text-gray-700 transition hover:bg-gray-100 cursor-pointer"
                >
                  <Type size={14} />
                  <span>
                    {currentFontFamily === 1
                      ? 'Hand-drawn'
                      : currentFontFamily === 3
                      ? 'Code'
                      : 'Normal'}
                  </span>
                </button>
              }
            />
            <PopoverContent
              side="top"
              align="center"
              sideOffset={8}
              className="w-44 p-2 rounded-2xl shadow-xl bg-white border border-gray-200"
            >
              <div className="text-xs font-semibold text-gray-500 mb-1.5 px-2">Font Style</div>
              <div className="flex flex-col gap-1">
                {FONT_FAMILIES.map((f) => (
                  <button
                    key={f.value}
                    onClick={() => {
                      onUpdate({ fontFamily: f.value })
                      setFontPopoverOpen(false)
                    }}
                    className={`flex items-center justify-between px-3 py-1.5 rounded-xl text-xs transition cursor-pointer hover:bg-gray-100 ${
                      currentFontFamily === f.value ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700'
                    }`}
                  >
                    <span className={f.sampleClass}>{f.label}</span>
                    {currentFontFamily === f.value && <Check size={14} />}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          <div className="h-4 w-px bg-gray-200" />

          {/* Font Size */}
          <Popover open={fontSizePopoverOpen} onOpenChange={setFontSizePopoverOpen}>
            <PopoverTrigger
              render={
                <button
                  title={`Font Size: ${currentFontSize}px`}
                  className="flex h-8 px-2.5 items-center justify-center rounded-xl text-xs font-bold text-gray-700 transition hover:bg-gray-100 cursor-pointer min-w-10"
                >
                  {currentFontSize}px
                </button>
              }
            />
            <PopoverContent
              side="top"
              align="center"
              sideOffset={8}
              className="w-40 p-2 rounded-2xl shadow-xl bg-white border border-gray-200"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-gray-500 mb-1.5 px-2">
                <span>Font Size</span>
                <span className="font-mono text-gray-400">{currentFontSize}px</span>
              </div>
              <div className="flex flex-col gap-1">
                {FONT_SIZES.map((s) => (
                  <button
                    key={s.value}
                    onClick={() => {
                      onUpdate({ fontSize: s.value })
                      setFontSizePopoverOpen(false)
                    }}
                    className={`flex items-center justify-between px-3 py-1.5 rounded-xl text-xs transition cursor-pointer hover:bg-gray-100 ${
                      currentFontSize === s.value ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700'
                    }`}
                  >
                    <span>{s.label} ({s.size})</span>
                    {currentFontSize === s.value && <Check size={14} />}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          <div className="h-4 w-px bg-gray-200" />

          {/* Text Alignment */}
          <div className="flex items-center bg-gray-100 rounded-xl p-0.5">
            <button
              title="Align Left"
              onClick={() => onUpdate({ textAlign: 'left' })}
              className={`h-7 w-7 flex items-center justify-center rounded-lg transition cursor-pointer ${
                currentTextAlign === 'left' ? 'bg-white shadow-xs text-blue-600 font-bold' : 'text-gray-600 hover:text-black'
              }`}
            >
              <AlignLeft size={14} />
            </button>
            <button
              title="Align Center"
              onClick={() => onUpdate({ textAlign: 'center' })}
              className={`h-7 w-7 flex items-center justify-center rounded-lg transition cursor-pointer ${
                currentTextAlign === 'center' ? 'bg-white shadow-xs text-blue-600 font-bold' : 'text-gray-600 hover:text-black'
              }`}
            >
              <AlignCenter size={14} />
            </button>
            <button
              title="Align Right"
              onClick={() => onUpdate({ textAlign: 'right' })}
              className={`h-7 w-7 flex items-center justify-center rounded-lg transition cursor-pointer ${
                currentTextAlign === 'right' ? 'bg-white shadow-xs text-blue-600 font-bold' : 'text-gray-600 hover:text-black'
              }`}
            >
              <AlignRight size={14} />
            </button>
          </div>

          {/* Wrap in Container */}
          {onWrapInContainer && !selectedElement.containerId && (
            <>
              <div className="h-4 w-px bg-gray-200" />
              <button
                title="Convert to Container (Adjustable Height & Width)"
                onClick={onWrapInContainer}
                className="flex h-8 px-2 items-center gap-1.5 justify-center rounded-xl text-xs font-semibold text-gray-700 transition hover:bg-gray-100 cursor-pointer"
              >
                <Square size={14} />
                <span>Container</span>
              </button>
            </>
          )}
        </>
      ) : (
        /* -------------------- SHAPE ELEMENT TOOLS -------------------- */
        <>
          {/* 1. Background Fill Color */}
          <Popover open={bgPopoverOpen} onOpenChange={setBgPopoverOpen}>
            <PopoverTrigger
              render={
                <button
                  title="Background Color"
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-gray-200 transition hover:bg-gray-100 cursor-pointer overflow-hidden p-0.5"
                >
                  <span
                    style={{
                      backgroundColor: currentBg === 'transparent' ? 'transparent' : currentBg,
                    }}
                    className={`w-full h-full rounded-lg border border-black/10 flex items-center justify-center ${
                      currentBg === 'transparent'
                        ? "bg-[linear-gradient(45deg,#ccc_25%,transparent_25%),linear-gradient(-45deg,#ccc_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#ccc_75%),linear-gradient(-45deg,transparent_75%,#ccc_75%)] bg-[size:8px_8px]"
                        : ''
                    }`}
                  />
                </button>
              }
            />
            <PopoverContent
              side="top"
              align="center"
              sideOffset={8}
              className="w-48 p-2.5 rounded-2xl shadow-xl bg-white border border-gray-200"
            >
              <div className="text-xs font-semibold text-gray-500 mb-2 px-1">Background</div>
              <div className="grid grid-cols-4 gap-2">
                {BG_COLORS.map((c) => (
                  <button
                    key={c.value}
                    title={c.label}
                    onClick={() => {
                      onUpdate({ backgroundColor: c.value, fillStyle: selectedElement.fillStyle || 'solid' })
                      setBgPopoverOpen(false)
                    }}
                    style={{ backgroundColor: c.value === 'transparent' ? 'white' : c.value }}
                    className={`relative h-7 w-7 rounded-lg border border-gray-200 flex items-center justify-center transition hover:scale-110 cursor-pointer ${
                      c.value === 'transparent'
                        ? "bg-[linear-gradient(45deg,#ccc_25%,transparent_25%),linear-gradient(-45deg,#ccc_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#ccc_75%),linear-gradient(-45deg,transparent_75%,#ccc_75%)] bg-[size:6px_6px]"
                        : ''
                    }`}
                  >
                    {currentBg === c.value && (
                      <Check size={14} className={c.value === '#343a40' ? 'text-white' : 'text-gray-800'} />
                    )}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          {/* 2. Fill Style Picker (Hachure, Cross-hatch, Solid) */}
          <Popover open={fillPopoverOpen} onOpenChange={setFillPopoverOpen}>
            <PopoverTrigger
              render={
                <button
                  title={`Fill Style: ${currentFillStyle}`}
                  className="flex h-8 w-8 items-center justify-center rounded-xl transition hover:bg-gray-100 cursor-pointer text-gray-700"
                >
                  {currentFillStyle === 'solid' ? (
                    <SolidFillIcon className="w-4 h-4 text-gray-800" />
                  ) : currentFillStyle === 'cross-hatch' ? (
                    <CrossHatchIcon className="w-4 h-4 text-gray-800" />
                  ) : (
                    <HachureIcon className="w-4 h-4 text-gray-800" />
                  )}
                </button>
              }
            />
            <PopoverContent
              side="top"
              align="center"
              sideOffset={8}
              className="w-44 p-2 rounded-2xl shadow-xl bg-white border border-gray-200"
            >
              <div className="text-xs font-semibold text-gray-500 mb-1.5 px-2">Fill Style</div>
              <div className="flex flex-col gap-1">
                {FILL_STYLES.map((fs) => {
                  const Icon = fs.icon
                  const isSelected = currentFillStyle === fs.value
                  return (
                    <button
                      key={fs.value}
                      onClick={() => {
                        const updatePayload: Record<string, any> = { fillStyle: fs.value }
                        if (!selectedElement.backgroundColor || selectedElement.backgroundColor === 'transparent') {
                          updatePayload.backgroundColor = '#d0bfff'
                        }
                        onUpdate(updatePayload)
                        setFillPopoverOpen(false)
                      }}
                      className={`flex items-center justify-between px-3 py-1.5 rounded-xl text-xs transition cursor-pointer hover:bg-gray-100 ${
                        isSelected ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4" />
                        <span>{fs.label}</span>
                      </div>
                      {isSelected && <Check size={14} />}
                    </button>
                  )
                })}
              </div>
            </PopoverContent>
          </Popover>

          <div className="h-4 w-px bg-gray-200" />

          {/* 3. Stroke Color Picker */}
          <Popover open={strokePopoverOpen} onOpenChange={setStrokePopoverOpen}>
            <PopoverTrigger
              render={
                <button
                  title="Stroke Color"
                  className="flex h-8 w-8 items-center justify-center rounded-xl transition hover:bg-gray-100 cursor-pointer"
                >
                  <div
                    style={{ borderColor: currentStroke }}
                    className="w-4 h-4 rounded-md border-2"
                  />
                </button>
              }
            />
            <PopoverContent
              side="top"
              align="center"
              sideOffset={8}
              className="w-48 p-2.5 rounded-2xl shadow-xl bg-white border border-gray-200"
            >
              <div className="text-xs font-semibold text-gray-500 mb-2 px-1">Stroke Color</div>
              <div className="grid grid-cols-4 gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c.value}
                    title={c.label}
                    onClick={() => {
                      onUpdate({ strokeColor: c.value })
                      setStrokePopoverOpen(false)
                    }}
                    style={{ backgroundColor: c.value === 'transparent' ? 'white' : c.value }}
                    className="relative h-7 w-7 rounded-lg border border-gray-200 flex items-center justify-center transition hover:scale-110 cursor-pointer"
                  >
                    {currentStroke === c.value && (
                      <Check size={14} className={['#1e1e1e', '#9c36b5', '#1971c2'].includes(c.value) ? 'text-white' : 'text-gray-900'} />
                    )}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          <div className="h-4 w-px bg-gray-200" />

          {/* 4. Stroke Width */}
          <Popover open={widthPopoverOpen} onOpenChange={setWidthPopoverOpen}>
            <PopoverTrigger
              render={
                <button
                  title="Stroke Width"
                  className="flex h-8 px-2 items-center justify-center rounded-xl text-xs font-semibold text-gray-700 transition hover:bg-gray-100 cursor-pointer"
                >
                  {currentWidth}px
                </button>
              }
            />
            <PopoverContent
              side="top"
              align="center"
              sideOffset={8}
              className="w-40 p-2 rounded-2xl shadow-xl bg-white border border-gray-200"
            >
              <div className="text-xs font-semibold text-gray-500 mb-1.5 px-2">Stroke Width</div>
              <div className="flex flex-col gap-1">
                {STROKE_WIDTHS.map((w) => (
                  <button
                    key={w.value}
                    onClick={() => {
                      onUpdate({ strokeWidth: w.value })
                      setWidthPopoverOpen(false)
                    }}
                    className={`flex items-center justify-between px-3 py-1.5 rounded-xl text-xs transition cursor-pointer hover:bg-gray-100 ${
                      currentWidth === w.value ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700'
                    }`}
                  >
                    <span>{w.label}</span>
                    {currentWidth === w.value && <Check size={14} />}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          <div className="h-4 w-px bg-gray-200" />

          {/* 5. Stroke Style */}
          <Popover open={stylePopoverOpen} onOpenChange={setStylePopoverOpen}>
            <PopoverTrigger
              render={
                <button
                  title="Stroke Style"
                  className="flex h-8 px-2 items-center justify-center rounded-xl text-xs font-bold text-gray-700 transition hover:bg-gray-100 cursor-pointer"
                >
                  {currentStyle === 'solid' ? '—' : currentStyle === 'dashed' ? '- -' : '···'}
                </button>
              }
            />
            <PopoverContent
              side="top"
              align="center"
              sideOffset={8}
              className="w-40 p-2 rounded-2xl shadow-xl bg-white border border-gray-200"
            >
              <div className="text-xs font-semibold text-gray-500 mb-1.5 px-2">Stroke Style</div>
              <div className="flex flex-col gap-1">
                {STROKE_STYLES.map((s) => (
                  <button
                    key={s.value}
                    onClick={() => {
                      onUpdate({ strokeStyle: s.value })
                      setStylePopoverOpen(false)
                    }}
                    className={`flex items-center justify-between px-3 py-1.5 rounded-xl text-xs transition cursor-pointer hover:bg-gray-100 ${
                      currentStyle === s.value ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700'
                    }`}
                  >
                    <span>{s.label} ({s.display})</span>
                    {currentStyle === s.value && <Check size={14} />}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        </>
      )}

      <div className="h-4 w-px bg-gray-200" />

      {/* -------------------- LAYER / Z-INDEX CONTROLS -------------------- */}
      {/* Bring to Front */}
      <button
        title="Bring to Front"
        onClick={onBringToFront}
        className="flex h-8 w-8 items-center justify-center rounded-xl text-gray-700 transition hover:bg-gray-100 cursor-pointer"
      >
        <BringToFront size={16} />
      </button>

      {/* Send to Back */}
      <button
        title="Send to Back"
        onClick={onSendToBack}
        className="flex h-8 w-8 items-center justify-center rounded-xl text-gray-700 transition hover:bg-gray-100 cursor-pointer"
      >
        <SendToBack size={16} />
      </button>

      <div className="h-4 w-px bg-gray-200" />

      {/* -------------------- ACTIONS -------------------- */}
      {/* Lock / Unlock */}
      <button
        title={isLocked ? 'Unlock Element (or Right-Click)' : 'Lock Element'}
        onClick={() => onUpdate({ locked: !isLocked })}
        className={`flex h-8 w-8 items-center justify-center rounded-xl transition cursor-pointer hover:bg-gray-100 ${
          isLocked ? 'bg-amber-100 text-amber-700' : 'text-gray-700'
        }`}
      >
        {isLocked ? <Lock size={15} /> : <Unlock size={15} />}
      </button>

      {/* Duplicate */}
      <button
        title="Duplicate"
        onClick={onDuplicate}
        className="flex h-8 w-8 items-center justify-center rounded-xl text-gray-700 transition hover:bg-gray-100 cursor-pointer"
      >
        <Copy size={15} />
      </button>

      {/* Delete */}
      <button
        title="Delete"
        onClick={onDelete}
        className="flex h-8 w-8 items-center justify-center rounded-xl text-gray-700 transition hover:bg-red-50 hover:text-red-600 cursor-pointer"
      >
        <Trash2 size={15} />
      </button>

      {/* More Options (...) */}
      <Popover open={morePopoverOpen} onOpenChange={setMorePopoverOpen}>
        <PopoverTrigger
          render={
            <button
              title="More Options"
              className="flex h-8 w-8 items-center justify-center rounded-xl text-gray-700 transition hover:bg-gray-100 cursor-pointer"
            >
              <MoreHorizontal size={16} />
            </button>
          }
        />
        <PopoverContent
          side="top"
          align="end"
          sideOffset={8}
          className="w-56 p-3 rounded-2xl shadow-xl bg-white border border-gray-200"
        >
          <div className="flex flex-col gap-3">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-gray-500 mb-1.5">
                <span>Opacity</span>
                <span>{currentOpacity}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                step="10"
                value={currentOpacity}
                onChange={(e) => onUpdate({ opacity: Number(e.target.value) })}
                className="w-full cursor-pointer accent-blue-600"
              />
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
