import assert from 'node:assert/strict'
import { NextRequest } from 'next/server'
import {
    normalizeLoadedAppState,
    sanitizeAppStateForSave,
} from '../components/custom/workspace/canvasHelpers'
import { checkRateLimit } from '../lib/rate-limit'
import {
    isPlainObject,
    isSafeImageDataUrl,
    isValidProjectId,
    parseJsonBody,
} from '../lib/security'

function makeJsonReq(body: string, headers: Record<string, string> = {}) {
    return new NextRequest('http://localhost:3010/api/test', {
        method: 'POST',
        headers: {
            'content-type': 'application/json',
            ...headers,
        },
        body,
    })
}

async function run() {
    // 1. isPlainObject
    assert.equal(isPlainObject({ a: 1 }), true)
    assert.equal(isPlainObject(null), false)
    assert.equal(isPlainObject([1, 2]), false)
    assert.equal(isPlainObject('string'), false)
    assert.equal(isPlainObject(42), false)

    // 2. isValidProjectId (blocks path traversal, spaces, overly short/long IDs)
    assert.equal(isValidProjectId('550e8400-e29b-41d4-a716-446655440000'), true)
    assert.equal(isValidProjectId('proj_AbC-12345'), true)
    assert.equal(isValidProjectId(''), false)
    assert.equal(isValidProjectId('short'), false)
    assert.equal(isValidProjectId('../etc/passwd'), false)
    assert.equal(isValidProjectId('bad id with spaces'), false)
    assert.equal(isValidProjectId('abc?extra=1'), false)
    assert.equal(isValidProjectId('a'.repeat(101)), false)
    assert.equal(isValidProjectId(12345), false)

    // 3. isSafeImageDataUrl (blocks XSS SVGs, HTML data URLs, oversized payloads)
    const png1px = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
    assert.equal(isSafeImageDataUrl(png1px), true)
    assert.equal(isSafeImageDataUrl('data:image/webp;base64,UklGRh4AAABXRUJQVlA4'), true)
    assert.equal(isSafeImageDataUrl('data:text/html,<script>alert(1)</script>'), false)
    assert.equal(isSafeImageDataUrl('javascript:alert(1)'), false)
    assert.equal(isSafeImageDataUrl('https://evil.example/img.png'), false)

    const cleanSvgUtf8 = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg"><circle cx="1" cy="1" r="1"/></svg>')
    assert.equal(isSafeImageDataUrl(cleanSvgUtf8, { allowSvg: true }), false)

    const cleanSvgB64 =
        'data:image/svg+xml;base64,' +
        Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><circle cx="1" cy="1" r="1"/></svg>', 'utf8').toString('base64')
    assert.equal(isSafeImageDataUrl(cleanSvgB64, { allowSvg: false }), false)
    assert.equal(isSafeImageDataUrl(cleanSvgB64, { allowSvg: true }), true)

    const xssSvgB64 =
        'data:image/svg+xml;base64,' +
        Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>', 'utf8').toString('base64')
    assert.equal(isSafeImageDataUrl(xssSvgB64, { allowSvg: true }), false)

    const xssSvgJsB64 =
        'data:image/svg+xml;base64,' +
        Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><a href="javascript:alert(1)"></a></svg>', 'utf8').toString('base64')
    assert.equal(isSafeImageDataUrl(xssSvgJsB64, { allowSvg: true }), false)

    const xssSvgOnloadB64 =
        'data:image/svg+xml;base64,' +
        Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"></svg>', 'utf8').toString('base64')
    assert.equal(isSafeImageDataUrl(xssSvgOnloadB64, { allowSvg: true }), false)

    const xssSvgForeignObjectB64 =
        'data:image/svg+xml;base64,' +
        Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><foreignObject><body xmlns="http://www.w3.org/1999/xhtml"/></foreignObject></svg>', 'utf8').toString('base64')
    assert.equal(isSafeImageDataUrl(xssSvgForeignObjectB64, { allowSvg: true }), false)

    assert.equal(isSafeImageDataUrl(png1px, { maxLength: 32 }), false)

    // 4. parseJsonBody (400 malformed/non-object/prototype pollution, 413 oversized)
    {
        const ok = await parseJsonBody(makeJsonReq('{"projectName":"Demo"}'))
        assert.equal(ok.errorResponse, undefined)
        assert.deepEqual(ok.data, { projectName: 'Demo' })
    }
    {
        const bad = await parseJsonBody(makeJsonReq('{bad-json'))
        assert.equal(bad.errorResponse?.status, 400)
    }
    {
        const arr = await parseJsonBody(makeJsonReq('[1, 2, 3]'))
        assert.equal(arr.errorResponse?.status, 400)
    }
    {
        const proto = await parseJsonBody(makeJsonReq('{"__proto__":{"admin":true}}'))
        assert.equal(proto.errorResponse?.status, 400)
    }
    {
        const nestedCtor = await parseJsonBody(makeJsonReq('{"a":{"constructor":{"prototype":{"x":1}}}}'))
        assert.equal(nestedCtor.errorResponse?.status, 400)
    }
    {
        const tooBig = await parseJsonBody(makeJsonReq(JSON.stringify({ x: 'a'.repeat(300) })), 100)
        assert.equal(tooBig.errorResponse?.status, 413)
    }
    {
        const emptyBody = await parseJsonBody(makeJsonReq('   '))
        assert.equal(emptyBody.errorResponse?.status, 400)
    }

    // 5. checkRateLimit
    {
        const key = `test-rl-${Date.now()}-${Math.random()}`
        assert.equal(checkRateLimit(key, 3, 60_000).allowed, true)
        assert.equal(checkRateLimit(key, 3, 60_000).allowed, true)
        assert.equal(checkRateLimit(key, 3, 60_000).allowed, true)
        const fourth = checkRateLimit(key, 3, 60_000)
        assert.equal(fourth.allowed, false)
        assert.ok(fourth.retryAfterSec >= 1)

        const otherKey = `${key}-other`
        assert.equal(checkRateLimit(otherKey, 3, 60_000).allowed, true)
    }

    // 6. Excalidraw appState sanitization & normalization (prevents viewMode / hand-tool / cursorButton lock)
    {
        const dirtyState = {
            scrollX: 120,
            scrollY: -40,
            zoom: { value: 1.5 },
            viewBackgroundColor: '#ffffff',
            viewModeEnabled: true,
            zenModeEnabled: true,
            cursorButton: 'down',
            activeTool: { type: 'hand', customType: null, locked: false, lastActiveTool: null },
            collaborators: new Map(),
            followedBy: { stale: true },
            selectedElementIds: { a: true },
            newElement: { id: 'tmp' },
        }

        const saved = sanitizeAppStateForSave(dirtyState)
        assert.ok(saved)
        assert.equal(saved.scrollX, 120)
        assert.equal(saved.viewBackgroundColor, '#ffffff')
        assert.equal('viewModeEnabled' in saved, false)
        assert.equal('activeTool' in saved, false)
        assert.equal('cursorButton' in saved, false)
        assert.equal('zenModeEnabled' in saved, false)
        assert.equal('followedBy' in saved, false)

        const loaded = normalizeLoadedAppState(dirtyState)
        assert.equal(loaded.viewModeEnabled, false)
        assert.equal(loaded.zenModeEnabled, false)
        assert.equal(loaded.cursorButton, 'up')
        assert.equal(loaded.activeTool.type, 'selection')
        assert.equal(loaded.collaborators instanceof Map, true)
        assert.equal(loaded.followedBy instanceof Set, true)
        assert.equal((loaded as Record<string, any>).scrollX, 120)
    }

    console.log('ALL SECURITY & WORKSPACE REGRESSION TESTS PASSED (20/20 test blocks)')
}

run().catch((err) => {
    console.error('SECURITY REGRESSION TEST FAILED:', err)
    process.exit(1)
})
