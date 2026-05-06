'use client';
export const dynamic = 'force-dynamic';
import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@tanstack/react-query';
import { enquiriesApi, categoriesApi } from '@/lib/api';
import { PRODUCT_FIELD_MAP, PRODUCT_CATEGORIES } from '@/lib/rfq-fields';
import { LocationSearch } from '@/components/ui/LocationSearch';
import { Search, ArrowRight, CheckCircle2, BarChart2, ChevronRight, Package } from 'lucide-react';

// ── RFQ Strength meter ────────────────────────────────────────────────────────
function RFQStrength({ form }: { form: Record<string, any> }) {
  const filled = Object.entries(form).filter(([k, v]) => v && String(v).trim() !== '' && k !== 'productType').length;
  const total = Math.max(Object.keys(form).length - 1, 1);
  const pct = Math.min(Math.round((filled / total) * 100), 100);
  const color = pct >= 80 ? '#10B981' : pct >= 50 ? '#F59E0B' : '#EF4444';
  const label = pct >= 80 ? 'Excellent' : pct >= 50 ? 'Good' : pct >= 25 ? 'Fair' : 'Weak';
  return (
    <div style={{ background: '#fff', border: '1px solid #EEF1F6', borderRadius: 12, padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <BarChart2 size={15} color={color} />
          <span style={{ fontSize: 13, fontWeight: 700, color: '#0B1D3A' }}>RFQ Strength</span>
        </div>
        <span style={{ fontSize: 22, fontWeight: 900, color }}>{pct}</span>
      </div>
      <div style={{ height: 6, background: '#F0F2F5', borderRadius: 3, marginBottom: 10 }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 3, transition: 'width .4s' }} />
      </div>
      <p style={{ fontSize: 11, fontWeight: 700, color, marginBottom: 8 }}>{label}</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {[
          ['Product specs added', !!form.productType],
          ['Buyer info verified', !!(form.buyerName && form.buyerEmail)],
          ['Quantity specified', !!form.quantity],
          ['Location provided', !!form.location],
          ['Budget specified', !!(form.targetPrice || form.budgetMin)],
        ].map(([label, done]) => (
          <div key={label as string} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: done ? '#10B981' : '#9AA3B5' }}>
            <div style={{ width: 14, height: 14, borderRadius: '50%', background: done ? '#10B981' : '#EEF1F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {done && <CheckCircle2 size={9} color="#fff" />}
            </div>
            {label as string}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Dynamic field renderer ─────────────────────────────────────────────────────
function DynamicField({ field, value, onChange }: { field: any; value: any; onChange: (v: any) => void }) {
  const base = { className: 'inp', style: { marginTop: 4 } };

  if (field.type === 'select') return (
    <select {...base} value={value || ''} onChange={e => onChange(e.target.value)}>
      <option value="">Select {field.label}</option>
      {field.options.map((o: string) => <option key={o} value={o}>{o}</option>)}
    </select>
  );

  if (field.type === 'multiselect') {
    const selected: string[] = Array.isArray(value) ? value : [];
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
        {field.options.map((o: string) => {
          const active = selected.includes(o);
          return (
            <button key={o} type="button"
              onClick={() => onChange(active ? selected.filter(s => s !== o) : [...selected, o])}
              style={{
                padding: '5px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .15s',
                background: active ? '#0B1D3A' : '#F8F9FC',
                border: `1.5px solid ${active ? '#0B1D3A' : '#EEF1F6'}`,
                color: active ? '#F5A623' : '#9AA3B5'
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
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
      <div style={{ width: '100%', maxWidth: 560, background: '#fff', borderRadius: 20, boxShadow: '0 12px 48px rgba(11,29,58,.12)', padding: '40px 36px' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: '#FFF4DC', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <Package size={24} color="#F5A623" />
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 900, color: '#0B1D3A', marginBottom: 8 }}>What product do you need?</h1>
          <p style={{ fontSize: 14, color: '#9AA3B5', lineHeight: 1.6 }}>
            Tell us what you're looking for and we'll connect you with verified suppliers
          </p>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', marginBottom: 20 }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9AA3B5', pointerEvents: 'none' }} />
          <input value={query} onChange={e => setQuery(e.target.value)}
            placeholder="Enter product / service..."
            style={{ width: '100%', padding: '12px 12px 12px 36px', borderRadius: 10, border: '1.5px solid #EEF1F6', fontSize: 14, fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', transition: 'border-color .2s' }}
            onFocus={e => e.target.style.borderColor = '#F5A623'}
            onBlur={e => e.target.style.borderColor = '#EEF1F6'} />
        </div>

        {/* Results / popular */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 20 }}>
          {(query ? filtered : popularCategories).map(cat => (
            <button key={cat} onClick={() => onSelect(cat)}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: 10, border: '1.5px solid #EEF1F6', background: '#FAFBFC', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left', transition: 'all .15s' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#F5A623'; (e.currentTarget as HTMLElement).style.background = '#FFF9EE'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#EEF1F6'; (e.currentTarget as HTMLElement).style.background = '#FAFBFC'; }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: '#0B1D3A' }}>{cat}</span>
              <ChevronRight size={15} color="#D8DDE8" />
            </button>
          ))}
          {query && filtered.length === 0 && (
            <button onClick={() => onSelect('Generic / Other')}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: 10, border: '1.5px solid #F5A623', background: '#FFF9EE', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: '#0B1D3A' }}>Continue with "{query}"</span>
              <ChevronRight size={15} color="#F5A623" />
            </button>
          )}
        </div>

        <button onClick={() => onSelect('Generic / Other')}
          style={{ width: '100%', padding: '13px', background: '#0B1D3A', color: '#F5A623', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          Continue → <ArrowRight size={15} />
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
  const [form, setForm] = useState<Record<string, any>>({
    productType, buyerName: '', buyerEmail: '', buyerCompany: '', phone: '',
    quantity: '', location: '', budgetMin: '', budgetMax: '', targetPrice: '',
    description: '', targetDeliveryDate: '', categoryId: '',
    frequency: '',
  });

  const setField = (key: string, val: any) => setForm(f => ({ ...f, [key]: val }));

  // Auto-select first category once cats load, if none selected
  useEffect(() => {
    if ((cats as any[]).length > 0 && !form.categoryId) {
      setField('categoryId', (cats as any[])[0]?.id || '');
    }
  }, [(cats as any[]).length]);

  /** Ensure a draft exists before moving off step 1 */
  const ensureDraft = async (): Promise<string | null> => {
    if (formId) return formId;
    const categoryId = form.categoryId || (cats as any[])[0]?.id || '';
    if (!categoryId) return null; // categories not loaded yet — shouldn't happen, but guard anyway
    try {
      setDraftCreating(true);
      const d: any = await enquiriesApi.createDraft({
        requirement: productType,
        categoryId,
        quantity: form.quantity || '1',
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
      const description = `Product: ${productType}\n\nSpecifications:\n${Object.entries(specData).filter(([, v]) => v && String(v).length > 0)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`).join('\n')
        }${form.description ? '\n\nAdditional Details:\n' + form.description : ''}`;

      return enquiriesApi.complete(id, {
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
      });
    },
    onSuccess: () => setDone(true),
  });

  const handleNextFromSpecs = async () => {
    // Create draft lazily when the user moves off step 1
    await ensureDraft();
    setStep('buyer');
  };

  if (done) return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center', background: '#fff', borderRadius: 20, padding: '48px 40px', maxWidth: 480, boxShadow: '0 12px 48px rgba(11,29,58,.12)' }}>
        <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#ECFDF5', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <CheckCircle2 size={36} color="#10B981" />
        </div>
        <h2 style={{ fontSize: 24, fontWeight: 900, color: '#0B1D3A', marginBottom: 8 }}>RFQ Submitted!</h2>
        <p style={{ fontSize: 14, color: '#9AA3B5', lineHeight: 1.7, marginBottom: 28 }}>
          Your requirement has been submitted. Our matching engine is finding verified suppliers. You'll receive quotes within 24 hours.
        </p>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => router.push('/buyer')} style={{ flex: 1, padding: '12px', background: '#0B1D3A', color: '#F5A623', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
            View Dashboard
          </button>
          <button onClick={() => router.push('/rfq')} style={{ flex: 1, padding: '12px', background: '#F8F9FC', color: '#0B1D3A', border: '1.5px solid #EEF1F6', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
            Post Another
          </button>
        </div>
      </div>
    </div>
  );

  const STEPS = [
    { key: 'specs', label: 'Product Specs' },
    { key: 'buyer', label: 'Buyer Info' },
    { key: 'commercial', label: 'Commercial' },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: 24, maxWidth: 900, margin: '0 auto', padding: '32px 24px' }}>
      {/* Main form */}
      <div>
        {/* Step header */}
        <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #EEF1F6', padding: '20px 24px', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <span style={{ fontSize: 11, fontWeight: 700, background: '#FFF4DC', color: '#F5A623', padding: '3px 10px', borderRadius: 20 }}>REQUEST FOR QUOTATION</span>
          </div>
          <div style={{ display: 'flex', gap: 0 }}>
            {STEPS.map((s, i) => {
              const isDone = STEPS.indexOf(STEPS.find(x => x.key === step)!) > i;
              const active = s.key === step;
              return (
                <div key={s.key} style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: isDone ? '#10B981' : active ? '#F5A623' : '#F0F2F5', color: isDone || active ? '#fff' : '#9AA3B5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 12 }}>
                      {isDone ? '✓' : i + 1}
                    </div>
                    {i < 2 && <div style={{ height: 2, flex: 1, background: isDone ? '#10B981' : '#EEF1F6' }} />}
                  </div>
                  <p style={{ fontSize: 10, fontWeight: active ? 700 : 500, color: active ? '#F5A623' : '#9AA3B5', marginTop: 4 }}>{s.label}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #EEF1F6', padding: '24px' }}>
          <div style={{ marginBottom: 16 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: '#0B1D3A' }}>
              {step === 'specs' ? `${productType} — Specifications` :
                step === 'buyer' ? 'Your Contact Details' : 'Budget & Timeline'}
            </h2>
            <p style={{ fontSize: 12, color: '#9AA3B5', marginTop: 2 }}>
              {step === 'specs' ? 'Key specifications help suppliers give accurate quotes' :
                step === 'buyer' ? 'Suppliers will use these details to contact you' :
                  'Help suppliers understand your commercial requirements'}
            </p>
          </div>

          {/* STEP 1: Product specs (dynamic fields) */}
          {step === 'specs' && (
            <div>
              <div style={{ marginBottom: 16 }}>
                <label className="lbl">Category <span style={{ color: '#EF4444' }}>*</span></label>
                <select value={form.categoryId} onChange={e => setField('categoryId', e.target.value)} className="inp">
                  <option value="">Select a category</option>
                  {(cats as any[]).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                {fieldConfig.fields.map((f: any) => (
                  <div key={f.key} style={{ gridColumn: f.type === 'multiselect' ? '1 / -1' : 'auto' }}>
                    <label className="lbl">
                      {f.label}{f.required && <span style={{ color: '#EF4444' }}> *</span>}
                    </label>
                    <DynamicField field={f} value={form[f.key]} onChange={v => setField(f.key, v)} />
                  </div>
                ))}
              </div>
              <div>
                <label className="lbl">Additional Requirements / Notes</label>
                <textarea value={form.description} onChange={e => setField('description', e.target.value)}
                  className="inp inp-area" rows={3} placeholder="Any other specifications, certifications, delivery requirements..." />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
                <button
                  onClick={handleNextFromSpecs}
                  disabled={draftCreating || !(cats as any[]).length}
                  className="btn btn-primary">
                  {draftCreating ? 'Please wait...' : <>Next: Buyer Info <ArrowRight size={15} /></>}
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Buyer info */}
          {step === 'buyer' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                {[
                  { key: 'buyerName', label: 'Your Name', req: true },
                  { key: 'buyerEmail', label: 'Email', req: true },
                  { key: 'buyerCompany', label: 'Company Name', req: false },
                  { key: 'phone', label: 'Phone Number', req: true },
                ].map(({ key, label, req }) => (
                  <div key={key}>
                    <label className="lbl">{label}{req && <span style={{ color: '#EF4444' }}> *</span>}</label>
                    <input value={form[key] || ''} onChange={e => setField(key, e.target.value)}
                      type={key === 'buyerEmail' ? 'email' : key === 'phone' ? 'tel' : 'text'}
                      className="inp" placeholder={label} />
                  </div>
                ))}
              </div>
              <div>
                <label className="lbl">Delivery Location <span style={{ color: '#EF4444' }}>*</span></label>
                <LocationSearch value={form.location} onChange={city => setField('location', city)} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}>
                <button onClick={() => setStep('specs')} className="btn btn-ghost">← Back</button>
                <button onClick={() => setStep('commercial')} className="btn btn-primary">
                  Next: Budget <ArrowRight size={15} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Commercial */}
          {step === 'commercial' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
                <div>
                  <label className="lbl">Budget Min (₹)</label>
                  <input value={form.budgetMin || ''} onChange={e => setField('budgetMin', e.target.value)}
                    type="number" min="0" className="inp" placeholder="e.g. 10000" />
                </div>
                <div>
                  <label className="lbl">Budget Max (₹)</label>
                  <input value={form.budgetMax || ''} onChange={e => setField('budgetMax', e.target.value)}
                    type="number" min="0" className="inp" placeholder="e.g. 50000" />
                </div>
                <div>
                  <label className="lbl">Target Delivery Date</label>
                  <input value={form.targetDeliveryDate || ''} onChange={e => setField('targetDeliveryDate', e.target.value)}
                    type="date" className="inp" min={new Date().toISOString().split('T')[0]} />
                </div>
                <div>
                  <label className="lbl">Frequency</label>
                  <select value={form.frequency || ''} onChange={e => setField('frequency', e.target.value)} className="inp">
                    <option value="">Select...</option>
                    {['One-time', 'Weekly', 'Monthly', 'Quarterly', 'Annual'].map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              </div>

              {completeMutation.isError && (
                <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#DC2626', marginBottom: 16 }}>
                  Failed to submit. Please check your details and try again.
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <button onClick={() => setStep('buyer')} className="btn btn-ghost">← Back</button>
                <button
                  onClick={() => completeMutation.mutate()}
                  disabled={completeMutation.isPending || !form.buyerName || !form.buyerEmail || !form.location}
                  className="btn btn-primary" style={{ padding: '12px 28px', fontSize: 15 }}>
                  {completeMutation.isPending ? 'Submitting...' : 'Submit Requirement →'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right: RFQ Strength */}
      <div style={{ position: 'sticky', top: 24, alignSelf: 'start' }}>
        <RFQStrength form={form} />
      </div>
    </div>
  );
}

// ── Main RFQ page ─────────────────────────────────────────────────────────────
export default function RFQPage() {
  const searchParams = { get: (_: string) => '' } as { get: (k: string) => string | null };
  const draftId = searchParams.get('id') || undefined;
  const preProduct = searchParams.get('product') || undefined;
  const [productType, setProductType] = useState<string | null>(preProduct || null);

  return (
    <div style={{ minHeight: '100vh', background: '#F8F9FC', fontFamily: 'Plus Jakarta Sans, Inter, sans-serif' }}>
      {/* Navbar */}
      <nav style={{ background: '#0B1D3A', padding: '0 40px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50 }}>
        <a href="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: '#F5A623', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 15, color: '#0B1D3A' }}>G</div>
          <span style={{ color: '#fff', fontWeight: 800, fontSize: 16 }}>GullyHub</span>
        </a>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <a href="/manufacturers" style={{ color: 'rgba(255,255,255,.7)', fontSize: 13, textDecoration: 'none' }}>Browse Suppliers</a>
          <a href="/auth/login" style={{ background: '#F5A623', color: '#0B1D3A', padding: '7px 16px', borderRadius: 8, fontSize: 13, fontWeight: 700, textDecoration: 'none' }}>Sign In</a>
        </div>
      </nav>

      {!productType
        ? <Step1ProductSelect onSelect={setProductType} />
        : <Step2RFQForm productType={productType} draftId={draftId} />
      }
    </div>
  );
}
