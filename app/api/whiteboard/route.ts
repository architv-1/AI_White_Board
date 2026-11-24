import { db, WhiteBoardData } from '@/db';
import { currentUser } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    try {
        const { projectId, elements, appState, files } = await req.json();
        const user = await currentUser();
        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        if (!projectId) {
            return NextResponse.json({ error: "ProjectId information is missing" }, { status: 400 });
        }

        const result = await db.insert(WhiteBoardData).values({
            projectId: projectId,
            elements: elements,
            appState: appState,
            files: files
        }).onConflictDoUpdate({
            target: WhiteBoardData.projectId,
            set: {
                elements: elements,
                appState: appState,
                files: files,
                updatedAt: new Date()
            }
        }).returning();

        return NextResponse.json(result[0] ?? { success: true });
    } catch (e) {
        console.error("Error saving whiteboard:", e);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
