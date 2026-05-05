'use client';
import { useQuery } from '@tanstack/react-query';
import { supplierApi } from '@/lib/api';
import Link from 'next/link';
import { FileText, Package, CheckCircle2, Clock, TrendingUp, ArrowRight, Eye, AlertCircle } from 'lucide-react';

export default function SupplierDashboard() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['supplier-dashboard'],
    queryFn: supplierApi.dashboard,
    retry: 1,
  });

  if (isLoading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:400, flexDirection:'column', gap:12 }}>
      <div style={{ width:40, height:40, border:'3px solid #F5A623', borderTopColor:'transparent', borderRadius:'50%', animation:'spin 1s linear infinite' }} />
      <p style={{ color:'#9AA3B5', fontSize:14 }}>Loading dashboard...</p>
    </div>
  );

  if (error) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:400, flexDirection:'column', gap:12 }}>
      <AlertCircle size={40} color="#EF4444" />
      <p style={{ color:'#EF4444', fontSize:14, fontWeight:600 }}>Failed to load dashboard</p>
      <p style={{ color:'#9AA3B5', fontSize:12 }}>Make sure you are logged in as a Supplier/Manufacturer.</p>
    </div>
  );

  const stats = data?.stats || {};
  const mfg = data?.manufacturer || {};

  const statCards = [
    { label:'Enquiries Received', value:stats.totalEnquiries ?? 0, icon:FileText,     color:'#3B82F6', bg:'#EFF6FF' },
    { label:'Quotes Submitted',   value:stats.totalQuotes    ?? 0, icon:Package,      color:'#8B5CF6', bg:'#F5F3FF' },
    { label:'Quotes Accepted',    value:stats.acceptedQuotes ?? 0, icon:CheckCircle2, color:'#10B981', bg:'#ECFDF5' },
    { label:'Pending Quotes',     value:stats.pendingQuotes  ?? 0, icon:Clock,        color:'#F59E0B', bg:'#FFFBEB' },
  ];

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom:24, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div>
          <h1 style={{ fontSize:24, fontWeight:800, color:'#0B1D3A', marginBottom:4 }}>
            Welcome back, {mfg.contactPerson || 'Supplier'} 👋
          </h1>
          <p style={{ color:'#9AA3B5', fontSize:14 }}>{mfg.companyName || '—'} · {mfg.location || '—'}</p>
        </div>
        <span style={{ background: mfg.status==='APPROVED'?'#ECFDF5':'#FFF4DC', border:`1px solid ${mfg.status==='APPROVED'?'#10B981':'#F5A623'}`, borderRadius:8, padding:'8px 16px', fontSize:13, color: mfg.status==='APPROVED'?'#065F46':'#0B1D3A', fontWeight:600 }}>
          {mfg.status==='APPROVED' ? '✅ Approved & Live' : '⏳ Pending Admin Approval'}
        </span>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:28 }}>
        {statCards.map(({ label, value, icon:Icon, color, bg }) => (
          <div key={label} style={{ background:'#fff', borderRadius:12, padding:20, border:'1px solid #EEF1F6', boxShadow:'0 1px 4px rgba(11,29,58,.06)' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
              <div style={{ width:40, height:40, borderRadius:10, background:bg, display:'flex', alignItems:'center', justifyContent:'center' }}>
                <Icon size={18} color={color} />
              </div>
              <TrendingUp size={14} color="#10B981" />
            </div>
            <div style={{ fontSize:28, fontWeight:800, color:'#0B1D3A', marginBottom:2 }}>{value}</div>
            <div style={{ fontSize:12, color:'#9AA3B5', fontWeight:600 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Profile warning */}
      {mfg.status !== 'APPROVED' && (
        <div style={{ background:'#FFF4DC', border:'1px solid #F5A623', borderRadius:12, padding:'16px 20px', marginBottom:24, display:'flex', alignItems:'center', gap:12 }}>
          <AlertCircle size={20} color="#F5A623" style={{ flexShrink:0 }} />
          <div style={{ flex:1 }}>
            <p style={{ fontWeight:700, fontSize:14, color:'#0B1D3A' }}>Your profile is pending admin approval</p>
            <p style={{ fontSize:13, color:'#5A6680', marginTop:2 }}>
              Complete your profile and wait for an admin to approve it. You will start receiving matched enquiries once approved.
            </p>
          </div>
          <Link href="/supplier/profile" style={{ background:'#F5A623', color:'#0B1D3A', padding:'8px 16px', borderRadius:8, fontSize:13, fontWeight:700, textDecoration:'none', flexShrink:0 }}>
            Complete Profile →
          </Link>
        </div>
      )}

      {/* Two-column layout */}
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:20 }}>
        {/* Recent enquiries */}
        <div style={{ background:'#fff', borderRadius:12, border:'1px solid #EEF1F6', overflow:'hidden' }}>
          <div style={{ padding:'16px 20px', borderBottom:'1px solid #EEF1F6', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <h2 style={{ fontSize:15, fontWeight:700, color:'#0B1D3A' }}>Recent Enquiries</h2>
            <Link href="/supplier/enquiries" style={{ fontSize:13, color:'#F5A623', fontWeight:600, textDecoration:'none', display:'flex', alignItems:'center', gap:4 }}>
              View All <ArrowRight size={13} />
            </Link>
          </div>
          {!data?.recentEnquiries?.length ? (
            <div style={{ padding:40, textAlign:'center', color:'#9AA3B5', fontSize:14 }}>
              <FileText size={32} style={{ margin:'0 auto 8px', opacity:.4 }} />
              <p>No enquiries matched yet.</p>
              <p style={{ fontSize:12, marginTop:4 }}>Complete your profile and get approved to start receiving leads.</p>
            </div>
          ) : (
            data.recentEnquiries.map((em: any) => {
              const e = em.enquiry;
              const myQuote = e.quotes?.[0];
              return (
                <div key={em.enquiryId} style={{ padding:'14px 20px', borderBottom:'1px solid #F8F9FC', display:'flex', alignItems:'center', gap:12 }}>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:14, fontWeight:600, color:'#0B1D3A', marginBottom:2, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{e.requirement}</div>
                    <div style={{ fontSize:12, color:'#9AA3B5' }}>{e.category?.name} · Qty: {e.quantity}</div>
                  </div>
                  {myQuote ? (
                    <span style={{ fontSize:12, fontWeight:700, color:'#10B981', background:'#ECFDF5', padding:'3px 8px', borderRadius:20, flexShrink:0 }}>₹{myQuote.amount.toLocaleString()}</span>
                  ) : (
                    <Link href="/supplier/enquiries" style={{ fontSize:12, fontWeight:700, color:'#0B1D3A', background:'#F5A623', padding:'5px 12px', borderRadius:6, textDecoration:'none', flexShrink:0 }}>
                      Quote Now
                    </Link>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Performance card */}
        <div style={{ background:'linear-gradient(135deg,#0B1D3A,#1A3157)', borderRadius:12, padding:24 }}>
          <h2 style={{ fontSize:15, fontWeight:700, color:'#fff', marginBottom:20 }}>Performance</h2>
          <div style={{ marginBottom:20 }}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
              <span style={{ color:'rgba(255,255,255,.6)', fontSize:12 }}>Conversion Rate</span>
              <span style={{ color:'#F5A623', fontSize:12, fontWeight:700 }}>{stats.conversionRate ?? 0}%</span>
            </div>
            <div style={{ height:6, background:'rgba(255,255,255,.1)', borderRadius:3 }}>
              <div style={{ width:`${Math.min(stats.conversionRate ?? 0, 100)}%`, height:'100%', background:'#F5A623', borderRadius:3, transition:'width .5s' }} />
            </div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:16 }}>
            {[['Rating', mfg.rating?.toFixed(1)||'—'], ['Orders', mfg.totalOrders||0]].map(([k,v])=>(
              <div key={k} style={{ background:'rgba(255,255,255,.06)', borderRadius:10, padding:12 }}>
                <div style={{ fontSize:20, fontWeight:800, color:'#fff' }}>{v}</div>
                <div style={{ fontSize:11, color:'rgba(255,255,255,.45)', marginTop:2 }}>{k}</div>
              </div>
            ))}
          </div>
          <Link href="/supplier/profile" style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:6, background:'#F5A623', color:'#0B1D3A', borderRadius:8, padding:10, fontSize:13, fontWeight:700, textDecoration:'none' }}>
            <Eye size={14} /> View & Edit Profile
          </Link>
        </div>
      </div>
    </div>
  );
}
