'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/store/auth';
import { AdminSidebar } from '@/components/layout/AdminSidebar';
import { AdminTopbar } from '@/components/layout/AdminTopbar';
import { Logo } from '@/components/ui/Logo';

import { BrandedLoader } from '@/components/ui/BrandedLoader';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  useEffect(() => { if (!isLoading && !isAuthenticated) router.replace('/auth/login'); }, [isAuthenticated, isLoading, router]);
  if (isLoading) return <BrandedLoader />;
  if (!isAuthenticated) return null;
  return (
    <div className="flex min-h-screen" style={{ background: '#F0F4FA' }}>
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopbar />
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}
