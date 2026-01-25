import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/jwt";

/**
 * Middleware to authenticate requests using JWT tokens
 * Routes protected: All /api routes except /api/auth/login, /api/auth/signup, /api/auth/logout
 */
export function middleware(request) {
  const { pathname } = request.nextUrl;

  // Public routes that don't need authentication
  const publicRoutes = [
    "/api/auth/login",
    "/api/auth/signup",
    "/api/auth/logout",
    "/",
  ];

  // Check if the route is public. Treat root `/` as exact match,
  // other entries use startsWith to allow nested public paths.
  const isPublicRoute = publicRoutes.some((route) =>
    route === "/" ? pathname === "/" : pathname.startsWith(route)
  );

  if (isPublicRoute) {
    return NextResponse.next();
  }

  // For protected routes, validate the token
  if (pathname.startsWith("/api")) {
    const authHeader = request.headers.get("authorization");
    const token = authHeader?.split(" ")[1]; // Extract token from "Bearer <token>"

    if (!token) {
      return NextResponse.json(
        { error: "No authentication token provided" },
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json(
        { error: "Invalid or expired token" },
        { status: 401 }
      );
    }

    // Add user info to request headers so it can be accessed in route handlers
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-user-id", decoded.userId);
    requestHeaders.set("x-user-email", decoded.email);
    requestHeaders.set("x-user-role", decoded.role);

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  return NextResponse.next();
}

// Configuration for which routes to apply middleware to
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!_next/static|_next/image|favicon.ico|public).*)",
  ],
};
