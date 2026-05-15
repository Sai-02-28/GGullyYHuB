'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function BuyerRegisterPage() {
  const router = useRouter();
  useEffect(() => {
    // For now, buyers can register via a common register page if it exists,
    // or we can show a simple signup form. Since we don't have a dedicated buyer register,
    // we'll redirect to a common register or stay here.
    // Actually, I'll create a simple register form here.
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Buyer Registration</h1>
        <p className="text-gray-500">Coming soon or redirecting...</p>
      </div>
    </div>
  );
}
