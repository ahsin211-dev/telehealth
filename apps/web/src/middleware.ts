import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PUBLIC_PATHS = ['/', '/pricing', '/login', '/register'];
const PATIENT_PATHS = [
  '/dashboard',
  '/onboarding',
  '/intake',
  '/eligibility',
  '/consent',
  '/appointments',
  '/messages',
  '/orders',
  '/subscription',
  '/account',
];
const PROVIDER_PREFIX = '/provider';
const ADMIN_PREFIX = '/admin';

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

function isPatientPath(pathname: string): boolean {
  return PATIENT_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('telehealth_access_token')?.value;

  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  if (!token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  const role = request.cookies.get('telehealth_role')?.value;

  if (isPatientPath(pathname) && role && !['patient'].includes(role)) {
    if (role === 'provider') return NextResponse.redirect(new URL('/provider/dashboard', request.url));
    if (role === 'admin' || role === 'support') return NextResponse.redirect(new URL('/admin/dashboard', request.url));
  }

  if (pathname.startsWith(PROVIDER_PREFIX) && role && role !== 'provider') {
    if (role === 'patient') return NextResponse.redirect(new URL('/dashboard', request.url));
    if (role === 'admin' || role === 'support') return NextResponse.redirect(new URL('/admin/dashboard', request.url));
  }

  if (pathname.startsWith(ADMIN_PREFIX) && role && !['admin', 'support'].includes(role)) {
    if (role === 'patient') return NextResponse.redirect(new URL('/dashboard', request.url));
    if (role === 'provider') return NextResponse.redirect(new URL('/provider/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|api).*)',
  ],
};
