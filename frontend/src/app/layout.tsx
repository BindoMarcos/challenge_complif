import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { QueryProvider } from '@/components/providers/QueryProvider';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Complif — Onboarding de Empresas',
  description: 'Portal interno de gestión de onboarding KYB',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className='light' style={{ colorScheme: 'light' }}>
      <body className={inter.className}>
        <QueryProvider>
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
