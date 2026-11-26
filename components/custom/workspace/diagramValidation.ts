export type SupportedElementType = 'rectangle' | 'diamond' | 'ellipse' | 'text' | 'line' | 'arrow'

export interface DiagramElementInput {
    id: string
    type: string
    x: number
    y: number
    width: number
    height: number
    text?: string
    label?: string
    fontSize?: number
    fontFamily?: number
    textAlign?: 'left' | 'center' | 'right'
    verticalAlign?: 'top' | 'middle' | 'bottom'
    strokeColor?: string
    backgroundColor?: string
    textColor?: string
    strokeWidth?: number
    strokeStyle?: 'solid' | 'dashed' | 'dotted'
    fillStyle?: 'solid' | 'hachure' | 'cross-hatch'
    roughness?: number
    opacity?: number
    roundness?: number
    containerId?: string | null
    groupIds?: string[]
    [key: string]: any
}

export interface DiagramConnectionInput {
    id?: string
    from: string
    to: string
    label?: string
    strokeColor?: string
    strokeWidth?: number
    strokeStyle?: 'solid' | 'dashed' | 'dotted'
    [key: string]: any
}

export interface DiagramPayload {
    title?: string
    width?: number
    height?: number
    elements: DiagramElementInput[]
    connections?: DiagramConnectionInput[]
    [key: string]: any
}

export interface ValidationIssue {
    stage: 'parse' | 'structural' | 'text' | 'geometric' | 'connector' | 'final'
    severity: 'error' | 'warning' | 'corrected'
    elementId?: string
    message: string
}

export interface ValidationResult {
    valid: boolean
    diagram: DiagramPayload
    issues: ValidationIssue[]
    stats: {
        elementCount: number
        connectionCount: number
        correctionsApplied: number
        remainingWarnings: number
        durationMs: number
    }
}

interface BBox {
    x: number
    y: number
    width: number
    height: number
}

const SUPPORTED_TYPES = new Set<string>(['rectangle', 'diamond', 'ellipse', 'text', 'line', 'arrow'])
const MIN_FONT_SIZE = 10
const MAX_FONT_SIZE = 64
const MIN_NODE_GAP = 32
const CONTAINER_PADDING = 24

function isFiniteNumber(val: unknown): val is number {
    return typeof val === 'number' && Number.isFinite(val)
}

function normalizeType(rawType: unknown): SupportedElementType {
    const t = String(rawType || '').toLowerCase().trim()
    if (SUPPORTED_TYPES.has(t)) return t as SupportedElementType
    if (t === 'circle' || t === 'oval') return 'ellipse'
    if (t === 'rhombus' || t === 'decision') return 'diamond'
    if (t === 'box' || t === 'card' || t === 'container' || t === 'frame') return 'rectangle'
    return 'rectangle'
}

function boxesOverlap(a: BBox, b: BBox, gap = 0): boolean {
    return (
        a.x < b.x + b.width + gap &&
        a.x + a.width + gap > b.x &&
        a.y < b.y + b.height + gap &&
        a.y + a.height + gap > b.y
    )
}

function isPointInside(px: number, py: number, box: BBox): boolean {
    return px >= box.x && px <= box.x + box.width && py >= box.y && py <= box.y + box.height
}

function isBoxInside(inner: BBox, outer: BBox, tolerance = 2): boolean {
    return (
        inner.x >= outer.x - tolerance &&
        inner.y >= outer.y - tolerance &&
        inner.x + inner.width <= outer.x + outer.width + tolerance &&
        inner.y + inner.height <= outer.y + outer.height + tolerance
    )
}

function estimateTextDimensions(text: string, fontSize: number): { width: number; height: number } {
    const lines = text.split('\n')
    const longest = Math.max(...lines.map((l) => l.length), 1)
    const width = Math.round(longest * fontSize * 0.62 + 32)
    const height = Math.round(lines.length * fontSize * 1.35 + 20)
    return { width, height }
}

/**
 * Checks whether a line segment (x1,y1)->(x2,y2) intersects an axis-aligned bounding box.
 */
function segmentIntersectsBox(x1: number, y1: number, x2: number, y2: number, box: BBox): boolean {
    let t0 = 0
    let t1 = 1
    const dx = x2 - x1
    const dy = y2 - y1

    const checks: [number, number][] = [
        [-dx, x1 - box.x],
        [dx, box.x + box.width - x1],
        [-dy, y1 - box.y],
        [dy, box.y + box.height - y1],
    ]

    for (const [p, q] of checks) {
        if (Math.abs(p) < 1e-6) {
            if (q < 0) return false
        } else {
            const r = q / p
            if (p < 0) {
                if (r > t1) return false
                if (r > t0) t0 = r
            } else {
                if (r < t0) return false
                if (r < t1) t1 = r
            }
        }
    }
    return t0 <= t1
}

