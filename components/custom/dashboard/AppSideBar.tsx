"use client"
import { Button } from "@/components/ui/button"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
} from "@/components/ui/sidebar"
import { Progress } from "@/components/ui/progress"
import { Archive, Layout, LayoutGrid, Settings, Sparkle, User } from "lucide-react"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useUser } from "@clerk/nextjs"
import CreateNewBoardDialog from "./CreateNewBoardDialog"
import axios from "axios"
import { useEffect, useState } from "react"

export function AppSidebar() {
    const path = usePathname()
    const { user } = useUser()
    const [projectCount, setProjectCount] = useState(0)
    const totalLimit = 3

    const fetchProjectCount = async () => {
        try {
            const result = await axios.get("/api/projects")
            if (Array.isArray(result.data)) {
                setProjectCount(result.data.length)
            }
        } catch (error) {
            console.error("Failed to fetch project count:", error)
        }
    }

    useEffect(() => {
        if (!user) return
        fetchProjectCount()

        const handleProjectsUpdated = () => {
            fetchProjectCount()
        }
        window.addEventListener("projects-updated", handleProjectsUpdated)
        return () => window.removeEventListener("projects-updated", handleProjectsUpdated)
    }, [user])

    const progressValue = Math.min(100, Math.round((projectCount / totalLimit) * 100))
    return (
        <Sidebar>
            <SidebarHeader>
                <div className="flex items-center gap-2">

                    <Image src="/logo.svg" alt="Kavro Logo" width={50} height={50} />
                    <h2 className="text-xl font-bold">Kavro</h2>
                </div>
            </SidebarHeader>
            <SidebarContent>
                <SidebarGroup>
                    <CreateNewBoardDialog/>
                </SidebarGroup>
                <SidebarGroup>
                    <SidebarGroupLabel>My label</SidebarGroupLabel>
                    <SidebarMenuButton className="p-5 data-[active=true]:bg-[#e4f5ec] data-[active=true]:text-[#114a35] data-[active=true]:border data-[active=true]:border-[#c3e6d4] hover:bg-[#eef9f3]" isActive={path === '/dashboard'}>
                        <div className="flex items-center gap-2">
                            <LayoutGrid className="text-[#2c8a66]" />
                            <span>All Files</span>
                        </div>
                    </SidebarMenuButton>
                    <SidebarMenuButton className="mt-2 p-5 data-[active=true]:bg-[#e4f5ec] data-[active=true]:text-[#114a35] hover:bg-[#eef9f3]" isActive={path === '/shared-files'}>
                        <div className="flex items-center gap-2">
                            <User className="text-[#4a6b5d]" />
                            <span>Shared</span>
                        </div>
                    </SidebarMenuButton>
                    <SidebarMenuButton className="mt-2 p-5 data-[active=true]:bg-[#e4f5ec] data-[active=true]:text-[#114a35] hover:bg-[#eef9f3]" isActive={path === '/archived'}>
                        <div className="flex items-center gap-2">
                            <Archive className="text-[#4a6b5d]" />
                            <span>Archived</span>
                        </div>
                    </SidebarMenuButton>
                </SidebarGroup>
                <SidebarGroup>
                    <SidebarGroupLabel>
                        Others
                    </SidebarGroupLabel>
                    <SidebarMenuButton className="mt-2 p-5 data-[active=true]:bg-[#e4f5ec] data-[active=true]:text-[#114a35] hover:bg-[#eef9f3]" isActive={path === '/ai'}>
                        <div className="flex items-center gap-2">
                            <Sparkle className="text-[#2c8a66]" />
                            <span>AI Helper</span>
                        </div>
                    </SidebarMenuButton>
                    <SidebarMenuButton className="mt-2 p-5 data-[active=true]:bg-[#e4f5ec] data-[active=true]:text-[#114a35] hover:bg-[#eef9f3]" isActive={path === '/setting'}>
                        <div className="flex items-center gap-2">
                            <Settings className="text-[#4a6b5d]" />
                            <span>Setting</span>
                        </div>
                    </SidebarMenuButton>
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>
                <CreateNewBoardDialog/>
                <div className="p-4 my-3 rounded-xl border border-[#d6ebe0] bg-[#f4faf7]">
                    <h2 className="text-sm font-medium text-[#1b4334] flex justify-between">
                        {projectCount} {projectCount === 1 ? "file" : "files"} created <span className="text-[#4a6b5d]">Total {totalLimit}</span>
                    </h2>
                    <Progress value={progressValue} className="h-2 mt-2 bg-[#d8eee2] [&_[data-slot=progress-indicator]]:bg-[#57cf9c]" />
                </div>
                <div className="flex items-center gap-2.5 p-3.5 border border-[#d6ebe0] bg-[#f8fcfa] rounded-xl">
                    {user?.imageUrl ? (
                        <Image src={user.imageUrl} alt="Logo" width={50} height={50} className="rounded-full" />
                    ) : (
                        <div className="w-[50px] h-[50px] rounded-full bg-muted animate-pulse" />
                    )}
                    <h2>{user?.firstName} {user?.lastName}</h2>
                </div>

            </SidebarFooter>
        </Sidebar>
    )
}