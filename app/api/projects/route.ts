import { db, projects, users, WhiteBoardData } from "@/db";
import { getAuthenticatedUserEmail } from "@/lib/auth-helper";
import { checkRateLimit } from "@/lib/rate-limit";
import { isValidProjectId, parseJsonBody } from "@/lib/security";
import { and, desc, eq, gt, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const { userId, email: userEmail } = await getAuthenticatedUserEmail();
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        if (!userEmail) {
            return NextResponse.json({ error: "User email not found" }, { status: 401 });
        }

        const rate = checkRateLimit(`projects:${userId}`, 40, 60_000);
        if (!rate.allowed) {
            return NextResponse.json(
                { error: "Too many requests" },
                { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
            );
        }

        const { data: body, errorResponse } = await parseJsonBody(req, 16_000);
        if (errorResponse || !body) {
            return errorResponse!;
        }

        const rawName = typeof body.projectName === "string" ? body.projectName.trim() : "";
        const rawProjectId = typeof body.projectId === "string" ? body.projectId.trim() : "";

        if (!rawName || rawName.length > 30) {
            return NextResponse.json(
                { error: "Project name must be between 1 and 30 characters" },
                { status: 400 }
            );
        }

        if (!isValidProjectId(rawProjectId)) {
            return NextResponse.json(
                { error: "Invalid projectId format" },
                { status: 400 }
            );
        }

        // Ensure user record exists without race-condition failures
        await db
            .insert(users)
            .values({
                name: "",
                email: userEmail,
            })
            .onConflictDoNothing({ target: users.email });

        // Atomic credit decrement prevents concurrent requests from exceeding the 3-board limit
        const decremented = await db
            .update(users)
            .set({ credits: sql`${users.credits} - 1` })
            .where(and(eq(users.email, userEmail), gt(users.credits, 0)))
            .returning({ credits: users.credits });

        if (decremented.length === 0) {
            return NextResponse.json(
                { error: "Insufficient credits. You have reached your board limit." },
                { status: 403 }
            );
        }

        try {
            const result = await db
                .insert(projects)
                .values({
                    projectId: rawProjectId,
                    projectName: rawName,
                    userEmail: userEmail,
                })
                .returning();

            return NextResponse.json({
                ...result[0],
                credits: decremented[0].credits,
            });
        } catch (insertError) {
            // Compensate deducted credit if insert fails (e.g., duplicate projectId)
            await db
                .update(users)
                .set({ credits: sql`LEAST(3, COALESCE(${users.credits}, 0) + 1)` })
                .where(eq(users.email, userEmail))
                .catch(() => {});
            throw insertError;
        }
    } catch (e) {
        console.error("Error creating project:", e);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function GET(req: NextRequest) {
    try {
        const searchParam = req.nextUrl.searchParams;
        const projectId = searchParam.get("projectId");

        const { userId, email: userEmail } = await getAuthenticatedUserEmail();
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        if (!userEmail) {
            return NextResponse.json({ error: "User email not found" }, { status: 401 });
        }

        if (!projectId) {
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

        if (!isValidProjectId(projectId)) {
            return NextResponse.json({ error: "Invalid projectId format" }, { status: 400 });
        }

        const existingProject = await db
            .select({
                projectId: projects.projectId,
                projectName: projects.projectName,
            })
            .from(projects)
            .where(and(eq(projects.projectId, projectId), eq(projects.userEmail, userEmail)))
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
        const { userId, email: userEmail } = await getAuthenticatedUserEmail();

        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        if (!userEmail) {
            return NextResponse.json({ error: "User email not found" }, { status: 401 });
        }

        if (!isValidProjectId(projectId)) {
            return NextResponse.json({ error: "Valid ProjectId is required" }, { status: 400 });
        }

        const rate = checkRateLimit(`projects:${userId}`, 40, 60_000);
        if (!rate.allowed) {
            return NextResponse.json(
                { error: "Too many requests" },
                { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
            );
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
        const deletedProjects = await db
            .delete(projects)
            .where(and(eq(projects.projectId, projectId), eq(projects.userEmail, userEmail)))
            .returning({ projectId: projects.projectId });

        // Atomically refund 1 credit (up to 3) only if a project row was actually deleted
        if (deletedProjects.length > 0) {
            await db
                .update(users)
                .set({ credits: sql`LEAST(3, COALESCE(${users.credits}, 0) + 1)` })
                .where(eq(users.email, userEmail));
        }

        return NextResponse.json({ success: true });
    } catch (e) {
        console.error("Error deleting project:", e);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}