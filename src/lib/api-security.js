import { NextResponse } from "next/server";

/**
 * Helper to extract user info from request headers (set by middleware)
 * @param {Request} request
 * @returns {Object} { userId, email, role }
 */
export function getAuthUser(request) {
  return {
    userId: request.headers.get("x-user-id"),
    email: request.headers.get("x-user-email"),
    role: request.headers.get("x-user-role"),
  };
}

/**
 * Wrapper function to secure API routes
 * Validates authentication and passes user info to route handler
 * @param {Function} handler - Route handler function (GET, POST, PUT, DELETE, etc.)
 * @param {Object} options - { requiredRole?: 'USER' | 'AI', allowedMethods?: string[] }
 * @returns {Function} Wrapped handler
 */
export function withAuth(handler, options = {}) {
  return async (request, context) => {
    try {
      const user = getAuthUser(request);

      // Check if user is authenticated
      if (!user.userId || !user.email || !user.role) {
        return NextResponse.json(
          { error: "Authentication required" },
          { status: 401 }
        );
      }

      // Check if user has required role
      if (options.requiredRole && user.role !== options.requiredRole) {
        return NextResponse.json(
          { error: "Insufficient permissions" },
          { status: 403 }
        );
      }

      // Add user to context so handlers can access it
      context.user = user;

      // Call the actual route handler
      return await handler(request, context);
    } catch (error) {
      // Don't log sensitive data - only log error type and message in development
      if (process.env.NODE_ENV === "development") {
        console.error("Auth error:", error.message);
      }
      return NextResponse.json(
        {
          error: "Internal server error",
          details: process.env.NODE_ENV === "development" ? error.message : undefined,
        },
        { status: 500 }
      );
    }
  };
}

/**
 * Wrapper for routes that don't require authentication
 * @param {Function} handler - Route handler function
 * @returns {Function} Wrapped handler
 */
export function withoutAuth(handler) {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      // Don't log sensitive data - only log error type and message in development
      if (process.env.NODE_ENV === "development") {
        console.error("Route error:", error.message);
      }
      return NextResponse.json(
        {
          error: "Internal server error",
          details: process.env.NODE_ENV === "development" ? error.message : undefined,
        },
        { status: 500 }
      );
    }
  };
}

/**
 * Wrapper to require specific role
 * @param {Function} handler - Route handler function
 * @param {string} role - Required role
 * @returns {Function} Wrapped handler
 */
export function withRole(handler, role) {
  return withAuth(handler, { requiredRole: role });
}
