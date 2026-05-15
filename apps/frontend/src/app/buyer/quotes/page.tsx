'use client';
import { BuyerLayout } from '@/components/layout/BuyerLayout';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { quotesApi, enquiriesApi, messagesApi } from '@/lib/api';
import { useAuth } from '@/store/auth';
import { useToast } from '@/components/ui/Toast';
import { useRouter } from 'next/navigation';
import { Star, CheckCircle2, XCircle, MessageSquare, IndianRupee, Clock, Filter, Shield, MapPin, FileText } from 'lucide-react';

const NAV_BG = '#0B1D3A';
const ACCENT = '#F5A623';
const BORDER = '#EEF1F6';
const SURFACE = '#FFFFFF';
const MUTED = '#9AA3B5';
const TEXT = '#0B1D3A';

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
      await messagesApi.createConversation({
        participantIds: [user?.id, q.manufacturer?.userId].filter(Boolean),
        title: q.enquiry?.requirement,
        enquiryId: q.enquiryId,
        quoteId: q.id,
        enquiryNumber: q.enquiry?.enquiryNumber,
        firstMessage: `I would like to discuss the quotation for ${q.enquiry?.requirement}.`
      });
      router.push('/buyer/messages');
    } catch {
      toast('Could not initialize negotiation', 'error');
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
          <div key={s.label} style={{ background: '#fff', borderRadius: 0, padding: '16px 18px', border: '1px solid #EEF1F6' }}>
            <p style={{ fontSize: 26, fontWeight: 800, color: s.color, marginBottom: 2 }}>{s.value}</p>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#9AA3B5' }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <select value={enquiryFilter} onChange={e => setEnquiryFilter(e.target.value)}
          style={{ border: '1.5px solid #EEF1F6', borderRadius: 0, padding: '9px 12px', fontSize: 13, color: '#0B1D3A', fontFamily: 'inherit', outline: 'none', background: '#fff', minWidth: 200 }}
          onFocus={e => e.target.style.borderColor = '#F5A623'}
          onBlur={e => e.target.style.borderColor = '#EEF1F6'}>
          <option value="">All Enquiries</option>
          {enquiries.map((e: any) => (
            <option key={e.id} value={e.id}>#{e.enquiryNumber} — {e.requirement?.slice(0, 35)}</option>
          ))}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          style={{ border: '1.5px solid #EEF1F6', borderRadius: 0, padding: '9px 12px', fontSize: 13, color: '#0B1D3A', fontFamily: 'inherit', outline: 'none', background: '#fff' }}
          onFocus={e => e.target.style.borderColor = '#F5A623'}
          onBlur={e => e.target.style.borderColor = '#EEF1F6'}>
          <option value="">All Statuses</option>
          {Object.entries(STATUS_CFG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        {(enquiryFilter || statusFilter) && (
          <button onClick={() => { setEnquiryFilter(''); setStatusFilter(''); }}
            style={{ border: '1.5px solid #EEF1F6', borderRadius: 0, padding: '9px 14px', fontSize: 13, color: '#9AA3B5', background: '#fff', cursor: 'pointer', fontFamily: 'inherit' }}>
            Clear Filters ×
          </button>
        )}
      </div>

      {/* View Switcher or Comparison Mode */}
      {enquiryFilter && (
        <div style={{ background: '#F8F9FC', padding: '16px 20px', border: '1px solid #EEF1F6', marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p style={{ fontSize: 13, fontWeight: 900, color: '#0B1D3A' }}>Comparing Quotes for Enquiry #{enquiries.find(e => e.id === enquiryFilter)?.enquiryNumber}</p>
            <p style={{ fontSize: 11, color: '#9AA3B5', fontWeight: 600 }}>Tip: Review delivery days and trust signals side-by-side.</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 900, color: '#0B1D3A', background: '#fff', padding: '6px 12px', border: '1px solid #EEF1F6' }}>
              {quotes.length} Quotes Found
            </span>
          </div>
        </div>
      )}

      {/* Quote grid with comparison highlights */}
      {isLoading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
          {Array(4).fill(0).map((_, i) => (
            <div key={i} style={{ background: '#fff', borderRadius: 0, border: '1px solid #EEF1F6', padding: 20 }}>
              <div style={{ height: 16, background: '#F0F2F5', borderRadius: 0, width: '60%', marginBottom: 8 }} />
              <div style={{ height: 12, background: '#F0F2F5', borderRadius: 0, width: '40%' }} />
            </div>
          ))}
        </div>
      ) : quotes.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 80, background: '#fff', borderRadius: 0, border: '1px solid #EEF1F6' }}>
          <IndianRupee size={48} style={{ margin: '0 auto 16px', color: '#D8DDE8' }} />
          <h3 style={{ fontSize: 18, fontWeight: 700, color: '#0B1D3A', marginBottom: 8 }}>No quotes yet</h3>
          <p style={{ color: '#9AA3B5', fontSize: 14 }}>
            Quotes from suppliers will appear here once they respond to your RFQs.
            <br />Make sure your RFQs are published (not DRAFT).
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: enquiryFilter ? '1fr' : 'repeat(auto-fill, minmax(380px, 1fr))', gap: 20 }}>
          {quotes.map((q: any) => {
            const st = STATUS_CFG[q.status] ?? STATUS_CFG.PENDING;
            const isPending = q.status === 'PENDING' || q.status === 'VIEWED';
            const bestPrice = enquiryFilter && Math.min(...quotes.map(qu => qu.amount)) === q.amount;
            const fastestDelivery = enquiryFilter && Math.min(...quotes.filter(qu => qu.deliveryDays).map(qu => qu.deliveryDays)) === q.deliveryDays;

            return (
              <div key={q.id} style={{ 
                background: '#fff', borderRadius: 0, 
                border: `1.5px solid ${q.status === 'ACCEPTED' ? '#10B981' : (bestPrice ? ACCENT : '#EEF1F6')}`, 
                overflow: 'hidden', boxShadow: '0 4px 12px rgba(11,29,58,.04)',
                position: 'relative'
              }}>
                {bestPrice && enquiryFilter && (
                  <div style={{ position: 'absolute', top: 0, right: 0, background: ACCENT, color: '#0B1D3A', fontSize: 9, fontWeight: 900, padding: '4px 10px', textTransform: 'uppercase' }}>
                    Lowest Bid
                  </div>
                )}

                {/* Card header */}
                <div style={{ padding: '20px 24px', borderBottom: '1px solid #F8F9FC', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <p style={{ fontSize: 15, fontWeight: 900, color: '#0B1D3A', margin: 0 }}>
                        {q.manufacturer?.companyName || 'Supplier'}
                      </p>
                      {q.manufacturer?.hasTrustSeal && <Shield size={14} color="#10B981" />}
                    </div>
                    <p style={{ fontSize: 11, color: '#9AA3B5', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <MapPin size={10} /> {q.manufacturer?.location}
                    </p>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 900, color: st.color, background: st.bg, padding: '4px 12px', border: `1px solid ${st.color}20` }}>
                    {st.label.toUpperCase()}
                  </span>
                </div>

                {/* Body */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 0 }}>
                  <div style={{ padding: '24px', borderRight: '1px solid #F8F9FC' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 12 }}>
                      <span style={{ fontSize: 32, fontWeight: 900, color: '#0B1D3A' }}>₹{q.amount?.toLocaleString()}</span>
                      <span style={{ fontSize: 12, color: MUTED, fontWeight: 700 }}>EXW</span>
                    </div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                         <Clock size={14} color={fastestDelivery ? '#10B981' : MUTED} />
                         <span style={{ fontSize: 13, fontWeight: 700, color: fastestDelivery ? '#10B981' : TEXT }}>
                           {q.deliveryDays || '—'} Days Lead Time
                         </span>
                         {fastestDelivery && enquiryFilter && <span style={{ fontSize: 9, fontWeight: 900, color: '#10B981', background: '#ECFDF5', padding: '2px 6px' }}>FASTEST</span>}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                         <FileText size={14} color={MUTED} />
                         <span style={{ fontSize: 12, color: MUTED, fontWeight: 600 }}>{q.validUntil ? `Valid until ${new Date(q.validUntil).toLocaleDateString()}` : 'Validity not specified'}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ padding: '24px', background: '#FAFBFC' }}>
                    <p style={{ fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', marginBottom: 12 }}>Manufacturer Vetting</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span style={{ fontSize: 11, color: MUTED, fontWeight: 700 }}>Rating</span>
                        <span style={{ fontSize: 11, fontWeight: 900, color: '#0B1D3A' }}>{q.manufacturer?.rating?.toFixed(1) || 'N/A'}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span style={{ fontSize: 11, color: MUTED, fontWeight: 700 }}>Orders</span>
                        <span style={{ fontSize: 11, fontWeight: 900, color: '#0B1D3A' }}>{q.manufacturer?.totalOrders || 0}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: 11, color: MUTED, fontWeight: 700 }}>GST</span>
                        <span style={{ fontSize: 10, fontWeight: 900, color: q.manufacturer?.gstNumber ? '#10B981' : '#F87171' }}>{q.manufacturer?.gstNumber ? 'VERIFIED' : 'PENDING'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Remarks */}
                {q.description && (
                  <div style={{ padding: '16px 24px', background: '#fff', borderTop: '1px solid #F8F9FC' }}>
                    <p style={{ fontSize: 11, fontWeight: 900, color: MUTED, textTransform: 'uppercase', marginBottom: 8 }}>Supplier Remarks</p>
                    <p style={{ fontSize: 12, color: TEXT, lineHeight: 1.6, fontWeight: 600 }}>"{q.description}"</p>
                  </div>
                )}

                {/* Actions */}
                <div style={{ padding: '16px 24px', background: '#fff', borderTop: '1px solid #EEF1F6', display: 'flex', gap: 12 }}>
                  {isPending && (
                    <button 
                      onClick={() => accept.mutate(q.id)}
                      disabled={accept.isPending}
                      style={{ 
                        flex: 1.5, background: '#10B981', color: '#fff', border: 'none', padding: '12px',
                        fontSize: 11, fontWeight: 900, cursor: 'pointer', textTransform: 'uppercase',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
                      }}
                    >
                      <CheckCircle2 size={16} /> Accept & Start Order
                    </button>
                  )}
                  <button 
                    onClick={() => startChat(q)}
                    style={{ 
                      flex: 1, background: '#0B1D3A', color: ACCENT, border: 'none', padding: '12px',
                      fontSize: 11, fontWeight: 900, cursor: 'pointer', textTransform: 'uppercase',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
                    }}
                  >
                    <MessageSquare size={16} /> Negotiate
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
