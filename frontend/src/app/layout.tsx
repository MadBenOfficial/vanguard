import type { Metadata, Viewport } from 'next';
import { Chivo, Public_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const display = Chivo({
  weight: ['400', '600', '700', '900'],
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const body = Public_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'VANGUARD - a fleet of self-running AI expeditions',
  description:
    'Commission a voyage with a one-line mandate. From then on an autonomous AI Navigator chooses each ship maneuver under validator consensus on GenLayer. You set the mandate and pulse the fleet; the agent steers.',
};

export const viewport: Viewport = {
  themeColor: '#e8eef2',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
