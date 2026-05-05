'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supplierApi } from '@/lib/api';
import { IndianRupee, Clock, CheckCircle2, XCircle, Package } from 'lucide-react';

const STATUS_MAP: Record<string, { label: string; bg: string; color: string; icon: any }> = {
  PENDING:  { label:'Pending',  bg:'#FFF4DC', color:'#F5A623', icon:Clock },
  VIEWED:   { label:'Viewed',   bg:'#EFF6FF', color:'#3B82F6', icon:Clock },
  ACCEPTED: { label:'Accepted', bg:'#ECFDF5', color:'#10B981', icon:CheckCircle2 },
  REJECTED: { label:'Rejected', bg:'#FEF2F2', color:'#EF4444', icon:XCircle },
  EXPIRED:  { label:'Expired',  bg:'#F8F9FC', color:'#9AA3B5', icon:XCircle },
};

export default function SupplierQuotes() {
  const [filter, setFilter] = useState('ALL');
  const { data, isLoading: loading } = useQuery({
    queryKey: ['supplier-quotes'],
    queryFn: () => supplierApi.quotes(),
    retry: 1,
  });

  const quotes: any[] = data?.data || [];
  const filtered = filter === 'ALL' ? quotes : quotes.filter(q => q.status === filter);
  const total = quotes.reduce((s, q) => s + q.amount, 0);
  const accepted = quotes.filter(q => q.status === 'ACCEPTED');

  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:22, fontWeight:800, color:'#0B1D3A', marginBottom:4 }}>My Quotes</h1>
        <p style={{ color:'#9AA3B5', fontSize:14 }}>Track all quotes you have submitted</p>
      </div>

      {/* Summary */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:16, marginBottom:24 }}>
        {[
          { label:'Total Quotes', value:quotes.length, color:'#0B1D3A' },
          { label:'Accepted',     value:accepted.length, color:'#10B981' },
          { label:'Total Value',  value:`₹${total.toLocaleString()}`, color:'#F5A623' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background:'#fff', borderRadius:12, padding:20, border:'1px solid #EEF1F6' }}>
            <div style={{ fontSize:24, fontWeight:800, color, marginBottom:4 }}>{value}</div>
            <div style={{ fontSize:12, color:'#9AA3B5', fontWeight:600 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div style={{ display:'flex', gap:8, marginBottom:20 }}>
        {['ALL','PENDING','VIEWED','ACCEPTED','REJECTED'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding:'6px 14px', borderRadius:8, border:'1.5px solid', fontSize:12, fontWeight:600, cursor:'pointer',
            background: filter===f ? '#0B1D3A' : '#fff',
            borderColor: filter===f ? '#0B1D3A' : '#EEF1F6',
            color: filter===f ? '#fff' : '#9AA3B5' }}>
            {f}
          </button>
        ))}
      </div>

      {loading ? <div style={{ textAlign:'center', padding:80, color:'#9AA3B5' }}>Loading...</div> :
       !filtered.length ? (
        <div style={{ textAlign:'center', padding:80 }}>
          <Package size={48} style={{ margin:'0 auto 16px', color:'#D8DDE8' }} />
          <p style={{ color:'#9AA3B5', fontSize:14 }}>No quotes yet</p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {filtered.map((q: any) => {
            const s = STATUS_MAP[q.status] || STATUS_MAP.PENDING;
            const Icon = s.icon;
            return (
              <div key={q.id} style={{ background:'#fff', borderRadius:12, border:'1px solid #EEF1F6', padding:'16px 20px', display:'flex', alignItems:'center', gap:16 }}>
                <div style={{ flex:1 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
                    <span style={{ fontSize:11, fontWeight:700, background:s.bg, color:s.color, padding:'3px 10px', borderRadius:20, display:'flex', alignItems:'center', gap:4 }}>
                      <Icon size={11} /> {s.label}
                    </span>
                    <span style={{ fontSize:11, color:'#9AA3B5' }}>#{q.enquiry?.enquiryNumber}</span>
                  </div>
                  <div style={{ fontSize:15, fontWeight:600, color:'#0B1D3A', marginBottom:2 }}>{q.enquiry?.requirement}</div>
                  <div style={{ fontSize:12, color:'#9AA3B5' }}>{q.enquiry?.category?.name} · Qty: {q.enquiry?.quantity}</div>
                  {q.description && <div style={{ fontSize:12, color:'#5A6680', marginTop:6, lineHeight:1.5 }}>{q.description}</div>}
                </div>
                <div style={{ textAlign:'right', flexShrink:0 }}>
                  <div style={{ fontSize:22, fontWeight:800, color:'#0B1D3A' }}>₹{q.amount.toLocaleString()}</div>
                  {q.deliveryDays && <div style={{ fontSize:12, color:'#9AA3B5' }}>{q.deliveryDays} days</div>}
                  {q.validUntil && <div style={{ fontSize:11, color:'#D8DDE8', marginTop:4 }}>Valid: {new Date(q.validUntil).toLocaleDateString('en-IN')}</div>}
                  <div style={{ fontSize:11, color:'#D8DDE8', marginTop:2 }}>{new Date(q.createdAt).toLocaleDateString('en-IN')}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
