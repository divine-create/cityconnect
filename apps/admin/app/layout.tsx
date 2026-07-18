import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '../components/providers';
import { LayoutWrapper } from '../components/LayoutWrapper';

export const metadata: Metadata = {
  title: 'CityConnect Admin',
  description: 'CityConnect internal operations dashboard',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 antialiased">
        <Providers>
          <LayoutWrapper>{children}</LayoutWrapper>
        </Providers>
      </body>
    </html>
  );
}
