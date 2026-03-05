import axios from "axios";
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
// we need the helper that can fetch the user from the token and
// return the record from the database (not just the raw JWT payload)
import { getUserFromToken } from './jwt';


// client-side HTTP instance for use in React components
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// ------------------------
// server helpers (used in API route handlers)
// ------------------------

/**
 * Extracts and verifies the JWT from the incoming request's cookies or
 * Authorization header. Returns the decoded token payload or null if
 * the token is missing/invalid.
 *
 * This is intentionally lightweight; callers typically use withAuth to
 * enforce authentication and then call getAuthUser to access the payload.
 */
export async function getAuthUser(request) {
  // try cookie first (used by fetch with credentials)
  let token;
  try {
    const cookieStore = cookies();
    token = cookieStore.get('auth-token')?.value;
  } catch (e) {
    // cookies() may throw if called outside of a Next.js server context
    token = undefined;
  }

  // fallback to Authorization header if present
  if (!token && request && request.headers) {
    const authHeader = request.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }
  }

  if (!token) return null;
  // delegate to jwt helper which will verify & load the user from the DB
  const user = await getUserFromToken(token);
  return user;
}

/**
 * Higher‑order wrapper that ensures the incoming request contains a valid
 * JWT. If authentication fails, returns a 401 response automatically.
 */
export function withAuth(handler) {
  return async (request, context) => {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    // allow handler to see the user via context if it chooses
    return handler(request, { ...context, user });
  };
}

/**
 * Wrapper for routes that should be accessible without authentication. This
 * simply invokes the handler directly but keeps the same signature for
 * consistency with withAuth.
 */
export function withoutAuth(handler) {
  return async (request, context) => handler(request, context);
}

export default api;