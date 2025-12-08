import type { Metadata } from 'next';
import { Space_Grotesk, Inter, JetBrains_Mono } from 'next/font/google';
import { Providers } from '@/providers';
import '@/styles/globals.css';

// Display font for headings
const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

// Body font
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

// Monospace font for numbers/code
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'Zhero - Count Down to Your Hero Moment',
  description: 'Track your goals, celebrate achievements, and become the hero of your own story. Create countdowns to your most important moments.',
  keywords: ['countdown', 'timer', 'goals', 'productivity', 'achievement', 'tracking'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-zhero min-h-screen scrollbar-dark antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
