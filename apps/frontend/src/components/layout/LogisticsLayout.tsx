'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, Truck, FileText, BarChart2, User, Settings,
  MapPin, Bell, Search, Globe, Ship
} from 'lucide-react';
import { NotificationBell } from '@/components/ui/NotificationBell';
import { useAuth } from '@/store/auth';
import { Logo } from '@/components/ui/Logo';
import { GlobalSearch } from '@/components/ui/GlobalSearch';

const NAV = [
  { href: '/logistics', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/logistics/shipments', label: 'Find Shipments', icon: Search },
  { href: '/logistics/quotes', label: 'My Quotes', icon: FileText },
  { href: '/logistics/profile', label: 'Partner Profile', icon: User },
  { href: '/logistics/settings', label: 'Settings', icon: Settings },
];

export function LogisticsLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { user, logout, initialized } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Protect logistics routes based on approval status
  useEffect(() => {
    if (initialized && user) {
      if (user.role !== 'LOGISTICS') {
        router.replace('/auth/login');
        return;
      }
      
      const status = user.logistics?.status;
      // If trying to access dashboard/shipments/etc but not approved
      if (status !== 'APPROVED' && !pathname.includes('/pending-approval') && !pathname.includes('/rejected') && !pathname.includes('/register')) {
        if (status === 'REJECTED') {
          router.replace('/logistics/rejected');
        } else {
          router.replace('/logistics/pending-approval');
        }
      }
    }
  }, [user, initialized, pathname, router]);

  const name = user?.name || 'Logistics Partner';

  return (
    <div className="flex min-h-screen" style={{ background: '#F0F4F8' }}>
      {/* Fixed Sidebar */}
      <aside className="w-64 fixed inset-y-0 left-0 bg-[#0B1D3A] flex flex-col z-50">
        <div className="h-16 flex items-center px-6 border-b border-white/10">
          <Link href="/" title="Back to GullyHub Home">
            <Logo size={32} light />
          </Link>
          <div className="ml-3">
            <p className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">Logistics Portal</p>
          </div>
        </div>

        <div className="p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-none flex items-center justify-center font-black text-[#0B1D3A] text-base flex-shrink-0" style={{ background: '#00BCD4' }}>
              {name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-white text-sm leading-tight">{name}</p>
              <p className="text-[10px] font-black text-cyan-400 uppercase">Verified Partner</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-2 overflow-y-auto">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = path === href || (href !== '/logistics' && path.startsWith(href));
            return (
              <Link key={href} href={href}>
                <div className="flex items-center gap-3 px-4 py-3 mb-1 transition-all cursor-pointer group"
                  style={{ 
                    background: active ? 'rgba(0,188,212,.1)' : 'transparent', 
                    color: active ? '#00BCD4' : 'rgba(255,255,255,.6)', 
                    fontWeight: active ? 700 : 500,
                    fontSize: '14px' }}>
                  <Icon className="w-4.5 h-4.5" />
                  <span>{label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 text-red-400 font-bold text-sm transition-all hover:bg-red-500/10">
            <span>← Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Content Area */}
      <div className="flex-1 pl-64 flex flex-col min-h-screen">
        <header className="h-16 bg-white sticky top-0 z-40" style={{ borderBottom: '1px solid #EEF1F6', boxShadow: '0 1px 4px rgba(11,29,58,.04)' }}>
          <div className="flex items-center justify-between px-8 h-full gap-4">
            <div className="flex items-center gap-3 flex-shrink-0">
              <h2 className="text-sm font-black text-[#0B1D3A] uppercase tracking-wider hidden lg:block">Logistics Hub</h2>
            </div>

            <div className="flex-1 min-w-0 max-w-xl">
              <GlobalSearch placeholder="Search shipments, quotes, profile..." />
            </div>

            <div className="flex items-center gap-6 flex-shrink-0">
              <NotificationBell />
            </div>
          </div>
        </header>

        <main className="p-8 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
