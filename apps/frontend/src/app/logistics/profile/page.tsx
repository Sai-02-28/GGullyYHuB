'use client';
import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { logisticsApi } from '@/lib/api';
import { useToast } from '@/components/ui/Toast';
import { 
  Save, Truck, MapPin, Upload, FileText, 
  ShieldCheck, Info, CheckCircle2, Building2, 
  Settings, Award, Briefcase, Phone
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

const DOCS = [
  { id: 'gst',     label: 'GST Certificate',     status: 'Verified' },
  { id: 'pan',     label: 'PAN Card',             status: 'Verified' },
  { id: 'vehicle', label: 'Vehicle List (Excel)', status: 'Review Required' },
];

export default function LogisticsProfilePage() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<any>({
    companyName: '', contactPerson: '', location: '', gstNumber: '',
    phone: '', vehicleTypeIds: [], serviceAreaIds: [], vehicleCapacityIds: [],
    yearsInBusiness: '', fleetSize: '', operatingModel: '', transportModes: [],
    companyDescription: '', trackingEnabled: false, insuranceSupported: false, operatesPanIndia: false,
  });

  const [areas, setAreas] = useState<any[]>([]);
  const [vTypes, setVTypes] = useState<any[]>([]);
  const [capacities, setCapacities] = useState<any[]>([]);

  useEffect(() => {
    logisticsApi.getServiceAreas().then(setAreas).catch(() => {});
    logisticsApi.getVehicleTypes().then(setVTypes).catch(() => {});
    logisticsApi.getVehicleCapacities().then(setCapacities).catch(() => {});
  }, []);

  const { data: dashData, isLoading } = useQuery({
    queryKey: ['logistics-dashboard'],
    queryFn: () => logisticsApi.dashboard(),
    retry: 1,
  });

  const provider = dashData?.provider || {};

  useEffect(() => {
    if (provider?.id) {
      setForm({
        companyName:   provider.companyName   || '',
        contactPerson: provider.contactPerson || '',
        location:      provider.location      || '',
        gstNumber:     provider.gstNumber     || '',
        phone:         provider.phone         || '',
        vehicleTypeIds:  provider.vTypes?.map((vt: any) => vt.vehicleTypeId) || [],
        serviceAreaIds:  provider.sAreas?.map((sa: any) => sa.serviceAreaId) || [],
        vehicleCapacityIds: provider.vCapacities?.map((vc: any) => vc.vehicleCapacityId) || [],
        yearsInBusiness: provider.yearsInBusiness || '',
        fleetSize:     provider.activeVehicleCount || '',
        operatingModel: provider.operatingModel || '',
        transportModes: provider.transportModes || [],
        companyDescription: provider.companyDescription || '',
        trackingEnabled: provider.trackingEnabled || false,
        insuranceSupported: provider.insuranceSupported || false,
        operatesPanIndia: provider.operatesPanIndia || false,
      });
    }
  }, [provider?.id]);

  const toggleVType = (id: string) => {
    setForm((f: any) => ({
      ...f,
      vehicleTypeIds: f.vehicleTypeIds.includes(id)
        ? f.vehicleTypeIds.filter((v: string) => v !== id)
        : [...f.vehicleTypeIds, id],
    }));
  };

  const toggleArea = (id: string) => {
    setForm((f: any) => ({
      ...f,
      serviceAreaIds: f.serviceAreaIds.includes(id)
        ? f.serviceAreaIds.filter((v: string) => v !== id)
        : [...f.serviceAreaIds, id],
    }));
  };

  const toggleCapacity = (id: string) => {
    setForm((f: any) => ({
      ...f,
      vehicleCapacityIds: f.vehicleCapacityIds.includes(id)
        ? f.vehicleCapacityIds.filter((v: string) => v !== id)
        : [...f.vehicleCapacityIds, id],
    }));
  };

  const toggleTransportMode = (mode: string) => {
    setForm((f: any) => ({
      ...f,
      transportModes: f.transportModes.includes(mode)
        ? f.transportModes.filter((m: string) => m !== mode)
        : [...f.transportModes, mode]
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await logisticsApi.updateProfile({
        ...form,
        activeVehicleCount: parseInt(form.fleetSize) || 0,
        yearsInBusiness: parseInt(form.yearsInBusiness) || 0
      });
      qc.invalidateQueries({ queryKey: ['logistics-dashboard'] });
      toast('Profile saved successfully!', 'success');
    } catch {
      toast('Failed to save profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return <BrandedLoader message="ACCESSING PARTNER CREDENTIALS..." />;

  const isApproved = provider.status === 'APPROVED';

  return (
    <div style={{ padding: '32px 24px' }}>
      <Breadcrumbs items={[{ label: 'Profile', href: '/logistics/profile' }]} customRoot={{ label: 'Logistics', href: '/logistics/dashboard' }} />
      
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom:32 }}>
        <div>
          <h1 style={{ fontSize:32, fontWeight:900, color: NAV_BG, marginBottom:8 }}>Fleet Profile</h1>
          <p style={{ color: MUTED, fontSize:15 }}>Manage your transport capabilities, service areas, and verification status.</p>
        </div>
        <button 
          onClick={handleSave} 
          disabled={saving}
          className="btn" 
          style={{ 
            background: NAV_BG, color:'#fff', border:'none', 
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '12px 24px', fontWeight: 800
          }}
        >
          <Save size={18} /> {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 32, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
          
          {/* Readiness Tracker */}
          <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 32 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <p style={{ fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>Partner Readiness Score</p>
                <p style={{ fontSize: 24, fontWeight: 900, color: NAV_BG }}>{provider.onboardingReadinessScore || 0}% Complete</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ 
                  fontSize: 10, fontWeight: 900, 
                  background: isApproved ? '#10B98115' : `${ACCENT}15`, 
                  color: isApproved ? '#10B981' : ACCENT, 
                  padding: '4px 12px', letterSpacing: '0.05em' 
                }}>
                  {isApproved ? 'MARKETPLACE READY' : 'VERIFICATION PENDING'}
                </span>
              </div>
            </div>
            <div style={{ height: 8, background: '#F8F9FC', overflow: 'hidden' }}>
              <div style={{ width: `${provider.onboardingReadinessScore || 0}%`, height: '100%', background: CYAN, transition: 'width 0.5s ease-out' }} />
            </div>
            <div style={{ display: 'flex', gap: 24, marginTop: 20, fontSize: 12, color: MUTED }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Award size={14} /> Tier: <strong style={{ color: NAV_BG }}>{provider.onboardingReadinessLevel?.replace('_', ' ') || 'BASIC'}</strong></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Truck size={14} /> Ops: <strong style={{ color: NAV_BG }}>{provider.totalShipments || 0} Shipments</strong></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><ShieldCheck size={14} /> Quality: <strong style={{ color: NAV_BG }}>Verified</strong></div>
            </div>
          </div>

          {/* Professional Details */}
          <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 32 }}>
            <h2 style={{ fontSize: 14, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
              <Building2 size={18} color={CYAN} /> Company Information
            </h2>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:24 }}>
              {[
                { key:'companyName',   label:'COMPANY NAME',        placeholder:'Express Logistics India', icon: Building2 },
                { key:'contactPerson', label:'CONTACT PERSON',      placeholder:'Rahul Sharma', icon: Briefcase },
                { key:'location',      label:'OPERATIONAL CITY',    placeholder:'Mumbai, Maharashtra', icon: MapPin },
                { key:'yearsInBusiness', label:'YEARS IN BUSINESS', placeholder:'5', icon: Award },
                { key:'fleetSize',     label:'ACTIVE FLEET SIZE',   placeholder:'15 Vehicles', icon: Truck },
                { key:'phone',         label:'CONTACT NUMBER',       placeholder:'+91 99887 76655', icon: Phone },
                { key:'gstNumber',     label:'GST REGISTRATION',     placeholder:'29AAAAA0000A1Z5', icon: ShieldCheck },
              ].map(({ key, label, placeholder, icon: Icon }) => (
                <div key={key}>
                  <label style={{ display:'block', fontSize:11, fontWeight:800, color: MUTED, textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:8 }}>{label}</label>
                  <div style={{ position: 'relative' }}>
                    <Icon size={16} color={BORDER} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                    <input 
                      className="inp" value={form[key] || ''} 
                      onChange={e => setForm((f: any) => ({ ...f, [key]: e.target.value }))} 
                      placeholder={placeholder} 
                      style={{ paddingLeft: 40 }}
                    />
                  </div>
                </div>
              ))}
              <div>
                <label style={{ display:'block', fontSize:11, fontWeight:800, color: MUTED, textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:8 }}>OPERATING MODEL</label>
                <div style={{ position: 'relative' }}>
                  <Settings size={16} color={BORDER} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                  <select 
                    className="inp" value={form.operatingModel} 
                    onChange={e => setForm((f: any) => ({ ...f, operatingModel: e.target.value }))}
                    style={{ paddingLeft: 40 }}
                  >
                    <option value="">Select Model</option>
                    <option value="FLEET_OWNER">Fleet Owner</option>
                    <option value="TRANSPORT_COMPANY">Transport Company</option>
                    <option value="BROKER">Broker</option>
                    <option value="COURIER_PARTNER">Courier Partner</option>
                    <option value="THREE_PL">3PL Provider</option>
                  </select>
                </div>
              </div>
            </div>
            <div style={{ marginTop: 24 }}>
              <label style={{ display:'block', fontSize:11, fontWeight:800, color: MUTED, textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:8 }}>BUSINESS DESCRIPTION</label>
              <textarea 
                className="inp" style={{ minHeight: 100 }} 
                value={form.companyDescription} 
                onChange={e => setForm((f: any) => ({ ...f, companyDescription: e.target.value }))} 
                placeholder="Briefly describe your logistics services, specialization, and core values..." 
              />
            </div>
          </div>

          {/* Service Areas */}
          <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 32 }}>
            <h2 style={{ fontSize: 14, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
              <MapPin size={18} color={CYAN} /> Coverage & Service Areas
            </h2>
            <div style={{ display:'flex', flexWrap:'wrap', gap:12 }}>
              {areas.map(area => {
                const active = form.serviceAreaIds.includes(area.id);
                return (
                  <button 
                    key={area.id} type="button" onClick={() => toggleArea(area.id)}
                    style={{ 
                      padding:'10px 20px', fontSize:13, fontWeight:800, cursor:'pointer', 
                      transition:'all .15s', border: 'none',
                      background: active ? CYAN : '#F8F9FC',
                      color: active ? SURFACE : MUTED,
                    }}
                  >
                    {active && '✓ '}{area.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fleet Capabilities */}
          <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 32 }}>
            <h2 style={{ fontSize: 14, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 32, display: 'flex', alignItems: 'center', gap: 12 }}>
              <Truck size={18} color={CYAN} /> Fleet Specialization
            </h2>
            
            <div style={{ marginBottom: 32 }}>
              <label style={{ display:'block', fontSize:11, fontWeight:800, color: MUTED, textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:12 }}>VEHICLE CATEGORIES</label>
              <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                {vTypes.map(vt => {
                  const active = form.vehicleTypeIds.includes(vt.id);
                  return (
                    <button 
                      key={vt.id} type="button" onClick={() => toggleVType(vt.id)}
                      style={{ 
                        padding:'8px 16px', fontSize:12, fontWeight:700, cursor:'pointer', 
                        transition:'all .15s', border: `1px solid ${active ? CYAN : BORDER}`,
                        background: active ? `${CYAN}10` : SURFACE,
                        color: active ? CYAN : MUTED,
                      }}
                    >
                      {vt.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label style={{ display:'block', fontSize:11, fontWeight:800, color: MUTED, textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:12 }}>LOAD CAPACITY MATRIX</label>
              <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                {capacities.map(cap => {
                  const active = form.vehicleCapacityIds.includes(cap.id);
                  return (
                    <button 
                      key={cap.id} type="button" onClick={() => toggleCapacity(cap.id)}
                      style={{ 
                        padding:'8px 16px', fontSize:12, fontWeight:700, cursor:'pointer', 
                        transition:'all .15s', border: `1px solid ${active ? CYAN : BORDER}`,
                        background: active ? `${CYAN}10` : SURFACE,
                        color: active ? CYAN : MUTED,
                      }}
                    >
                      {cap.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Operations */}
          <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 32 }}>
            <h2 style={{ fontSize: 14, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
              <Settings size={18} color={CYAN} /> Logistics Operations
            </h2>

            <div style={{ marginBottom: 24 }}>
              <label style={{ display:'block', fontSize:11, fontWeight:800, color: MUTED, textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:12 }}>MODAL CAPABILITIES</label>
              <div style={{ display:'flex', flexWrap:'wrap', gap:10 }}>
                {['ROAD', 'AIR', 'RAIL', 'SEA', 'MULTI_MODAL'].map(mode => {
                  const active = form.transportModes.includes(mode);
                  return (
                    <button 
                      key={mode} type="button" onClick={() => toggleTransportMode(mode)}
                      style={{ 
                        padding:'8px 16px', fontSize:12, fontWeight:800, cursor:'pointer', 
                        transition:'all .15s', border: 'none',
                        background: active ? NAV_BG : '#F8F9FC',
                        color: active ? SURFACE : MUTED,
                      }}
                    >
                      {mode.replace('_', ' ')}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              {[
                { key:'operatesPanIndia', label:'PAN INDIA LOGISTICS SUPPORT' },
                { key:'trackingEnabled',  label:'REAL-TIME GPS TRACKING' },
                { key:'insuranceSupported', label:'TRANSIT INSURANCE COVERAGE' },
              ].map(({ key, label }) => (
                <label 
                  key={key} 
                  style={{ 
                    display:'flex', alignItems:'center', gap:12, padding:16, 
                    border:`1px solid ${form[key] ? CYAN : BORDER}`, 
                    background: form[key] ? `${CYAN}05` : SURFACE,
                    cursor: 'pointer', transition: 'all 0.2s'
                  }}
                >
                  <input 
                    type="checkbox" checked={form[key]} 
                    onChange={e => setForm((f:any) => ({ ...f, [key]: e.target.checked }))} 
                    style={{ accentColor: CYAN, width: 18, height: 18 }} 
                  />
                  <span style={{ fontSize:11, fontWeight:900, color: form[key] ? CYAN : NAV_BG, letterSpacing: '0.05em' }}>{label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Account Documents panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ background: NAV_BG, padding: 32 }}>
            <h3 style={{ fontSize:14, fontWeight:900, color: SURFACE, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
              <FileText size={18} color={ACCENT} /> Verified Docs
            </h3>
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              {DOCS.map(doc => (
                <div key={doc.id} style={{ background:'rgba(255,255,255,.05)', padding: 16, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <div>
                    <p style={{ fontSize:12, fontWeight:700, color: SURFACE }}>{doc.label}</p>
                    <p style={{ fontSize:10, fontWeight: 900, color: doc.status === 'Verified' ? '#10B981' : ACCENT, marginTop:4, textTransform: 'uppercase' }}>{doc.status}</p>
                  </div>
                  <button style={{ background:'rgba(255,255,255,.1)', border:'none', padding:'6px 12px', fontSize:11, fontWeight:800, color: SURFACE, cursor:'pointer' }}>
                    VIEW
                  </button>
                </div>
              ))}
            </div>
            <button style={{ width:'100%', marginTop:24, background: ACCENT, border:'none', padding: 14, fontSize:13, fontWeight:900, color: NAV_BG, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
              <Upload size={16} /> Update Credentials
            </button>
          </div>

          <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 32 }}>
            <h3 style={{ fontSize: 13, fontWeight: 900, color: NAV_BG, marginBottom: 12 }}>Need help?</h3>
            <p style={{ fontSize: 12, color: MUTED, lineHeight: 1.5, marginBottom: 16 }}>Our partner support team is available 24/7 to assist with verification and profile management.</p>
            <button style={{ fontSize: 11, fontWeight: 900, color: CYAN, background: 'none', border: 'none', padding: 0, cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Contact Support</button>
          </div>
        </div>
      </div>
    </div>
  );
}
