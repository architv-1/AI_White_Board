"use client"
import Image from 'next/image'
import Link from 'next/link'
import React, { useEffect, useState } from 'react'
import CreateNewBoardDialog from './CreateNewBoardDialog'
import axios from 'axios'
import { Calendar, LayoutGrid, Loader2, Trash2 } from 'lucide-react'
import { toast } from '@/components/ui/toast'

type ProjectItem = {
    id: number
    projectId: string
    projectName: string
    createdAt: string
    previewImage: string | null
    updatedAt: string | null
}

function ProjectList() {
    const [projectList, setProjectList] = useState<ProjectItem[]>([])
    const [loading, setLoading] = useState(true)
    const [deletingId, setDeletingId] = useState<string | null>(null)

    useEffect(() => {
        GetProjectList()
    }, [])

    const GetProjectList = async () => {
        try {
            setLoading(true)
            const result = await axios.get('/api/projects')
            setProjectList(Array.isArray(result.data) ? result.data : [])
        } catch (error) {
            console.error('Failed to fetch project list:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteProject = async (e: React.MouseEvent, projectId: string) => {
        e.preventDefault()
        e.stopPropagation()

        try {
            setDeletingId(projectId)
            await axios.delete('/api/projects?projectId=' + encodeURIComponent(projectId))
            setProjectList((prev) => prev.filter((item) => item.projectId !== projectId))
            window.dispatchEvent(new Event('projects-updated'))
            toast.add({
                type: 'success',
                title: 'Board Deleted',
            })
        } catch (error) {
            console.error('Failed to delete project:', error)
            toast.add({
                type: 'error',
                title: 'Failed to delete board',
            })
        } finally {
            setDeletingId(null)
        }
    }

    if (loading) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-5">
                {[1, 2, 3].map((item) => (
                    <div key={item} className="rounded-xl border bg-white overflow-hidden animate-pulse">
                        <div className="aspect-video bg-gray-100" />
                        <div className="p-4 space-y-2">
                            <div className="h-4 w-2/3 bg-gray-200 rounded" />
                            <div className="h-3 w-1/3 bg-gray-100 rounded" />
                        </div>
                    </div>
                ))}
            </div>
        )
    }

    return (
        <div>
            {
                projectList.length === 0 ? (
                    // Empty State
                    <div className="flex flex-col items-center p-10 border rounded-xl mt-5 gap-3">
                        <Image src="/Folder.svg" alt="Folder" height={100} width={100} />
                        <h2 className='text-xl font-bold'>No Boards Found!</h2>
                        <CreateNewBoardDialog />
                    </div>
                ) : (
                    // Project List
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-5">
                        {projectList.map((project) => {
                            const displayDate = project.updatedAt || project.createdAt
                            return (
                                <Link
                                    key={project.projectId}
                                    href={`/workspace/${project.projectId}`}
                                    className="group rounded-xl border border-[#d6ebe0] bg-white overflow-hidden transition hover:shadow-md hover:shadow-emerald-950/5 hover:border-[#7ee0b3]"
                                >
                                    <div className="aspect-video w-full bg-[#f4faf7] border-b border-[#e2f1e9] overflow-hidden flex items-center justify-center">
                                        {project.previewImage ? (
                                            <img
                                                src={project.previewImage}
                                                alt={project.projectName}
                                                className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                                            />
                                        ) : (
                                            <div className="flex flex-col items-center gap-1.5 text-[#6b8f80]">
                                                <LayoutGrid className="w-7 h-7" />
                                                <span className="text-xs">No preview yet</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-4 flex items-center justify-between gap-2">
                                        <div className="min-w-0">
                                            <h3 className="font-semibold text-[#102a21] truncate group-hover:text-[#1f7a58] transition-colors">
                                                {project.projectName}
                                            </h3>
                                            <div className="flex items-center gap-1.5 mt-1 text-xs text-gray-500">
                                                <Calendar className="w-3.5 h-3.5 shrink-0" />
                                                <span>
                                                    {displayDate
                                                        ? new Date(displayDate).toLocaleDateString(undefined, {
                                                            month: 'short',
                                                            day: 'numeric',
                                                            year: 'numeric',
                                                        })
                                                        : ''}
                                                </span>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={(e) => handleDeleteProject(e, project.projectId)}
                                            disabled={deletingId === project.projectId}
                                            aria-label={`Delete ${project.projectName}`}
                                            className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer disabled:opacity-50 shrink-0"
                                        >
                                            {deletingId === project.projectId ? (
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : (
                                                <Trash2 className="w-4 h-4" />
                                            )}
                                        </button>
                                    </div>
                                </Link>
                            )
                        })}
                    </div>
                )
            }
        </div>
    )
}

export default ProjectList