import { auth, currentUser } from "@clerk/nextjs/server";

/**
 * Resolves the signed-in user's primary email from Clerk session claims first,
 * falling back to Clerk's REST API only when claims omit email.
 */
export async function getAuthenticatedUserEmail(): Promise<{
  userId: string | null;
  email: string | null;
}> {
  const { userId, sessionClaims } = await auth();
  if (!userId) {
    return { userId: null, email: null };
  }

  let email =
    (sessionClaims?.email as string | undefined) ||
    (sessionClaims?.primary_email as string | undefined) ||
    null;

  if (!email) {
    const user = await currentUser();
    email = user?.primaryEmailAddress?.emailAddress ?? null;
  }

  return { userId, email };
}
