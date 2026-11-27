"use client"
import { UserDetailContext } from '@/context/UserDetailContext'
import { useUser } from '@clerk/nextjs'
import axios from 'axios'
import React, { useEffect, useRef, useState } from 'react'

function Provider({ children }: { children: React.ReactNode }) {
    const [userDetail, setUserDetail] = useState<any>()
    const { isLoaded, isSignedIn } = useUser()
    const lastSyncRef = useRef(0)

    const CreateNewUser = async () => {
        try {
            lastSyncRef.current = Date.now()
            const result = await axios.post('/api/user')
            setUserDetail(result.data)
        } catch (error: any) {
            if (error?.response?.status !== 404 && error?.response?.status !== 401) {
                console.error('Failed to sync user:', error)
            }
        }
    }

    useEffect(() => {
        if (!isLoaded) return
        if (!isSignedIn) {
            setUserDetail(undefined)
            return
        }
        CreateNewUser()

        const handleProjectsUpdated = () => {
            CreateNewUser()
        }

        const handleWindowFocus = () => {
            // Re-sync from DB when returning to tab so manual DB credit edits reflect promptly
            if (Date.now() - lastSyncRef.current > 4000) {
                CreateNewUser()
            }
        }

        window.addEventListener('projects-updated', handleProjectsUpdated)
        window.addEventListener('focus', handleWindowFocus)
        return () => {
            window.removeEventListener('projects-updated', handleProjectsUpdated)
            window.removeEventListener('focus', handleWindowFocus)
        }
    }, [isLoaded, isSignedIn])

    return (
        <UserDetailContext.Provider value={{ userDetail, setUserDetail }}>
            {children}
        </UserDetailContext.Provider>
    )
}

export default Provider