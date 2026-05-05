'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Truck, FileText, BarChart2, User, Settings,
  MapPin, Bell, Search, Globe, Ship
} from 'lucide-react';
import { NotificationBell } from '@/components/ui/NotificationBell';
import { useAuth } from '@/store/auth';

const NAV = [
  { href: '/logistics', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/logistics/shipments', label: 'Find Shipments', icon: Search },
  { href: '/logistics/quotes', label: 'My Quotes', icon: FileText },
  { href: '/logistics/profile', label: 'Partner Profile', icon: User },
  { href: '/logistics/settings', label: 'Settings', icon: Settings },
];

export function LogisticsLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { user, logout } = useAuth();
  const name = user?.name || 'Logistics Partner';

  return (
    <div style={{ background: '#F0F4F8', minHeight: '100vh' }}>
      {/* Top bar */}
      <div className="bg-[#0B1D3A]" style={{ borderBottom: '1px solid rgba(255,255,255,.08)', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 24px' }}>
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-80">
              <img src="/logo.jpg" alt="GullyHub" className="w-9 h-9" style={{ objectFit: 'contain', borderRadius: '6px' }} />
              <div>
                <p className="font-bold text-white text-sm leading-tight">GullyHub</p>
                <p className="text-xs font-semibold" style={{ color: '#00BCD4' }}>Logistics Portal</p>
              </div>
            </Link>
            <div className="flex items-center gap-4">
              <NotificationBell />
              <div className="flex items-center gap-2.5 pl-4" style={{ borderLeft: '1px solid rgba(255,255,255,.15)' }}>
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-white">{name}</p>
                  <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#00BCD4' }}>Verified Transporter</p>
                </div>
                <div className="w-9 h-9 flex items-center justify-center font-black text-[#0B1D3A] text-sm" style={{ background: '#00BCD4', borderRadius: '4px' }}>
                  {name.charAt(0).toUpperCase()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '24px' }}>
        <div className="flex gap-6">
          {/* Sidebar */}
          <aside className="w-60 flex-shrink-0">
             <div className="bg-white overflow-hidden shadow-sm border border-gray-100 sticky top-24" style={{ borderRadius: '6px' }}>
               <div className="p-5" style={{ background: '#F8FAFC' }}>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Logistics Score</p>
                  <div className="flex items-center gap-2">
                     <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-cyan-500" style={{ width: '85%' }} />
                     </div>
                     <span className="text-[10px] font-bold text-cyan-600">85%</span>
                  </div>
               </div>
               <nav className="p-2.5">
                {NAV.map(({ href, label, icon: Icon }) => {
                  const active = path === href || (href !== '/logistics' && path.startsWith(href));
                  return (
                    <Link key={href} href={href}>
                      <div className="flex items-center gap-3 px-4 py-3 mb-1 transition-all cursor-pointer"
                        style={{ 
                          background: active ? '#0B1D3A' : 'transparent', 
                          color: active ? '#FFFFFF' : '#5A6680', 
                          fontWeight: active ? 800 : 600,
                          fontSize: '14px',
                          borderRadius: '6px',
                          boxShadow: active ? '0 4px 12px rgba(11,29,58,.2)' : 'none'
                        }}>
                        <Icon className={`w-4.5 h-4.5 ${active ? 'text-cyan-400' : 'text-gray-400'}`} />
                        <span>{label}</span>
                      </div>
                    </Link>
                  );
                })}
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 text-red-500 font-bold text-sm transition-colors hover:bg-red-50" style={{ borderRadius: '6px' }}>
                    <span>← Logout</span>
                  </button>
                </div>
              </nav>
             </div>
          </aside>

          {/* Main */}
          <main className="flex-1 min-w-0">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
