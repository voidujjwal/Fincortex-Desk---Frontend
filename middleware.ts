import { type NextRequest, NextResponse } from 'next/server';

const PUBLIC_PATHS = ['/', '/login', '/signup', '/forgot-password', '/reset-password'];

function isPublic(path: string) {
  if (PUBLIC_PATHS.includes(path)) return true;
  if (path.startsWith('/_next')) return true;
  if (path.startsWith('/api')) return true;
  if (path.match(/\.(svg|png|jpg|jpeg|gif|webp|ico|css|js|woff2?)$/)) return true;
  return false;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Keep public pages and API routes accessible.
  if (isPublic(pathname)) {
    return NextResponse.next();
  }

  // Auth is handled client-side in the protected app layout.
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