function cloneDiagram(input: DiagramPayload): DiagramPayload {
    return {
        ...input,
        elements: Array.isArray(input.elements) ? input.elements.map((el) => ({ ...el })) : [],
        connections: Array.isArray(input.connections)
            ? input.connections.map((c) => ({ ...c }))
            : [],
    }
}

/**
 * Step 1: Parse and normalize raw JSON input safely.
 */
function parseDiagramInput(
    rawInput: unknown,
    issues: ValidationIssue[]
): DiagramPayload | null {
    let parsed: any = rawInput

    if (typeof rawInput === 'string') {
        try {
            const cleaned = rawInput
                .trim()
                .replace(/^```json\s*/i, '')
                .replace(/^```\s*/i, '')
                .replace(/\s*```$/i, '')
                .trim()
            parsed = JSON.parse(cleaned)
        } catch (err: any) {
            issues.push({
                stage: 'parse',
                severity: 'error',
                message: `Invalid JSON input: ${err?.message || 'Parse failure'}`,
            })
            return null
        }
    }

    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.elements)) {
        issues.push({
            stage: 'parse',
            severity: 'error',
            message: 'Diagram payload must be an object containing an elements array.',
        })
        return null
    }

    return cloneDiagram(parsed as DiagramPayload)
}

/**
 * Step 2: Structural validation — unique IDs, supported types, valid numbers,
 * font limits, container references, and connection references.
 */
function validateAndNormalizeStructure(
    diagram: DiagramPayload,
    issues: ValidationIssue[]
): { containerIds: Set<string>; parentMap: Map<string, string> } {
    const seenIds = new Set<string>()
    const idRenameMap = new Map<string, string>()

    diagram.elements.forEach((el, idx) => {
        // 2a. Unique ID check
        const rawId = typeof el.id === 'string' && el.id.trim() ? el.id.trim() : `node_${idx}`
        if (!el.id || !String(el.id).trim()) {
            issues.push({
                stage: 'structural',
                severity: 'corrected',
                elementId: rawId,
                message: `Missing element ID at index ${idx}; assigned "${rawId}".`,
            })
        }

        let uniqueId = rawId
        if (seenIds.has(uniqueId)) {
            let suffix = 2
            while (seenIds.has(`${rawId}_${suffix}`)) suffix++
            uniqueId = `${rawId}_${suffix}`
            idRenameMap.set(rawId, uniqueId)
            issues.push({
                stage: 'structural',
                severity: 'corrected',
                elementId: uniqueId,
                message: `Duplicate element ID "${rawId}" renamed to "${uniqueId}".`,
            })
        }
        seenIds.add(uniqueId)
        el.id = uniqueId

        // 2b. Supported type check
        const normalizedType = normalizeType(el.type)
        if (!SUPPORTED_TYPES.has(String(el.type || '').toLowerCase())) {
            issues.push({
                stage: 'structural',
                severity: 'corrected',
                elementId: el.id,
                message: `Unsupported element type "${String(el.type)}" normalized to "${normalizedType}".`,
            })
        }
        el.type = normalizedType

        // 2c. Coordinates & positive dimensions
        if (!isFiniteNumber(el.x)) {
            el.x = 100
            issues.push({
                stage: 'structural',
                severity: 'corrected',
                elementId: el.id,
                message: `Invalid x coordinate replaced with 100.`,
            })
        }
        if (!isFiniteNumber(el.y)) {
            el.y = idx * 110
            issues.push({
                stage: 'structural',
                severity: 'corrected',
                elementId: el.id,
                message: `Invalid y coordinate replaced with ${el.y}.`,
            })
        }

        const minWidth = el.type === 'line' || el.type === 'arrow' ? 1 : 24
        const minHeight = el.type === 'line' || el.type === 'arrow' ? 0 : 24

        if (!isFiniteNumber(el.width) || el.width < minWidth) {
            el.width = el.type === 'text' ? 180 : 200
            issues.push({
                stage: 'structural',
                severity: 'corrected',
                elementId: el.id,
                message: `Non-positive or invalid width replaced with ${el.width}.`,
            })
        }
        if (!isFiniteNumber(el.height) || el.height < minHeight) {
            el.height = el.type === 'line' ? 0 : el.type === 'text' ? 32 : 80
            issues.push({
                stage: 'structural',
                severity: 'corrected',
                elementId: el.id,
                message: `Invalid height replaced with ${el.height}.`,
            })
        }

        // 2d. Font size bounds
        if (el.fontSize !== undefined) {
            if (!isFiniteNumber(el.fontSize)) {
                el.fontSize = 16
                issues.push({
                    stage: 'structural',
                    severity: 'corrected',
                    elementId: el.id,
                    message: `Invalid fontSize replaced with 16.`,
                })
            } else if (el.fontSize < MIN_FONT_SIZE || el.fontSize > MAX_FONT_SIZE) {
                const clamped = Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, Math.round(el.fontSize)))
                issues.push({
                    stage: 'structural',
                    severity: 'corrected',
                    elementId: el.id,
                    message: `fontSize ${el.fontSize} clamped to ${clamped}.`,
                })
                el.fontSize = clamped
            }
        }

        // 2e. Text content check on standalone text elements
        if (el.type === 'text') {
            const textVal = String(el.text ?? el.label ?? '').trim()
            if (!textVal) {
                issues.push({
                    stage: 'structural',
                    severity: 'warning',
                    elementId: el.id,
                    message: `Standalone text element "${el.id}" has empty content.`,
                })
            } else {
                el.text = textVal
            }
        }
    })

    // 2f. Validate containerId references
    diagram.elements.forEach((el) => {
        if (el.containerId && !seenIds.has(el.containerId)) {
            issues.push({
                stage: 'structural',
                severity: 'warning',
                elementId: el.id,
                message: `Broken containerId "${el.containerId}" cleared on "${el.id}".`,
            })
            el.containerId = null
        }
    })

    // 2g. Validate connections (from / to references)
    if (Array.isArray(diagram.connections)) {
        diagram.connections.forEach((conn, idx) => {
            if (!conn.from || !seenIds.has(conn.from)) {
                issues.push({
                    stage: 'connector',
                    severity: 'warning',
                    elementId: conn.id || `conn_${idx}`,
                    message: `Connection "${conn.id || idx}" references missing source "${conn.from}".`,
                })
            }
            if (!conn.to || !seenIds.has(conn.to)) {
                issues.push({
                    stage: 'connector',
                    severity: 'warning',
                    elementId: conn.id || `conn_${idx}`,
                    message: `Connection "${conn.id || idx}" references missing target "${conn.to}".`,
                })
            }
            if (conn.from && conn.to && conn.from === conn.to) {
                issues.push({
                    stage: 'connector',
                    severity: 'warning',
                    elementId: conn.id || `conn_${idx}`,
                    message: `Self-referencing connection on "${conn.from}".`,
                })
            }
        })
    }

    // Identify architectural layer/group containers & parent-child nesting
    const containerIds = new Set<string>()
    const parentMap = new Map<string, string>()

    diagram.elements.forEach((candidate) => {
        if (candidate.type !== 'rectangle') return
        const candidateArea = candidate.width * candidate.height
        const enclosesAny = diagram.elements.some((other) => {
            if (other.id === candidate.id || other.type === 'text' || other.type === 'line') return false
            const cx = other.x + other.width / 2
            const cy = other.y + other.height / 2
            return isPointInside(cx, cy, candidate) && candidateArea > other.width * other.height * 1.4
        })
        if (enclosesAny || (candidate.strokeStyle === 'dashed' && candidate.width >= 240 && candidate.height >= 200)) {
            containerIds.add(candidate.id)
        }
    })

    diagram.elements.forEach((el) => {
        if (containerIds.has(el.id) || el.type === 'line' || el.type === 'arrow') return
        const cx = el.x + el.width / 2
        const cy = el.y + el.height / 2
        const enclosing = diagram.elements
            .filter((c) => c.id !== el.id && containerIds.has(c.id) && isPointInside(cx, cy, c))
            .sort((a, b) => a.width * a.height - b.width * b.height)[0]
        if (enclosing) {
            parentMap.set(el.id, enclosing.id)
        }
    })

    return { containerIds, parentMap }
}

/**
 * Step 3: Text and shape validation — missing labels, overflow detection,
 * and safe dimension expansion.
 */
function validateTextAndShapes(
    diagram: DiagramPayload,
    containerIds: Set<string>,
    issues: ValidationIssue[]
): void {
    diagram.elements.forEach((el) => {
        if (el.type === 'line' || el.type === 'arrow') return

        const text = String(el.text ?? el.label ?? '').trim()
        const fontSize = isFiniteNumber(el.fontSize) ? el.fontSize : 16

        if (el.type !== 'text' && !containerIds.has(el.id) && !text) {
            issues.push({
                stage: 'text',
                severity: 'warning',
                elementId: el.id,
                message: `Component "${el.id}" (${el.type}) is missing a label.`,
            })
        }

        if (text && el.type !== 'text' && !containerIds.has(el.id)) {
            const estimated = estimateTextDimensions(text, fontSize)
            if (estimated.width > el.width) {
                const newWidth = Math.min(360, estimated.width)
                issues.push({
                    stage: 'text',
                    severity: 'corrected',
                    elementId: el.id,
                    message: `Expanded "${el.id}" width from ${el.width} to ${newWidth} to prevent text overflow.`,
                })
                el.width = newWidth
            }
            if (estimated.height > el.height) {
                const newHeight = Math.min(220, estimated.height)
                issues.push({
                    stage: 'text',
                    severity: 'corrected',
                    elementId: el.id,
                    message: `Expanded "${el.id}" height from ${el.height} to ${newHeight} to fit multi-line text.`,
                })
                el.height = newHeight
            }
        }
    })
}

/**
 * Step 4 & 6: Geometric collision detection + safe, local layout corrections.
 * Preserves intentional parent-container nesting and component structure.
 */
function detectAndCorrectCollisions(
    diagram: DiagramPayload,
    containerIds: Set<string>,
    parentMap: Map<string, string>,
    issues: ValidationIssue[]
): void {
    const innerShapes = diagram.elements.filter(
        (el) => el.type !== 'text' && el.type !== 'line' && el.type !== 'arrow' && !containerIds.has(el.id)
    )

    // 4a. Unintended shape-to-shape overlap between sibling components
    for (let pass = 0; pass < 3; pass++) {
        let movedAny = false
        for (let i = 0; i < innerShapes.length; i++) {
            for (let j = i + 1; j < innerShapes.length; j++) {
                const a = innerShapes[i]
                const b = innerShapes[j]
                if (!boxesOverlap(a, b, MIN_NODE_GAP)) continue

                const overlapX = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) + MIN_NODE_GAP
                const overlapY = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) + MIN_NODE_GAP

                if (overlapX > 0 && overlapY > 0) {
                    movedAny = true
                    if (pass === 0) {
                        issues.push({
                            stage: 'geometric',
                            severity: 'corrected',
                            elementId: `${a.id},${b.id}`,
                            message: `Separated overlapping shapes "${a.id}" and "${b.id}" by ${MIN_NODE_GAP}px.`,
                        })
                    }

                    if (overlapY <= overlapX) {
                        const shift = Math.ceil(overlapY / 2)
                        if (a.y <= b.y) {
                            a.y -= shift
                            b.y += shift
                        } else {
                            b.y -= shift
                            a.y += shift
                        }
                    } else {
                        const shift = Math.ceil(overlapX / 2)
                        if (a.x <= b.x) {
                            a.x -= shift
                            b.x += shift
                        } else {
                            b.x -= shift
                            a.x += shift
                        }
                    }
                }
            }
        }
        if (!movedAny) break
    }

    // 4b. Ensure child components stay inside their enclosing container bounds
    containerIds.forEach((containerId) => {
        const container = diagram.elements.find((el) => el.id === containerId)
        if (!container) return

        const children = diagram.elements.filter((el) => parentMap.get(el.id) === containerId)
        if (children.length === 0) return

        let minX = container.x
        let minY = container.y
        let maxX = container.x + container.width
        let maxY = container.y + container.height
        let expanded = false

        children.forEach((child) => {
            if (!isBoxInside(child, container, 0)) {
                expanded = true
                minX = Math.min(minX, child.x - CONTAINER_PADDING)
                minY = Math.min(minY, child.y - CONTAINER_PADDING)
                maxX = Math.max(maxX, child.x + child.width + CONTAINER_PADDING)
                maxY = Math.max(maxY, child.y + child.height + CONTAINER_PADDING)
            }
        })

        if (expanded) {
            container.x = Math.round(minX)
            container.y = Math.round(minY)
            container.width = Math.round(maxX - minX)
            container.height = Math.round(maxY - minY)
            issues.push({
                stage: 'geometric',
                severity: 'corrected',
                elementId: container.id,
                message: `Expanded container "${container.id}" to keep child components inside bounds.`,
            })
        }
    })

    // 4c. Text-to-text overlap detection & gentle vertical separation
    const textElements = diagram.elements.filter((el) => el.type === 'text')
    for (let i = 0; i < textElements.length; i++) {
        for (let j = i + 1; j < textElements.length; j++) {
            const a = textElements[i]
            const b = textElements[j]
            if (boxesOverlap(a, b, 6)) {
                const shift = Math.ceil((a.y + a.height + 8) - b.y)
                if (shift > 0 && shift < 80) {
                    b.y += shift
                    issues.push({
                        stage: 'geometric',
                        severity: 'corrected',
                        elementId: b.id,
                        message: `Nudged text "${b.id}" down by ${shift}px to resolve text overlap with "${a.id}".`,
                    })
                } else {
                    issues.push({
                        stage: 'geometric',
                        severity: 'warning',
                        elementId: `${a.id},${b.id}`,
                        message: `Text elements "${a.id}" and "${b.id}" overlap.`,
                    })
                }
            }
        }
    }
}

/**
 * Step 5: Arrow & connector validation — check for arrows crossing unrelated
 * shapes or text labels.
 */
function validateConnectionsGeometry(
    diagram: DiagramPayload,
    containerIds: Set<string>,
    issues: ValidationIssue[]
): void {
    const connections = diagram.connections || []
    const nodeMap = new Map(diagram.elements.map((el) => [el.id, el]))
    const obstacles = diagram.elements.filter(
        (el) => !containerIds.has(el.id) && el.type !== 'line' && el.type !== 'arrow'
    )

    connections.forEach((conn, idx) => {
        const from = nodeMap.get(conn.from)
        const to = nodeMap.get(conn.to)
        if (!from || !to) return

        const x1 = from.x + from.width / 2
        const y1 = from.y + from.height / 2
        const x2 = to.x + to.width / 2
        const y2 = to.y + to.height / 2

        obstacles.forEach((obs) => {
            if (obs.id === from.id || obs.id === to.id) return
            if (segmentIntersectsBox(x1, y1, x2, y2, obs)) {
                issues.push({
                    stage: 'connector',
                    severity: 'warning',
                    elementId: conn.id || `conn_${idx}`,
                    message: `Connector "${conn.from} -> ${conn.to}" crosses "${obs.id}"; orthogonal routing recommended.`,
                })
            }
        })
    })
}

/**
 * Main entry point: runs the full Validation & Layout Correction pipeline.
 * Always falls back to the original input if an unexpected error occurs.
 */
export function validateAndCorrectDiagram(rawInput: unknown): ValidationResult {
    const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now()
    const issues: ValidationIssue[] = []

    const parsed = parseDiagramInput(rawInput, issues)
    if (!parsed) {
        const fallback: DiagramPayload =
            rawInput && typeof rawInput === 'object' && Array.isArray((rawInput as any).elements)
                ? (rawInput as DiagramPayload)
                : { elements: [], connections: [] }

        return {
            valid: false,
            diagram: fallback,
            issues,
            stats: {
                elementCount: fallback.elements.length,
                connectionCount: fallback.connections?.length ?? 0,
                correctionsApplied: 0,
                remainingWarnings: issues.filter((i) => i.severity !== 'corrected').length,
                durationMs: 0,
            },
        }
    }

    try {
        // 1. Structural validation
        const { containerIds, parentMap } = validateAndNormalizeStructure(parsed, issues)

        // 2. Text & shape validation
        validateTextAndShapes(parsed, containerIds, issues)

        // 3. Geometric collision detection & safe corrections
        detectAndCorrectCollisions(parsed, containerIds, parentMap, issues)

        // 4. Connector validation
        validateConnectionsGeometry(parsed, containerIds, issues)

        // 5. Final validation check
        const hasErrors = issues.some((i) => i.severity === 'error')
        const endTime = typeof performance !== 'undefined' ? performance.now() : Date.now()

        return {
            valid: !hasErrors,
            diagram: parsed,
            issues,
            stats: {
                elementCount: parsed.elements.length,
                connectionCount: parsed.connections?.length ?? 0,
                correctionsApplied: issues.filter((i) => i.severity === 'corrected').length,
                remainingWarnings: issues.filter((i) => i.severity === 'warning').length,
                durationMs: Math.round((endTime - startTime) * 100) / 100,
            },
        }
    } catch (err: any) {
        issues.push({
            stage: 'final',
            severity: 'error',
            message: `Validation pipeline error: ${err?.message || 'Unknown error'}. Preserving original diagram.`,
        })
        return {
            valid: false,
            diagram: parsed,
            issues,
            stats: {
                elementCount: parsed.elements.length,
                connectionCount: parsed.connections?.length ?? 0,
                correctionsApplied: 0,
                remainingWarnings: issues.length,
                durationMs: 0,
            },
        }
    }
}
