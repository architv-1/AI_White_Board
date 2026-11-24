"use client"
import SmartDocx from '@/components/custom/workspace/SmartDocx'
import WorkspaceHeader from '@/components/custom/workspace/WorkspaceHeader'
import dynamic from 'next/dynamic'
import React, { useState } from 'react'

const Whiteboard = dynamic(
  () => import('@/components/custom/workspace/Whiteboard'),
  { ssr: false }
)

function Workspace() {
    const [activeTab, setActiveTab] = useState("whiteboard")
  return (
    <div>
        <WorkspaceHeader selectedTab={(value:string)=>setActiveTab(value)}/>

            {activeTab === "whiteboard"? <Whiteboard /> : <SmartDocx />}
    </div>
  )
} 

export default Workspace