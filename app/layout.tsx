import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';

export const metadata: Metadata = {
  title: 'JNTUH Old Question Papers | All-in-One (Mid + Sem) PDFs',
  description:
    'Download free JNTUH B.Tech previous year old question papers (All-in-One Mid + Sem PDFs) for R22, R18, CSE, ECE, EEE, IT, Civil, and Mechanical branches.',
  keywords: [
    'JNTUH old question papers',
    'JNTUH previous year question papers pdf',
    'JNTUH R22 question papers',
    'JNTUH R18 question papers',
    'JNTUH mid and sem papers',
    'B.Tech question papers download',
  ],
  openGraph: {
    title: 'JNTUH Old Question Papers – All-in-One (Mid + Sem) PDFs',
    description:
      'Free All-in-One Mid & End-Sem previous question paper PDFs for all JNTUH branches and semesters.',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
