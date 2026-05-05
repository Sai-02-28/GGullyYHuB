'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function NewTicketRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace('/buyer/tickets'); }, [router]);
  return null;
}
