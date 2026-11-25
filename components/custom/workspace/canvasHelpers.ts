import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types'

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
