// middleware.js
import {NextResponse, NextRequest} from 'next/server';

// publicroute middleware
const publicRoutes = [
    '/login',
    '/signup',
    '/forgot-password',
    '/reset-password',
    '/'
]

// auth api middleware
const authApiPaths = [
    '/api/auth/login',
    '/api/auth/signup',
    '/api/auth/forgot-password',
    '/api/auth/reset-password'
]

export function middleware(request) {
    const {pathname} = request.nextUrl;
    const token = request.cookies.get('token')?.value;

    // allow public api path
    if(authApiPaths.some((path) => pathname.startsWith(path))) {
        return NextResponse.next();
    }

    // protect api route
    if(pathname.startsWith('/api') && !token) {
        return NextResponse.json({error: 'Unauthorized'}, {status: 401});
    }

    // redirect unauthenticated users to login page or allow access to public routes
    if(!token && !publicRoutes.some((path) => pathname.startsWith(path))) {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    // redirect authenticated users away from login/signup pages
    if(token && ['/login', '/signup'].some((path) => pathname.startsWith(path))) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    // redirect unauthenticated users trying to access protected pages to login
    if(!token && !publicRoutes.some((path) => pathname.startsWith(path))) {
        return NextResponse.redirect(new URL('/login', request.url));
    }
    return NextResponse.next();
}

export const config = {
    matcher: [
        '/((?!api/auth|login|signup|forgot-password|reset-password).*)',
        '/api/((?!auth).*)'
    ]
}