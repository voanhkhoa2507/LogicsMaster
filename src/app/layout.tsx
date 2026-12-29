import type { Metadata } from 'next';
import { Inter, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { LanguageProvider } from '@/context/LanguageContext';
import { AuthProvider } from '@/context/AuthContext';

const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-inter',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'LogiMaster – Logistics Control Tower & Supply Chain Academy',
  description:
    'Hệ sinh thái đào tạo, mô phỏng quy trình vận hành đầu-cuối (Physical/Information/Financial Flow) và luyện thi Logistics & Supply Chain theo chuẩn FIATA, IATA, ASCM, ICC Incoterms® 2020, WCO.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className={`${inter.variable} ${ibmPlexMono.variable}`} suppressHydrationWarning>
      <body className="font-sans min-h-screen">
        <LanguageProvider>
          <AuthProvider>{children}</AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
