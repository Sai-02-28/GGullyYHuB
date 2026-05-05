"use client";
import { BuyerLayout } from '@/components/layout/BuyerLayout';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { quotesApi, enquiriesApi, messagesApi } from '@/lib/api';
import { useAuth } from '@/store/auth';
import { useToast } from '@/components/ui/Toast';
import { useRouter } from 'next/navigation';
import { Star, CheckCircle2, XCircle, MessageSquare, IndianRupee, Clock, Filter, Shield } from 'lucide-react';

export default function BuyerQuotesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const qc = useQueryClient();
  const [enquiryFilter, setEnquiryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const { data: quotesData, isLoading } = useQuery({
    queryKey: ['buyer-quotes', enquiryFilter, statusFilter],
    queryFn: () => quotesApi.getMine({
      status: statusFilter || undefined,
      enquiryId: enquiryFilter || undefined,
    }),
    retry: 1,
  });

  const { data: enquiriesData } = useQuery({
    queryKey: ['my-enquiries'],
    queryFn: () => enquiriesApi.getAll(),
    retry: 1,
  });

  const accept = useMutation({
    mutationFn: (quoteId: string) => quotesApi.updateStatus(quoteId, 'ACCEPTED'),
    onSuccess: () => {
      toast('Quote accepted! The supplier has been notified.', 'success');
      qc.invalidateQueries({ queryKey: ['buyer-quotes'] });
      qc.invalidateQueries({ queryKey: ['my-enquiries'] });
    },
    onError: () => toast('Failed to accept quote', 'error'),
  });

  const reject = useMutation({
    mutationFn: (quoteId: string) => quotesApi.updateStatus(quoteId, 'REJECTED'),
    onSuccess: () => {
      toast('Quote rejected', 'success');
      qc.invalidateQueries({ queryKey: ['buyer-quotes'] });
    },
    onError: () => toast('Failed to reject quote', 'error'),
  });

  const startChat = async (q: any) => {
    try {
      const convo = await messagesApi.createConversation({
        participantIds: [user?.id, q.manufacturer?.userId].filter(Boolean),
        title: q.enquiry?.requirement,
        enquiryId: q.enquiryId,
      });
      router.push('/buyer/messages');
    } catch {
      toast('Could not open chat', 'error');
    }
  };

  const quotes: any[] = quotesData?.data ?? [];
  const enquiries: any[] = enquiriesData?.data ?? [];

  const STATUS_CFG: Record<string, { label: string; color: string; bg: string }> = {
    PENDING:  { label: 'Awaiting Review', color: '#F59E0B', bg: '#FFFBEB' },
    VIEWED:   { label: 'Viewed',          color: '#3B82F6', bg: '#EFF6FF' },
    ACCEPTED: { label: 'Accepted',        color: '#10B981', bg: '#ECFDF5' },
    REJECTED: { label: 'Rejected',        color: '#EF4444', bg: '#FEF2F2' },
    EXPIRED:  { label: 'Expired',         color: '#9AA3B5', bg: '#F8F9FC' },
  };

  const accepted = quotes.filter(q => q.status === 'ACCEPTED');
  const pending = quotes.filter(q => q.status === 'PENDING');

  return (

    <BuyerLayout>
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0B1D3A', marginBottom: 4 }}>Quote Comparison</h1>
        <p style={{ color: '#9AA3B5', fontSize: 14 }}>Compare supplier quotes, accept the best offer, and start a deal</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Total Quotes',    value: quotes.length,   color: '#0B1D3A' },
          { label: 'Pending Review',  value: pending.length,  color: '#F59E0B' },
          { label: 'Accepted',        value: accepted.length, color: '#10B981' },
        ].map(s => (
          <div key={s.label} style={{ background: '#fff', borderRadius: 12, padding: '16px 18px', border: '1px solid #EEF1F6' }}>
            <p style={{ fontSize: 26, fontWeight: 800, color: s.color, marginBottom: 2 }}>{s.value}</p>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#9AA3B5' }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <select value={enquiryFilter} onChange={e => setEnquiryFilter(e.target.value)}
          style={{ border: '1.5px solid #EEF1F6', borderRadius: 8, padding: '9px 12px', fontSize: 13, color: '#0B1D3A', fontFamily: 'inherit', outline: 'none', background: '#fff', minWidth: 200 }}
          onFocus={e => e.target.style.borderColor = '#F5A623'}
          onBlur={e => e.target.style.borderColor = '#EEF1F6'}>
          <option value="">All Enquiries</option>
          {enquiries.map((e: any) => (
            <option key={e.id} value={e.id}>#{e.enquiryNumber} — {e.requirement?.slice(0, 35)}</option>
          ))}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          style={{ border: '1.5px solid #EEF1F6', borderRadius: 8, padding: '9px 12px', fontSize: 13, color: '#0B1D3A', fontFamily: 'inherit', outline: 'none', background: '#fff' }}
          onFocus={e => e.target.style.borderColor = '#F5A623'}
          onBlur={e => e.target.style.borderColor = '#EEF1F6'}>
          <option value="">All Statuses</option>
          {Object.entries(STATUS_CFG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        {(enquiryFilter || statusFilter) && (
          <button onClick={() => { setEnquiryFilter(''); setStatusFilter(''); }}
            style={{ border: '1.5px solid #EEF1F6', borderRadius: 8, padding: '9px 14px', fontSize: 13, color: '#9AA3B5', background: '#fff', cursor: 'pointer', fontFamily: 'inherit' }}>
            Clear Filters ×
          </button>
        )}
      </div>

      {/* Quote cards */}
      {isLoading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
          {Array(4).fill(0).map((_, i) => (
            <div key={i} style={{ background: '#fff', borderRadius: 12, border: '1px solid #EEF1F6', padding: 20 }}>
              <div style={{ height: 16, background: '#F0F2F5', borderRadius: 6, width: '60%', marginBottom: 8 }} />
              <div style={{ height: 12, background: '#F0F2F5', borderRadius: 6, width: '40%' }} />
            </div>
          ))}
        </div>
      ) : quotes.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 80, background: '#fff', borderRadius: 12, border: '1px solid #EEF1F6' }}>
          <IndianRupee size={48} style={{ margin: '0 auto 16px', color: '#D8DDE8' }} />
          <h3 style={{ fontSize: 18, fontWeight: 700, color: '#0B1D3A', marginBottom: 8 }}>No quotes yet</h3>
          <p style={{ color: '#9AA3B5', fontSize: 14 }}>
            Quotes from suppliers will appear here once they respond to your RFQs.
            <br />Make sure your RFQs are published (not DRAFT).
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: 14 }}>
          {quotes.map((q: any) => {
            const st = STATUS_CFG[q.status] ?? STATUS_CFG.PENDING;
            const isPending = q.status === 'PENDING' || q.status === 'VIEWED';
            return (
              <div key={q.id} style={{ background: '#fff', borderRadius: 12, border: `1px solid ${q.status === 'ACCEPTED' ? '#10B981' : '#EEF1F6'}`, overflow: 'hidden', boxShadow: '0 1px 4px rgba(11,29,58,.06)' }}>
                {/* Card header */}
                <div style={{ padding: '14px 18px', borderBottom: '1px solid #F8F9FC', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 700, color: '#0B1D3A', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {q.manufacturer?.companyName || 'Supplier'}
                    </p>
                    <p style={{ fontSize: 11, color: '#9AA3B5' }}>
                      {q.enquiry?.enquiryNumber ? `#${q.enquiry.enquiryNumber}` : ''} · {q.manufacturer?.location}
                    </p>
                    <p style={{ fontSize: 11, color: '#9AA3B5', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {q.enquiry?.requirement}
                    </p>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: st.color, background: st.bg, padding: '3px 10px', borderRadius: 20, flexShrink: 0 }}>
                    {st.label}
                  </span>
                </div>

                {/* Quote amount */}
                <div style={{ padding: '16px 18px', borderBottom: '1px solid #F8F9FC' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 10 }}>
                    <span style={{ fontSize: 28, fontWeight: 900, color: '#0B1D3A' }}>₹{q.amount?.toLocaleString()}</span>
                    <span style={{ fontSize: 13, color: '#9AA3B5' }}>total</span>
                  </div>
                  <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#5A6680' }}>
                    {q.deliveryDays && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={11} /> {q.deliveryDays} days delivery
                      </span>
                    )}
                    {q.validUntil && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        Valid until {new Date(q.validUntil).toLocaleDateString('en-IN')}
                      </span>
                    )}
                  </div>
                  {q.description && (
                    <p style={{ fontSize: 12, color: '#9AA3B5', marginTop: 8, lineHeight: 1.5 }}>{q.description}</p>
                  )}
                </div>

                {/* Supplier info */}
                <div style={{ padding: '10px 18px', borderBottom: '1px solid #F8F9FC', display: 'flex', gap: 12, fontSize: 12, color: '#5A6680' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Star size={11} style={{ color: '#F5A623', fill: '#F5A623' }} />
                    {q.manufacturer?.rating?.toFixed(1) || '—'}
                  </span>
                  {q.manufacturer?.hasTrustSeal && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#10B981', fontWeight: 600 }}>
                      <Shield size={11} /> TrustSeal
                    </span>
                  )}
                  {q.manufacturer?.gstNumber && (
                    <span style={{ color: '#10B981', fontWeight: 600 }}>✓ GST Verified</span>
                  )}
                </div>

                {/* Actions */}
                <div style={{ padding: '12px 18px', display: 'flex', gap: 8 }}>
                  {isPending && (
                    <>
                      <button onClick={() => accept.mutate(q.id)}
                        disabled={accept.isPending}
                        style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '9px', borderRadius: 8, background: '#ECFDF5', border: '1.5px solid #10B981', color: '#059669', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .15s' }}>
                        <CheckCircle2 size={13} /> Accept
                      </button>
                      <button onClick={() => reject.mutate(q.id)}
                        disabled={reject.isPending}
                        style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '9px', borderRadius: 8, background: '#FEF2F2', border: '1.5px solid #FECACA', color: '#DC2626', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .15s' }}>
                        <XCircle size={13} /> Reject
                      </button>
                    </>
                  )}
                  <button onClick={() => startChat(q)}
                    style={{ flex: isPending ? 'none' : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '9px 14px', borderRadius: 8, background: '#EFF6FF', border: '1.5px solid #BFDBFE', color: '#3B82F6', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .15s' }}>
                    <MessageSquare size={13} /> Chat
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
      </BuyerLayout>
  );

}
