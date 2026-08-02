import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { isAuthRoute, isProtectedRoute, ROUTES } from '@/lib/auth/routes';

/**
 * Edge middleware for route protection.
 * Runs before any page renders. Checks for the `accessToken` cookie.
 * 
 * NOTE: This only checks if the cookie EXISTS. It does not verify the JWT payload.
 * Client-side guard components (AuthGuard/GuestGuard) will verify the actual auth state.
 */
export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  
  // Check if the auth cookie exists
  // We use the accessToken cookie set by the backend
  const hasToken = request.cookies.has('accessToken');

  // Case 1: Authenticated user visiting auth pages (signin, signup)
  // Redirect them to the dashboard
  if (isAuthRoute(pathname) && hasToken) {
    return NextResponse.redirect(new URL(ROUTES.DEFAULT_AUTHENTICATED, request.url));
  }

  // Case 2: Unauthenticated user visiting protected pages (admin, onboarding, etc)
  // Redirect them to signin, preserving the intended destination in callbackUrl
  if (isProtectedRoute(pathname) && !hasToken) {
    const signinUrl = new URL(ROUTES.SIGNIN, request.url);
    
    // Only set callbackUrl if it's not the default authenticated route
    // to keep URLs clean when possible
    if (pathname !== ROUTES.DEFAULT_AUTHENTICATED) {
      // Preserve existing query params
      const fullPath = searchParams.toString() 
        ? `${pathname}?${searchParams.toString()}` 
        : pathname;
      
      signinUrl.searchParams.set('callbackUrl', fullPath);
    }
    
    return NextResponse.redirect(signinUrl);
  }

  // Case 3: Allow request to continue
  return NextResponse.next();
}

/**
 * Configure which routes the middleware should run on.
 * We want to skip static files, images, and API routes to save execution time.
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images (public images directory)
     * - any file with extension: svg, png, jpg, jpeg, gif, webp, ico
     */
    '/((?!api|_next/static|_next/image|favicon\\.ico|images|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
