'use client';
import { useState, useEffect, useMemo, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMutation, useQuery } from '@tanstack/react-query';
import { enquiriesApi, categoriesApi, capabilitiesApi } from '@/lib/api';
import { PRODUCT_FIELD_MAP, PRODUCT_CATEGORIES } from '@/lib/rfq-fields';
import { LocationSearch } from '@/components/ui/LocationSearch';
import { Logo } from '@/components/ui/Logo';
import { 
  Search, ArrowRight, CheckCircle2, BarChart2, 
  ChevronRight, Package, ArrowLeft, Zap, Shield,
  Activity, Target, Clock, AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { useAuth } from '@/store/auth';
import { useLocation } from '@/store/location';
import { BrandedLoader } from '@/components/ui/BrandedLoader';

const NAV_BG   = '#0B1D3A';
const ACCENT   = '#F5A623'; // Amber
const BORDER   = '#EEF1F6';
const SURFACE  = '#fff';
const MUTED    = '#9AA3B5';

// ── RFQ Strength meter ────────────────────────────────────────────────────────
function RFQStrength({ form }: { form: Record<string, any> }) {
  const filled = Object.entries(form).filter(([k, v]) => v && String(v).trim() !== '' && k !== 'productType').length;
  const total = Math.max(Object.keys(form).length - 1, 1);
  const pct = Math.min(Math.round((filled / total) * 100), 100);
  const color = pct >= 80 ? '#10B981' : pct >= 50 ? ACCENT : '#EF4444';
  const label = pct >= 80 ? 'EXCELLENT' : pct >= 50 ? 'GOOD' : pct >= 25 ? 'FAIR' : 'WEAK';
  
  return (
    <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Activity size={14} color={color} />
          <span style={{ fontSize: 11, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase', letterSpacing: '0.05em' }}>RFQ QUALITY SCORE</span>
        </div>
        <span style={{ fontSize: 24, fontWeight: 900, color }}>{pct}%</span>
      </div>
      
      <div style={{ height: 4, background: '#F0F2F5', marginBottom: 12 }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, transition: 'width .4s' }} />
      </div>
      
      <p style={{ fontSize: 10, fontWeight: 900, color, marginBottom: 16, letterSpacing: '0.05em' }}>{label} QUALITY RATING</p>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {[
          ['Product specs added', !!form.productType],
          ['Buyer info verified', !!(form.buyerName && form.buyerEmail)],
          ['Quantity specified', !!form.quantity],
          ['Location provided', !!form.location],
          ['Budget specified', !!(form.targetPrice || form.budgetMin)],
        ].map(([label, done]) => (
          <div key={label as string} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, fontWeight: 700, color: done ? '#10B981' : MUTED }}>
            <div style={{ width: 14, height: 14, background: done ? '#10B981' : BORDER, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {done && <CheckCircle2 size={9} color="#fff" />}
            </div>
            {label as string}
          </div>
        ))}
      </div>
      
      {pct < 80 && (
        <div style={{ marginTop: 24, padding: 12, background: '#FFF7ED', borderLeft: `3px solid ${ACCENT}`, fontSize: 11, color: '#9A3412', fontWeight: 700, lineHeight: 1.5 }}>
          Suppliers prefer high-quality RFQs. Add more details for better quotes.
        </div>
      )}
    </div>
  );
}

// ── Dynamic field renderer ─────────────────────────────────────────────────────
function DynamicField({ field, value, onChange }: { field: any; value: any; onChange: (v: any) => void }) {
  const base = { className: 'inp', style: { marginTop: 4, fontSize: 14, fontWeight: 600 } };

  if (field.type === 'select') return (
    <select {...base} value={value || ''} onChange={e => onChange(e.target.value)}>
      <option value="">Select {field.label}</option>
      {field.options.map((o: string) => <option key={o} value={o}>{o}</option>)}
    </select>
  );

  if (field.type === 'multiselect') {
    const selected: string[] = Array.isArray(value) ? value : [];
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
        {field.options.map((o: string) => {
          const active = selected.includes(o);
          return (
            <button key={o} type="button"
              onClick={() => onChange(active ? selected.filter(s => s !== o) : [...selected, o])}
              style={{
                padding: '6px 14px', fontSize: 11, fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .15s', textTransform: 'uppercase',
                background: active ? NAV_BG : '#F8F9FC',
                border: `1.5px solid ${active ? NAV_BG : BORDER}`,
                color: active ? ACCENT : MUTED
              }}>
              {active && '✓ '}{o}
            </button>
          );
        })}
      </div>
    );
  }

  if (field.type === 'number') return (
    <input {...base} type="number" min="0" value={value || ''} onChange={e => onChange(e.target.value)}
      placeholder={field.placeholder || ''} />
  );

  return (
    <input {...base} type="text" value={value || ''} onChange={e => onChange(e.target.value)}
      placeholder={field.placeholder || ''} />
  );
}

// ── Step 1: Product selection ─────────────────────────────────────────────────
function Step1ProductSelect({ onSelect }: { onSelect: (type: string) => void }) {
  const [query, setQuery] = useState('');
  const filtered = PRODUCT_CATEGORIES.filter(p =>
    !query || p.toLowerCase().includes(query.toLowerCase())
  );
  const popularCategories = PRODUCT_CATEGORIES.slice(0, 8);

  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
      <div style={{ width: '100%', maxWidth: 640, background: SURFACE, border: `1px solid ${BORDER}`, padding: '64px' }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ display: 'inline-flex', padding: 12, background: `${ACCENT}10`, marginBottom: 24 }}>
            <Target size={32} color={ACCENT} />
          </div>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: NAV_BG, marginBottom: 12, textTransform: 'uppercase', letterSpacing: '-0.02em' }}>START PROCUREMENT</h1>
          <p style={{ fontSize: 13, color: MUTED, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            SELECT YOUR PRODUCT DOMAIN TO COMMENCE THE RFQ PROCESS
          </p>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', marginBottom: 32 }}>
          <Search style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: MUTED }} size={18} />
          <input value={query} onChange={e => setQuery(e.target.value)}
            placeholder="ENTER PRODUCT OR SERVICE NAME..."
            className="inp"
            style={{ paddingLeft: 48, fontSize: 15, fontWeight: 700, height: 56, textTransform: 'uppercase' }} />
        </div>

        {/* Results / popular */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 32 }}>
          {(query ? filtered : popularCategories).map(cat => (
            <button key={cat} onClick={() => onSelect(cat)}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', border: `1.5px solid ${BORDER}`, background: '#FAFBFC', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left', transition: 'all .2s' }}
              className="hover:border-[#F5A623] hover:bg-[#FFF9EE]">
              <span style={{ fontSize: 12, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase' }}>{cat}</span>
              <ChevronRight size={16} color={BORDER} />
            </button>
          ))}
        </div>

        <button onClick={() => onSelect(query || 'Generic / Other')}
          style={{ width: '100%', height: 56, background: NAV_BG, color: ACCENT, border: 'none', fontSize: 14, fontWeight: 900, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          INITIATE REQUIREMENT <Zap size={18} />
        </button>
      </div>
    </div>
  );
}

// ── Step 2: Dynamic RFQ form ──────────────────────────────────────────────────
function Step2RFQForm({ productType, draftId }: { productType: string; draftId?: string }) {
  const router = useRouter();
  const fieldConfig = PRODUCT_FIELD_MAP[productType] ?? PRODUCT_FIELD_MAP['Generic / Other'];
  const { data: cats = [] } = useQuery({ queryKey: ['all-categories'], queryFn: () => categoriesApi.getAll() });

  const [step, setStep] = useState<'specs' | 'buyer' | 'commercial'>('specs');
  const [done, setDone] = useState(false);
  const [formId, setFormId] = useState(draftId || '');
  const [draftCreating, setDraftCreating] = useState(false);
  const { user, isAuthenticated, setAuth } = useAuth();
  const { location: marketplaceLocation } = useLocation();

  const [form, setForm] = useState<Record<string, any>>({
    productType, 
    buyerName: user?.name || '', 
    buyerEmail: user?.email || '', 
    buyerCompany: user?.buyer?.company || '', 
    phone: user?.phone || user?.buyer?.phone || '',
    quantity: '', location: '', budgetMin: '', budgetMax: '', targetPrice: '',
    description: '', targetDeliveryDate: '', categoryId: '',
    frequency: '', capabilityIds: [],
    marketplaceLocation: marketplaceLocation || ''
  });

  const { data: availableCapabilities = [] } = useQuery({
    queryKey: ['capabilities', form.categoryId],
    queryFn: () => capabilitiesApi.getAll(form.categoryId),
    enabled: !!form.categoryId
  });

  const setField = (key: string, val: any) => setForm(f => ({ ...f, [key]: val }));
  
  // Pre-fill form when user is loaded
  useEffect(() => {
    if (user) {
      setForm(prev => ({
        ...prev,
        buyerName: prev.buyerName || user.name || '',
        buyerEmail: prev.buyerEmail || user.email || '',
        buyerCompany: prev.buyerCompany || user.buyer?.company || '',
        phone: prev.phone || user.phone || user.buyer?.phone || '',
        location: prev.location || user.buyer?.city || ''
      }));
    }
  }, [user]);

  // Sync marketplace location from global store to form
  useEffect(() => {
    if (marketplaceLocation && marketplaceLocation !== form.marketplaceLocation) {
      setField('marketplaceLocation', marketplaceLocation);
    }
  }, [marketplaceLocation]);

  // Auto-select category based on productType
  useEffect(() => {
    if (cats.length > 0 && !form.categoryId && productType) {
      const matchingCat = (cats as any[]).find(c => 
        c.name.toLowerCase() === productType.toLowerCase() || 
        c.name.toLowerCase().includes(productType.toLowerCase())
      );
      if (matchingCat) {
        setField('categoryId', matchingCat.id);
      }
    }
  }, [cats, productType]);

  const ensureDraft = async (): Promise<string | null> => {
    if (formId) return formId;
    const categoryId = form.categoryId || (cats as any[])[0]?.id || '';
    if (!categoryId) return null;
    try {
      setDraftCreating(true);
      const d: any = await enquiriesApi.createDraft({
        requirement: productType,
        categoryId,
        quantity: form.quantity || '1',
        marketplaceLocation: form.marketplaceLocation,
      });
      setFormId(d.id);
      return d.id;
    } catch {
      return null;
    } finally {
      setDraftCreating(false);
    }
  };


  const completeMutation = useMutation({
    mutationFn: async () => {
      const id = await ensureDraft();
      if (!id) throw new Error('Could not create draft');

      const specData = Object.fromEntries(
        fieldConfig.fields.map((f: any) => [f.key, form[f.key] || ''])
      );
      
      const selectedCaps = availableCapabilities.filter((c: any) => form.capabilityIds.includes(c.id));
      const capText = selectedCaps.length > 0 ? `\nTechnical Capabilities: ${selectedCaps.map((c: any) => c.name).join(', ')}` : '';

      const description = `Product: ${productType}\n\nSpecifications:\n${Object.entries(specData).filter(([, v]) => v && String(v).length > 0)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`).join('\n')
        }${capText}${form.description ? '\n\nAdditional Details:\n' + form.description : ''}`;

      const payload = {
        requirement: `${productType} - ${form.buyerCompany || form.buyerName || 'Buyer'}`,
        categoryId: form.categoryId || (cats as any[])[0]?.id || '',
        quantity: String(form.quantity || 1),
        location: form.location,
        phone: form.phone,
        buyerName: form.buyerName,
        buyerEmail: form.buyerEmail,
        buyerCompany: form.buyerCompany,
        budgetMin: parseFloat(form.budgetMin) || undefined,
        budgetMax: parseFloat(form.budgetMax) || undefined,
        description,
        targetDeliveryDate: form.targetDeliveryDate || undefined,
        capabilityIds: form.capabilityIds,
        marketplaceLocation: form.marketplaceLocation,
        email: form.buyerEmail,
        name: form.buyerName,
        company: form.buyerCompany,
      };

      if (isAuthenticated) {
        return enquiriesApi.complete(id, payload);
      } else {
        const result = await enquiriesApi.postAsGuest(id, payload);
        // Automatically log in the user if they were just created or matched
        if (result.user && result.token) {
           // We might need the backend to return a token here too, but for now let's just show success
        }
        return result;
      }
    },
    onSuccess: (data) => {
      setDone(true);
      if (data.isNew && data.tempPassword) {
        // Save temp password to show on success screen
        (window as any)._tempPass = data.tempPassword;
      }
    },
  });

  const handleNextFromSpecs = async () => {
    await ensureDraft();
    setStep('buyer');
  };

  if (done) {
    const tempPass = (window as any)._tempPass;
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', background: SURFACE, border: `1px solid ${BORDER}`, padding: '64px', maxWidth: 560 }}>
          <div style={{ width: 80, height: 80, background: '#ECFDF5', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 32px' }}>
            <Shield size={40} color="#10B981" />
          </div>
          <h2 style={{ fontSize: 32, fontWeight: 900, color: NAV_BG, marginBottom: 16, textTransform: 'uppercase' }}>RFQ TRANSMITTED</h2>
          <p style={{ fontSize: 14, color: MUTED, fontWeight: 700, lineHeight: 1.8, marginBottom: 24 }}>
            YOUR REQUIREMENTS HAVE BEEN BROADCAST TO THE GULLYHUB PARTNER NETWORK. 
            VERIFIED SUPPLIERS WILL COMMENCE BIDDING WITHIN 24 OPERATIONAL HOURS.
          </p>
          
          {tempPass && (
            <div style={{ background: '#F0F9FF', border: '1px solid #BAE6FD', padding: 24, marginBottom: 32, textAlign: 'left' }}>
              <p style={{ fontSize: 11, fontWeight: 900, color: '#0369A1', textTransform: 'uppercase', marginBottom: 8 }}>Account Created Automatically</p>
              <p style={{ fontSize: 13, color: '#0C4A6E', marginBottom: 16 }}>We've created a buyer account for you. Use the credentials below to track your quotes.</p>
              <div style={{ background: '#fff', padding: 12, border: '1px solid #BAE6FD', fontFamily: 'monospace', fontSize: 14, fontWeight: 700 }}>
                Password: <span style={{ color: ACCENT }}>{tempPass}</span>
              </div>
              <p style={{ fontSize: 11, color: '#0369A1', marginTop: 12 }}>You can change this password in your dashboard.</p>
            </div>
          )}

          <div style={{ display: 'flex', gap: 16 }}>
            <button onClick={() => router.push('/buyer/dashboard')} style={{ flex: 1, height: 52, background: NAV_BG, color: ACCENT, border: 'none', fontSize: 13, fontWeight: 900, cursor: 'pointer', textTransform: 'uppercase' }}>
              VIEW DASHBOARD
            </button>
            <button onClick={() => router.push('/rfq')} style={{ flex: 1, height: 52, background: 'transparent', border: `2px solid ${NAV_BG}`, color: NAV_BG, fontSize: 13, fontWeight: 900, cursor: 'pointer', textTransform: 'uppercase' }}>
              NEW REQUIREMENT
            </button>
          </div>
        </div>
      </div>
    );
  }

  const STEPS = [
    { key: 'specs', label: 'SPECIFICATIONS' },
    { key: 'buyer', label: 'BUYER PROFILE' },
    { key: 'commercial', label: 'COMMERCIALS' },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 40, maxWidth: 1100, margin: '0 auto', padding: '48px 24px' }}>
      {/* Main form */}
      <div>
        {/* Step Progression */}
        <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: '32px', marginBottom: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
            <div style={{ background: `${ACCENT}15`, padding: '4px 12px', fontSize: 11, fontWeight: 900, color: ACCENT, letterSpacing: '0.1em' }}>STEP-WISE PROCUREMENT</div>
            <h1 style={{ fontSize: 18, fontWeight: 900, color: NAV_BG, margin: 0, textTransform: 'uppercase' }}>{productType}</h1>
          </div>
          
          <div style={{ display: 'flex', gap: 0, position: 'relative' }}>
             {/* Progress line */}
             <div style={{ position: 'absolute', top: 14, left: '16%', right: '16%', height: 2, background: BORDER, zIndex: 0 }} />
             <div style={{ position: 'absolute', top: 14, left: '16%', width: step === 'specs' ? '0%' : step === 'buyer' ? '34%' : '68%', height: 2, background: ACCENT, zIndex: 1, transition: 'width 0.4s' }} />

            {STEPS.map((s, i) => {
              const isDone = STEPS.indexOf(STEPS.find(x => x.key === step)!) > i;
              const active = s.key === step;
              return (
                <div key={s.key} style={{ flex: 1, textAlign: 'center', position: 'relative', zIndex: 2 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ 
                      width: 32, height: 32, background: isDone ? '#10B981' : active ? NAV_BG : SURFACE, 
                      border: `2px solid ${isDone ? '#10B981' : active ? NAV_BG : BORDER}`,
                      color: isDone || active ? ACCENT : MUTED, 
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 13 
                    }}>
                      {isDone ? '✓' : i + 1}
                    </div>
                  </div>
                  <p style={{ fontSize: 10, fontWeight: 900, color: active ? NAV_BG : MUTED, marginTop: 12, letterSpacing: '0.05em' }}>{s.label}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: '40px' }}>
          <div style={{ marginBottom: 32, borderLeft: `4px solid ${ACCENT}`, paddingLeft: 20 }}>
            <h2 style={{ fontSize: 20, fontWeight: 900, color: NAV_BG, margin: 0, textTransform: 'uppercase' }}>
              {step === 'specs' ? 'TECHNICAL SPECIFICATIONS' :
                step === 'buyer' ? 'BUYER AUTHENTICATION' : 'COMMERCIAL TERMS'}
            </h2>
            <p style={{ fontSize: 13, color: MUTED, fontWeight: 700, marginTop: 4 }}>
              {step === 'specs' ? 'DEFINE CORE PRODUCT PARAMETERS FOR ACCURATE QUOTING' :
                step === 'buyer' ? 'ESTABLISH POINT OF CONTACT FOR PARTNER COMMUNICATION' :
                  'SPECIFY BUDGETARY CONSTRAINTS AND LOGISTICS TIMELINE'}
            </p>
          </div>

          {/* STEP 1: Product specs */}
          {step === 'specs' && (
            <div className="space-y-6">
              <div>
                <label className="lbl">INDUSTRIAL CATEGORY <span style={{ color: ACCENT }}>*</span></label>
                <select value={form.categoryId} onChange={e => setField('categoryId', e.target.value)} className="inp" style={{ fontWeight: 700 }}>
                  <option value="">Select a category</option>
                  {(cats as any[])
                    .filter((c: any) => !c.name.toLowerCase().includes('select'))
                    .map((c: any) => <option key={c.id} value={c.id}>{c.name.toUpperCase()}</option>)
                  }
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {fieldConfig.fields.map((f: any) => (
                  <div key={f.key} style={{ gridColumn: f.type === 'multiselect' ? '1 / -1' : 'auto' }}>
                    <label className="lbl">
                      {f.label.toUpperCase()}{f.required && <span style={{ color: ACCENT }}> *</span>}
                    </label>
                    <DynamicField field={f} value={form[f.key]} onChange={v => setField(f.key, v)} />
                  </div>
                ))}
              </div>
              {/* Technical Capabilities */}
              {availableCapabilities.length > 0 && (
                <div>
                  <label className="lbl">SPECIFIC TECHNICAL CAPABILITIES (OPTIONAL)</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                    {availableCapabilities.map((cap: any) => {
                      const isSelected = form.capabilityIds.includes(cap.id);
                      return (
                        <button key={cap.id} type="button"
                          onClick={() => {
                            const newIds = isSelected 
                              ? form.capabilityIds.filter((id: string) => id !== cap.id)
                              : [...form.capabilityIds, cap.id];
                            setField('capabilityIds', newIds);
                          }}
                          style={{
                            padding: '8px 16px', fontSize: 11, fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .15s', textTransform: 'uppercase',
                            background: isSelected ? ACCENT : '#F8F9FC',
                            border: `1.5px solid ${isSelected ? ACCENT : BORDER}`,
                            color: isSelected ? NAV_BG : MUTED
                          }}>
                          {isSelected ? '✓ ' : '+ '}{cap.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label className="lbl">OPERATIONAL NOTES / SPECIAL INSTRUCTIONS</label>
                <textarea value={form.description} onChange={e => setField('description', e.target.value)}
                  className="inp inp-area" rows={4} placeholder="SPECIFY TOLERANCES, MATERIAL GRADES, CERTIFICATIONS OR DELIVERY REQUIREMENTS..." style={{ fontWeight: 600 }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 32 }}>
                <button
                  onClick={handleNextFromSpecs}
                  disabled={draftCreating || !(cats as any[]).length}
                  className="btn btn-primary" style={{ padding: '14px 32px', fontSize: 14, fontWeight: 900 }}>
                  {draftCreating ? 'PROCESSING...' : <>NEXT: BUYER INFO <ArrowRight size={18} /></>}
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Buyer info */}
          {step === 'buyer' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { key: 'buyerName', label: 'FULL NAME', req: true },
                  { key: 'buyerEmail', label: 'BUSINESS EMAIL', req: true },
                  { key: 'buyerCompany', label: 'ORGANIZATION', req: false },
                  { key: 'phone', label: 'CONTACT NUMBER', req: true },
                ].map(({ key, label, req }) => (
                  <div key={key} style={{ position: 'relative' }}>
                    <label className="lbl">{label}{req && <span style={{ color: ACCENT }}> *</span>}</label>
                    <input value={form[key] || ''} onChange={e => setField(key, e.target.value)}
                      type={key === 'buyerEmail' ? 'email' : key === 'phone' ? 'tel' : 'text'}
                      readOnly={isAuthenticated && !!form[key]}
                      className="inp" 
                      style={{ 
                        fontWeight: 700, 
                        background: (isAuthenticated && !!form[key]) ? '#F8F9FC' : '#fff',
                        cursor: (isAuthenticated && !!form[key]) ? 'not-allowed' : 'text',
                        border: (isAuthenticated && !!form[key]) ? `1.5px solid ${BORDER}` : `1.5px solid ${BORDER}`
                      }} 
                      placeholder={label} />
                    {isAuthenticated && !!form[key] && (
                      <span style={{ position: 'absolute', right: 12, bottom: 12, fontSize: 10, fontWeight: 900, color: '#10B981', display: 'flex', alignItems: 'center', gap: 4 }}>
                         <CheckCircle2 size={12} /> VERIFIED
                      </span>
                    )}
                  </div>
                ))}
              </div>
              <div>
                <label className="lbl">DESTINATION CITY <span style={{ color: ACCENT }}>*</span></label>
                <LocationSearch value={form.location} onChange={city => setField('location', city)} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 32 }}>
                <button onClick={() => setStep('specs')} className="btn btn-ghost" style={{ fontWeight: 900 }}>← BACK</button>
                <button onClick={() => setStep('commercial')} className="btn btn-primary" style={{ padding: '14px 32px', fontSize: 14, fontWeight: 900 }}>
                  NEXT: BUDGET <ArrowRight size={18} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Commercial */}
          {step === 'commercial' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="lbl">MINIMUM BUDGET (₹)</label>
                  <input value={form.budgetMin || ''} onChange={e => setField('budgetMin', e.target.value)}
                    type="number" className="inp" style={{ fontWeight: 700 }} placeholder="e.g. 50,000" />
                </div>
                <div>
                  <label className="lbl">MAXIMUM BUDGET (₹)</label>
                  <input value={form.budgetMax || ''} onChange={e => setField('budgetMax', e.target.value)}
                    type="number" className="inp" style={{ fontWeight: 700 }} placeholder="e.g. 1,50,000" />
                </div>
                <div>
                  <label className="lbl">TARGET DELIVERY DATE</label>
                  <input value={form.targetDeliveryDate || ''} onChange={e => setField('targetDeliveryDate', e.target.value)}
                    type="date" className="inp" style={{ fontWeight: 700 }} min={new Date().toISOString().split('T')[0]} />
                </div>
                <div>
                  <label className="lbl">ORDER FREQUENCY</label>
                  <select value={form.frequency || ''} onChange={e => setField('frequency', e.target.value)} className="inp" style={{ fontWeight: 700 }}>
                    <option value="">SELECT FREQUENCY...</option>
                    {['One-time', 'Weekly', 'Monthly', 'Quarterly', 'Annual'].map(o => <option key={o} value={o}>{o.toUpperCase()}</option>)}
                  </select>
                </div>
              </div>

              {completeMutation.isError && (
                <div style={{ background: '#FEF2F2', borderLeft: '4px solid #EF4444', padding: '16px', fontSize: 13, color: '#DC2626', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <AlertCircle size={16} /> TRANSMISSION FAILED. VERIFY NETWORK AND RETRY.
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 32 }}>
                <button onClick={() => setStep('buyer')} className="btn btn-ghost" style={{ fontWeight: 900 }}>← BACK</button>
                <button
                  onClick={() => completeMutation.mutate()}
                  disabled={completeMutation.isPending || !form.buyerName || !form.buyerEmail || !form.location}
                  className="btn btn-primary" style={{ padding: '16px 48px', fontSize: 16, fontWeight: 900 }}>
                  {completeMutation.isPending ? 'TRANSMITTING...' : 'FINALIZE & BROADCAST →'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sidebar: Intelligence */}
      <div className="space-y-6" style={{ position: 'sticky', top: 24, alignSelf: 'start' }}>
        <RFQStrength form={form} />
        
        <div style={{ background: NAV_BG, padding: 24 }}>
           <Shield size={24} color={ACCENT} style={{ marginBottom: 16 }} />
           <h3 style={{ fontSize: 14, fontWeight: 900, color: SURFACE, textTransform: 'uppercase', margin: 0 }}>GULLYHUB SECURE</h3>
           <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', fontWeight: 700, marginTop: 8, lineHeight: 1.6 }}>
             YOUR DATA IS PROTECTED BY ENTERPRISE-GRADE ENCRYPTION. ONLY VERIFIED PARTNERS RECEIVE YOUR SPECIFICATIONS.
           </p>
        </div>

        <div style={{ border: `1px solid ${BORDER}`, padding: 24, background: SURFACE }}>
           <Clock size={20} color={MUTED} style={{ marginBottom: 12 }} />
           <p style={{ fontSize: 11, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase' }}>AVERAGE RESPONSE TIME</p>
           <p style={{ fontSize: 24, fontWeight: 900, color: ACCENT, margin: '8px 0' }}>4.2 HOURS</p>
           <p style={{ fontSize: 10, color: MUTED, fontWeight: 700 }}>BASED ON RECENT CROSS-DOMAIN ENQUIRIES</p>
        </div>
      </div>
    </div>
  );
}

// ── Main RFQ page ─────────────────────────────────────────────────────────────
function RFQContent() {
  const searchParams = useSearchParams();
  const draftId = searchParams.get('id') || undefined;
  const preProduct = searchParams.get('product') || undefined;
  const [productType, setProductType] = useState<string | null>(preProduct || null);
  const { user, isAuthenticated } = useAuth();

  return (
    <div style={{ minHeight: '100vh', background: '#F8F9FC', fontFamily: 'Plus Jakarta Sans, Inter, sans-serif' }}>
      <Navbar />
      {!productType
        ? <Step1ProductSelect onSelect={setProductType} />
        : <Step2RFQForm productType={productType} draftId={draftId} />
      }
    </div>
  );
}

export default function RFQPage() {
  return (
    <Suspense fallback={<BrandedLoader message="INITIALIZING PROCUREMENT MATRIX..." />}>
      <RFQContent />
    </Suspense>
  );
}
