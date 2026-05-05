'use client';
import Link from 'next/link';
import { NotificationBell } from '@/components/ui/NotificationBell';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/store/auth';
import { LayoutDashboard, Truck, Package, MapPin, LogOut, ChevronRight, Bell, User, FileText } from 'lucide-react';

const NAV = [
  { href:'/logistics/dashboard', label:'Dashboard',  icon:LayoutDashboard },
  { href:'/logistics/shipments', label:'Shipments',  icon:Truck },
  { href:'/logistics/quotes',    label:'My Quotes',  icon:Package },
  { href:'/logistics/tracking',  label:'Tracking',   icon:MapPin },
  { href:'/logistics/profile',  label:'Profile',   icon:User },
  { href:'/logistics/tickets',  label:'Support',   icon:FileText },
];

export default function LogisticsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const router = useRouter();
  const handleLogout = () => { logout(); router.push('/auth/login'); };

  return (
    <div style={{ display:'flex', height:'100vh', background:'#F8F9FC' }}>
      <aside style={{ width:252, background:'linear-gradient(180deg,#0B2A4A 0%,#103A60 100%)', display:'flex', flexDirection:'column', flexShrink:0 }}>
        <div style={{ padding:'24px 20px 20px', borderBottom:'1px solid rgba(255,255,255,.08)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
            <div style={{ width:36, height:36, borderRadius:10, background:'#00BCD4', display:'flex', alignItems:'center', justifyContent:'center' }}><Truck size={18} color="#fff" /></div>
            <div>
              <div style={{ color:'#fff', fontWeight:800, fontSize:16 }}>GullyHub</div>
              <div style={{ color:'#00BCD4', fontSize:10, fontWeight:700, letterSpacing:'.08em', textTransform:'uppercase' }}>Logistics Portal</div>
            </div>
          </div>
          {user && (
            <div style={{ background:'rgba(255,255,255,.06)', borderRadius:8, padding:'8px 10px' }}>
              <div style={{ color:'#fff', fontSize:13, fontWeight:600 }}>{user.name}</div>
              <div style={{ color:'rgba(255,255,255,.4)', fontSize:11 }}>{user.email}</div>
            </div>
          )}
        </div>
        <nav style={{ flex:1, padding:'16px 12px' }}>
          {NAV.map(({ href, label, icon:Icon }) => {
            const active = pathname === href || pathname.startsWith(href+'/');
            return (
              <Link key={href} href={href} style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 12px', borderRadius:8, marginBottom:2, background:active?'rgba(0,188,212,.15)':'transparent', borderLeft:active?'3px solid #00BCD4':'3px solid transparent', color:active?'#00BCD4':'rgba(255,255,255,.65)', fontWeight:active?700:500, fontSize:14, textDecoration:'none', transition:'all .15s' }}>
                <Icon size={16} />{label}{active&&<ChevronRight size={14} style={{ marginLeft:'auto' }} />}
              </Link>
            );
          })}
        </nav>
        <div style={{ padding:12, borderTop:'1px solid rgba(255,255,255,.08)' }}>
          <button onClick={handleLogout} style={{ display:'flex', alignItems:'center', gap:8, width:'100%', padding:'10px 12px', borderRadius:8, background:'transparent', border:'none', color:'rgba(255,255,255,.45)', fontSize:13, cursor:'pointer' }}>
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
        <header style={{ height:60, background:'#fff', borderBottom:'1px solid #EEF1F6', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 24px', flexShrink:0 }}>
          <div style={{ fontSize:15, fontWeight:600, color:'#0B1D3A' }}>
            {NAV.find(n => pathname.startsWith(n.href))?.label || 'Logistics Portal'}
          </div>
          <button style={{ background:'none', border:'none', cursor:'pointer', color:'#9AA3B5' }}><Bell size={18} /></button>
        </header>
        <main style={{ flex:1, overflowY:'auto', padding:24 }}>{children}</main>
      </div>
    </div>
  );
}
