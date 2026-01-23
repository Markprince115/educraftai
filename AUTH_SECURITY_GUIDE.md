# API Security & Authentication Guide

## Overview

This document explains how authentication and authorization are implemented in the Educraft Backend application.

## Architecture

### 1. **Middleware** (`src/middleware.js`)
The global middleware intercepts all API requests and:
- Validates JWT tokens from the `Authorization` header
- Extracts user information (userId, email, role)
- Injects user data into request headers for protected routes
- Allows public routes to bypass authentication

#### Public Routes (No Auth Required):
- `POST /api/auth/login`
- `POST /api/auth/signup`
- `POST /api/auth/logout`

#### Protected Routes (Auth Required):
- All other API routes under `/api`

### 2. **JWT Tokens** (`src/lib/jwt.js`)
Tokens contain:
- `userId`: Unique user ID
- `email`: User email
- `role`: User role (USER or AI)
- Expiration: 7 days

### 3. **Authentication Library** (`src/lib/auth.js`)
Provides utilities for:
- Password hashing (bcryptjs)
- Password comparison
- Password strength validation
- Token generation and verification

### 4. **API Security Helpers** (`src/lib/api-security.js`)
High-level wrappers for securing route handlers:
- `withAuth()`: Requires valid authentication
- `withoutAuth()`: Error handling only (public routes)
- `withRole()`: Requires specific role
- `getAuthUser()`: Extract user info from request

---

## How to Use

### Authentication Flow

#### 1. User Registration
```javascript
POST /api/auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "username": "username"
}
```

**Response:**
```json
{
  "user": {
    "id": "cuid123",
    "email": "user@example.com",
    "username": "username",
    "role": "USER"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### 2. User Login
```javascript
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "user": {
    "id": "cuid123",
    "email": "user@example.com",
    "username": "username",
    "role": "USER"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### 3. Protected API Request
```javascript
GET /api/auth/user
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

---

## Creating Protected Routes

### Basic Protected Route

```javascript
// src/app/api/protected-example/route.js
import { NextResponse } from "next/server";
import { withAuth, getAuthUser } from "@/lib/api-security";

async function handleGET(request, context) {
  const { userId, email, role } = getAuthUser(request);

  return NextResponse.json({
    message: "This is a protected route",
    authenticatedUser: { userId, email, role },
  });
}

export const GET = withAuth(handleGET);
```

### Role-Based Protected Route

```javascript
// src/app/api/admin-only/route.js
import { NextResponse } from "next/server";
import { withAuth, getAuthUser } from "@/lib/api-security";

async function handleGET(request, context) {
  const { userId, role } = getAuthUser(request);

  // Check if user is admin
  if (role !== "ADMIN") {
    return NextResponse.json(
      { error: "Admin access required" },
      { status: 403 }
    );
  }

  return NextResponse.json({
    message: "Admin-only content",
  });
}

export const GET = withAuth(handleGET);
```

### Public Route (No Auth)

```javascript
// src/app/api/public-example/route.js
import { NextResponse } from "next/server";
import { withoutAuth } from "@/lib/api-security";

async function handleGET(request, context) {
  return NextResponse.json({
    message: "This is a public route",
  });
}

export const GET = withoutAuth(handleGET);
```

---

## Client-Side Usage

### Making Authenticated Requests with Fetch

```javascript
const token = localStorage.getItem('authToken');

const response = await fetch('/api/auth/user', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
});

const data = await response.json();
```

### Making Authenticated Requests with Axios

```javascript
import axios from 'axios';

const token = localStorage.getItem('authToken');

const api = axios.create({
  headers: {
    'Authorization': `Bearer ${token}`,
  },
});

const response = await api.get('/api/auth/user');
```

### React Hook Example

```javascript
import { useEffect, useState } from 'react';
import axios from 'axios';

