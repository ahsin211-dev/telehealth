import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PUBLIC_PATHS = ['/', '/pricing'];
const AUTH_PATHS = [
  '/patient/login',
  '/patient/register',
  '/provider/login',
  '/admin/login',
];

function getRoleFromPath(pathname: string): string | null {
  if (pathname.startsWith('/patient')) return 'patient';
  if (pathname.startsWith('/provider')) return 'provider';
  if (pathname.startsWith('/admin')) return 'admin';
  return null;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get('accessToken')?.value;
  const userRole = request.cookies.get('userRole')?.value;
  const requiredRole = getRoleFromPath(pathname);

  const isPublic = PUBLIC_PATHS.includes(pathname);
  const isAuthPage = AUTH_PATHS.some((p) => pathname === p);

  if (isPublic) {
    return NextResponse.next();
  }

  if (requiredRole) {
    if (isAuthPage) {
      if (accessToken && userRole === requiredRole) {
        return NextResponse.redirect(
          new URL(`/${requiredRole}/dashboard`, request.url),
        );
      }
      return NextResponse.next();
    }

    if (!accessToken) {
      return NextResponse.redirect(
        new URL(`/${requiredRole}/login`, request.url),
      );
    }

    if (userRole && userRole !== requiredRole && userRole !== 'admin') {
      if (userRole === 'support' && requiredRole === 'admin') {
        return NextResponse.next();
      }
      return NextResponse.redirect(
        new URL(`/${userRole}/dashboard`, request.url),
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
