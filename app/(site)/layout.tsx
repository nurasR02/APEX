import SiteHeader from '@/components/apex/SiteHeader';
import SiteFooter from '@/components/apex/SiteFooter';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
