'use client';
import { useEnquiries, useQuotes } from '@/hooks/useApi';
import { 
  TrendingUp, Users, MessageSquare, ClipboardCheck, 
  ArrowRight, Clock, Star, Factory, Package, Zap,
  ChevronRight, Shield, BarChart3, Activity
} from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';

const NAV_BG   = '#0B1D3A';
const ACCENT   = '#F5A623'; // Amber
const BORDER   = '#EEF1F6';
const SURFACE  = '#fff';
const MUTED    = '#9AA3B5';

const safeFormat = (d: any, fmt: string) => { try { return d ? format(new Date(d), fmt) : '—'; } catch { return '—'; } };

export default function ManufacturerDashboard() {
  const { data: enqData } = useEnquiries({ limit: 5 });
  const { data: quotes = [] } = useQuotes({ limit: 5 });
  
  const leads = enqData?.data ?? [];
  
  return (
    <div className="space-y-8">
      {/* Tactical Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase', letterSpacing: '0.02em', margin: 0 }}>SUPPLIER COMMAND CENTER</h1>
          <p style={{ fontSize: 13, color: MUTED, fontWeight: 700, marginTop: 4 }}>OPERATIONAL OVERVIEW & MARKET DEMAND MONITOR</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="pulsing-dot" />
            <span style={{ fontSize: 10, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase', letterSpacing: '0.1em' }}>LIVE MARKET STREAM</span>
          </div>
        </div>
      </div>

      {/* KPI Monitor Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'MARKET DEMAND', value: leads.length, icon: TrendingUp, color: '#3B82F6', desc: 'NEW ENQUIRIES' },
          { label: 'ACTIVE QUOTES', value: quotes.filter(q => q.status === 'PENDING').length, icon: ClipboardCheck, color: ACCENT, desc: 'AWAITING RESPONSE' },
          { label: 'ORDERS SECURED', value: '0', icon: Factory, color: '#10B981', desc: 'TOTAL COMPLETED' },
          { label: 'SERVICE RATING', value: '4.8', icon: Star, color: '#8B5CF6', desc: 'PARTNER SCORE' },
        ].map(s => (
          <div key={s.label} className="stat-monitor">
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div style={{ width: 32, height: 32, background: `${s.color}10`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <s.icon size={16} color={s.color} />
                </div>
                <div style={{ fontSize: 10, fontWeight: 900, color: s.color, background: `${s.color}10`, padding: '2px 6px' }}>
                  {s.desc}
                </div>
             </div>
             <div className="stat-monitor-val">{s.value}</div>
             <div className="stat-monitor-lbl">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Marketplace Registry */}
        <div className="lg:col-span-7">
          <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyBetween: 'space-between', marginBottom: 24 }}>
              <div>
                <h2 style={{ fontSize: 16, fontWeight: 900, color: NAV_BG, margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>NEW OPPORTUNITIES</h2>
                <p style={{ fontSize: 11, color: MUTED, fontWeight: 700, marginTop: 4 }}>REAL-TIME BUYER REQUIREMENTS</p>
              </div>
              <Link href="/manufacturer/leads" style={{ fontSize: 11, fontWeight: 900, color: ACCENT, textDecoration: 'none', marginLeft: 'auto' }}>
                OPEN REGISTRY →
              </Link>
            </div>

            <div className="space-y-4">
              {leads.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '64px 0', background: '#F8F9FC', border: `1px dashed ${BORDER}` }}>
                  <Package size={40} color={BORDER} style={{ marginBottom: 16 }} />
                  <p style={{ fontSize: 13, fontWeight: 700, color: MUTED }}>NO COMPATIBLE DEMAND DETECTED</p>
                </div>
              ) : leads.map((lead: any) => (
                <Link key={lead.id} href={`/manufacturer/leads/${lead.id}`} style={{ textDecoration: 'none' }}>
                  <div className="tactical-border-accent" style={{ background: SURFACE, padding: '20px', transition: 'all 0.2s' }} className="hover:bg-[#F8F9FC]">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                       <span style={{ fontSize: 10, fontWeight: 900, color: ACCENT, background: `${ACCENT}15`, padding: '4px 10px', textTransform: 'uppercase' }}>
                         {lead.category?.name}
                       </span>
                       <span style={{ fontSize: 10, fontWeight: 800, color: MUTED, fontFamily: 'monospace' }}>#{lead.enquiryNumber}</span>
                    </div>
                    <h3 style={{ fontSize: 15, fontWeight: 800, color: NAV_BG, margin: '0 0 12px 0' }}>{lead.requirement}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Package size={14} color={MUTED} />
                        <span style={{ fontSize: 12, fontWeight: 700, color: NAV_BG }}>{lead.quantity} UNITS</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Clock size={14} color={MUTED} />
                        <span style={{ fontSize: 12, fontWeight: 700, color: NAV_BG }}>{safeFormat(lead.createdAt, 'MMM d, HH:mm')}</span>
                      </div>
                      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4, color: ACCENT, fontSize: 11, fontWeight: 900 }}>
                        VIEW SPEC <ChevronRight size={14} />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Quotes Monitor */}
        <div className="lg:col-span-5">
          <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyBetween: 'space-between', marginBottom: 24 }}>
              <div>
                <h2 style={{ fontSize: 16, fontWeight: 900, color: NAV_BG, margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>ACTIVE QUOTATIONS</h2>
                <p style={{ fontSize: 11, color: MUTED, fontWeight: 700, marginTop: 4 }}>NEGOTIATION PIPELINE</p>
              </div>
              <Link href="/manufacturer/quotes" style={{ fontSize: 11, fontWeight: 900, color: ACCENT, textDecoration: 'none', marginLeft: 'auto' }}>
                MANAGEMENT →
              </Link>
            </div>

            <div className="space-y-3">
              {quotes.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '64px 0', background: '#F8F9FC', border: `1px dashed ${BORDER}` }}>
                  <ClipboardCheck size={40} color={BORDER} style={{ marginBottom: 16 }} />
                  <p style={{ fontSize: 13, fontWeight: 700, color: MUTED }}>NO ACTIVE QUOTES IN PIPELINE</p>
                </div>
              ) : quotes.map((q: any) => (
                <div key={q.id} className="tactical-border" style={{ padding: '20px', background: '#F8F9FC' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <p style={{ fontSize: 13, fontWeight: 900, color: NAV_BG, margin: 0 }}>{q.enquiry?.requirement.substring(0, 35)}...</p>
                    <span className={`badge ${q.status === 'ACCEPTED' ? 'badge-approved' : 'badge-pending'}`} style={{ textTransform: 'uppercase' }}>{q.status}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 16, fontWeight: 900, color: ACCENT }}>₹{q.amount.toLocaleString('en-IN')}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: MUTED, fontSize: 11, fontWeight: 700 }}>
                      <Activity size={12} /> {q.deliveryDays} DAYS LEAD TIME
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 32, padding: '24px', background: NAV_BG, color: SURFACE, position: 'relative', overflow: 'hidden' }}>
               <BarChart3 size={40} style={{ position: 'absolute', right: -10, bottom: -10, opacity: 0.1 }} />
               <p style={{ fontSize: 10, fontWeight: 900, color: ACCENT, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>QUOTATION ANALYTICS</p>
               <h3 style={{ fontSize: 18, fontWeight: 900, margin: 0 }}>STRENGTHEN PROFILE</h3>
               <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 8, lineHeight: 1.5 }}>
                 Optimized profiles see 40% higher quote conversion rates.
               </p>
               <Link href="/manufacturer/profile" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 16, color: ACCENT, fontSize: 11, fontWeight: 900, textDecoration: 'none' }}>
                  UPDATE CAPABILITIES <ArrowRight size={14} />
               </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
