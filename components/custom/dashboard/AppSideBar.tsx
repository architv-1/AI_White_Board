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
import { Compass, Home, LayoutGrid, Sparkles } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useUser } from "@clerk/nextjs"
import CreateNewBoardDialog from "./CreateNewBoardDialog"
import axios from "axios"
import { useContext, useEffect, useState } from "react"
import { UserDetailContext } from "@/context/UserDetailContext"

export function AppSidebar() {
    const path = usePathname()
    const { user } = useUser()
    const userCtx = useContext(UserDetailContext)
    const [projectCount, setProjectCount] = useState(0)

    const credits =
        typeof userCtx?.userDetail?.credits === "number"
            ? Math.max(0, userCtx.userDetail.credits)
            : 0
    const maxCredits =
        typeof userCtx?.userDetail?.maxCredits === "number"
            ? Math.max(3, userCtx.userDetail.maxCredits)
            : 3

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

    const creditScale = Math.max(3, maxCredits, credits)
    const progressValue = Math.min(100, Math.round((credits / creditScale) * 100))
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
                    <SidebarGroupLabel>Workspace</SidebarGroupLabel>
                    <SidebarMenuButton
                        render={<Link href="/" />}
                        className="p-5 hover:bg-[#eef9f3] data-[active=true]:bg-[#e4f5ec] data-[active=true]:text-[#114a35]"
                        isActive={path === '/'}
                    >
                        <div className="flex items-center gap-2">
                            <Home className="text-[#2c8a66]" />
                            <span>Home</span>
                        </div>
                    </SidebarMenuButton>
                    <SidebarMenuButton
                        render={<Link href="/dashboard" />}
                        className="mt-2 p-5 data-[active=true]:bg-[#e4f5ec] data-[active=true]:text-[#114a35] data-[active=true]:border data-[active=true]:border-[#c3e6d4] hover:bg-[#eef9f3]"
                        isActive={path === '/dashboard'}
                    >
                        <div className="flex items-center gap-2">
                            <LayoutGrid className="text-[#2c8a66]" />
                            <span>All Boards</span>
                        </div>
                    </SidebarMenuButton>
                </SidebarGroup>
                <SidebarGroup>
                    <SidebarGroupLabel>
                        Explore
                    </SidebarGroupLabel>
                    <SidebarMenuButton
                        render={<Link href="/#features" />}
                        className="mt-1 p-5 hover:bg-[#eef9f3]"
                    >
                        <div className="flex items-center gap-2">
                            <Sparkles className="text-[#2c8a66]" />
                            <span>Features</span>
                        </div>
                    </SidebarMenuButton>
                    <SidebarMenuButton
                        render={<Link href="/#workflow" />}
                        className="mt-2 p-5 hover:bg-[#eef9f3]"
                    >
                        <div className="flex items-center gap-2">
                            <Compass className="text-[#4a6b5d]" />
                            <span>How it Works</span>
                        </div>
                    </SidebarMenuButton>
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>
                <CreateNewBoardDialog/>
                <div className="p-4 my-3 rounded-xl border border-[#d6ebe0] bg-[#f4faf7]">
                    <h2 className="text-sm font-medium text-[#1b4334] flex justify-between">
                        <span>
                            {credits}/{creditScale} credits
                        </span>
                        <span className="text-[#4a6b5d]">
                            {projectCount} {projectCount === 1 ? "board" : "boards"}
                        </span>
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