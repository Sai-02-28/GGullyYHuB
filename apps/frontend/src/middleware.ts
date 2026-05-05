import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PUBLIC_PATHS = ['/', '/auth/login', '/auth/register', '/manufacturers', '/rfq', '/about', '/help', '/resources', '/listing', '/terms', '/privacy', '/careers', '/profile'];
const ROLE_PREFIXES: Record<string, string[]> = {
  ADMIN:        ['/admin'],
  BUYER:        ['/buyer'],
  MANUFACTURER: ['/supplier'],
  LOGISTICS:    ['/logistics'],
};

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Always allow public paths and static assets
  if (PUBLIC_PATHS.some(p => pathname === p || pathname.startsWith(p + '/')) ||
      pathname.startsWith('/_next') || pathname.startsWith('/api') ||
      pathname.match(/\.(jpg|jpeg|png|gif|ico|svg|webp)$/)) {
    return NextResponse.next();
  }

  const token = req.cookies.get('gh_token')?.value;
  if (!token) {
    return NextResponse.redirect(new URL('/auth/login', req.url));
  }

  // Decode JWT (no verify — just read role from payload for redirect)
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const role: string = payload.role;

    // Check role-based path access
    for (const [requiredRole, prefixes] of Object.entries(ROLE_PREFIXES)) {
      if (prefixes.some(p => pathname.startsWith(p))) {
        if (role !== requiredRole) {
          const allowed = ROLE_PREFIXES[role]?.[0] || '/auth/login';
          return NextResponse.redirect(new URL(allowed, req.url));
        }
      }
    }
  } catch {
    return NextResponse.redirect(new URL('/auth/login', req.url));
  }

  return NextResponse.next();
}

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };
