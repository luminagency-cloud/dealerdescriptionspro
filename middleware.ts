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

export default clerkMiddleware((auth, request) => {
  const { userId, orgId } = auth();

  // Check if this is an admin route
  if (isAdminRoute(request)) {
    // Verify user is authenticated
    if (!userId) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    // Check if user is in SynergyMedia admin org
    const ADMIN_ORG_ID = process.env.ADMIN_ORG_ID || '';
    if (!orgId || orgId !== ADMIN_ORG_ID) {
      // Not an admin - redirect to user dashboard
      return NextResponse.redirect(new URL("/u/generate", request.url));
    }
  }

  // Protect all user routes (require authentication)
  if (isUserRoute(request) && !userId) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Protect all other non-public routes
  if (!isPublicRoute(request)) {
    auth().protect();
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
