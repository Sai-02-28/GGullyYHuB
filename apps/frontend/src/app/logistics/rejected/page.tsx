'use client';
import { useRouter } from 'next/navigation';
import { XCircle, Mail, LogOut, AlertCircle } from 'lucide-react';
import { useAuth } from '@/store/auth';

export default function RejectedPage() {
  const router = useRouter();
  const { logout, user } = useAuth();

  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#F8F9FC]">
      <div className="max-w-xl w-full bg-white p-12 text-center shadow-2xl border-t-4 border-[#EF4444] relative overflow-hidden">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-8">
          <XCircle className="w-10 h-10 text-[#EF4444]" />
        </div>
        
        <h1 className="text-3xl font-black text-[#0B1D3A] mb-4 uppercase tracking-tight">Application Declined</h1>
        
        <div className="space-y-4 mb-10 text-left p-6 bg-red-50 border border-red-100 rounded-none">
          <div className="flex gap-4">
            <AlertCircle className="w-6 h-6 text-[#EF4444] flex-shrink-0 mt-1" />
            <div>
              <p className="text-[#991B1B] font-bold mb-2">We're sorry, {user?.name}.</p>
              <p className="text-[#B91C1C] text-sm leading-relaxed">
                After reviewing your application, we are unable to approve your logistics partner account at this time. This is usually due to incomplete documentation or service area misalignment.
              </p>
              <div className="mt-4 pt-4 border-t border-red-200">
                <p className="text-xs font-black uppercase text-[#991B1B] tracking-wider mb-2">Next Steps:</p>
                <p className="text-sm text-[#B91C1C]">
                  Please contact our support team at <a href="mailto:partners@gullyhub.com" className="font-bold underline">partners@gullyhub.com</a> to appeal this decision or request specific feedback on your application.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={() => router.push('/')}
            className="py-4 border-2 border-[#EEF1F6] text-[#5A6680] font-bold uppercase tracking-widest hover:bg-[#F8F9FC] transition-all"
          >
            Back to Home
          </button>
          <button 
            onClick={handleLogout}
            className="py-4 bg-[#0B2A4A] text-white font-bold uppercase tracking-widest hover:bg-[#103A60] transition-all flex items-center justify-center gap-2"
          >
            Sign Out <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
