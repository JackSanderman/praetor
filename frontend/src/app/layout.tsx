import type { Metadata } from 'next';
import { Playfair_Display, Source_Serif_4, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const display = Playfair_Display({
  weight: ['500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const body = Source_Serif_4({
  weight: ['400', '500', '600'],
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const mono = JetBrains_Mono({
  weight: ['400', '500', '600'],
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'PRAETOR - an on-chain AI common-law court',
  description:
    'PRAETOR is an on-chain AI common-law court on GenLayer. A claimant files, a respondent answers, and an impartial AI Magistrate rules between the two opposing briefs while applying the standing body of precedent. Every ruling becomes binding precedent under validator consensus.',
  openGraph: {
    title: 'PRAETOR',
    description:
      'File a claim, answer it, and let an on-chain AI Magistrate rule between two opposing briefs while applying precedent. Stare decisis, settled under validator consensus on GenLayer Bradbury Testnet.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PRAETOR',
    description:
      'An on-chain AI common-law court. Two opposing parties, an impartial Magistrate, binding precedent, judged under consensus.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable} ${mono.variable}`}>{children}</body>
    </html>
  );
}
