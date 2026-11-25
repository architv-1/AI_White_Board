import AppHeader from '@/components/custom/dashboard/AppHeader'
import { AppSidebar } from '@/components/custom/dashboard/AppSideBar'
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import React from 'react'

function DashBoardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>

      <AppSidebar />
      <div className='flex flex-1 flex-col bg-[#f6fbf8] min-h-screen'>
        <AppHeader />
        <div className="p-6">

          {children}
        </div>
      </div>
    </SidebarProvider>
  )
}

export default DashBoardLayout