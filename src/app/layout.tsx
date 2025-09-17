import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/toaster';
import { MainHeader } from '@/components/main-header';
import { Inter } from 'next/font/google';
import { Suspense } from 'react';
import { PageSpinner } from '@/components/page-spinner';
import { PageTransitionProvider } from '@/context/page-transition-context';
import { PageLoader } from '@/components/page-loader';


const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'CopyPastePrompts.net - Discover Your Next Great AI Prompt',
  description: 'Browse and search thousands of AI prompts for various use cases, check prompt compatibility with different LLMs, and enhance your creative and development workflows.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
       <body className={`${inter.variable} font-sans antialiased`}>
        <PageTransitionProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <div className="relative flex min-h-screen flex-col bg-background">
              <MainHeader />
              <main className="flex-1">
                <Suspense fallback={<PageSpinner />}>{children}</Suspense>
              </main>
            </div>
            <Toaster />
            <PageLoader />
          </ThemeProvider>
        </PageTransitionProvider>
      </body>
    </html>
  );
}
