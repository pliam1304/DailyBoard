import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import './globals.css';

const beVietnamPro = localFont({
  src: [
    {
      path: '../assets/fonts/BeVietnamPro-SemiBold.ttf',
      weight: '400 600',
      style: 'normal',
    },
    {
      path: '../assets/fonts/BeVietnamPro-ExtraBold.ttf',
      weight: '700 800',
      style: 'normal',
    },
  ],
  variable: '--font-sans',
  display: 'swap',
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://dailyboard-ten.vercel.app');

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Nhật Kí (Diary) — Sổ Tay Lofi & Mèo',
  description:
    'Sổ tay ảnh Polaroid, hũ viên nang 3D, tủ đồ mèo, ghi chú, tâm thư, nhắc việc, tài chính và phòng nhạc Lofi đồng bộ iPhone, MacBook & PC.',
  openGraph: {
    title: 'Nhật Kí (Diary) — Sổ Tay Lofi & Mèo',
    description:
      'Góc sổ tay ảnh Polaroid, hũ viên nang 3D, tủ đồ mèo & phòng nhạc Lofi đồng bộ trên mọi thiết bị.',
    url: '/',
    siteName: 'Nhật Kí (Diary)',
    locale: 'vi_VN',
    type: 'website',
    images: [
      {
        url: '/api/og',
        width: 1200,
        height: 630,
        alt: 'Nhật Kí (Diary) — Sổ tay Polaroid, Lọ Viên Nang & Nhạc Lofi',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nhật Kí (Diary) — Sổ Tay Lofi & Mèo',
    description:
      'Góc sổ tay ảnh Polaroid, hũ viên nang 3D, tủ đồ mèo & phòng nhạc Lofi đồng bộ trên mọi thiết bị.',
    images: ['/api/og'],
  },
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Nhật Kí',
  },
  icons: {
    icon: '/icons/caty-icon.svg',
    apple: '/icons/caty-icon.svg',
  },
  other: {
    'darkreader-lock': 'true',
    'color-scheme': 'only light',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#FAF7F2',
  colorScheme: 'only light',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={beVietnamPro.variable} style={{ colorScheme: 'only light' }}>
      <body className="antialiased selection:bg-[#b86b4b]/20">
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
