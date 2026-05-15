'use client';
import { Suspense } from 'react';
import { BrandedLoader } from '@/components/ui/BrandedLoader';
import SearchPageContent from './SearchPageContent';

export default function SearchPage() {
  return (
    <Suspense fallback={<BrandedLoader />}>
      <SearchPageContent />
    </Suspense>
  );
}
