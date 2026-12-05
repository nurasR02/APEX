import { clerkMiddleware } from '@clerk/nextjs/server';

// Clerk runs only on the practice platform and its APIs; the Apex HQ site itself is public and static.
export default clerkMiddleware();

export const config = {
  matcher: [
    '/problems/:path*',
    '/problem/:path*',
    '/dashboard/:path*',
    '/arena/:path*',
    '/leaderboard/:path*',
    '/success/:path*',
    '/demo-success/:path*',
    '/(api|trpc)(.*)',
  ],
};
