'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function SupplierLoginRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/auth/login?role=MANUFACTURER');
  }, [router]);
  return null;
}
