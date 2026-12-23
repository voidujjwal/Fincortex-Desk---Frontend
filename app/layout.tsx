import localFont from 'next/font/local';
import './globals.css';
import '@/styles/themes/frost-slate.css';
import { DEFAULT_THEME } from '@/styles/themes';
import type { Metadata } from 'next';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { QueryProvider } from '@/components/providers/query-provider';
import { AuthProvider } from '@/components/providers/auth-provider';
import { SettingsSync } from '@/components/providers/settings-sync';
import { Toaster as Sonner } from '@/components/ui/sonner';

// Fonts are served from app/fonts so a build never depends on reaching Google Fonts.
// The -ext files hold accented letters and currency signs such as ₹; the browser
// fetches one only when a page uses those characters.
const inter = localFont({
  src: './fonts/inter-latin.woff2',
  weight: '100 900',
  variable: '--font-sans',
  display: 'swap',
});

const interExt = localFont({
  src: './fonts/inter-latin-ext.woff2',
  weight: '100 900',
  variable: '--font-sans-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF',
    },
  ],
});

const jetbrainsMono = localFont({
  src: './fonts/jetbrains-mono-latin.woff2',
  weight: '100 800',
  variable: '--font-mono',
  display: 'swap',
});

const jetbrainsMonoExt = localFont({
  src: './fonts/jetbrains-mono-latin-ext.woff2',
  weight: '100 800',
  variable: '--font-mono-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF',
    },
  ],
});

const newsreader = localFont({
  src: './fonts/newsreader-latin.woff2',
  weight: '200 800',
  variable: '--font-display',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
});

const newsreaderExt = localFont({
  src: './fonts/newsreader-latin-ext.woff2',
  weight: '200 800',
  variable: '--font-display-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF',
    },
  ],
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
        className={`${inter.variable} ${interExt.variable} ${jetbrainsMono.variable} ${jetbrainsMonoExt.variable} ${newsreader.variable} ${newsreaderExt.variable} font-sans`}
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
