'use client';
import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supplierApi, categoriesApi } from '@/lib/api';
import { 
  Save, Building2, MapPin, Phone, Mail, Award, 
  ShieldCheck, Info, Globe, Users, Calendar, 
  TrendingUp, Star, Briefcase, CheckCircle2, Package
} from 'lucide-react';
import { BrandedLoader } from '@/components/ui/BrandedLoader';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

/* ─── Design Tokens ─────────────────────────────────────────────────── */
const NAV_BG   = '#0B1D3A';
const ACCENT   = '#F5A623'; // Amber
const CYAN     = '#00BCD4';
const BORDER   = '#EEF1F6';
const SURFACE  = '#fff';
const MUTED    = '#9AA3B5';
const TEXT     = '#0B1D3A';

export default function SupplierProfile() {
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState<any>({});
  const qc = useQueryClient();

  const { data: dashData, isLoading } = useQuery({ 
    queryKey: ['supplier-dashboard'], 
    queryFn: () => supplierApi.dashboard(),
    retry: 1
  });
  
  const { data: categories = [] } = useQuery({ 
    queryKey: ['all-categories'], 
    queryFn: () => categoriesApi.getAll() 
  });
  
  const mfg = dashData?.manufacturer || {};

  // Sync form when dashboard data arrives
  useEffect(() => {
    if (mfg?.id && !form.id) {
      setForm(mfg);
    }
  }, [mfg, form.id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await supplierApi.updateProfile(form);
      qc.invalidateQueries({ queryKey: ['supplier-dashboard'] });
      setMsg('Profile saved successfully!');
      setTimeout(() => setMsg(''), 3000);
    } catch { 
      setMsg('Failed to save.'); 
    } finally { 
      setSaving(false); 
    }
  };

  if (isLoading) return <BrandedLoader message="FETCHING INDUSTRIAL IDENTITY..." />;
  if (!mfg?.id) return <div style={{ padding:80, textAlign:'center', color: MUTED }}>No profile data found.</div>;

  const isApproved = mfg.status === 'APPROVED';

  return (
    <div style={{ padding: '32px 24px' }}>
      <style>{`
        .prof-inp {
          width: 100%;
          padding: 12px 16px;
          border: 1px solid ${BORDER};
          background: #F8F9FC;
          font-family: inherit;
          font-size: 14px;
          font-weight: 700;
          color: ${NAV_BG};
          transition: all 0.2s;
        }
        .prof-inp:focus {
          outline: none;
          border-color: ${ACCENT};
          background: #fff;
          box-shadow: 0 0 0 4px ${ACCENT}10;
        }
      `}</style>

      <div style={{ padding: '32px 24px' }}>
        <Breadcrumbs items={[{ label: 'Profile', href: '/supplier/profile' }]} customRoot={{ label: 'Supplier', href: '/supplier/dashboard' }} />
        
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom:32 }}>
          <div>
            <h1 style={{ fontSize:32, fontWeight:900, color: NAV_BG, marginBottom:8 }}>Enterprise Identity</h1>
            <p style={{ color: MUTED, fontSize:15 }}>Your profile determines which enquiries you get matched to. Maintain high accuracy for better leads.</p>
          </div>
          <button 
            onClick={handleSave} 
            disabled={saving} 
            className="btn" 
            style={{ 
              background: NAV_BG, color:'#fff', border:'none', 
              padding: '12px 24px', fontWeight: 800,
              display: 'flex', alignItems: 'center', gap: 10
            }}
          >
            <Save size={18} /> {saving ? 'Saving...' : 'Sync Profile'}
          </button>
        </div>

        {msg && (
          <div style={{ background:'#ECFDF5', border:`1px solid #10B981`, padding:'12px 20px', fontSize:14, fontWeight: 700, color:'#065F46', marginBottom:24, display: 'flex', alignItems: 'center', gap: 10 }}>
            <CheckCircle2 size={18} /> {msg}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 32, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
            
            {/* Status Banner */}
            <div style={{ background: isApproved ? '#ECFDF5' : '#FFF4DC', padding: 32, display:'flex', alignItems:'center', gap:24, border: `1px solid ${isApproved ? '#10B981' : ACCENT}` }}>
              <div style={{ width: 64, height: 64, background: SURFACE, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Award size={32} color={isApproved ? '#10B981' : ACCENT} />
              </div>
              <div>
                <div style={{ fontWeight:900, fontSize:18, color: NAV_BG, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status: {mfg.status}</div>
                <div style={{ fontSize:14, color: isApproved ? '#065F46' : '#92400E', marginTop:4, lineHeight: 1.5 }}>
                  {isApproved ? 'Your profile is live on the marketplace. You are currently receiving high-intent matched enquiries.' : 'Your profile is currently under review by our verification team. You will be notified once industrial access is granted.'}
                </div>
              </div>
            </div>

            {/* Basic Info */}
            <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 32 }}>
              <h2 style={{ fontSize: 14, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 32, display: 'flex', alignItems: 'center', gap: 12 }}>
                <Building2 size={18} color={ACCENT} /> Professional Credentials
              </h2>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:24 }}>
                {[
                  { key:'companyName',   label:'COMPANY NAME',        type:'text', icon: Building2 },
                  { key:'contactPerson', label:'PRIMARY CONTACT',     type:'text', icon: Briefcase },
                  { key:'email',         label:'BUSINESS EMAIL',      type:'email', icon: Mail },
                  { key:'phone',         label:'CONTACT NUMBER',       type:'tel', icon: Phone },
                  { key:'location',      label:'OPERATIONAL HUB',     type:'text', icon: MapPin },
                  { key:'gstNumber',     label:'GST IDENTIFICATION',  type:'text', icon: ShieldCheck },
                  { key:'website',       label:'OFFICIAL WEBSITE',    type:'url', icon: Globe },
                ].map(({ key, label, type, icon: Icon }) => (
                  <div key={key}>
                    <label style={{ display:'block', fontSize:11, fontWeight:800, color: MUTED, textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:8 }}>{label}</label>
                    <div style={{ position: 'relative' }}>
                      <Icon size={16} color={BORDER} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                      <input 
                        className="prof-inp" type={type} value={form[key]||''} 
                        onChange={e=>setForm((f:any)=>({...f,[key]:e.target.value}))} 
                        style={{ paddingLeft: 40 }}
                      />
                    </div>
                  </div>
                ))}
                <div>
                  <label style={{ display:'block', fontSize:11, fontWeight:800, color: MUTED, textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:8 }}>YEAR ESTABLISHED</label>
                  <div style={{ position: 'relative' }}>
                    <Calendar size={16} color={BORDER} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                    <input 
                      className="prof-inp" type="number" min="1900" 
                      max={new Date().getFullYear()} value={form.yearEstablished||''} 
                      onChange={e=>setForm((f:any)=>({...f,yearEstablished:parseInt(e.target.value)}))} 
                      style={{ paddingLeft: 40 }}
                    />
                  </div>
                </div>
                <div>
                  <label style={{ display:'block', fontSize:11, fontWeight:800, color: MUTED, textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:8 }}>WORKFORCE SIZE</label>
                  <div style={{ position: 'relative' }}>
                    <Users size={16} color={BORDER} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                    <select 
                      className="prof-inp" value={form.employeeCount||''} 
                      onChange={e=>setForm((f:any)=>({...f,employeeCount:e.target.value}))}
                      style={{ paddingLeft: 40 }}
                    >
                      <option value="">Select Scale</option>
                      {['1-10','11-50','51-200','201-500','500+'].map(v=><option key={v}>{v}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              <div style={{ marginTop: 24 }}>
                <label style={{ display:'block', fontSize:11, fontWeight:800, color: MUTED, textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:8 }}>MANUFACTURING PHILOSOPHY & DESCRIPTION</label>
                <textarea 
                  className="prof-inp" style={{ minHeight: 120 }} 
                  rows={4} value={form.description||''} 
                  onChange={e=>setForm((f:any)=>({...f,description:e.target.value}))} 
                  placeholder="Detail your industrial specializations, quality controls, and material expertise..." 
                />
              </div>
            </div>
          </div>

          {/* Stats Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ background: NAV_BG, padding: 32 }}>
              <h3 style={{ fontSize:14, fontWeight:900, color: SURFACE, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
                <TrendingUp size={18} color={ACCENT} /> Commercial KPIs
              </h3>
              <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
                {[
                  { label: 'Platform Rating', value: mfg.rating?.toFixed(1)||'0.0', icon: Star, color: ACCENT },
                  { label: 'Total Fulfillments', value: mfg.totalOrders||'0', icon: Package, color: CYAN },
                  { label: 'Industrial Seal', value: mfg.hasTrustSeal ? 'VERIFIED' : 'PENDING', icon: ShieldCheck, color: mfg.hasTrustSeal ? '#10B981' : MUTED },
                ].map(({ label, value, icon: Icon, color }) => (
                  <div key={label} style={{ background:'rgba(255,255,255,.05)', padding: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                      <Icon size={14} color={color} />
                      <p style={{ fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
                    </div>
                    <p style={{ fontSize: 24, fontWeight: 900, color: SURFACE }}>{value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 32 }}>
              <h3 style={{ fontSize: 13, fontWeight: 900, color: NAV_BG, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Info size={16} color={CYAN} /> Pro Tip
              </h3>
              <p style={{ fontSize: 12, color: MUTED, lineHeight: 1.6, marginBottom: 0 }}>
                Complete profiles are 4x more likely to win high-value industrial contracts. Ensure your description highlights your unique manufacturing USP.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
