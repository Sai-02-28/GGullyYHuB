'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Server, LayoutDashboard, Factory, FileText, ListTree, Settings, 
  Ticket, Shield, BarChart2, TrendingUp, Users, Truck, LogOut, ChevronRight, MessageSquare
} from 'lucide-react';
import { useAuth } from '@/store/auth';
import { Logo } from '@/components/ui/Logo';

const NAV_SECTIONS = [
  {
    title: 'Overview',
    items: [
      { href: '/admin/dashboard',   label: 'Dashboard',      icon: LayoutDashboard },
    ]
  },
  {
    title: 'Management',
    items: [
      { href: '/admin/users',         label: 'Users',            icon: Users },
      { href: '/admin/manufacturers', label: 'Manufacturers',    icon: Factory },
      { href: '/admin/enquiries',     label: 'Enquiries',        icon: FileText },
      { href: '/admin/quotes',        label: 'Quote Management', icon: MessageSquare },
      { href: '/admin/categories',    label: 'Categories',       icon: ListTree },
    ]
  },
  {
    title: 'Analytics',
    items: [
      { href: '/admin/marketplace-intelligence', label: 'Marketplace Intelligence', icon: TrendingUp },
    ]
  },
  {
    title: 'Logistics',
    items: [
      { href: '/admin/logistics',     label: 'Logistics Providers', icon: Truck },
    ]
  },
  {
    title: 'Support',
    items: [
      { href: '/admin/tickets',       label: 'Support Tickets',  icon: Ticket },
    ]
  },
  {
    title: 'System',
    items: [
      { href: '/admin/audit-logs',    label: 'Audit Logs',       icon: Shield },
      { href: '/admin/system',        label: 'System Health',    icon: Server },
      { href: '/admin/settings',      label: 'Settings',         icon: Settings },
    ]
  },
];

export function AdminSidebar() {
  const path = usePathname();
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => { logout(); router.push('/auth/login'); };

  return (
    <aside className="flex flex-col flex-shrink-0" style={{ width: 224, minHeight: '100vh', background: '#0B1D3A', borderRight: '1px solid rgba(255,255,255,.08)' }}>
      {/* Logo */}
      <div className="px-4 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,.08)' }}>
        <div className="mb-1">
          <Link href="/" title="Back to GullyHub Home">
            <Logo size={36} light />
          </Link>
          <p className="text-xs font-bold mt-2" style={{ color: '#F5A623' }}>Admin Panel</p>
        </div>
      </div>

      {/* User */}
      {user && (
        <div className="px-3 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,.06)' }}>
          <div style={{ background: 'rgba(255,255,255,.06)', borderRadius: 0, padding: '8px 10px' }}>
            <p className="text-xs font-bold text-white truncate">{user.name}</p>
            <p className="text-xs" style={{ color: 'rgba(255,255,255,.4)' }}>{user.email}</p>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 overflow-y-auto space-y-4">
        {NAV_SECTIONS.map(section => (
          <div key={section.title}>
            <p className="px-2 mb-1 text-xs font-black uppercase tracking-wider" style={{ color: 'rgba(255,255,255,.25)' }}>{section.title}</p>
            {section.items.map(({ href, label, icon: Icon }) => {
              const active = path === href || (href !== '/admin' && path.startsWith(href + '/'));
              return (
                <Link key={href} href={href}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-none mb-0.5 text-sm font-medium transition-all hover:scale-[1.02] active:scale-[0.98]"
                  style={{
                    background: active ? 'rgba(245,166,35,.15)' : 'transparent',
                    color: active ? '#F5A623' : 'rgba(255,255,255,.6)',
                    borderLeft: active ? '3px solid #F5A623' : '3px solid transparent',
                    fontWeight: active ? 700 : 500,
                    textDecoration: 'none',
                    minWidth: 0
                  }}>
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="flex-1 truncate">{label}</span>
                  {active && <ChevronRight className="w-3 h-3 flex-shrink-0" />}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-3 pb-4" style={{ borderTop: '1px solid rgba(255,255,255,.08)', paddingTop: '12px' }}>
        <Link href="/" className="flex items-center gap-2.5 w-full px-3 py-2 rounded-none text-sm transition-colors mb-1"
          style={{ textDecoration: 'none', color: 'rgba(255,255,255,.4)', fontWeight: 600 }}>
          <span>← Back to Marketplace</span>
        </Link>
        <button onClick={handleLogout}
          className="flex items-center gap-2.5 w-full px-3 py-2 rounded-none text-sm transition-colors"
          style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,.4)' }}>
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </aside>
  );
}
