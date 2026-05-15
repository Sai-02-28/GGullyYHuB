'use client';
import Link from 'next/link';
export default function AboutPage() {
  return (
    <div style={{ background:'#F8F9FC', minHeight:'100vh' }}>
      <div style={{ background:'#0B1D3A', padding:'60px 0' }}>
        <div className="container text-center">
          <h1 className="text-4xl font-black text-white mb-3">About GullyHub</h1>
          <p style={{ color:'rgba(255,255,255,.6)' }}>India's most trusted B2B manufacturing marketplace</p>
        </div>
      </div>
      <div className="container py-16 max-w-4xl mx-auto space-y-10">
        {[
          { title:'Our Mission', content:'GullyHub connects India\'s manufacturing ecosystem by making it easy for buyers to find verified manufacturers and for manufacturers to reach qualified buyers. We eliminate inefficiencies in traditional B2B procurement through technology.' },
          { title:'Who We Are', content:'GullyHub is a product of Gully Sales Private Limited, headquartered in Bengaluru, Karnataka. Founded in 2024, we are building the most comprehensive manufacturing marketplace for the Indian market.' },
          { title:'Our Story', content:'We saw firsthand how difficult it was for buyers to find reliable manufacturers and for manufacturers to reach buyers outside their geography. GullyHub was born out of this gap — a platform where trust, technology, and transparency drive manufacturing procurement.' },
        ].map(s => (
          <div key={s.title} className="bg-white rounded-none p-8" style={{ border:'1px solid #EEF1F6' }}>
            <h2 className="text-2xl font-bold mb-4" style={{ color:'#0B1D3A' }}>{s.title}</h2>
            <p className="leading-relaxed" style={{ color:'#5A6680' }}>{s.content}</p>
          </div>
        ))}
        <div className="bg-white rounded-none p-8" style={{ border:'1px solid #EEF1F6' }}>
          <h2 className="text-2xl font-bold mb-4" style={{ color:'#0B1D3A' }}>Contact Us</h2>
          <div className="space-y-2 text-sm" style={{ color:'#5A6680' }}>
            <p>📍 #257, 3rd Floor, Sri Nanjundeshwara Complex, Nagarbhavi 8th Block, Bengaluru - 560072</p>
            <p>📞 <a href="tel:+918095858589" style={{ color:'#F5A623', fontWeight:600 }}>+91-8095858589</a></p>
            <p>✉️ <a href="mailto:hello@gullysales.com" style={{ color:'#F5A623', fontWeight:600 }}>hello@gullysales.com</a></p>
            <p>🌐 <a href="https://www.gullysales.com" target="_blank" rel="noopener noreferrer" style={{ color:'#F5A623', fontWeight:600 }}>www.gullysales.com</a></p>
          </div>
        </div>
        <div className="text-center"><Link href="/" className="btn btn-primary">← Back to Home</Link></div>
      </div>
    </div>
  );
}
