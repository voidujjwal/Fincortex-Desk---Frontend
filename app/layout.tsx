import { Inter, JetBrains_Mono, Newsreader } from 'next/font/google';
import './globals.css';
import '@/styles/themes/frost-slate.css';
import { DEFAULT_THEME } from '@/styles/themes';
import type { Metadata } from 'next';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { QueryProvider } from '@/components/providers/query-provider';
import { AuthProvider } from '@/components/providers/auth-provider';
import { SettingsSync } from '@/components/providers/settings-sync';
import { Toaster as Sonner } from '@/components/ui/sonner';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

const newsreader = Newsreader({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  style: ['normal'],
});

export const metadata: Metadata = {
  title: 'FinCortex Desk — AI Multi-Agent Trading Research Platform',
  description:
    'Multiple AI agents collaborate to produce institutional-grade stock research. Technical, fundamental, news, and social analysts debate before a final trading verdict.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme={DEFAULT_THEME} suppressHydrationWarning>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} ${newsreader.variable} font-sans`}
        suppressHydrationWarning
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <QueryProvider>
            <AuthProvider>
              <SettingsSync />
              {children}
              <Sonner position="bottom-right" richColors closeButton />
            </AuthProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
