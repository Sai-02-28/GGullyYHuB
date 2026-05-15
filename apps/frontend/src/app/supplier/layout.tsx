'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/store/auth';
import { 
  LayoutDashboard, FileText, MessageSquare, User, LogOut, 
  Package, ChevronRight, Bell, Settings, TrendingUp,
  Search, ShieldCheck, Home, ArrowLeft
} from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { BrandedLoader } from '@/components/ui/BrandedLoader';
import { NotificationBell } from '@/components/ui/NotificationBell';

const NAV_BG = '#0B1D3A';
const ACCENT = '#F5A623';

const NAV = [
  { href: '/supplier/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/supplier/enquiries', label: 'Enquiries', icon: FileText },
  { href: '/supplier/quotes', label: 'My Quotes', icon: Package },
  { href: '/supplier/messages', label: 'Messages', icon: MessageSquare },
  { href: '/supplier/leads', label: 'Lead Manager', icon: TrendingUp },
  { href: '/supplier/profile', label: 'Profile', icon: User },
];

export default function SupplierLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout, initialized } = useAuth();
  const router = useRouter();

  const isPublicSupplierPage = pathname.startsWith('/supplier/register') || 
                               pathname.startsWith('/supplier/login');

  if (isPublicSupplierPage) {
    return <div style={{ minHeight: '100vh', background: '#F8F9FC' }}>{children}</div>;
  }

  if (initialized) {
    if (!user) { router.push('/auth/login'); return null; }
    if (user.role !== 'MANUFACTURER') { router.push('/'); return null; }
    
    // Strict Approval Check
    const status = user.manufacturer?.status;
    if (status !== 'APPROVED' && !pathname.includes('pending-approval')) {
      router.push('/supplier/pending-approval');
      return null;
    }
  } else {
    return <BrandedLoader message="ACCESSING SUPPLIER MATRIX..." />;
  }

  return (
    <div style={{ minHeight: '100vh', background: '#F4F7FA', display: 'flex' }}>
      {/* ─── Sidebar ─────────────────────────────────────────────────── */}
      <aside style={{ width: 240, background: NAV_BG, position: 'fixed', top: 0, bottom: 0, left: 0, display: 'flex', flexDirection: 'column', zIndex: 50 }}>
        <div style={{ padding: '24px 20px' }}>
          <Logo size="lg" light />
          <p style={{ fontSize: 10, fontWeight: 900, color: ACCENT, textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: 8 }}>Supplier Portal</p>
        </div>

        <div style={{ padding: '0 20px 24px' }}>
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 20 }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#fff', margin: 0 }}>{user.name}</p>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', margin: '4px 0 0' }}>{user.email}</p>
          </div>
        </div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {NAV.map(item => {
            const active = pathname === item.href || (item.href !== '/supplier/dashboard' && pathname.startsWith(item.href));
            return (
              <Link key={item.label} href={item.href} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '14px 20px',
                textDecoration: 'none', color: active ? ACCENT : 'rgba(255,255,255,0.6)',
                fontSize: 13, fontWeight: active ? 800 : 600, transition: 'all 0.2s',
                background: active ? 'rgba(245,166,35,0.1)' : 'transparent',
                borderRight: active ? `3px solid ${ACCENT}` : 'none'
              }}>
                <item.icon size={16} />
                <span style={{ flex: 1 }}>{item.label}</span>
                {active && <ChevronRight size={14} />}
              </Link>
            );
          })}
        </nav>

        <div style={{ padding: '20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'rgba(255,255,255,0.6)', textDecoration: 'none', fontSize: 12, fontWeight: 600, marginBottom: 16 }}>
            <ArrowLeft size={14} /> Back to Marketplace
          </Link>
          <button onClick={() => { logout(); router.push('/auth/login'); }} style={{ 
            width: '100%', background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', 
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, 
            fontSize: 12, fontWeight: 600, padding: 0
          }}>
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </aside>

      {/* ─── Main Content Area ─────────────────────────────────────── */}
      <div style={{ flex: 1, marginLeft: 240, display: 'flex', flexDirection: 'column' }}>
        <header style={{ height: 56, background: '#fff', borderBottom: '1px solid #EEF1F6', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', position: 'sticky', top: 0, zIndex: 40 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
             <p style={{ fontSize: 13, fontWeight: 700, color: '#0B1D3A' }}>Dashboard</p>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ position: 'relative' }}>
              <Bell size={18} color="#0B1D3A" />
              <div style={{ position: 'absolute', top: -4, right: -4, width: 14, height: 14, background: '#EF4444', border: '2px solid #fff', borderRadius: '50%', fontSize: 8, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900 }}>2</div>
            </div>
            <Settings size={18} color="#0B1D3A" />
          </div>
        </header>

        <div style={{ padding: '16px 24px', background: '#fff', borderBottom: '1px solid #EEF1F6', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Home size={14} color="#9AA3B5" />
          <span style={{ fontSize: 11, color: '#9AA3B5', fontWeight: 700 }}>Supplier</span>
        </div>

        <main style={{ padding: '32px' }}>
          {children}
        </main>
      </div>
    </div>
  );
}
