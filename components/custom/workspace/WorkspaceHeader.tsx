"use client"
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from '@/components/ui/button'
import { Download, Home, Save} from 'lucide-react'


type Props = {
    selectedTab: any
    onExport: any
    projectName?: string
}

function WorkspaceHeader({ selectedTab, onExport, projectName }: Props) {
    return (
        <header className="px-3 sm:px-5 py-2.5 border-b border-[#d6ebe0] bg-white flex flex-wrap justify-between items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
                <Image src="/logo.svg" alt="Kavro Logo" width={36} height={36} className="shrink-0" />
                <h2 className="font-semibold text-slate-900 truncate max-w-[130px] sm:max-w-[220px]">
                    {projectName || 'Workspace'}
                </h2>
            </div>

            {/* Switch Tabs */}
            <div className="order-3 sm:order-2 w-full sm:w-auto flex justify-center">
                <Tabs defaultValue="whiteboard" onValueChange={(value) => selectedTab(value)}>
                    <TabsList>
                        <TabsTrigger value="whiteboard">Whiteboard</TabsTrigger>
                        <TabsTrigger value="doc">Doc</TabsTrigger>
                    </TabsList>

                </Tabs>
            </div>

            {/* Extra button */}
            <div className="order-2 sm:order-3 flex items-center gap-1.5 sm:gap-2 shrink-0">
                <Link
                    href="/"
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#cbe4d7] bg-[#f4faf7] px-2.5 sm:px-3 text-xs sm:text-sm font-medium text-[#17523c] transition hover:bg-[#e4f5ec]"
                >
                    <Home className="h-4 w-4 text-[#2c8a66]" />
                    <span className="hidden sm:inline">Home</span>
                </Link>
                <Button size="sm" className="bg-[#7ee0b3] hover:bg-[#69d4a3] text-[#0d2e22] border border-[#5fc797] font-semibold cursor-pointer">
                    <Save className="h-4 w-4" />
                    <span className="hidden sm:inline">Save</span>
                </Button>
               
                <Button size="sm" onClick={onExport} className="cursor-pointer">
                    <Download className="h-4 w-4" />
                    <span className="hidden sm:inline">Export</span>
                </Button>
            </div>

        </header>
    )
}


export default WorkspaceHeader