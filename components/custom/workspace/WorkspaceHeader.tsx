"use client"
import Image from 'next/image'
import React from 'react'

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from '@/components/ui/button'
import { Download, Save, Share2 } from 'lucide-react'


type Props = {
    selectedTab: any
    onExport: any
    projectName?: string
}

function WorkspaceHeader({ selectedTab, onExport, projectName }: Props) {
    return (
        <div className="p-3 border-b flex justify-between items-center">
            <div className="flex items-center gap-3">
                <Image src="/logo.svg" alt="Logo" width={50} height={50} />
                <h2 className="">{projectName || 'Workspace'}</h2>
            </div>

            {/* Switch Tabs */}
            <div className="">
                <Tabs defaultValue="whiteboard" onValueChange={(value) => selectedTab(value)}>
                    <TabsList>
                        <TabsTrigger value="whiteboard">Whiteboard</TabsTrigger>
                        <TabsTrigger value="doc">Doc</TabsTrigger>
                    </TabsList>

                </Tabs>
            </div>

            {/* Extra button */}
            <div className=" flex gap-2">
                <Button><Save /> Save</Button>
                <Button variant="outline"><Share2 /> Share</Button>
                <Button onClick={onExport}><Download /> Export</Button>
            </div>

        </div>
    )
}


export default WorkspaceHeader