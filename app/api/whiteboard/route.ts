import { db, projects, WhiteBoardData } from '@/db';
import { getAuthenticatedUserEmail } from '@/lib/auth-helper';
import { checkRateLimit } from '@/lib/rate-limit';
import { isPlainObject, isSafeImageDataUrl, isValidProjectId, parseJsonBody } from '@/lib/security';
import { and, eq } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    try {
        const { userId, email: userEmail } = await getAuthenticatedUserEmail();
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        if (!userEmail) {
            return NextResponse.json({ error: "User email not found" }, { status: 401 });
        }

        const rate = checkRateLimit(`whiteboard:${userId}`, 120, 60_000);
        if (!rate.allowed) {
            return NextResponse.json(
                { error: "Too many save requests" },
                { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
            );
        }

        const { data: body, errorResponse } = await parseJsonBody(req, 2_000_000);
        if (errorResponse || !body) {
            return errorResponse!;
        }

        const rawProjectId = body?.projectId;
        const projectId = Array.isArray(rawProjectId) ? rawProjectId[0] : rawProjectId;
        const { elements, appState, files, base64ImagePreview } = body;

        if (!isValidProjectId(projectId)) {
            return NextResponse.json({ error: "Valid projectId is required" }, { status: 400 });
        }

        if (elements !== undefined && (!Array.isArray(elements) || elements.length > 5000)) {
            return NextResponse.json({ error: "Invalid elements payload" }, { status: 400 });
        }

        if (appState !== undefined && appState !== null && !isPlainObject(appState)) {
            return NextResponse.json({ error: "Invalid appState payload" }, { status: 400 });
        }

        if (files !== undefined && files !== null) {
            if (!isPlainObject(files) || Object.keys(files).length > 200) {
                return NextResponse.json({ error: "Invalid files payload" }, { status: 400 });
            }
            for (const fileEntry of Object.values(files)) {
                if (!isPlainObject(fileEntry)) {
                    return NextResponse.json({ error: "Invalid file entry" }, { status: 400 });
                }
                if (
                    fileEntry.dataURL !== undefined &&
                    !isSafeImageDataUrl(fileEntry.dataURL, { allowSvg: true, maxLength: 500_000 })
                ) {
                    return NextResponse.json({ error: "Unsafe or invalid embedded image dataURL" }, { status: 400 });
                }
            }
        }

        if (
            base64ImagePreview !== undefined &&
            base64ImagePreview !== null &&
            !isSafeImageDataUrl(base64ImagePreview, { allowSvg: false, maxLength: 250_000 })
        ) {
            return NextResponse.json({ error: "Invalid preview image format" }, { status: 400 });
        }

        const existingProject = await db
            .select({ projectId: projects.projectId })
            .from(projects)
            .where(and(eq(projects.projectId, projectId), eq(projects.userEmail, userEmail)))
            .limit(1);

        if (existingProject.length === 0) {
            return NextResponse.json({ error: "Project not found" }, { status: 404 });
        }

        const sanitizedAppState = appState && typeof appState === 'object'
            ? { ...appState, collaborators: undefined }
            : appState ?? null;

        const updateSet: {
            elements: any;
            appState: any;
            files: any;
            updatedAt: Date;
            previewImage?: string | null;
        } = {
            elements: elements ?? [],
            appState: sanitizedAppState,
            files: files ?? {},
            updatedAt: new Date(),
        };

        if (base64ImagePreview !== undefined) {
            updateSet.previewImage = base64ImagePreview;
        }

        const result = await db.insert(WhiteBoardData).values({
            projectId: projectId,
            elements: elements ?? [],
            appState: sanitizedAppState,
            files: files ?? {},
            previewImage: base64ImagePreview ?? null
        }).onConflictDoUpdate({
            target: WhiteBoardData.projectId,
            set: updateSet
        }).returning();

        return NextResponse.json(result[0] ?? { success: true });
    } catch (e) {
        console.error("Error saving whiteboard:", e);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
