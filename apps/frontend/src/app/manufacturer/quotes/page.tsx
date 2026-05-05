'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supplierApi } from '@/lib/api';
import { Clock, CheckCircle2, XCircle, Package } from 'lucide-react';

const STATUS_MAP: Record<string, { label: string; bg: string; color: string; icon: any }> = {
  PENDING:  { label: 'Pending',  bg: '#FFF4DC', color: '#F5A623', icon: Clock },
  VIEWED:   { label: 'Viewed',   bg: '#EFF6FF', color: '#3B82F6', icon: Clock },
  ACCEPTED: { label: 'Accepted', bg: '#ECFDF5', color: '#10B981', icon: CheckCircle2 },
  REJECTED: { label: 'Rejected', bg: '#FEF2F2', color: '#EF4444', icon: XCircle },
  EXPIRED:  { label: 'Expired',  bg: '#F8F9FC', color: '#9AA3B5', icon: XCircle },
};

export default function ManufacturerQuotesPage() {
  const [filter, setFilter] = useState('ALL');
  const { data, isLoading } = useQuery({
    queryKey: ['supplier-quotes'],
    queryFn: () => supplierApi.quotes(),
    retry: 1,
  });

  const quotes: any[] = data?.data ?? data ?? [];
  const filtered = filter === 'ALL' ? quotes : quotes.filter((q: any) => q.status === filter);
  const total = quotes.reduce((s: number, q: any) => s + (q.amount || 0), 0);
  const accepted = quotes.filter((q: any) => q.status === 'ACCEPTED');

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0B1D3A', marginBottom: 4 }}>My Quotes</h1>
        <p style={{ color: '#9AA3B5', fontSize: 14 }}>Track all quotes you have submitted to buyers</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Total Quotes', value: quotes.length, color: '#0B1D3A' },
          { label: 'Accepted',     value: accepted.length, color: '#10B981' },
          { label: 'Total Value',  value: `₹${total.toLocaleString('en-IN')}`, color: '#F5A623' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: '#fff', borderRadius: 12, padding: 20, border: '1px solid #EEF1F6' }}>
            <div style={{ fontSize: 24, fontWeight: 800, color, marginBottom: 4 }}>{value}</div>
            <div style={{ fontSize: 12, color: '#9AA3B5', fontWeight: 600 }}>{label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {['ALL', 'PENDING', 'VIEWED', 'ACCEPTED', 'REJECTED', 'EXPIRED'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: '6px 14px', borderRadius: 8, border: '1.5px solid', fontSize: 12,
            fontWeight: 600, cursor: 'pointer',
            background: filter === f ? '#0B1D3A' : '#fff',
            borderColor: filter === f ? '#0B1D3A' : '#EEF1F6',
            color: filter === f ? '#fff' : '#9AA3B5',
          }}>
            {f === 'ALL' ? `All (${quotes.length})` : `${f} (${quotes.filter((q: any) => q.status === f).length})`}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
          <div style={{ width: 36, height: 36, border: '3px solid #F5A623', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ background: '#fff', borderRadius: 12, padding: 60, textAlign: 'center', border: '1px solid #EEF1F6' }}>
          <Package size={40} style={{ margin: '0 auto 12px', opacity: 0.3, display: 'block' }} color="#9AA3B5" />
          <p style={{ color: '#9AA3B5', fontSize: 14, fontWeight: 600 }}>
            {filter === 'ALL' ? 'No quotes submitted yet. Go to Enquiries to start quoting.' : `No ${filter.toLowerCase()} quotes.`}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map((q: any) => {
            const cfg = STATUS_MAP[q.status] || STATUS_MAP['PENDING'];
            const Icon = cfg.icon;
            return (
              <div key={q.id} style={{ background: '#fff', borderRadius: 12, padding: '16px 20px', border: '1px solid #EEF1F6', display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: '#0B1D3A', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {q.enquiry?.requirement || 'Enquiry'}
                  </div>
                  <div style={{ fontSize: 12, color: '#9AA3B5' }}>
                    {q.enquiry?.category?.name && <span style={{ marginRight: 8 }}>📁 {q.enquiry.category.name}</span>}
                    {q.deliveryDays && <span style={{ marginRight: 8 }}>📅 {q.deliveryDays} days</span>}
                    {q.validUntil && <span>⏰ Valid till {new Date(q.validUntil).toLocaleDateString('en-IN')}</span>}
                  </div>
                  {q.description && <p style={{ fontSize: 12, color: '#5A6680', marginTop: 4 }}>{q.description}</p>}
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: 22, fontWeight: 900, color: '#0B1D3A', marginBottom: 4 }}>
                    ₹{(q.amount || 0).toLocaleString('en-IN')}
                  </div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 700, background: cfg.bg, color: cfg.color, padding: '3px 10px', borderRadius: 20 }}>
                    <Icon size={11} /> {cfg.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
