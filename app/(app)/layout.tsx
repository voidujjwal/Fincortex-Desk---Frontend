'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { TopNavbar, MobileNav } from '@/components/layout/top-navbar';
import { Fab } from '@/components/layout/fab';
import { useAuth } from '@/components/providers/auth-provider';
import { Loader2 } from 'lucide-react';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      <TopNavbar />
      <MobileNav />
      <main className="flex-1 overflow-y-auto scrollbar-thin">
        {children}
      </main>
      <Fab />
    </div>
  );
}
