import ConvexClientProvider from '@/components/ConvexClientProvider';
import PlatformHeader from '@/components/apex/PlatformHeader';

/**
 * Practice platform (problems, 1v1 arena, leaderboard) — inherited from ITEENS.
 * Data (Convex) is only loaded here. Clerk sits in the root layout so the site header can show «Профиль».
 */
export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return (
    <ConvexClientProvider>
      <PlatformHeader />
      <main>{children}</main>
    </ConvexClientProvider>
  );
}
