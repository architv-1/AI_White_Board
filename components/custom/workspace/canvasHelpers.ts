import type { AppState, ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types'

/**
 * Computes canvas coordinates centered in the user's current viewport,
 * slightly offsetting if an element already sits at that exact spot.
 */
export function getViewportCenterPosition(
    excalidrawAPI: ExcalidrawImperativeAPI,
    width: number,
    height: number
) {
    const appState = excalidrawAPI.getAppState()
    const zoom = appState.zoom?.value || 1
    const scrollX = appState.scrollX || 0
    const scrollY = appState.scrollY || 0
    const viewWidth = appState.width || 1000
    const viewHeight = appState.height || 700

    let x = Math.round(viewWidth / (2 * zoom) - scrollX - width / 2)
    let y = Math.round(viewHeight / (2 * zoom) - scrollY - height / 2)

    const existing = excalidrawAPI.getSceneElements().filter((el) => !el.isDeleted)
    let attempts = 0
    while (
        attempts < 8 &&
        existing.some((el) => Math.abs(el.x - x) < 20 && Math.abs(el.y - y) < 20)
    ) {
        x += 28
        y += 28
        attempts++
    }

    return { x, y }
}

const TRANSIENT_APP_STATE_KEYS = [
    'collaborators',
    'followedBy',
    'selectedElementIds',
    'selectedGroupIds',
    'editingGroupId',
    'activeEmbeddable',
    'width',
    'height',
    'offsetLeft',
    'offsetTop',
    'viewModeEnabled',
    'zenModeEnabled',
    'activeTool',
    'cursorButton',
    'newElement',
    'selectionElement',
    'selectedElementsAreBeingDragged',
    'resizingElement',
    'multiElement',
    'editingTextElement',
    'editingLinearElement',
    'pendingImageElementId',
    'contextMenu',
    'openMenu',
    'openPopup',
    'openSidebar',
    'openDialog',
    'pasteDialog',
    'hoveredElementIds',
    'selectedLinearElement',
    'snapLines',
    'originSnapOffset',
    'isLoading',
    'isResizing',
    'isRotating',
    'isCropping',
    'croppingElementId',
    'errorMessage',
    'toast',
    'userToFollow',
    'searchMatches',
    'fileHandle',
    'scrolledOutside',
    'shouldCacheIgnoreZoom',
] as const

function stripTransientAppState(rawAppState: any): any {
    if (!rawAppState || typeof rawAppState !== 'object' || Array.isArray(rawAppState)) {
        return {}
    }

    const cleaned: Record<string, any> = { ...rawAppState }
    for (const key of TRANSIENT_APP_STATE_KEYS) {
        delete cleaned[key]
    }
    return cleaned
}

/**
 * Strips ephemeral interaction/panning flags before persisting appState to the database.
 */
export function sanitizeAppStateForSave(appState: any): Record<string, any> | null {
    if (!appState || typeof appState !== 'object' || Array.isArray(appState)) {
        return null
    }
    return stripTransientAppState(appState)
}

/**
 * Normalizes saved appState when loading a project so stale viewMode or hand-tool locks never trap editing.
 */
export function normalizeLoadedAppState(savedAppState: any) {
    return {
        ...stripTransientAppState(savedAppState),
        viewModeEnabled: false,
        zenModeEnabled: false,
        cursorButton: 'up' as const,
        activeTool: {
            type: 'selection' as const,
            customType: null,
            locked: false,
            lastActiveTool: null,
        },
        collaborators: new Map() as AppState['collaborators'],
        followedBy: new Set() as AppState['followedBy'],
    }
}
