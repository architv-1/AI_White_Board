"use client"
import React, { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import "@excalidraw/excalidraw/index.css"
import axios from 'axios';
import { useParams } from 'next/navigation';
import { toast } from '@/components/ui/toast';
import './whiteboard.css'
import {
  ArrowRight,
  Bot,
  Circle,
  Code2,
  Diamond,
  Eraser,
  Frame,
  Hand,
  ImageIcon,
  MessageSquareText,
  Minus,
  MousePointer2,
  Pencil,
  Shapes,
  Smile,
  Sparkle,
  Sparkles,
  Square,
  Type,
  Wand2,
  Workflow
} from 'lucide-react';
import { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import FloatingProperties from './FloatingProperties';
import AiFloatingSidebar from './AiFloatingSidebar';
import AddNotesPopover from './AddNotesPopover';
import EmojiIconsPicker from './EmojiIconsPicker';
import { sanitizeAppStateForSave } from './canvasHelpers';


const tools = [
  {
    name: 'selection',
    icon: MousePointer2,
    color: "text-blue-600"
  },
  {
    name: 'hand',
    icon: Hand,
    color: "text-amber-600"
  },
  {
    name: 'rectangle',
    icon: Square,
    color: "text-indigo-600"
  },
  {
    name: 'diamond',
    icon: Diamond,
    color: "text-purple-600"
  },
  {
    name: 'ellipse',
    icon: Circle,
    color: "text-green-600"
  },
  {
    name: 'arrow',
    icon: ArrowRight,
    color: "text-orange-600"
  },
  {
    name: 'line',
    icon: Minus,
    color: "text-slate-600"
  },
  {
    name: 'freedraw',
    icon: Pencil,
    color: "text-pink-600"
  },
  {
    name: 'text',
    icon: Type,
    color: "text-emerald-600"
  },
  {
    name: 'image',
    icon: ImageIcon,
    color: "text-cyan-600"
  },
  {
    name: 'eraser',
    icon: Eraser,
    color: "text-rose-600"
  }
];

const Excalidraw = dynamic(
  async () => (await import("@excalidraw/excalidraw")).Excalidraw,
  { ssr: false }
);

type Props = {
  onApiReady?: (api: ExcalidrawImperativeAPI) => void
  canSave?: boolean
}

function Whiteboard({ onApiReady, canSave = true }: Props) {
  const [excalidrawAPI, setExcalidrawAPI] = useState<ExcalidrawImperativeAPI | null>(null);
  const saveTimeRef = useRef<any>(null)
  const canSaveRef = useRef(canSave)
  const hasPendingSaveRef = useRef(false)
  const lastSavedSignatureRef = useRef<string | null>(null)
  const latestSceneRef = useRef<{ elements: readonly any[]; appState: any; files: any } | null>(null)
  const { projectid } = useParams()
  const [activeTool, setActiveTool] = useState("selection")
  const [moreToolsOpen, setMoreToolsOpen] = useState(false)
  const [selectedElement, setSelectedElement] = useState<any>(null)
  const [canvasState, setCanvasState] = useState<any>(null)
  const [activeDockPanel, setActiveDockPanel] = useState<'none' | 'notes' | 'emoji' | 'ai'>('none')

  const getSceneSignature = (elements: readonly any[], files: any) => {
    const activeElements = elements.map((el) => `${el.id}:${el.version}:${el.versionNonce}:${el.isDeleted ? 1 : 0}`).join("|");
    const fileKeys = files ? Object.keys(files).sort().join(",") : "";
    return `${activeElements}#${fileKeys}`;
  };

  useEffect(() => {
    const wasFalse = !canSaveRef.current;
    canSaveRef.current = canSave;
    // Capture loaded scene baseline so initial mount/updateScene does not trigger a redundant save
    if (wasFalse && canSave && excalidrawAPI) {
      lastSavedSignatureRef.current = getSceneSignature(
        excalidrawAPI.getSceneElements(),
        excalidrawAPI.getFiles()
      );
      hasPendingSaveRef.current = false;
    } else if (!canSave) {
      lastSavedSignatureRef.current = null;
      hasPendingSaveRef.current = false;
    }
  }, [canSave, excalidrawAPI])

  useEffect(() => {
    const flushPendingSave = () => {
      if (!canSaveRef.current || !hasPendingSaveRef.current || !latestSceneRef.current || !projectid) {
        return
      }
      const { elements, appState, files } = latestSceneRef.current
      const payload = JSON.stringify({
        elements,
        appState: sanitizeAppStateForSave(appState),
        files,
        projectId: Array.isArray(projectid) ? projectid[0] : projectid,
      })

      hasPendingSaveRef.current = false
      if (saveTimeRef.current) {
        clearTimeout(saveTimeRef.current)
      }

      fetch('/api/whiteboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: payload.length < 60000,
      }).catch(() => { })
    }

    window.addEventListener('beforeunload', flushPendingSave)
    return () => {
      flushPendingSave()
      window.removeEventListener('beforeunload', flushPendingSave)
      if (saveTimeRef.current) {
        clearTimeout(saveTimeRef.current)
      }
    }
  }, [projectid])

  const toggleDockPanel = (panel: 'notes' | 'emoji' | 'ai') => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setActiveDockPanel((prev) => (prev === panel ? 'none' : panel))
  }





  const handleCanvasChange = (elements: readonly any[], appState: any, files: any) => {
    setCanvasState(appState);

    const selectedIds = Object.keys(appState.selectedElementIds || {}).filter(
      (id) => appState.selectedElementIds[id]
    );

    if (selectedIds?.length === 1) {
      const element = elements.find((element) => element.id === selectedIds[0]);
      setSelectedElement(element || null);
    } else {
      setSelectedElement(null);
    }

    if (appState?.activeTool?.type) {
      const nextTool = appState.activeTool.type;
      setActiveTool((prev) => (prev === nextTool ? prev : nextTool));
    }

    // Do not autosave until initial saved whiteboard data has finished loading
    if (!canSaveRef.current) {
      return;
    }

    const currentSignature = getSceneSignature(elements, files);
    if (lastSavedSignatureRef.current !== null && currentSignature === lastSavedSignatureRef.current) {
      return;
    }

    latestSceneRef.current = { elements, appState, files };
    hasPendingSaveRef.current = true;

    if (saveTimeRef.current) {
      clearTimeout(saveTimeRef.current);
    }
    saveTimeRef.current = setTimeout(() => {
      SaveCanvasChanges(elements, appState, files);
    }, 600);
  };

  const SaveCanvasChanges = async (elements: readonly any[], appState: any, files: any) => {
    if (!projectid || !canSaveRef.current) return;
    hasPendingSaveRef.current = false;
    lastSavedSignatureRef.current = getSceneSignature(elements, files);

    let base64ImagePreview: string | null = null;
    try {
      base64ImagePreview = await generatePreviewBase64();
    } catch (error) {
      console.error('Failed to generate preview image:', error);
    }

    try {
      return await axios.post('/api/whiteboard', {
        elements: elements,
        appState: sanitizeAppStateForSave(appState),
        files: files,
        projectId: Array.isArray(projectid) ? projectid[0] : projectid,
        base64ImagePreview
      });
    } catch (error) {
      console.error('Failed to save whiteboard changes:', error);
    }
  };

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;

      reader.readAsDataURL(blob);
    });
  };

  const generatePreviewBase64 = async () => {
    if (!excalidrawAPI) return null;

    const elements = excalidrawAPI.getSceneElements();
    if (!elements.length) return null;

    const appState = excalidrawAPI.getAppState();
    const files = excalidrawAPI.getFiles();

    const { exportToBlob } = await import('@excalidraw/excalidraw');
    const blob = await exportToBlob({
      elements,
      appState: {
        ...appState,
        exportBackground: true,
        exportWithDarkMode: false,
      },
      files,
      mimeType: "image/webp",
      quality: 0.5,
      getDimensions: () => ({
        width: 400,
        height: 225,
        scale: 1,
      }),
    });

    return await blobToBase64(blob);
  };

  const changeTool = (tool: any) => {
    if (!excalidrawAPI) return;
    // Clear focus from toolbar button so Space/keyboard shortcuts belong to the canvas
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setActiveTool(tool);
    excalidrawAPI.setActiveTool({
      type: tool
    });
  };

  const getFloatingPosition = () => {
    if (!selectedElement || !canvasState) return null;

    const zoom = canvasState.zoom?.value ?? 1;
    const scrollX = canvasState.scrollX ?? 0;
    const scrollY = canvasState.scrollY ?? 0;

    const minX = Math.min(selectedElement.x, selectedElement.x + (selectedElement.width || 0));
    const maxX = Math.max(selectedElement.x, selectedElement.x + (selectedElement.width || 0));
    const minY = Math.min(selectedElement.y, selectedElement.y + (selectedElement.height || 0));

    const centerX = (minX + maxX) / 2;
    const screenX = (centerX + scrollX) * zoom;
    const screenY = (minY + scrollY) * zoom;

    const maxLeft = typeof window !== 'undefined' ? Math.max(160, window.innerWidth - 160) : screenX;
    return {
      left: Math.min(Math.max(140, screenX), maxLeft),
      top: Math.max(65, screenY - 14),
    };
  };

  const updateSelectedElement = (props: Record<string, any>) => {
    if (!excalidrawAPI || !selectedElement) return;

    const elements = excalidrawAPI.getSceneElements();
    const updatedElements = elements.map((el) => {
      if (el.id === selectedElement.id) {
        return {
          ...el,
          ...props,
          version: (el.version || 0) + 1,
          versionNonce: Math.floor(Math.random() * 1000000000),
        };
      }
      return el;
    });

    excalidrawAPI.updateScene({
      elements: updatedElements,
    });

    setSelectedElement((prev: any) => (prev ? { ...prev, ...props } : null));
  };

  const duplicateSelectedElement = () => {
    if (!excalidrawAPI || !selectedElement) return;

    const elements = excalidrawAPI.getSceneElements();
    const newId = `dup_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const newElement = {
      ...selectedElement,
      id: newId,
      x: selectedElement.x + 20,
      y: selectedElement.y + 20,
      version: 1,
      versionNonce: Math.floor(Math.random() * 1000000000),
    };

    excalidrawAPI.updateScene({
      elements: [...elements, newElement],
      appState: {
        selectedElementIds: { [newId]: true },
      },
    });
    setSelectedElement(newElement);
  };

  const deleteSelectedElement = () => {
    if (!excalidrawAPI || !selectedElement) return;

    const elements = excalidrawAPI.getSceneElements();
    const updatedElements = elements.filter((el) => el.id !== selectedElement.id);

    excalidrawAPI.updateScene({
      elements: updatedElements,
      appState: {
        selectedElementIds: {},
      },
    });
    setSelectedElement(null);
  };

  const bringToFront = () => {
    if (!excalidrawAPI || !selectedElement) return;
    const elements = excalidrawAPI.getSceneElements();
    const otherElements = elements.filter((el) => el.id !== selectedElement.id);
    const targetElement = elements.find((el) => el.id === selectedElement.id);
    if (!targetElement) return;

    const updated = [
      ...otherElements,
      {
        ...targetElement,
        version: (targetElement.version || 0) + 1,
        versionNonce: Math.floor(Math.random() * 1000000000),
      },
    ];

    excalidrawAPI.updateScene({ elements: updated });
  };

  const sendToBack = () => {
    if (!excalidrawAPI || !selectedElement) return;
    const elements = excalidrawAPI.getSceneElements();
    const otherElements = elements.filter((el) => el.id !== selectedElement.id);
    const targetElement = elements.find((el) => el.id === selectedElement.id);
    if (!targetElement) return;

    const updated = [
      {
        ...targetElement,
        version: (targetElement.version || 0) + 1,
        versionNonce: Math.floor(Math.random() * 1000000000),
      },
      ...otherElements,
    ];

    excalidrawAPI.updateScene({ elements: updated });
  };

  const wrapInContainer = () => {
    if (!excalidrawAPI || !selectedElement) return;
    const elements = excalidrawAPI.getSceneElements();

    const containerId = `container_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const padding = 16;
    const containerWidth = Math.max((selectedElement.width || 120) + padding * 2, 160);
    const containerHeight = Math.max((selectedElement.height || 40) + padding * 2, 100);

    const container: any = {
      id: containerId,
      type: "rectangle",
      x: selectedElement.x - padding,
      y: selectedElement.y - padding,
      width: containerWidth,
      height: containerHeight,
      angle: selectedElement.angle || 0,
      strokeColor: selectedElement.strokeColor || "#1e1e1e",
      backgroundColor: "transparent",
      fillStyle: "solid",
      strokeWidth: selectedElement.strokeWidth || 2,
      strokeStyle: "solid",
      roughness: selectedElement.roughness ?? 1,
      opacity: 100,
      groupIds: [],
      frameId: selectedElement.frameId || null,
      roundness: { type: 3 },
      seed: Math.floor(Math.random() * 100000),
      version: 1,
      versionNonce: Math.floor(Math.random() * 1000000000),
      isDeleted: false,
      boundElements: [{ type: "text", id: selectedElement.id }],
      updated: Date.now(),
      link: null,
      locked: false,
    };

    const updatedText = {
      ...selectedElement,
      containerId: containerId,
      textAlign: selectedElement.textAlign || "center",
      verticalAlign: "middle",
      autoResize: true,
      version: (selectedElement.version || 0) + 1,
      versionNonce: Math.floor(Math.random() * 1000000000),
    };

    const otherElements = elements.filter((el) => el.id !== selectedElement.id);
    const updatedElements = [...otherElements, container, updatedText];

    excalidrawAPI.updateScene({
      elements: updatedElements,
      appState: {
        selectedElementIds: { [containerId]: true },
      },
    });

    setSelectedElement(container);
  };

  const floatingPosition = getFloatingPosition();

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div className="h-full w-full">
        <Excalidraw
          viewModeEnabled={false}
          zenModeEnabled={false}
          //@ts-ignore
          excalidrawAPI={(api) => {
            setExcalidrawAPI(api);
            onApiReady?.(api);
          }}
          onChange={handleCanvasChange}
        />
      </div>

      {/* Floating Properties Toolbar above Selected Element */}
      {selectedElement && floatingPosition && (
        <FloatingProperties
          selectedElement={selectedElement}
          position={floatingPosition}
          onUpdate={updateSelectedElement}
          onDuplicate={duplicateSelectedElement}
          onDelete={deleteSelectedElement}
          onBringToFront={bringToFront}
          onSendToBack={sendToBack}
          onWrapInContainer={wrapInContainer}
        />
      )}


      <div className="absolute left-2 sm:left-4 top-1/2 z-50 -translate-y-1/2 flex flex-col items-center gap-1 rounded-2xl bg-white border p-1 shadow-xl max-h-[calc(100%-88px)] overflow-y-auto">
        {tools.map((tool) => {
          const Icon = tool.icon;
          const isActive = activeTool === tool.name;
          return (
            <button
              key={tool.name}
              className={`flex h-8 w-8 items-center justify-center rounded-xl transition hover:cursor-pointer ${isActive ? "bg-blue-100 border border-blue-200" : "hover:bg-gray-100"
                }`}
              onClick={() => changeTool(tool.name)}
            >
              <Icon size={19} className={tool.color} />
            </button>
          );
        })}

        {/* More Tools Popover (Shapes, Frame, Embed, Laser) */}
        <Popover open={moreToolsOpen} onOpenChange={setMoreToolsOpen}>
          <PopoverTrigger
            render={
              <button
                className={`flex h-8 w-8 items-center justify-center rounded-xl transition hover:cursor-pointer ${["frame", "embeddable", "laser"].includes(activeTool)
                  ? "bg-blue-100 border border-blue-200"
                  : "hover:bg-gray-100"
                  }`}
              >
                <Shapes size={19} className="text-violet-600" />
              </button>
            }
          />
          <PopoverContent
            side="right"
            align="end"
            sideOffset={14}
            className="w-60 p-2 rounded-2xl shadow-2xl bg-white border border-gray-200"
          >
            <div className="flex flex-col gap-1 text-sm text-gray-700">
              <button
                onClick={() => {
                  changeTool("frame");
                  setMoreToolsOpen(false);
                }}
                className={`flex items-center justify-between px-3 py-2 rounded-xl transition hover:bg-gray-100 text-left cursor-pointer ${activeTool === "frame" ? "bg-blue-50 text-blue-600 font-medium" : ""
                  }`}
              >
                <div className="flex items-center gap-3">
                  <Frame size={17} />
                  <span>Frame tool</span>
                </div>
                <span className="text-xs text-gray-400">F</span>
              </button>

              <button
                onClick={() => {
                  changeTool("embeddable");
                  setMoreToolsOpen(false);
                }}
                className={`flex items-center justify-between px-3 py-2 rounded-xl transition hover:bg-gray-100 text-left cursor-pointer ${activeTool === "embeddable" ? "bg-blue-50 text-blue-600 font-medium" : ""
                  }`}
              >
                <div className="flex items-center gap-3">
                  <Code2 size={17} />
                  <span>Web Embed</span>
                </div>
              </button>

              <button
                onClick={() => {
                  changeTool("laser");
                  setMoreToolsOpen(false);
                }}
                className={`flex items-center justify-between px-3 py-2 rounded-xl transition hover:bg-gray-100 text-left cursor-pointer ${activeTool === "laser" ? "bg-blue-50 text-blue-600 font-medium" : ""
                  }`}
              >
                <div className="flex items-center gap-3">
                  <Wand2 size={17} />
                  <span>Laser pointer</span>
                </div>
                <span className="text-xs text-gray-400">K</span>
              </button>

              <div className="my-1.5 border-t border-gray-100" />
              <span className="px-3 py-0.5 text-xs font-semibold text-gray-400">Generate</span>

              <button
                onClick={() => {
                  setMoreToolsOpen(false);
                  toast.add({
                    title: "Mermaid to Excalidraw",
                    description: "Select Mermaid tool on Excalidraw canvas to convert diagram",
                  });
                }}
                className="flex items-center gap-3 px-3 py-2 rounded-xl transition hover:bg-gray-100 text-left cursor-pointer"
              >
                <Workflow size={17} />
                <span>Mermaid to Excalidraw</span>
              </button>
            </div>
          </PopoverContent>
        </Popover>

      </div>

      {/* Bottom Floating Dock (Notes, Emoji/Icons, AI Helper) */}
      <div className="absolute bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-[60] max-w-[calc(100vw-1rem)]">
        <div className="relative">
          {activeDockPanel === 'notes' && (
            <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 max-w-[calc(100vw-1rem)]">
              <AddNotesPopover
                excalidrawAPI={excalidrawAPI}
                onClose={() => setActiveDockPanel('none')}
              />
            </div>
          )}

          {activeDockPanel === 'emoji' && (
            <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 max-w-[calc(100vw-1rem)]">
              <EmojiIconsPicker
                excalidrawAPI={excalidrawAPI}
                onClose={() => setActiveDockPanel('none')}
              />
            </div>
          )}

          <div className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-gray-200/90 shadow-xl whitespace-nowrap">
            <button
              type="button"
              onClick={() => toggleDockPanel('notes')}
              className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium transition cursor-pointer ${activeDockPanel === 'notes'
                ? 'bg-gray-100 text-gray-900 border border-gray-200/80'
                : 'text-gray-700 hover:bg-gray-100/80'
                }`}
            >
              <MessageSquareText className="w-4 h-4 text-gray-600" />
              <span>Notes</span>
            </button>

            <button
              type="button"
              onClick={() => toggleDockPanel('emoji')}
              className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium transition cursor-pointer ${activeDockPanel === 'emoji'
                ? 'bg-gray-100 text-gray-900 border border-gray-200/80'
                : 'text-gray-700 hover:bg-gray-100/80'
                }`}
            >
              <Smile className="w-4 h-4 text-gray-600" />
              <span>Emoji</span>
            </button>

            <div className="h-5 w-px bg-gray-200 mx-0.5 sm:mx-1" />

            <button
              type="button"
              onClick={() => toggleDockPanel('ai')}
              className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold text-[#0d2e22] bg-[#7ee0b3] hover:bg-[#69d4a3] border border-[#5fc797] shadow-xs transition cursor-pointer"
            >
              <Bot className="w-4 h-4" />
              <span>AI Helper</span>
            </button>
          </div>
        </div>
      </div>

      {activeDockPanel === 'ai' && (
        <AiFloatingSidebar
          onClose={() => setActiveDockPanel('none')}
          excalidrawAPI={excalidrawAPI}
        />
      )}
    </div>
  );
}

export default Whiteboard