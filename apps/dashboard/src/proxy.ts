import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { isAuthRoute, isProtectedRoute, ROUTES } from '@/lib/auth/routes';

/**
 * Auth redirects for the dashboard (cookie presence only; guards verify the
 * JWT). Store hosts are served by the storefront app, not here.
 */
export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const hasToken = request.cookies.has('accessToken');

  // Authenticated user visiting auth pages (signin, signup) -> dashboard
  if (isAuthRoute(pathname) && hasToken) {
    return NextResponse.redirect(new URL(ROUTES.DEFAULT_AUTHENTICATED, request.url));
  }

  // Unauthenticated user visiting protected pages -> signin with callbackUrl
  if (isProtectedRoute(pathname) && !hasToken) {
    const signinUrl = new URL(ROUTES.SIGNIN, request.url);
    if (pathname !== ROUTES.DEFAULT_AUTHENTICATED) {
      const fullPath = searchParams.toString()
        ? `${pathname}?${searchParams.toString()}`
        : pathname;
      signinUrl.searchParams.set('callbackUrl', fullPath);
    }
    return NextResponse.redirect(signinUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next|favicon|images|videos|robots\\.txt|sitemap\\.xml|\\.well-known|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|mp4|webm|txt|xml|json)$).*)',
  ],
};
