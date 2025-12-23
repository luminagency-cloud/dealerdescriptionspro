import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// Public routes that don't require authentication
const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/u/onboarding", // Allow onboarding without org
]);

// Admin routes that require admin privileges
const isAdminRoute = createRouteMatcher([
  "/a/(.*)",
  "/api/admin/(.*)",
]);

// User routes that require authentication
const isUserRoute = createRouteMatcher([
  "/u/(.*)",
]);

export default clerkMiddleware(async (auth, request) => {
  const { userId, orgId } = await auth();

  // Check if this is an admin route
  if (isAdminRoute(request)) {
    // Verify user is authenticated
    if (!userId) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    // For admin routes, just check if user is authenticated
    // The page itself will check org membership and show appropriate UI
    // This allows admins who are in multiple orgs to access admin panel
  }

  // Protect all user routes (require authentication)
  if (isUserRoute(request) && !userId) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Protect all other non-public routes
  if (!isPublicRoute(request) && !userId) {
    return NextResponse.redirect(new URL("/", request.url));
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};
