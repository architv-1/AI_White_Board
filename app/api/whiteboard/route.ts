import { db, projects, WhiteBoardData } from '@/db';
import { getAuthenticatedUserEmail } from '@/lib/auth-helper';
import { and, eq } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const rawProjectId = body?.projectId;
        const projectId = Array.isArray(rawProjectId) ? rawProjectId[0] : rawProjectId;
        const { elements, appState, files, base64ImagePreview } = body;

        const { userId, email: userEmail } = await getAuthenticatedUserEmail();
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        if (!userEmail) {
            return NextResponse.json({ error: "User email not found" }, { status: 401 });
        }

        if (!projectId) {
            return NextResponse.json({ error: "ProjectId information is missing" }, { status: 400 });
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
