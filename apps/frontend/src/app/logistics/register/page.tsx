'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiClient } from '@/lib/api';
import { Logo } from '@/components/ui/Logo';
import { useAuth } from '@/store/auth';
import { 
  Truck, Building2, User, Mail, Phone, FileText, Lock, 
  Eye, EyeOff, ArrowRight, CheckCircle2, Shield, MapPin,
  Clock, Check, ChevronRight, Activity, Zap
} from 'lucide-react';

const NAV_BG   = '#0B1D3A';
const ACCENT   = '#F5A623'; // Amber
const CYAN     = '#00BCD4';
const BORDER   = '#EEF1F6';
const SURFACE  = '#fff';
const MUTED    = '#9AA3B5';

interface TagItem {
  id: string;
  name: string;
}

export default function LogisticsRegisterPage() {
  const router = useRouter();
  const { setAuthUser } = useAuth();
  const [step, setStep] = useState<1 | 2 | 3 | 'success'>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Master data
  const [vehicleTypes, setVehicleTypes] = useState<TagItem[]>([]);
  const [serviceAreas, setServiceAreas] = useState<TagItem[]>([]);
  const [vehicleCapacities, setVehicleCapacities] = useState<TagItem[]>([]);
  const [metadata, setMetadata] = useState<any>({ operatingModels: [], transportModes: [] });
  const [dbReadiness, setDbReadiness] = useState<any>(null);
  const [showPw, setShowPw] = useState(false);

  // Form state
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    companyName: '', contactPerson: '', phone: '', location: '', gstNumber: '',
    yearsInBusiness: 0, operatingModel: 'FLEET_OWNER',
    companyDescription: '', dispatchContactNumber: '',
    selectedVehicleTypes: [] as string[],
    selectedServiceAreas: [] as string[],
    selectedVehicleCapacities: [] as string[],
    selectedTransportModes: [] as string[],
    operatesPanIndia: false,
    trackingEnabled: false,
    insuranceSupported: false,
    activeVehicleCount: 0,
  });

  useEffect(() => {
    // Clear legacy tokens if any to prevent 401 interceptors from firing on registration page
    const currentToken = localStorage.getItem('gh_token');
    
    apiClient.get('/logistics/vehicle-types').then(r => setVehicleTypes(r.data));
    apiClient.get('/logistics/service-areas').then(r => setServiceAreas(r.data));
    apiClient.get('/logistics/vehicle-capacities').then(r => setVehicleCapacities(r.data));
    apiClient.get('/logistics/metadata').then(r => setMetadata(r.data));

    // If already logged in as logistics, try to load progress
    if (currentToken) {
      refreshReadiness().then(data => {
        if (data) {
          setForm(prev => ({
            ...prev,
            name: data.contactPerson || prev.name,
            email: data.email || prev.email,
            companyName: data.companyName || '',
            contactPerson: data.contactPerson || '',
            phone: data.phone || '',
            location: data.location || '',
            gstNumber: data.gstNumber || '',
            yearsInBusiness: data.yearsInBusiness || 0,
            operatingModel: data.operatingModel || 'FLEET_OWNER',
            companyDescription: data.companyDescription || '',
            dispatchContactNumber: data.dispatchContactNumber || '',
            selectedVehicleTypes: data.vTypes?.map((v: any) => v.vehicleTypeId) || [],
            selectedServiceAreas: data.sAreas?.map((s: any) => s.serviceAreaId) || [],
            selectedVehicleCapacities: data.vCapacities?.map((v: any) => v.vehicleCapacityId) || [],
            selectedTransportModes: data.transportModes || [],
            operatesPanIndia: data.operatesPanIndia || false,
            trackingEnabled: data.trackingEnabled || false,
            insuranceSupported: data.insuranceSupported || false,
            activeVehicleCount: data.activeVehicleCount || 0,
          }));
          // Advance step if partially complete
          if (data.onboardingStep > 1 && data.onboardingStep <= 3) {
            setStep(data.onboardingStep as any);
          }
        }
      });
    }
  }, []);

  const refreshReadiness = async () => {
    try {
      const res = await apiClient.get('/logistics/onboarding/progress');
      setDbReadiness(res.data);
      return res.data;
    } catch (err: any) {
      if (err.response?.status === 401) {
        console.warn('Onboarding sync paused: Unauthorized');
      }
      return null;
    }
  };

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  const toggleItem = (listKey: 'selectedVehicleTypes' | 'selectedServiceAreas' | 'selectedVehicleCapacities' | 'selectedTransportModes', id: string) => {
    setForm(f => {
      const list = f[listKey];
      const next = list.includes(id) ? list.filter(x => x !== id) : [...list, id];
      return { ...f, [listKey]: next };
    });
  };

  const nextStep = async () => {
    setError('');
    setLoading(true);
    try {
      if (step === 1) {
        if (!form.name || !form.email || !form.password) { setError('ALL IDENTITY FIELDS ARE REQUIRED'); return; }
        if (form.password !== form.confirmPassword) { setError('ACCESS CODES DO NOT MATCH'); return; }
        
        const { access_token, user } = await apiClient.post('/auth/register', {
          name: form.name, email: form.email, password: form.password, role: 'LOGISTICS'
        }).then(r => r.data);
        
        setAuthUser(access_token, user);
        
        await refreshReadiness();
        setStep(2);
      } else if (step === 2) {
        if (!form.companyName || !form.contactPerson || !form.phone || !form.location) { setError('COMPANY PROFILE REQUIRES FULL DOCUMENTATION'); return; }
        
        await apiClient.patch('/logistics/onboarding/step-2', {
          companyName: form.companyName,
          contactPerson: form.contactPerson,
          phone: form.phone,
          location: form.location,
          gstNumber: form.gstNumber || undefined,
          yearsInBusiness: Number(form.yearsInBusiness),
          operatingModel: form.operatingModel,
          activeVehicleCount: Number(form.activeVehicleCount),
        });

        await apiClient.patch('/logistics/onboarding/step-4', {
          companyDescription: form.companyDescription,
          dispatchContactNumber: form.dispatchContactNumber,
          specializations: [], industriesServed: [], certifications: []
        });

        await refreshReadiness();
        setStep(3);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'ACTION FAILED');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.selectedVehicleTypes.length === 0) { setError('CAPABILITY MATRIX REQUIRES AT LEAST ONE VEHICLE TYPE'); return; }
    
    setLoading(true);
    setError('');
    try {
      await apiClient.patch('/logistics/onboarding/step-3', {
        vehicleTypeIds: form.selectedVehicleTypes,
        serviceAreaIds: form.selectedServiceAreas,
        vehicleCapacityIds: form.selectedVehicleCapacities,
        transportModes: form.selectedTransportModes,
        operatesPanIndia: form.operatesPanIndia,
        trackingEnabled: form.trackingEnabled,
        insuranceSupported: form.insuranceSupported,
        coldChainSupported: false,
        expressDeliverySupported: false,
      });

      await apiClient.post('/logistics/onboarding/submit');
      const updatedUser = await apiClient.get('/auth/me').then(r => r.data);
      localStorage.setItem('gh_user', JSON.stringify(updatedUser));

      setStep('success');
      setTimeout(() => router.push('/logistics/pending-approval'), 3000);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'REGISTRATION SEQUENCE INTERRUPTED');
    } finally {
      setLoading(false);
    }
  };

  if (step === 'success') {
    return (
      <div className="min-h-screen bg-[#0B1D3A] flex items-center justify-center p-6">
        <div style={{ background: SURFACE, width: 440, padding: '64px 48px', textAlign: 'center', border: `1px solid ${BORDER}`, boxShadow: '0 40px 100px rgba(11,29,58,.5)' }}>
          <div style={{ width: 64, height: 64, background: '#F0FDF4', color: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 32px' }}>
            <CheckCircle2 size={32} />
          </div>
          <h2 style={{ fontSize: 24, fontWeight: 900, color: NAV_BG, marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.05em' }}>REGISTRATION SUCCESS</h2>
          <p style={{ fontSize: 13, color: MUTED, fontWeight: 700, marginBottom: 40 }}>YOUR PARTNER PROFILE HAS BEEN SUBMITTED FOR STRATEGIC VETTING.</p>
          <div style={{ padding: '16px', background: '#F8F9FC', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            <Clock className="animate-spin" size={16} /> REDIRECTING TO COMMAND CENTER...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FC] flex flex-col">
      <header className="h-20 bg-white border-b border-[#EEF1F6] flex items-center justify-between px-12">
        <Link href="/">
          <Logo size="lg" />
        </Link>
        
        <div className="flex items-center gap-6">
          {[
            { id: 1, label: 'IDENTITY' },
            { id: 2, label: 'PROFILE' },
            { id: 3, label: 'FLEET' }
          ].map((s, i) => (
            <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ 
                width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 900,
                background: step >= s.id ? NAV_BG : '#F8F9FC', 
                color: step >= s.id ? ACCENT : MUTED,
                border: `1px solid ${step >= s.id ? NAV_BG : BORDER}`
              }}>
                {s.id}
              </div>
              <span style={{ fontSize: 10, fontWeight: 900, color: step >= s.id ? NAV_BG : MUTED, letterSpacing: '0.1em' }}>{s.label}</span>
              {i < 2 && <ChevronRight size={14} color={BORDER} />}
            </div>
          ))}
        </div>

        <Link href="/auth/login" style={{ fontSize: 11, fontWeight: 900, color: NAV_BG, textDecoration: 'none', letterSpacing: '0.05em' }} className="hover:text-[#F5A623]">
          OPERATOR LOGIN →
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Sidebar Info */}
          <div className="lg:col-span-4 space-y-6">
             <div style={{ background: NAV_BG, padding: '32px', color: SURFACE }}>
                <Activity size={24} color={ACCENT} style={{ marginBottom: 20 }} />
                <h3 style={{ fontSize: 18, fontWeight: 900, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>PARTNER ONBOARDING</h3>
                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', lineHeight: 1.6, marginBottom: 24 }}>Complete the operational matrix to access shipment demand across India.</p>
                
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 24 }}>
                  <p style={{ fontSize: 10, fontWeight: 900, color: ACCENT, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>ONBOARDING SCORE</p>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, marginBottom: 8 }}>
                    <span style={{ fontSize: 32, fontWeight: 900 }}>{dbReadiness?.onboardingReadinessScore || 0}%</span>
                    <span style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,0.4)', marginBottom: 6 }}>OPTIMIZED</span>
                  </div>
                  <div style={{ height: 4, background: 'rgba(255,255,255,0.1)' }}>
                    <div style={{ height: '100%', background: ACCENT, width: `${dbReadiness?.onboardingReadinessScore || 0}%`, transition: 'all 1s' }} />
                  </div>
                </div>
             </div>

             <div style={{ background: SURFACE, padding: '24px', border: `1px solid ${BORDER}` }}>
                <p style={{ fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16 }}>VERIFICATION CHECKLIST</p>
                <div className="space-y-3">
                  {[
                    { label: 'IDENTITY VERIFIED', ok: !!dbReadiness?.email },
                    { label: 'GST COMPLIANCE', ok: !!dbReadiness?.gstNumber },
                    { label: 'FLEET MATRIX', ok: dbReadiness?.vTypes?.length > 0 },
                    { label: 'SERVICE ZONES', ok: dbReadiness?.sAreas?.length > 0 }
                  ].map(item => (
                    <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 14, height: 14, border: `1px solid ${item.ok ? '#10B981' : BORDER}`, display: 'flex', alignItems: 'center', justifyContent: 'center', background: item.ok ? '#F0FDF4' : 'none' }}>
                        {item.ok && <Check size={10} color="#10B981" />}
                      </div>
                      <span style={{ fontSize: 10, fontWeight: 800, color: item.ok ? NAV_BG : MUTED, textTransform: 'uppercase' }}>{item.label}</span>
                    </div>
                  ))}
                </div>
             </div>
          </div>

          {/* Main Form */}
          <div className="lg:col-span-8">
            <div style={{ background: SURFACE, padding: '48px', border: `1px solid ${BORDER}`, boxShadow: '0 20px 60px rgba(11,29,58,.05)' }}>
              {error && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', background: '#FEF2F2', border: `1px solid #FECACA`, color: '#DC2626', fontSize: 11, fontWeight: 900, marginBottom: 32, textTransform: 'uppercase' }}>
                  <Shield size={16} /> {error}
                </div>
              )}

              {step === 1 && (
                <div className="space-y-8">
                  <div>
                    <h2 style={{ fontSize: 24, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>PARTNER IDENTITY</h2>
                    <p style={{ fontSize: 13, color: MUTED, fontWeight: 700 }}>ESTABLISH YOUR OPERATOR ACCOUNT</p>
                  </div>
                  
                  <div className="space-y-6">
                    <div>
                      <label style={{ display: 'block', fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>OPERATOR FULL NAME</label>
                      <div style={{ position: 'relative' }}>
                        <User size={16} color={BORDER} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
                        <input className="inp" style={{ paddingLeft: 48, width: '100%' }} placeholder="E.G. RAJESH KHANNA" value={form.name} onChange={e => set('name', e.target.value)} />
                      </div>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>BUSINESS EMAIL ADDRESS</label>
                      <div style={{ position: 'relative' }}>
                        <Mail size={16} color={BORDER} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
                        <input className="inp" style={{ paddingLeft: 48, width: '100%' }} type="email" placeholder="OPERATIONS@COMPANY.COM" value={form.email} onChange={e => set('email', e.target.value)} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label style={{ display: 'block', fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>ACCESS CODE</label>
                        <div style={{ position: 'relative' }}>
                          <Lock size={16} color={BORDER} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
                          <input className="inp" style={{ paddingLeft: 48, width: '100%' }} type={showPw ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={e => set('password', e.target.value)} />
                        </div>
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>CONFIRM CODE</label>
                        <div style={{ position: 'relative' }}>
                          <Lock size={16} color={BORDER} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
                          <input className="inp" style={{ paddingLeft: 48, width: '100%' }} type={showPw ? 'text' : 'password'} placeholder="••••••••" value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)} />
                        </div>
                      </div>
                    </div>
                  </div>

                  <button onClick={nextStep} style={{ width: '100%', padding: '16px', background: NAV_BG, color: SURFACE, fontSize: 13, fontWeight: 900, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                    CONTINUE TO PROFILE <ArrowRight size={16} color={ACCENT} />
                  </button>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-8">
                  <div>
                    <h2 style={{ fontSize: 24, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>COMPANY PROFILE</h2>
                    <p style={{ fontSize: 13, color: MUTED, fontWeight: 700 }}>OPERATIONAL DOCUMENTATION</p>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="col-span-2">
                      <label style={{ display: 'block', fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>REGISTERED ENTITY NAME</label>
                      <input className="inp w-full" placeholder="DELHIVERY LOGISTICS PRIVATE LIMITED" value={form.companyName} onChange={e => set('companyName', e.target.value)} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>CONTACT PERSON</label>
                      <input className="inp w-full" placeholder="RAJ KUMAR" value={form.contactPerson} onChange={e => set('contactPerson', e.target.value)} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>PHONE NUMBER</label>
                      <input className="inp w-full" placeholder="+91 98765 43210" value={form.phone} onChange={e => set('phone', e.target.value)} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>BASE HUB LOCATION</label>
                      <input className="inp w-full" placeholder="BENGALURU, KA" value={form.location} onChange={e => set('location', e.target.value)} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>GST IDENTIFICATION</label>
                      <input className="inp w-full" placeholder="27AAAAA0000A1Z5" value={form.gstNumber} onChange={e => set('gstNumber', e.target.value)} />
                    </div>
                    <div className="col-span-2">
                      <label style={{ display: 'block', fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>COMPANY CAPABILITIES OVERVIEW</label>
                      <textarea className="inp w-full min-h-[100px]" placeholder="DESCRIBE YOUR OPERATIONAL STRENGTHS..." value={form.companyDescription} onChange={e => set('companyDescription', e.target.value)} />
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button onClick={() => setStep(1)} style={{ flex: 1, padding: '16px', background: SURFACE, border: `1px solid ${BORDER}`, color: MUTED, fontSize: 11, fontWeight: 900, cursor: 'pointer', textTransform: 'uppercase' }}>BACK</button>
                    <button onClick={nextStep} style={{ flex: 2, padding: '16px', background: NAV_BG, color: SURFACE, fontSize: 13, fontWeight: 900, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                      CONTINUE TO FLEET <ArrowRight size={16} color={ACCENT} />
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-10">
                  <div>
                    <h2 style={{ fontSize: 24, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>CAPABILITY MATRIX</h2>
                    <p style={{ fontSize: 13, color: MUTED, fontWeight: 700 }}>FLEET SPECIFICATIONS & SERVICE ZONES</p>
                  </div>

                  <div className="space-y-8">
                    <div>
                      <label style={{ display: 'block', fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16 }}>TRANSPORT MODES</label>
                      <div className="flex flex-wrap gap-3">
                        {metadata.transportModes.map((m: string) => {
                          const active = form.selectedTransportModes.includes(m);
                          return (
                            <button key={m} onClick={() => toggleItem('selectedTransportModes', m)} style={{ padding: '12px 24px', fontSize: 11, fontWeight: 900, border: `1px solid ${active ? NAV_BG : BORDER}`, background: active ? NAV_BG : SURFACE, color: active ? ACCENT : MUTED, cursor: 'pointer', textTransform: 'uppercase' }}>
                              {m}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16 }}>VEHICLE CATEGORIES</label>
                      <div className="flex flex-wrap gap-2">
                        {vehicleTypes.map(v => {
                          const active = form.selectedVehicleTypes.includes(v.id);
                          return (
                            <button key={v.id} onClick={() => toggleItem('selectedVehicleTypes', v.id)} style={{ padding: '10px 16px', fontSize: 10, fontWeight: 900, border: `1px solid ${active ? NAV_BG : BORDER}`, background: active ? NAV_BG : SURFACE, color: active ? ACCENT : MUTED, cursor: 'pointer', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 8 }}>
                              {active && <Zap size={12} />} {v.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16 }}>SERVICE ZONES (STATES)</label>
                      <div style={{ background: '#F8F9FC', border: `1px solid ${BORDER}`, padding: '20px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, maxHeight: 200, overflowY: 'auto' }}>
                        {serviceAreas.map(s => {
                          const active = form.selectedServiceAreas.includes(s.id);
                          return (
                            <button key={s.id} onClick={() => toggleItem('selectedServiceAreas', s.id)} style={{ padding: '8px', fontSize: 9, fontWeight: 900, border: `1px solid ${active ? NAV_BG : BORDER}`, background: active ? NAV_BG : SURFACE, color: active ? ACCENT : MUTED, cursor: 'pointer', textTransform: 'uppercase' }}>
                              {s.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button onClick={() => setStep(2)} style={{ flex: 1, padding: '16px', background: SURFACE, border: `1px solid ${BORDER}`, color: MUTED, fontSize: 11, fontWeight: 900, cursor: 'pointer', textTransform: 'uppercase' }}>BACK</button>
                    <button onClick={handleSubmit} disabled={loading} style={{ flex: 2, padding: '16px', background: CYAN, color: SURFACE, fontSize: 13, fontWeight: 900, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                      {loading ? 'PROCESSING...' : 'FINALIZE REGISTRATION'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
