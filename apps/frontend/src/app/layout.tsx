import type { Metadata } from 'next';
import './globals.css';
import Providers from './providers';

export const metadata: Metadata = {
  title: "GullyHub — India's Manufacturing Marketplace",
  description: 'Connect with 5000+ verified manufacturers. Post your RFQ and get quotes within 24 hours.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
