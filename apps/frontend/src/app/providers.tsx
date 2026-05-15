'use client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { AuthProvider } from '@/store/auth';
import { ToastProvider } from '@/components/ui/Toast';
import { Chatbot } from '@/components/ui/Chatbot';

export default function Providers({ children }: { children: React.ReactNode }) {
  const [qc] = useState(() => new QueryClient({
    defaultOptions: { queries: { staleTime: 60_000, retry: 1 }, mutations: { retry: 0 } },
  }));
  return (
    <QueryClientProvider client={qc}>
      <AuthProvider>
        <ToastProvider>
          {children}
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
