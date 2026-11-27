import { db, users } from "@/db";
import { checkRateLimit } from "@/lib/rate-limit";
import { currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const user = await currentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rate = checkRateLimit(`user:${user.id}`, 30, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many requests" },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
      );
    }

    const primaryEmail = user.primaryEmailAddress;
    if (!primaryEmail?.emailAddress) {
      return NextResponse.json({ error: "User email not found" }, { status: 400 });
    }

    if (primaryEmail.verification?.status !== "verified") {
      return NextResponse.json({ error: "Verified email is required" }, { status: 403 });
    }

    const email = primaryEmail.emailAddress;

    await db
      .insert(users)
      .values({
        name: user.fullName ?? "",
        email,
      })
      .onConflictDoNothing({ target: users.email });

    const userData = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        credits: users.credits,
        maxCredits: users.maxCredits,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    const row = userData[0];
    const currentCredits = row?.credits ?? 0;
    const currentMax = row?.maxCredits ?? 3;

    // Auto-raise maxCredits when credits are manually increased in the DB
    if (row && currentCredits > currentMax) {
      const updated = await db
        .update(users)
        .set({ maxCredits: currentCredits })
        .where(eq(users.email, email))
        .returning({
          id: users.id,
          name: users.name,
          email: users.email,
          credits: users.credits,
          maxCredits: users.maxCredits,
          createdAt: users.createdAt,
        });
      return NextResponse.json(updated[0] ?? row);
    }

    return NextResponse.json(row);
  } catch (error) {
    console.error("Error syncing user:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}