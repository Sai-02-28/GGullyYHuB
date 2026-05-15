'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/admin/dashboard');
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F0F4FA]">
      <div className="text-center">
        <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent animate-spin mx-auto mb-4"></div>
        <p className="text-sm font-medium text-slate-500">Redirecting to Admin Dashboard...</p>
      </div>
    </div>
  );
}
