'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LegacyRegisterRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/logistics/register');
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F9FC]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-4 border-[#00BCD4] border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-bold text-[#0B1D3A]">Redirecting to the new registration portal...</p>
      </div>
    </div>
  );
}
