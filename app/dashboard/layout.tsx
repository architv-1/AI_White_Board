import AppHeader from '@/components/custom/dashboard/AppHeader'
import { AppSidebar } from '@/components/custom/dashboard/AppSideBar'
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import React from 'react'

function DashBoardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>

      <AppSidebar />
      <div className='flex flex-1 flex-col bg-[#f6fbf8] min-h-screen min-w-0 overflow-x-hidden'>
        <AppHeader />
        <div className="p-4 sm:p-6">

          {children}
        </div>
      </div>
    </SidebarProvider>
  )
}

export default DashBoardLayout