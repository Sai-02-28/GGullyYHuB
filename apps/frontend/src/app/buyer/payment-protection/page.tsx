import { Shield, CheckCircle2, AlertCircle, FileText, HelpCircle, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function PaymentProtectionPage() {
  return (
    <div style={{ background: '#F0F4FA', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
        <div className="space-y-5">
        {/* Hero */}
        <div className="rounded-2xl p-8 text-white" style={{ background: 'linear-gradient(135deg,#0B1D3A,#1A3157)' }}>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(245,166,35,.2)', border: '1px solid rgba(245,166,35,.4)' }}>
              <Shield className="w-7 h-7" style={{ color: '#F5A623' }} />
            </div>
            <div>
              <h1 className="text-2xl font-black">Payment Protection</h1>
              <p style={{ color: 'rgba(255,255,255,.6)' }}>Your purchases are secured with GullyHub Protection</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-6">
            {[{ num: 'â‚¹50L', label: 'Max Coverage' }, { num: '98%', label: 'Claim Success' }, { num: '48 hrs', label: 'Resolution Time' }].map(s => (
              <div key={s.label} className="text-center p-3 rounded-xl" style={{ background: 'rgba(255,255,255,.08)' }}>
                <p className="text-2xl font-black" style={{ color: '#F5A623' }}>{s.num}</p>
                <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,.6)' }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Coverage */}
        <div className="bg-white rounded-2xl p-6" style={{ border: '1px solid #EEF1F6' }}>
          <h2 className="font-bold text-lg mb-4" style={{ color: '#0B1D3A' }}>What's Covered</h2>
          <div className="grid grid-cols-2 gap-4">
            {[
              { title: 'Non-Delivery Protection', desc: 'Full refund if the supplier fails to deliver the goods.' },
              { title: 'Quality Mismatch', desc: 'Coverage if goods don't match the agreed specifications.' },
              { title: 'Fraud Protection', desc: 'Protected against fraudulent suppliers on GullyHub.' },
              { title: 'Advance Payment Safety', desc: 'Advance payments are held in escrow until delivery confirmed.' },
              { title: 'Partial Delivery', desc: 'Proportional refund for incomplete order deliveries.' },
              { title: 'Document Disputes', desc: 'Support for invoice and documentation discrepancies.' },
            ].map(c => (
              <div key={c.title} className="flex items-start gap-3 p-4 rounded-xl" style={{ background: '#F8F9FC', border: '1px solid #EEF1F6' }}>
                <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: '#16A34A' }} />
                <div>
                  <p className="font-bold text-sm" style={{ color: '#0B1D3A' }}>{c.title}</p>
                  <p className="text-xs mt-0.5" style={{ color: '#9AA3B5' }}>{c.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Claim Process */}
        <div className="bg-white rounded-2xl p-6" style={{ border: '1px solid #EEF1F6' }}>
          <h2 className="font-bold text-lg mb-4" style={{ color: '#0B1D3A' }}>How to File a Claim</h2>
          <div className="space-y-4">
            {[
              { step: '01', title: 'Raise a Support Ticket', desc: 'Go to Support Tickets and select "Payment Issue" category with full details.' },
              { step: '02', title: 'Submit Evidence', desc: 'Provide order details, screenshots, invoices, and communication records.' },
              { step: '03', title: 'Review Process', desc: 'Our team reviews within 48 hours and contacts both parties for verification.' },
              { step: '04', title: 'Resolution', desc: 'Refund processed or supplier reminded. Typically resolved within 5-7 business days.' },
            ].map((s, i) => (
              <div key={s.step} className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black flex-shrink-0 text-sm"
                  style={{ background: '#0B1D3A', color: '#F5A623' }}>{s.step}</div>
                <div className="flex-1">
                  <p className="font-bold text-sm" style={{ color: '#0B1D3A' }}>{s.title}</p>
                  <p className="text-sm mt-0.5" style={{ color: '#9AA3B5' }}>{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FAQs */}
        <div className="bg-white rounded-2xl p-6" style={{ border: '1px solid #EEF1F6' }}>
          <h2 className="font-bold text-lg mb-4" style={{ color: '#0B1D3A' }}>FAQs</h2>
          <div className="space-y-4">
            {[
              { q: 'How long do I have to file a claim?', a: 'Claims must be filed within 30 days of the expected delivery date.' },
              { q: 'What is the maximum claim amount?', a: 'GullyHub Payment Protection covers up to â‚¹50 lakh per transaction.' },
              { q: 'Does this cover all transactions?', a: 'Coverage applies to all verified transactions processed through the GullyHub platform.' },
            ].map((faq, i) => (
              <div key={i} className="p-4 rounded-xl" style={{ background: '#F8F9FC', border: '1px solid #EEF1F6' }}>
                <p className="font-bold text-sm flex items-center gap-2" style={{ color: '#0B1D3A' }}>
                  <HelpCircle className="w-4 h-4" style={{ color: '#F5A623' }} />{faq.q}
                </p>
                <p className="text-sm mt-2 ml-6" style={{ color: '#5A6680' }}>{faq.a}</p>
              </div>
            ))}
          </div>
        </div>

        <Link href="/buyer/tickets/new" className="btn btn-primary w-full justify-center btn-lg">
          <FileText className="w-4 h-4" />File a Claim <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </BuyerLayout>
  );
}

