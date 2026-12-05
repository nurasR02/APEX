import type { Metadata, Viewport } from 'next';
import { Inter, Lora, Anonymous_Pro } from 'next/font/google';
import { Analytics } from '@vercel/analytics/react';
import { ClerkProvider } from '@clerk/nextjs';
import { clerkAppearance, clerkLocalization } from '@/lib/apex/clerk';
import RevealObserver from '@/components/apex/motion/RevealObserver';
import './globals.css';

// Inter (Display optical size for Black/ExtraBold) — logo, relief, headings, text
const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin', 'cyrillic'],
  axes: ['opsz'],
  display: 'swap',
});

// Lora Italic — one accent word per heading
const lora = Lora({
  variable: '--font-lora',
  subsets: ['latin', 'cyrillic'],
  style: ['italic'],
  weight: ['400', '500'],
  display: 'swap',
});

// Anonymous Pro — labels: time, tracks, statuses
const anonymous = Anonymous_Pro({
  variable: '--font-anonymous',
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://apexhq.space'),
  title: {
    default: 'Apex HQ — хакатоны, ивенты и воркшопы',
    template: '%s · Apex HQ',
  },
  description:
    'Каждый хакатон — восхождение. Хакатоны, ивенты и воркшопы для тех, кто строит. 24 часа от идеи до демо — с менторами, командой и сценой.',
  openGraph: {
    title: 'Apex HQ',
    description: 'Каждый хакатон — восхождение. 24 часа от идеи до демо.',
    locale: 'ru_RU',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#0B0A12',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru" className={`${inter.variable} ${lora.variable} ${anonymous.variable}`} suppressHydrationWarning>
      <head>
        {/* reveal-on-scroll hides blocks only when JS runs */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <ClerkProvider localization={clerkLocalization} appearance={clerkAppearance}>
          {children}
          <RevealObserver />
          <Analytics />
        </ClerkProvider>
      </body>
    </html>
  );
}
