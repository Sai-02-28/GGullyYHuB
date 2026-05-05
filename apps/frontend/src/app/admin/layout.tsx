'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/store/auth';
import { AdminSidebar } from '@/components/layout/AdminSidebar';
import { AdminTopbar } from '@/components/layout/AdminTopbar';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  useEffect(() => { if (!isLoading && !isAuthenticated) router.replace('/auth/login'); }, [isAuthenticated, isLoading, router]);
  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#F0F4FA' }}>
      <div className="text-center">
        <img src="/logo.jpg" alt="GullyHub" className="w-12 h-12 rounded-xl mx-auto mb-4" style={{ objectFit: 'contain' }} />
        <div className="w-8 h-8 rounded-full animate-spin mx-auto" style={{ border: '3px solid #EEF1F6', borderTopColor: '#F5A623' }} />
        <p className="text-sm mt-3 font-medium" style={{ color: '#9AA3B5' }}>Loading...</p>
      </div>
    </div>
  );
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
