'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LogisticsLoginRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/auth/login?role=LOGISTICS');
  }, [router]);
  return <div id="logistics-login-redirect">Redirecting to Login...</div>;
}
