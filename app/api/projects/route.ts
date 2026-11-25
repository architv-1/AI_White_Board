import { db, projects, users, WhiteBoardData } from "@/db";
import { auth, currentUser } from "@clerk/nextjs/server";
import { and, desc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const { projectName, projectId } = await req.json();
        const user = await currentUser();
        const userEmail = user?.primaryEmailAddress?.emailAddress;

        if (!userEmail) {
            return NextResponse.json({ error: "User not found" }, { status: 401 });
        }

        if (!projectId || !projectName) {
            return NextResponse.json(
                { error: "Project name and project id are required" },
                { status: 400 }
            );
        }

        // Ensure user record exists and check remaining credits
        let existingUsers = await db
            .select()
            .from(users)
            .where(eq(users.email, userEmail))
            .limit(1);

        if (existingUsers.length === 0) {
            existingUsers = await db
                .insert(users)
                .values({
                    name: user?.fullName ?? "",
                    email: userEmail,
                })
                .returning();
        }

        const currentCredits = existingUsers[0]?.credits ?? 0;
        if (currentCredits <= 0) {
            return NextResponse.json(
                { error: "Insufficient credits. You have reached your board limit." },
                { status: 403 }
            );
        }

        const result = await db
            .insert(projects)
            .values({
                projectId: projectId,
                projectName: projectName ?? "",
                userEmail: userEmail,
            })
            .returning();

        // Deduct 1 credit in db after project creation
        await db
            .update(users)
            .set({ credits: currentCredits - 1 })
            .where(eq(users.email, userEmail));

        return NextResponse.json({
            ...result[0],
            credits: currentCredits - 1,
        });
    } catch (e) {
        console.error("Error creating project:", e);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function GET(req: NextRequest) {
    try {
        const searchParam = req.nextUrl.searchParams;
        const projectId = searchParam.get("projectId");

        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        if (!projectId) {
            const user = await currentUser();
            const userEmail = user?.primaryEmailAddress?.emailAddress;

            if (!userEmail) {
                return NextResponse.json({ error: "User email not found" }, { status: 401 });
            }

            const userProjects = await db
                .select({
                    id: projects.id,
                    projectId: projects.projectId,
                    projectName: projects.projectName,
                    createdAt: projects.createdAt,
                    previewImage: WhiteBoardData.previewImage,
                    updatedAt: WhiteBoardData.updatedAt,
                })
                .from(projects)
                .leftJoin(WhiteBoardData, eq(projects.projectId, WhiteBoardData.projectId))
                .where(eq(projects.userEmail, userEmail))
                .orderBy(desc(projects.createdAt));

            return NextResponse.json(userProjects);
        }

        const existingProject = await db
            .select({
                projectId: projects.projectId,
                projectName: projects.projectName,
            })
            .from(projects)
            .where(eq(projects.projectId, projectId))
            .limit(1);

        if (existingProject.length === 0) {
            return NextResponse.json({ error: "Project not found" }, { status: 404 });
        }

        const result = await db
            .select()
            .from(WhiteBoardData)
            .where(eq(WhiteBoardData.projectId, projectId))
            .limit(1);

        return NextResponse.json({
            ...(result[0] ?? {
                projectId,
                elements: [],
                appState: null,
                files: {},
            }),
            projectName: existingProject[0].projectName,
        });
    } catch (e) {
        console.error("Error fetching whiteboard data:", e);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const projectId = req.nextUrl.searchParams.get("projectId");
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        if (!projectId) {
            return NextResponse.json({ error: "ProjectId is required" }, { status: 400 });
        }

        const user = await currentUser();
        const userEmail = user?.primaryEmailAddress?.emailAddress;

        if (!userEmail) {
            return NextResponse.json({ error: "User email not found" }, { status: 401 });
        }

        const existingProject = await db
            .select({ projectId: projects.projectId })
            .from(projects)
            .where(and(eq(projects.projectId, projectId), eq(projects.userEmail, userEmail)))
            .limit(1);

        if (existingProject.length === 0) {
            return NextResponse.json({ error: "Project not found" }, { status: 404 });
        }

        // Delete child whiteboard data first due to foreign key reference on projects.projectId
        await db.delete(WhiteBoardData).where(eq(WhiteBoardData.projectId, projectId));
        await db
            .delete(projects)
            .where(and(eq(projects.projectId, projectId), eq(projects.userEmail, userEmail)));

        // Refund 1 credit (up to 3) so db credits stay in sync with active project count
        const existingUsers = await db
            .select({ credits: users.credits })
            .from(users)
            .where(eq(users.email, userEmail))
            .limit(1);

        if (existingUsers.length > 0) {
            const currentCredits = existingUsers[0]?.credits ?? 0;
            await db
                .update(users)
                .set({ credits: Math.min(3, currentCredits + 1) })
                .where(eq(users.email, userEmail));
        }

        return NextResponse.json({ success: true });
    } catch (e) {
        console.error("Error deleting project:", e);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}