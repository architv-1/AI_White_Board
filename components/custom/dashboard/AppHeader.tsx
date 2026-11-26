import { SidebarTrigger } from '@/components/ui/sidebar'
import { UserButton } from '@clerk/nextjs'
import { Home } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

function AppHeader() {
  return (
    <div className='w-full border-b border-[#d6ebe0] bg-white/80 backdrop-blur-sm p-4 flex justify-between items-center'>
        <SidebarTrigger className="text-[#234d3e] hover:bg-[#e5f5ec]" />
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#cbe4d7] bg-[#f4faf7] px-3 py-1.5 text-sm font-medium text-[#17523c] transition hover:bg-[#e4f5ec]"
          >
            <Home className="h-4 w-4 text-[#2c8a66]" />
            <span>Home</span>
          </Link>
          <UserButton/>
        </div>
    </div>
  )
}

export default AppHeader