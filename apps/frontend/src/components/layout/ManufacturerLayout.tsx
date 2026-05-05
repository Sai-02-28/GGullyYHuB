'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, FileText, MessageSquare, User, Settings,
  TrendingUp, Star, Bell, Mail, BarChart2
} from 'lucide-react';
import { NotificationBell } from '@/components/ui/NotificationBell';
import { useAuth } from '@/store/auth';

const NAV = [
  { href: '/supplier/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/supplier/leads', label: 'My Leads (RFQ)', icon: FileText },
  { href: '/supplier/quotes', label: 'My Quotes', icon: BarChart2 },
  { href: '/supplier/messages', label: 'Messages', icon: MessageSquare },
  { href: '/supplier/profile', label: 'Company Profile', icon: User },
  { href: '/supplier/settings', label: 'Settings', icon: Settings },
];

export function ManufacturerLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { user, logout } = useAuth();
  const name = user?.name || 'Manufacturer';

  return (
    <div style={{ background: '#F8F9FC', minHeight: '100vh' }}>
      {/* Top bar */}
      <div className="bg-white" style={{ borderBottom: '1px solid #EEF1F6', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 24px' }}>
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-80">
              <img src="/logo.jpg" alt="GullyHub" className="w-9 h-9" style={{ objectFit: 'contain', borderRadius: '6px' }} />
              <div>
                <p className="font-bold text-sm leading-tight" style={{ color: '#0B1D3A' }}>GullyHub</p>
                <p className="text-xs font-semibold" style={{ color: '#F5A623' }}>Manufacturer Portal</p>
              </div>
            </Link>
            <div className="flex items-center gap-4">
              <NotificationBell />
              <div className="flex items-center gap-2.5 pl-4" style={{ borderLeft: '1px solid #EEF1F6' }}>
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold" style={{ color: '#0B1D3A' }}>{name}</p>
                  <p className="text-xs font-semibold" style={{ color: '#9AA3B5' }}>Verified Partner</p>
                </div>
                 <div className="w-9 h-9 flex items-center justify-center font-black text-white text-sm" style={{ background: '#0B1D3A', borderRadius: '6px' }}>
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
              <nav className="p-2.5">
                {NAV.map(({ href, label, icon: Icon }) => {
                  const active = path === href || (href !== '/manufacturer' && path.startsWith(href));
                  return (
                     <Link key={href} href={href}>
                       <div className="flex items-center gap-3 px-4 py-3 mb-1 transition-all cursor-pointer"
                         style={{ 
                           background: active ? '#0B1D3A' : 'transparent', 
                           color: active ? '#F5A623' : '#5A6680', 
                           fontWeight: active ? 700 : 500,
                           fontSize: '14px',
                           borderRadius: '6px'
                         }}>
                         <Icon className="w-4.5 h-4.5" />
                         <span>{label}</span>
                         {active && <div className="ml-auto w-1.5 h-1.5 bg-orange-400" style={{ borderRadius: '50%' }} />}
                       </div>
                     </Link>
                  );
                })}
                <div className="mt-4 pt-4" style={{ borderTop: '1px solid #F1F5F9' }}>
                   <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 text-red-500 font-semibold text-sm transition-colors hover:bg-red-50" style={{ borderRadius: '6px' }}>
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
