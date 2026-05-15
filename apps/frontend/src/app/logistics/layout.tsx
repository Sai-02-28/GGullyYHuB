'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/store/auth';
import { 
  LayoutDashboard, Truck, Package, MapPin, LogOut, 
  ChevronRight, Bell, User, FileText 
} from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { BrandedLoader } from '@/components/ui/BrandedLoader';
import { NotificationBell } from '@/components/ui/NotificationBell';

/* ─── Design Tokens ─────────────────────────────────────────────────── */
const NAV_BG = '#0B1D3A';
const ACCENT = '#F5A623'; // Amber

const NAV = [
  { href:'/logistics/dashboard', label:'Dashboard',  icon:LayoutDashboard },
  { href:'/logistics/shipments', label:'Shipments',  icon:Truck },
  { href:'/logistics/quotes',    label:'My Quotes',  icon:Package },
  { href:'/logistics/tracking',  label:'Tracking',   icon:MapPin },
  { href:'/logistics/profile',   label:'Profile',    icon:User },
  { href:'/logistics/tickets',   label:'Support',    icon:FileText },
];

export default function LogisticsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout, initialized } = useAuth();
  const router = useRouter();

  const isPublicLogisticsPage = pathname.startsWith('/logistics/register') || 
                                pathname.startsWith('/logistics/pending-approval') || 
                                pathname.startsWith('/logistics/rejected');

  const handleLogout = () => { logout(); router.push('/auth/login'); };

  if (isPublicLogisticsPage) {
    return <div style={{ minHeight: '100vh', background: '#F8F9FC' }}>{children}</div>;
  }

  if (initialized) {
    if (!user) {
      router.push('/auth/login');
      return null;
    }
    if (user.role !== 'LOGISTICS') {
      router.push('/');
      return null;
    }
    
    const status = user.logistics?.status;
    if (status === 'PENDING' || status === 'PENDING_APPROVAL') {
      router.push('/logistics/pending-approval');
      return null;
    }
    if (status === 'REJECTED') {
      router.push('/logistics/rejected');
      return null;
    }
  } else {
    return <BrandedLoader message="ACCESSING LOGISTICS MATRIX..." />;
  }

  const isApproved = user.logistics?.status === 'APPROVED';

  return (
    <div style={{ minHeight: '100vh', background: '#F8F9FC', display: 'flex', flexDirection: 'column' }}>
      {/* ─── Unified Top Header ─────────────────────────────────────── */}
      <header style={{ background: NAV_BG, borderBottom: `4px solid ${ACCENT}`, position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: 1400, margin: '0 auto', padding: '0 24px', height: 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
            <Link href="/logistics/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none' }}>
              <Logo size="lg" light />
              <div style={{ height: 24, width: 1, background: 'rgba(255,255,255,0.15)' }} />
              <span style={{ fontSize: 13, fontWeight: 900, color: '#fff', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Logistics Portal</span>
            </Link>

            <nav style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {NAV.map(item => {
                const active = pathname === item.href || (item.href !== '/logistics/dashboard' && pathname.startsWith(item.href));
                return (
                  <Link key={item.label} href={item.href} style={{
                    display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px',
                    textDecoration: 'none', color: active ? '#fff' : 'rgba(255,255,255,0.6)',
                    fontSize: 13, fontWeight: 700, transition: 'all 0.2s',
                    background: active ? 'rgba(255,255,255,0.08)' : 'transparent'
                  }}>
                    <item.icon size={16} /> {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            {/* Provider Badge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '6px 12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: 12, fontWeight: 800, color: '#fff', marginBottom: 2 }}>{user.name}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'flex-end' }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: isApproved ? '#10B981' : ACCENT }} />
                  <span style={{ fontSize: 10, fontWeight: 700, color: isApproved ? '#10B981' : ACCENT, textTransform: 'uppercase' }}>
                    {isApproved ? 'Marketplace Ready' : 'Verification In Progress'}
                  </span>
                </div>
              </div>
              <div style={{ width: 36, height: 36, background: isApproved ? '#10B981' : ACCENT, display: 'flex', alignItems: 'center', justifyContent: 'center', color: NAV_BG, fontWeight: 900, fontSize: 14 }}>
                {user.name[0]}
              </div>
            </div>

            <NotificationBell />

            <button onClick={handleLogout} style={{ 
              background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600
            }}>
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>
      </header>

      {/* ─── Main Content Area ─────────────────────────────────────── */}
      <main style={{ flex: 1, position: 'relative' }}>
        <div style={{ maxWidth: 1400, margin: '0 auto' }}>
          {children}
        </div>
      </main>
    </div>
  );
}
