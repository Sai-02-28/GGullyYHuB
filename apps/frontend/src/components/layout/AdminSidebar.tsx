'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Server, LayoutDashboard, Factory, FileText, ListTree, Settings, 
  Ticket, Shield, BarChart2, Users, Truck, LogOut, ChevronRight
} from 'lucide-react';
import { useAuth } from '@/store/auth';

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
      { href: '/admin/quotes',        label: 'Quote Management', icon: BarChart2 },
      { href: '/admin/categories',    label: 'Categories',       icon: ListTree },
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
      <div className="px-4 py-4 flex items-center gap-2.5" style={{ borderBottom: '1px solid rgba(255,255,255,.08)' }}>
        <img src="/logo.jpg" alt="GullyHub" className="w-9 h-9 rounded-xl" style={{ objectFit: 'contain' }} />
        <div>
          <p className="font-black text-white text-sm leading-tight">GullyHub</p>
          <p className="text-xs font-bold" style={{ color: '#F5A623' }}>Admin Panel</p>
        </div>
      </div>

      {/* User */}
      {user && (
        <div className="px-3 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,.06)' }}>
          <div style={{ background: 'rgba(255,255,255,.06)', borderRadius: 8, padding: '8px 10px' }}>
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
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg mb-0.5 text-sm font-medium transition-all"
                  style={{
                    background: active ? 'rgba(245,166,35,.15)' : 'transparent',
                    color: active ? '#F5A623' : 'rgba(255,255,255,.6)',
                    borderLeft: active ? '3px solid #F5A623' : '3px solid transparent',
                    fontWeight: active ? 700 : 500,
                    textDecoration: 'none',
                  }}>
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <div className="flex-1 flex items-center justify-between">
                    <span className="ml-2">{label}</span>
                    {active && <ChevronRight className="w-3 h-3" />}
                  </div>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 pb-4" style={{ borderTop: '1px solid rgba(255,255,255,.08)', paddingTop: '12px' }}>
        <button onClick={handleLogout}
          className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm transition-colors"
          style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,.4)' }}>
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </aside>
  );
}
