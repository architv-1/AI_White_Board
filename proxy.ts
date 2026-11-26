import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isClerkConfigured =
  !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
  !!process.env.CLERK_SECRET_KEY;

const normalizePath = (value: string | undefined, fallback: string) => {
  const trimmed = (value || fallback).trim();
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
};

const signInPath = normalizePath(process.env.NEXT_PUBLIC_CLERK_SIGN_IN_URL, "/sign-in");

const isProtectedPath = (pathname: string) =>
  pathname === "/dashboard" ||
  pathname.startsWith("/dashboard/") ||
  pathname === "/workspace" ||
  pathname.startsWith("/workspace/");

export default isClerkConfigured
  ? clerkMiddleware(async (auth, req) => {
      if (isProtectedPath(req.nextUrl.pathname)) {
        const { userId } = await auth();
        if (!userId) {
          const signInUrl = new URL(signInPath, req.url);
          signInUrl.searchParams.set("redirect_url", req.url);
          return NextResponse.redirect(signInUrl);
        }
      }
    })
  : (req: Request) => {
      const url = new URL(req.url);
      if (isProtectedPath(url.pathname) || url.pathname.startsWith("/api/")) {
        if (url.pathname === "/api/health") {
          return NextResponse.next();
        }
        return NextResponse.json(
          { error: "Authentication service unavailable" },
          { status: 503 }
        );
      }
      return NextResponse.next();
    };

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html|css|js|gif|svg|jpg|jpeg|png|woff|woff2|ico|csv|docx|xlsx|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};
