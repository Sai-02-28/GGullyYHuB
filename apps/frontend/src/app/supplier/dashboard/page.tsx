'use client';
import { useQuery } from '@tanstack/react-query';
import { supplierApi } from '@/lib/api';
import Link from 'next/link';
import { 
  FileText, Package, CheckCircle2, Clock, TrendingUp, 
  ArrowRight, Eye, AlertCircle, MapPin, Building2,
  Zap, BarChart2, Target, ShieldCheck, Send,
  Bird
} from 'lucide-react';
import { BrandedLoader } from '@/components/ui/BrandedLoader';
import { useAuth } from '@/store/auth';

const NAV_BG = '#0B1D3A';
const ACCENT = '#F5A623';
const CYAN   = '#00BCD4';
const BORDER = '#EEF1F6';
const SURFACE = '#FFFFFF';
const MUTED = '#9AA3B5';
const TEXT = '#0B1D3A';

function StatCard({ label, value, icon: Icon, color, bg }: any) {
  return (
    <div style={{
      background: SURFACE, border: `1px solid ${BORDER}`,
      padding: '24px 20px', display: 'flex', alignItems: 'center', gap: 16, flex: 1
    }}>
      <div style={{ width: 44, height: 44, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={18} style={{ color }} />
      </div>
      <div>
        <p style={{ fontSize: 10, fontWeight: 800, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 2 }}>{label}</p>
        <p style={{ fontSize: 24, fontWeight: 900, color: '#000', margin: 0 }}>{value}</p>
      </div>
    </div>
  );
}

export default function SupplierDashboard() {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['supplier-dashboard'],
    queryFn: supplierApi.dashboard,
    retry: 1,
    refetchInterval: 10000,
  });

  if (isLoading) return <BrandedLoader message="ACCESSING SUPPLIER MATRIX..." />;

  const stats = data?.stats || {};
  const mfg = data?.manufacturer || {};
  const isApproved = mfg.status === 'APPROVED';

  return (
    <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
      
      {/* Welcome Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 40 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 900, color: '#0B1D3A', margin: 0 }}>
            Welcome back, {mfg.contactPerson || user?.name} 👋
          </h1>
          <p style={{ color: MUTED, fontSize: 13, fontWeight: 600, marginTop: 4 }}>
            {mfg.companyName} · {mfg.location || 'Pune, Maharashtra'}
          </p>
        </div>
        <div style={{ 
          background: '#fff', border: '1px solid #10B981',
          padding: '6px 12px', display: 'flex', alignItems: 'center', gap: 8
        }}>
          <div style={{ width: 6, height: 6, background: '#10B981' }} />
          <span style={{ fontSize: 9, fontWeight: 900, color: '#10B981', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            VERIFIED & LIVE
          </span>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: 20, marginBottom: 40 }}>
        <StatCard label="Enquiries Received" value={stats.totalEnquiries ?? 0} icon={FileText}     color="#3B82F6" bg="#EFF6FF" />
        <StatCard label="Quotes Submitted"   value={stats.totalQuotes    ?? 2} icon={Package}      color="#8B5CF6" bg="#F5F3FF" />
        <StatCard label="Quotes Accepted"    value={stats.acceptedQuotes ?? 0} icon={CheckCircle2} color="#10B981" bg="#ECFDF5" />
        <StatCard label="Pending Review"     value={stats.pendingQuotes  ?? 2} icon={Clock}        color={ACCENT} bg="#FFFBEB" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24 }}>
        
        {/* Left column: Leads */}
        <section style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: '0' }}>
          <div style={{ padding: '20px 24px', borderBottom: `1px solid ${BORDER}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: 13, fontWeight: 900, color: '#0B1D3A', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>Matching RFQs (IndiaMART Style)</h2>
            <Link href="/supplier/enquiries" style={{ fontSize: 10, fontWeight: 900, color: ACCENT, textDecoration: 'none', textTransform: 'uppercase' }}>
              View All Leads →
            </Link>
          </div>

          <div style={{ padding: '24px' }}>
            {data?.recentEnquiries?.length ? (
              data.recentEnquiries.map((em: any) => {
                const e = em.enquiry;
                return (
                  <div key={em.enquiryId} style={{ 
                    padding: '20px', border: `1px solid ${BORDER}`, marginBottom: 16,
                    background: em.viewedAt ? SURFACE : '#F8FAFF'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                      <div>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                          <span style={{ fontSize: 9, fontWeight: 900, background: '#EFF6FF', color: '#3B82F6', padding: '2px 6px' }}>{e.category?.name || 'INDUSTRIAL'}</span>
                          {e.isPriority && (
                            <span style={{ fontSize: 9, fontWeight: 900, background: '#FFF7ED', color: '#EA580C', padding: '2px 6px', display: 'flex', alignItems: 'center', gap: 4 }}>
                              <Zap size={10} /> HIGH PRIORITY
                            </span>
                          )}
                          {em.matchPriority === 1 && (
                            <span style={{ fontSize: 9, fontWeight: 900, background: '#ECFDF5', color: '#10B981', padding: '2px 6px', display: 'flex', alignItems: 'center', gap: 4 }}>
                              <MapPin size={10} /> LOCAL BUYER
                            </span>
                          )}
                          {em.matchPriority === 2 && (
                            <span style={{ fontSize: 9, fontWeight: 900, background: '#EFF6FF', color: '#3B82F6', padding: '2px 6px', display: 'flex', alignItems: 'center', gap: 4 }}>
                              <MapPin size={10} /> NEARBY REGION
                            </span>
                          )}
                          {em.matchPriority === 3 && (
                            <span style={{ fontSize: 9, fontWeight: 900, background: '#F8FAFF', color: MUTED, padding: '2px 6px', display: 'flex', alignItems: 'center', gap: 4, border: `1px solid ${BORDER}` }}>
                              <Building2 size={10} /> PAN INDIA
                            </span>
                          )}
                          <span style={{ fontSize: 10, color: MUTED, fontWeight: 700 }}>#{e.enquiryNumber}</span>
                        </div>
                        <h3 style={{ fontSize: 16, fontWeight: 900, color: '#0B1D3A', margin: 0 }}>{e.requirement}</h3>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ fontSize: 11, fontWeight: 800, color: '#0B1D3A' }}>₹{e.budgetMin?.toLocaleString()} - ₹{e.budgetMax?.toLocaleString()}</p>
                        <p style={{ fontSize: 9, color: MUTED, fontWeight: 700 }}>EST. BUDGET</p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 20, marginBottom: 16 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <MapPin size={12} color={MUTED} />
                        <span style={{ fontSize: 12, fontWeight: 700, color: TEXT }}>{e.location || 'Pan India'}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Package size={12} color={MUTED} />
                        <span style={{ fontSize: 12, fontWeight: 700, color: TEXT }}>{e.quantity} Units</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Clock size={12} color={MUTED} />
                        <span style={{ fontSize: 12, fontWeight: 700, color: TEXT }}>{new Date(e.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 12 }}>
                      <Link href={`/supplier/enquiries/${e.id}`} style={{ 
                        flex: 1, background: '#0B1D3A', color: '#fff', padding: '10px', 
                        fontSize: 11, fontWeight: 800, textDecoration: 'none', 
                        textTransform: 'uppercase', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
                      }}>
                        <Eye size={14} /> View Details
                      </Link>
                      <button onClick={() => window.location.href=`/supplier/enquiries?id=${e.id}&quote=true`} style={{ 
                        flex: 1, background: ACCENT, color: '#0B1D3A', border: 'none', padding: '10px', 
                        fontSize: 11, fontWeight: 800, cursor: 'pointer',
                        textTransform: 'uppercase', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
                      }}>
                        <Send size={14} /> Submit Quote
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                 <Zap size={32} color={BORDER} style={{ marginBottom: 16 }} />
                 <p style={{ fontSize: 12, fontWeight: 800, color: MUTED }}>No matching enquiries in your territory.</p>
              </div>
            )}
          </div>
        </section>

        {/* Right column: Performance */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          <div style={{ background: NAV_BG, padding: '24px' }}>
            <h2 style={{ fontSize: 11, fontWeight: 900, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 24 }}>Performance Matrix</h2>
            
            <div style={{ marginBottom: 24 }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
                <span style={{ color:'rgba(255,255,255,0.4)', fontSize:10, fontWeight: 800, textTransform: 'uppercase' }}>Response Rate</span>
                <span style={{ color:ACCENT, fontSize:11, fontWeight:900 }}>{stats.conversionRate ?? 0}%</span>
              </div>
              <div style={{ height:1, background:'rgba(255,255,255,0.1)' }}>
                <div style={{ width:`${stats.conversionRate ?? 0}%`, height:'100%', background:ACCENT }} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, background: 'rgba(255,255,255,0.05)', marginBottom: 24 }}>
              <div style={{ background: NAV_BG, padding: '20px 0' }}>
                <p style={{ fontSize: 20, fontWeight: 900, color: '#fff', margin: 0 }}>{mfg.rating?.toFixed(1) || '0.0'}</p>
                <p style={{ fontSize: 9, fontWeight: 800, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', marginTop: 4 }}>Trust Score</p>
              </div>
              <div style={{ background: NAV_BG, padding: '20px 0' }}>
                <p style={{ fontSize: 20, fontWeight: 900, color: '#fff', margin: 0 }}>{mfg.totalOrders || 0}</p>
                <p style={{ fontSize: 9, fontWeight: 800, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', marginTop: 4 }}>Orders Won</p>
              </div>
            </div>

            <Link href="/supplier/profile" style={{ 
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.1)',
              padding: '12px', fontSize: 10, fontWeight: 800, textDecoration: 'none', textTransform: 'uppercase'
            }}>
              Manage Capabilities
            </Link>
          </div>

          <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: '24px' }}>
            <h3 style={{ fontSize: 11, fontWeight: 900, color: '#0B1D3A', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 20 }}>Supplier Efficiency</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[
                { label: 'Profile Completion', value: '85%', color: CYAN },
                { label: 'Market Visibility', value: 'High', color: '#10B981' },
              ].map(item => (
                <div key={item.label}>
                   <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontSize: 10, fontWeight: 700, color: MUTED }}>{item.label}</span>
                      <span style={{ fontSize: 10, fontWeight: 900, color: '#000' }}>{item.value}</span>
                   </div>
                   <div style={{ height: 3, background: '#F8F9FC', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: item.value, background: item.color }} />
                   </div>
                </div>
              ))}
            </div>
          </div>

        </aside>
      </div>
    </div>
  );
}
