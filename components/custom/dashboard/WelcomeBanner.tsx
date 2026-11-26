"use client"
import { Button } from "@/components/ui/button"
import { useUser } from '@clerk/nextjs'
import { Sparkle } from "lucide-react"
import React from 'react'
import CreateNewBoardDialog from "./CreateNewBoardDialog"

function WelcomeBanner() {
    const { user } = useUser()
    return (
        <div>
            <div className="p-5 sm:p-8 lg:p-10 border border-[#cfe8db] rounded-2xl bg-gradient-to-r from-[#ecf7f1] via-[#f4fbf7] to-[#e4f4ec] shadow-xs">
                <h2 className='text-xl sm:text-2xl font-bold text-[#102a21] break-words'>Welcome Back, {user?.fullName}</h2>
                <p className="text-sm text-[#4a6b5d] mt-1">Let&apos;s start creating on your visual workspace</p>

                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <CreateNewBoardDialog/>
                    <Button
                        size="lg"
                        variant="outline"
                        className="border-[#b8decb] bg-white/85 text-[#17523c] hover:bg-[#dff2e8] hover:text-[#103d2c] cursor-pointer"
                    >
                        <Sparkle className="text-[#34b885]" />AI Helper
                    </Button>
                </div>
            </div>
        </div>
    )
}

export default WelcomeBanner