export function useUser() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem('authToken');
        const response = await axios.get('/api/auth/user', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        setUser(response.data.user);
      } catch (error) {
        console.error('Failed to fetch user:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  return { user, loading };
}
```

---

## Password Requirements

Passwords must meet these criteria:
- ✓ Minimum 8 characters
- ✓ At least 1 uppercase letter (A-Z)
- ✓ At least 1 lowercase letter (a-z)
- ✓ At least 1 number (0-9)
- ✓ At least 1 special character (!@#$%^&*(),.?":{}|<>)

Example strong password: `SecurePass123!`

---

## Error Responses

### 401 Unauthorized
Returned when:
- No token is provided
- Token is invalid or expired
- User is not authenticated

```json
{
  "error": "Invalid or expired token"
}
```

### 403 Forbidden
Returned when:
- User is authenticated but lacks required permissions
- User role doesn't match required role

```json
{
  "error": "Insufficient permissions"
}
```

### 400 Bad Request
Returned when:
- Invalid input data
- Validation errors

```json
{
  "error": "Invalid input",
  "details": [{ "path": ["email"], "message": "Invalid email format" }]
}
```

---

## Environment Variables

Required environment variables in `.env.local`:

```env
# Database
DATABASE_URL=postgresql://...

# JWT
JWT_SECRET=your_secret_key_here

# Node
NODE_ENV=development
```

---

## Security Best Practices

1. **Store tokens securely**: Use httpOnly cookies or secure localStorage
2. **Use HTTPS**: Always use HTTPS in production
3. **Token rotation**: Implement token refresh mechanism for long-lived sessions
4. **Rate limiting**: Add rate limiting to auth endpoints
5. **CORS**: Configure CORS appropriately
6. **Input validation**: Always validate and sanitize user input
7. **SQL injection prevention**: Use Prisma ORM which prevents SQL injection
8. **Password hashing**: Never store plain text passwords (using bcryptjs)

---

## Testing Protected Routes

### cURL Examples

**Login:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!"
  }'
```

**Access Protected Route:**
```bash
curl -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  http://localhost:3000/api/auth/user
```

---

## Troubleshooting

### Token Validation Fails
- Verify token is in `Authorization: Bearer <token>` format
- Check token expiration
- Verify JWT_SECRET matches between token generation and verification

### 401 Errors on Protected Routes
- Ensure middleware.js is correctly configured
- Check that token is being sent in Authorization header
- Verify token hasn't expired

### CORS Issues
- Configure Next.js to allow cross-origin requests if needed
- Add appropriate headers in API responses

---

## File Structure

```
src/
├── middleware.js           # Global auth middleware
├── app/api/
│   └── auth/
│       ├── login/route.js  # Public login endpoint
│       ├── signup/route.js # Public signup endpoint
│       ├── logout/route.js # Logout endpoint
│       └── user/route.js   # Protected user profile
├── lib/
│   ├── auth.js            # Auth utilities (password, tokens)
│   ├── jwt.js             # JWT generation and verification
│   ├── api-security.js    # Route wrapper helpers
│   ├── prisma.js          # Prisma client
│   └── utils.js           # General utilities
└── generated/prisma/      # Generated Prisma client
```

---

## Migration to Secured Endpoints

To migrate existing unprotected endpoints:

1. Import security helpers:
   ```javascript
   import { withAuth, getAuthUser } from "@/lib/api-security";
   ```

2. Wrap your handler function:
   ```javascript
   export const GET = withAuth(handleGET);
   export const POST = withAuth(handlePOST);
   ```

3. Extract user info in handlers:
   ```javascript
   const { userId, email, role } = getAuthUser(request);
   ```

4. Test with valid token in Authorization header

---

## Additional Resources

- [Next.js Middleware](https://nextjs.org/docs/app/building-your-application/routing/middleware)
- [jsonwebtoken Documentation](https://github.com/auth0/node-jsonwebtoken)
- [bcryptjs Documentation](https://github.com/dcodeIO/bcrypt.js)
- [Prisma Security](https://www.prisma.io/docs/concepts/more/security)
