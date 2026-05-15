import { BrandedLoader } from '@/components/ui/BrandedLoader';

export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F9FC]">
      <BrandedLoader message="SYNCHRONIZING B2B NETWORK..." />
    </div>
  );
}
