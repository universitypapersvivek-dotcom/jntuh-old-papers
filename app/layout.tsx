import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'JNTUH OLD PAPERS',
  description: 'Gateway to Excellence - Search and download previous JNTUH question papers',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}