import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { SchoolErpProvider } from '@/lib/SchoolErpContext';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Oakridge School ERP — Student, Parent, Teacher & Super Admin Portal',
  description:
    'Multi-platform School ERP system (Web, iOS, Android) for live attendance tracking, test results, leave approvals, parent concerns with AI calls, and school operations.',
  icons: {
    icon: '/icon.svg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={plusJakarta.className}>
        <SchoolErpProvider>{children}</SchoolErpProvider>
      </body>
    </html>
  );
}
