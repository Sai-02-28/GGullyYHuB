'use client';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/store/auth';
import { Logo } from '@/components/ui/Logo';
import { Clock, ShieldCheck, Mail, Phone, ArrowLeft, LogOut, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';

export default function LogisticsPendingApprovalPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [dbReadiness, setDbReadiness] = useState<any>(null);

  useEffect(() => {
    if (user) {
      apiClient.get('/logistics/onboarding/progress')
        .then(res => setDbReadiness(res.data))
        .catch(() => {});
    }
  }, [user]);

  if (!user || (user.role === 'LOGISTICS' && user.logistics?.status === 'APPROVED')) {
    if (typeof window !== 'undefined') router.replace('/logistics/dashboard');
  }

  return (
    <div className="min-h-screen bg-[#F8F9FC] flex flex-col">
      <header className="h-20 bg-white border-b border-[#EEF1F6] flex items-center justify-between px-8">
        <Logo size={40} />
        <button onClick={logout} className="flex items-center gap-2 text-xs font-black text-[#9AA3B5] uppercase tracking-widest hover:text-red-500 transition-colors">
          <LogOut size={14} /> Sign Out
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-xl w-full text-center">
          <div className="bg-white border border-[#EEF1F6] p-12 shadow-2xl relative overflow-hidden">
            {/* Background pattern */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#F8F9FC] -mr-16 -mt-16 rounded-full opacity-50" />
            
            <div className="w-20 h-20 bg-cyan-50 rounded-full flex items-center justify-center mx-auto mb-8 relative z-10">
              <Clock className="w-10 h-10 text-[#00BCD4] animate-pulse" />
            </div>

            <h1 className="text-3xl font-black text-[#0B1D3A] mb-4 uppercase tracking-tight">Verification in Progress</h1>
            <p className="text-[#5A6680] leading-relaxed mb-8">
              Hello <span className="font-bold text-[#0B1D3A]">{user?.name}</span>, your logistics partner application has been received and is currently under review by our compliance team.
            </p>

            {/* Profile Readiness (Real Backend Data) */}
            <div className="mb-10 p-6 bg-[#F8F9FC] border border-[#EEF1F6] text-left">
               <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-[10px] font-black text-[#9AA3B5] uppercase tracking-widest mb-1">Final Profile Readiness</p>
                    <p className="text-lg font-black text-[#0B1D3A]">
                      {dbReadiness?.onboardingReadinessScore || 0}% — <span className="text-[#00BCD4]">{dbReadiness?.onboardingReadinessLevel || 'Reviewing'} Profile</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-[#9AA3B5] uppercase tracking-widest mb-1">Status</p>
                    <span className="text-[10px] font-black px-2 py-1 bg-[#FFF4DC] text-[#D48A0F] uppercase tracking-widest">
                      {dbReadiness?.status || 'Pending'}
                    </span>
                  </div>
               </div>
               
               <div className="w-full h-1.5 bg-[#E2E8F0] rounded-none overflow-hidden mb-6">
                 <div className="h-full bg-[#00BCD4] transition-all duration-1000" style={{ width: `${dbReadiness?.onboardingReadinessScore || 0}%` }} />
               </div>

               <div className="grid grid-cols-2 gap-y-3">
                  {[
                    { label: 'GST Verified', ok: !!dbReadiness?.gstNumber },
                    { label: 'Vehicle Types Added', ok: dbReadiness?.vTypes?.length > 0 },
                    { label: 'Service Areas Added', ok: dbReadiness?.sAreas?.length > 0 },
                    { label: 'Fleet Size Added', ok: dbReadiness?.activeVehicleCount > 0 },
                    { label: 'Insurance Missing', ok: dbReadiness?.insuranceSupported, missing: true },
                    { label: 'Tracking Support Missing', ok: dbReadiness?.trackingEnabled, missing: true },
                  ].map(item => (
                    <div key={item.label} className="flex items-center gap-3">
                       <div className={`w-5 h-5 flex-shrink-0 flex items-center justify-center ${item.ok ? 'text-[#10B981]' : 'text-[#D1D5DB]'}`}>
                         {item.ok ? <CheckCircle2 size={14} /> : <div className="w-3 h-3 border-2 border-current rounded-none" />}
                       </div>
                       <span className={`text-[10px] font-black uppercase tracking-widest leading-none ${item.ok ? 'text-[#0B1D3A]' : 'text-[#9AA3B5]'}`}>
                          {item.missing ? (item.ok ? item.label.replace(' Missing', ' Added') : item.label) : item.label}
                       </span>
                    </div>
                  ))}
               </div>
            </div>

            <div className="grid grid-cols-1 gap-4 mb-10 text-left">
              <div className="p-4 bg-[#F8F9FC] border-l-4 border-[#00BCD4] flex items-start gap-4">
                 <ShieldCheck className="w-5 h-5 text-[#00BCD4] shrink-0 mt-0.5" />
                 <div>
                    <p className="text-xs font-black text-[#0B1D3A] uppercase tracking-widest mb-1">Standard Review Time</p>
                    <p className="text-xs text-[#9AA3B5]">Applications are typically processed within 24-48 business hours.</p>
                 </div>
              </div>
              
              <div className="p-4 bg-[#F8F9FC] border-l-4 border-[#F5A623] flex items-start gap-4">
                 <Mail className="w-5 h-5 text-[#F5A623] shrink-0 mt-0.5" />
                 <div>
                    <p className="text-xs font-black text-[#0B1D3A] uppercase tracking-widest mb-1">Verification Notification</p>
                    <p className="text-xs text-[#9AA3B5]">You will receive an email notification once your portal access is activated.</p>
                 </div>
              </div>
            </div>

            <div className="pt-8 border-t border-[#EEF1F6]">
               <p className="text-[10px] font-black text-[#9AA3B5] uppercase tracking-widest mb-4">Need urgent assistance?</p>
               <div className="flex flex-wrap items-center justify-center gap-6">
                  <a href="mailto:partners@gullyhub.com" className="flex items-center gap-2 text-xs font-bold text-[#0B1D3A] hover:text-[#00BCD4]">
                    <Mail size={14} className="text-[#00BCD4]" /> partners@gullyhub.com
                  </a>
                  <a href="tel:+918095858589" className="flex items-center gap-2 text-xs font-bold text-[#0B1D3A] hover:text-[#00BCD4]">
                    <Phone size={14} className="text-[#00BCD4]" /> +91-8095858589
                  </a>
               </div>
            </div>
          </div>
          
          <Link href="/" className="inline-flex items-center gap-2 mt-8 text-xs font-black text-[#9AA3B5] uppercase tracking-widest hover:text-[#0B1D3A] transition-colors">
            <ArrowLeft size={14} /> Back to Homepage
          </Link>
        </div>
      </main>

      <footer className="py-8 text-center">
        <p className="text-[10px] font-bold text-[#9AA3B5] uppercase tracking-widest">
          GullyHub Logistics Verification System • Internal Reference: {user?.id?.slice(-8).toUpperCase()}
        </p>
      </footer>
    </div>
  );
}
