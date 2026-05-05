'use client';
import Link from 'next/link';
import { NotificationBell } from '@/components/ui/NotificationBell';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/store/auth';
import {
  LayoutDashboard, FileText, MessageSquare, User, LogOut,
  Package, ChevronRight, Bell, Settings, TrendingUp
} from 'lucide-react';

const NAV = [
  { href: '/supplier/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/supplier/enquiries', label: 'Enquiries', icon: FileText },
  { href: '/supplier/quotes', label: 'My Quotes', icon: Package },
  { href: '/supplier/messages', label: 'Messages', icon: MessageSquare },
  { href: '/supplier/leads',   label: 'Lead Manager', icon: TrendingUp },
  { href: '/supplier/profile', label: 'Profile', icon: User },
];

export default function SupplierLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => { logout(); router.push('/auth/login'); };

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#F8F9FC' }}>
      {/* Sidebar */}
      <aside style={{
        width: 256, background: 'linear-gradient(180deg, #0B1D3A 0%, #1A3157 100%)',
        display: 'flex', flexDirection: 'column', flexShrink: 0,
        boxShadow: '4px 0 20px rgba(11,29,58,.25)'
      }}>
        {/* Logo */}
        <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid rgba(255,255,255,.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <img src="/logo.jpg" alt="GullyHub" style={{ width: 36, height: 36, borderRadius: 10, objectFit: 'contain', border: '2px solid rgba(245,166,35,.4)' }} />
            <div>
              <div style={{ color: '#fff', fontWeight: 800, fontSize: 16 }}>GullyHub</div>
              <div style={{ color: '#F5A623', fontSize: 10, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase' }}>Supplier Portal</div>
            </div>
          </div>
          {user && (
            <div style={{ background: 'rgba(255,255,255,.06)', borderRadius: 8, padding: '8px 10px', marginTop: 4 }}>
              <div style={{ color: '#fff', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</div>
              <div style={{ color: 'rgba(255,255,255,.45)', fontSize: 11 }}>{user.email}</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '16px 12px', overflowY: 'auto' }}>
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + '/');
            return (
              <Link key={href} href={href} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 12px', borderRadius: 8, marginBottom: 2,
                background: active ? 'rgba(245,166,35,.15)' : 'transparent',
                borderLeft: active ? '3px solid #F5A623' : '3px solid transparent',
                color: active ? '#F5A623' : 'rgba(255,255,255,.65)',
                fontWeight: active ? 700 : 500, fontSize: 14,
                textDecoration: 'none', transition: 'all .15s',
              }}>
                <Icon size={16} />
                {label}
                {active && <ChevronRight size={14} style={{ marginLeft: 'auto' }} />}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div style={{ padding: '12px', borderTop: '1px solid rgba(255,255,255,.08)' }}>
          <button onClick={handleLogout} style={{
            display: 'flex', alignItems: 'center', gap: 8, width: '100%',
            padding: '10px 12px', borderRadius: 8, background: 'transparent',
            border: 'none', color: 'rgba(255,255,255,.45)', fontSize: 13,
            cursor: 'pointer', transition: 'all .15s',
          }}>
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Topbar */}
        <header style={{
          height: 60, background: '#fff', borderBottom: '1px solid #EEF1F6',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 24px', flexShrink: 0,
        }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: '#0B1D3A' }}>
            {NAV.find(n => pathname.startsWith(n.href))?.label || 'Supplier Portal'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <NotificationBell />
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9AA3B5' }}><Settings size={18} /></button>
          </div>
        </header>

        {/* Content */}
        <main style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
          {children}
        </main>
      </div>
    </div>
  );
}
