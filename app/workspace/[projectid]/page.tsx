"use client"
import SmartDocx from '@/components/custom/workspace/SmartDocx'
import WorkspaceHeader from '@/components/custom/workspace/WorkspaceHeader'
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types'
import axios from 'axios'
import dynamic from 'next/dynamic'
import { useParams } from 'next/navigation'

import React, { useEffect, useState } from 'react'

const Whiteboard = dynamic(
  () => import('@/components/custom/workspace/Whiteboard'),
  { ssr: false }
)

function normalizeAppState(savedAppState: any) {
  if (!savedAppState || typeof savedAppState !== 'object') {
    return { collaborators: new Map() }
  }

  const {
    collaborators,
    selectedElementIds,
    selectedGroupIds,
    editingGroupId,
    activeEmbeddable,
    width,
    height,
    offsetLeft,
    offsetTop,
    ...rest
  } = savedAppState

  return {
    ...rest,
    collaborators: new Map(),
  }
}

function Workspace() {
  const [activeTab, setActiveTab] = useState("whiteboard")
  const [api, setApi] = useState<ExcalidrawImperativeAPI | null>(null)
  const [isDataLoaded, setIsDataLoaded] = useState(false)
  const { projectid } = useParams()
  const projectId = Array.isArray(projectid) ? projectid[0] : projectid

  const [projectName,setProjectName]=useState('')

  useEffect(() => {
    if (!projectId || !api) return
    setIsDataLoaded(false)
    GetWhiteBoardData(projectId, api)
  }, [projectId, api])

  const GetWhiteBoardData = async (currentProjectId: string, currentApi: ExcalidrawImperativeAPI) => {
    try {
      const result = await axios.get('/api/projects?projectId=' + encodeURIComponent(currentProjectId))

      setProjectName(result?.data?.projectName || '')
      const data = result.data

      if (data?.files && typeof data.files === 'object') {
        const filesList = Object.values(data.files) as any[]
        if (filesList.length > 0) {
          currentApi.addFiles(filesList)
        }
      }

      if (data && (Array.isArray(data.elements) || data.appState)) {
        currentApi.updateScene({
          elements: Array.isArray(data.elements) ? data.elements : [],
          appState: normalizeAppState(data.appState),
        })
      }
    } catch (error) {
      console.error('Failed to load whiteboard data:', error)
    } finally {
      setIsDataLoaded(true)
    }
  }



  const handleExportImage = async () => {
    if (!api) return
    const { exportToBlob } = await import('@excalidraw/excalidraw')
    const blob = await exportToBlob({
      elements: api.getSceneElements(),
      appState: {
        ...api.getAppState(),
        exportBackground: true
      },
      files: api.getFiles(),
      mimeType: 'image/png',
      quality: 1
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'whiteboard.png'
    link.click()

    URL.revokeObjectURL(url)
  }
  return (
    <div className="flex flex-col h-[100dvh] w-full overflow-hidden">
      <WorkspaceHeader selectedTab={(value: string) => setActiveTab(value)}
        onExport={() => handleExportImage()}
        projectName={projectName}
      />

      <div className="flex-1 min-h-0 overflow-hidden">
        {activeTab === "whiteboard" ?
          <Whiteboard
            onApiReady={(newApi) => {
              setIsDataLoaded(false)
              setApi(newApi)
            }}
            canSave={isDataLoaded}
          /> :

          <div className="h-full overflow-y-auto">
            <SmartDocx />
          </div>}
      </div>
    </div>
  )
}

export default Workspace