import { SidebarTrigger } from '@/components/ui/sidebar'
import { UserButton } from '@clerk/nextjs'
import React from 'react'

function AppHeader() {
  return (
    <div className='w-full border-b border-[#d6ebe0] bg-white/80 backdrop-blur-sm p-4 flex justify-between items-center'>
        <SidebarTrigger className="text-[#234d3e] hover:bg-[#e5f5ec]" />
        <UserButton/>
    </div>
  )
}

export default AppHeader