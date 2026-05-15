'use client';
import Link from 'next/link';
import { ArrowLeft, BookOpen, ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';

export default function ResourcesPage() {
  const resources = [
    { type:'GUIDE', title:'How to Choose the Right Manufacturer', desc:'A comprehensive guide to evaluating manufacturing partners based on capabilities, certifications, and track record. Learn what questions to ask and red flags to watch for.', time:'8 min read', tag:'For Buyers' },
    { type:'BEST PRACTICES', title:'RFQ Best Practices for Buyers', desc:'Learn how to write effective RFQs that get better responses and more accurate quotes from manufacturers. Includes templates and examples.', time:'6 min read', tag:'For Buyers' },
    { type:'STRATEGY', title:'Manufacturing Cost Optimization Tips', desc:'Strategic approaches to reduce manufacturing costs without compromising quality or delivery timelines. Proven methods used by top procurement teams.', time:'10 min read', tag:'Cost Saving' },
    { type:'QUALITY', title:'Quality Control & Inspection Standards', desc:'Understanding manufacturing quality standards, inspection protocols, and certification requirements. ISO, AS9100, IATF 16949 explained.', time:'7 min read', tag:'Quality' },
    { type:'GUIDE', title:'Understanding Manufacturing Certifications', desc:'A complete guide to ISO certifications, quality standards, and what they mean for your procurement decisions.', time:'9 min read', tag:'For Buyers' },
    { type:'STRATEGY', title:'Supplier Relationship Management', desc:'Build long-term partnerships with manufacturers that deliver consistent quality and reliability.', time:'11 min read', tag:'Strategy' },
    { type:'GUIDE', title:'How to Evaluate Manufacturer Samples', desc:'Step-by-step process for evaluating manufacturer samples before committing to large orders.', time:'5 min read', tag:'Quality' },
    { type:'BEST PRACTICES', title:'Negotiating with Manufacturers', desc:'Tips and tactics for negotiating better prices, payment terms, and lead times without damaging relationships.', time:'8 min read', tag:'Strategy' },
  ];

  return (
    <div style={{ background: '#F8F9FC', minHeight: '100vh' }}>
      <Navbar />
      <div style={{ background: '#0B1D3A', padding: '48px 0 32px' }}>
        <div className="container">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold mb-4 hover:text-orange-400 transition-colors" style={{ color: 'rgba(255,255,255,.6)' }}>
            <ArrowLeft className="w-4 h-4" />Back to Home
          </Link>
          <h1 className="text-3xl font-black text-white mb-2">Resources & Insights</h1>
          <p style={{ color: 'rgba(255,255,255,.6)' }}>Expert guidance for manufacturing procurement decisions</p>
        </div>
      </div>

      <div className="container py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {resources.map(r => (
            <div key={r.title} className="card group cursor-pointer">
              <div className="flex items-start justify-between mb-3">
                <div className="w-8 h-8 rounded-none flex items-center justify-center" style={{ background: '#FFF4DC', border: '1px solid #FECD6A' }}>
                  <BookOpen className="w-4 h-4" style={{ color: '#D48A0F' }} />
                </div>
                <span className="text-xs font-bold px-2 py-0.5 rounded-none" style={{ background: '#E8EDF4', color: '#0B1D3A' }}>{r.tag}</span>
              </div>
              <span className="text-xs font-bold uppercase tracking-wide" style={{ color: '#F5A623' }}>{r.type}</span>
              <h3 className="font-bold text-sm mt-2 mb-2 group-hover:text-orange-500 transition-colors leading-snug" style={{ color: '#0B1D3A' }}>{r.title}</h3>
              <p className="text-xs leading-relaxed mb-4" style={{ color: '#9AA3B5' }}>{r.desc}</p>
              <div className="flex items-center justify-between mt-auto">
                <span className="text-xs" style={{ color: '#9AA3B5' }}>{r.time}</span>
                <button className="flex items-center gap-1 text-xs font-bold transition-all hover:gap-2" style={{ color: '#F5A623' }}>
                  Read More <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
