"use client"
import { UserDetailContext } from '@/context/UserDetailContext'
import { useUser } from '@clerk/nextjs'
import axios from 'axios'
import React, { useEffect, useState } from 'react'

function Provider({ children }: { children: React.ReactNode }) {
    const [userDetail, setUserDetail] = useState<any>()
    const { isLoaded, isSignedIn } = useUser()

    useEffect(() => {
        if (!isLoaded) return
        if (!isSignedIn) {
            setUserDetail(undefined)
            return
        }
        CreateNewUser()
    }, [isLoaded, isSignedIn])

    const CreateNewUser = async () => {
        try {
            const result = await axios.post('/api/user')
            setUserDetail(result.data)
        } catch (error: any) {
            if (error?.response?.status !== 404 && error?.response?.status !== 401) {
                console.error('Failed to sync user:', error)
            }
        }
    }

    return (
        <UserDetailContext.Provider value={{ userDetail, setUserDetail }}>
            {children}
        </UserDetailContext.Provider>
    )
}

export default Provider