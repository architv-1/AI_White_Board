"use client"
import React, { useEffect, useMemo, useState } from 'react'
import {
  Check,
  CheckSquare,
  Copy,
  Download,
  FileText,
  Heading2,
  List,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'

type Props = {
  projectId?: string
  projectName?: string
}

const TEMPLATES = [
  {
    id: 'brief',
    label: 'Project Brief',
    content: `# Project Brief

## Goal
Describe what you are designing on this whiteboard.

## Key Requirements
- [ ] Core user flow & screens
- [ ] System architecture & APIs
- [ ] Edge cases & security notes

## Decisions & Links
- Add key notes here...`,
  },
  {
    id: 'meeting',
    label: 'Meeting Notes',
    content: `# Meeting Notes

## Attendees
- 

## Discussion Points
- 

## Action Items
- [ ] Follow up on diagram updates
- [ ] Review architecture with team`,
  },
  {
    id: 'spec',
    label: 'Architecture Spec',
    content: `# System Architecture Notes

## Components
- **Frontend:** UI & canvas interactions
- **Backend / API:** Endpoints & validation
- **Database:** Tables & relationships

## Open Questions
- `,
  },
] as const

export default function SmartDocx({ projectId, projectName }: Props) {
  const storageKey = `kavro_doc_${projectId || 'default'}`
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [copied, setCopied] = useState(false)
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey)
      if (raw) {
        const parsed = JSON.parse(raw)
        setTitle(typeof parsed.title === 'string' ? parsed.title : '')
        setContent(typeof parsed.content === 'string' ? parsed.content : '')
        setLastSavedAt(typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null)
      } else {
        setTitle(projectName ? `${projectName} — Notes` : 'Project Notes')
        setContent(TEMPLATES[0].content)
      }
    } catch {
      setTitle(projectName ? `${projectName} — Notes` : 'Project Notes')
      setContent(TEMPLATES[0].content)
    }
  }, [storageKey, projectName])

  const persistDoc = (nextTitle: string, nextContent: string) => {
    const updatedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    setLastSavedAt(updatedAt)
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ title: nextTitle, content: nextContent, updatedAt })
      )
    } catch {
      // Ignore storage quota errors cleanly
    }
  }

  const handleTitleChange = (nextTitle: string) => {
    setTitle(nextTitle)
    persistDoc(nextTitle, content)
  }

  const handleContentChange = (nextContent: string) => {
    setContent(nextContent)
    persistDoc(title, nextContent)
  }

  const appendSnippet = (snippet: string) => {
    const next = content ? `${content.replace(/\s+$/, '')}\n${snippet}` : snippet
    handleContentChange(next)
  }

  const handleCopy = async () => {
    const fullText = `${title ? `# ${title}\n\n` : ''}${content}`
    try {
      await navigator.clipboard.writeText(fullText)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  }

  const handleDownload = () => {
    const fullText = `${title ? `# ${title}\n\n` : ''}${content}`
    const blob = new Blob([fullText], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${(title || projectName || 'kavro-notes').toLowerCase().replace(/[^a-z0-9_-]+/g, '-')}.md`
    link.click()
    URL.revokeObjectURL(url)
  }

  const stats = useMemo(() => {
    const trimmed = content.trim()
    const words = trimmed ? trimmed.split(/\s+/).length : 0
    const lines = content ? content.split('\n').length : 0
    return { words, lines }
  }, [content])

  return (
    <div className="min-h-full bg-[#f6fbf8] px-4 py-6 sm:px-8 sm:py-8">
      <div className="mx-auto max-w-4xl space-y-4">
        {/* Top Action & Template Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d6ebe0] bg-white px-4 py-3 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6f7ee] px-2.5 py-1 text-xs font-semibold text-[#17523c]">
              <FileText className="h-3.5 w-3.5" />
              Smart Doc
            </span>
            <span className="text-xs text-slate-400 hidden sm:inline">|</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleContentChange(tpl.content)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#d6ebe0] bg-[#f8fcf9] px-2.5 py-1 text-xs font-medium text-[#17523c] transition hover:bg-[#e8f6ee] cursor-pointer"
                >
                  <Sparkles className="h-3 w-3 text-[#2c8a66]" />
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleCopy}
              className="border-[#cbe4d7] text-[#17523c] hover:bg-[#e8f6ee] cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleDownload}
              className="bg-[#7ee0b3] hover:bg-[#69d4a3] text-[#0d2e22] border border-[#5fc797] font-semibold cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export .md</span>
            </Button>
          </div>
        </div>

        {/* Main Document Card */}
        <div className="overflow-hidden rounded-2xl border border-[#d6ebe0] bg-white shadow-sm">
          {/* Document Title + Quick Snippets */}
          <div className="border-b border-[#eaf4ee] px-5 pt-5 pb-4 sm:px-7">
            <input
              type="text"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Untitled Document..."
              className="w-full text-xl sm:text-2xl font-bold text-slate-900 placeholder-slate-300 outline-none bg-transparent"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => appendSnippet('\n## New Section\n')}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  <Heading2 className="h-3.5 w-3.5" />
                  Heading
                </button>
                <button
                  type="button"
                  onClick={() => appendSnippet('- ')}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  <List className="h-3.5 w-3.5" />
                  Bullet
                </button>
                <button
                  type="button"
                  onClick={() => appendSnippet('- [ ] ')}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  <CheckSquare className="h-3.5 w-3.5" />
                  Checklist
                </button>
              </div>

              {content.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => handleContentChange('')}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Editor Area */}
          <div className="px-5 py-4 sm:px-7">
            <textarea
              value={content}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder="Write architecture notes, meeting summaries, checklists, or specs for this whiteboard..."
              rows={16}
              className="w-full min-h-[380px] resize-y bg-transparent text-sm leading-7 text-slate-700 placeholder-slate-400 outline-none font-mono"
            />
          </div>

          {/* Footer Status */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#eaf4ee] bg-[#fafdfb] px-5 py-2.5 text-xs text-slate-500 sm:px-7">
            <span>
              {stats.words} {stats.words === 1 ? 'word' : 'words'} · {stats.lines}{' '}
              {stats.lines === 1 ? 'line' : 'lines'}
            </span>
            <span>{lastSavedAt ? `Saved locally at ${lastSavedAt}` : 'Auto-saved in browser'}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
