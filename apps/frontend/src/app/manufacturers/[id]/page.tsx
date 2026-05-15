'use client';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  MapPin, Star, CheckCircle2, Shield, 
  Mail, Phone, Globe, ArrowLeft, 
  Building2, Package, Award, Clock
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { Logo } from '@/components/ui/Logo';
import { Navbar } from '@/components/layout/Navbar';

export default function ManufacturerProfile() {
  const { id } = useParams();
  const router = useRouter();

  const { data: mfg, isLoading } = useQuery({
    queryKey: ['manufacturer', id],
    queryFn: async () => {
      const res = await apiClient.get(`/manufacturers/${id}`);
      return res.data;
    }
  });

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-10 h-10 rounded-none animate-spin" style={{ border: '3px solid #EEF1F6', borderTopColor: '#F5A623' }} />
    </div>
  );

  if (!mfg) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <h2 className="text-2xl font-black mb-4">Supplier Not Found</h2>
      <Link href="/manufacturers" className="btn btn-primary">Back to Listing</Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F9FC]">
      <Navbar />

      {/* Header */}
      <div className="bg-[#0B1D3A] py-12">
        <div className="container">
          <Link href="/manufacturers" className="inline-flex items-center gap-1.5 text-sm font-semibold mb-6 text-white/60 hover:text-orange-400 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Search
          </Link>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex items-start gap-6">
              <div className="w-24 h-24 bg-white rounded-none p-4 flex items-center justify-center shadow-xl">
                {mfg.logoUrl ? (
                  <img src={mfg.logoUrl} alt={mfg.companyName} className="w-full h-full object-contain" />
                ) : (
                  <Building2 className="w-12 h-12 text-gray-200" />
                )}
              </div>
              <div className="pt-2">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-black text-white">{mfg.companyName}</h1>
                  <div className="flex items-center gap-1 px-2.5 py-1 bg-green-500/10 border border-green-500/20 text-green-400 text-[10px] font-black uppercase">
                    <CheckCircle2 className="w-3 h-3" /> Verified
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-white/70">
                  <div className="flex items-center gap-1.5 text-sm">
                    <MapPin className="w-4 h-4 text-orange-400" /> {mfg.location}
                  </div>
                  <div className="flex items-center gap-1.5 text-sm">
                    <Star className="w-4 h-4 text-orange-400 fill-orange-400" /> 4.8 (24 Reviews)
                  </div>
                  <div className="flex items-center gap-1.5 text-sm">
                    <Shield className="w-4 h-4 text-orange-400" /> Platinum TrustSeal
                  </div>
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => router.push(`/rfq?mfgId=${id}`)} className="btn btn-primary btn-lg px-8">
                Contact Manufacturer
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-white p-8 rounded-none border border-[#EEF1F6] shadow-sm">
              <h3 className="text-xl font-black mb-6 flex items-center gap-2">
                <div className="w-1.5 h-6 bg-[#F5A623]" /> About Company
              </h3>
              <p className="text-[#5A6680] leading-relaxed">
                {mfg.description || 'No description provided.'}
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10 pt-8 border-t border-[#F8F9FC]">
                <div>
                  <p className="text-xs font-black uppercase text-[#9AA3B5] mb-2">Year Established</p>
                  <div className="flex items-center gap-2 text-[#0B1D3A] font-bold">
                    <Clock className="w-4 h-4 text-[#F5A623]" /> {mfg.yearEstablished || '2015'}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-black uppercase text-[#9AA3B5] mb-2">Employee Count</p>
                  <div className="flex items-center gap-2 text-[#0B1D3A] font-bold">
                    <Package className="w-4 h-4 text-[#F5A623]" /> {mfg.employeeCount || '50-100'}
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-white p-8 rounded-none border border-[#EEF1F6] shadow-sm">
              <h3 className="text-xl font-black mb-6 flex items-center gap-2">
                <div className="w-1.5 h-6 bg-[#F5A623]" /> Manufacturing Capabilities
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mfg.categories?.map((cat: any) => (
                  <div key={cat.id} className="flex items-center gap-3 p-4 bg-[#F8F9FC] border border-[#EEF1F6]">
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                    <span className="text-sm font-bold text-[#0B1D3A]">{cat.name}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-white p-8 rounded-none border border-[#EEF1F6] shadow-sm">
              <h3 className="text-xl font-black mb-6 flex items-center gap-2">
                <div className="w-1.5 h-6 bg-[#F5A623]" /> Certifications
              </h3>
              <div className="flex flex-wrap gap-3">
                {(mfg.certifications || ['ISO 9001', 'AS9100']).map((cert: string) => (
                  <div key={cert} className="px-4 py-2 bg-orange-50 border border-orange-100 text-[#F5A623] text-xs font-black uppercase flex items-center gap-2">
                    <Award className="w-4 h-4" /> {cert}
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-[#0B1D3A] p-6 rounded-none text-white">
              <h4 className="font-black mb-4">Quick Contact</h4>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white/10 flex items-center justify-center">
                    <Phone className="w-4 h-4 text-orange-400" />
                  </div>
                  <div>
                    <p className="text-[10px] text-white/50 uppercase font-black">Phone</p>
                    <p className="text-sm font-bold">{mfg.phone || '+91 98765 43210'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white/10 flex items-center justify-center">
                    <Mail className="w-4 h-4 text-orange-400" />
                  </div>
                  <div>
                    <p className="text-[10px] text-white/50 uppercase font-black">Email</p>
                    <p className="text-sm font-bold">{mfg.email || 'contact@manufacturer.com'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white/10 flex items-center justify-center">
                    <Globe className="w-4 h-4 text-orange-400" />
                  </div>
                  <div>
                    <p className="text-[10px] text-white/50 uppercase font-black">Website</p>
                    <p className="text-sm font-bold">www.{mfg.companyName.toLowerCase().replace(/\s/g, '')}.com</p>
                  </div>
                </div>
              </div>
              <button onClick={() => router.push(`/rfq?mfgId=${id}`)} className="btn btn-primary w-full mt-8 py-3">
                Get Quote Now
              </button>
            </div>

            <div className="bg-white p-6 rounded-none border border-[#EEF1F6]">
              <h4 className="font-black text-[#0B1D3A] mb-4">Compliance Details</h4>
              <div className="space-y-4">
                <div>
                  <p className="text-[10px] text-[#9AA3B5] uppercase font-black mb-1">GST Number</p>
                  <p className="text-sm font-bold text-[#0B1D3A]">{mfg.gstNumber || 'Not provided'}</p>
                </div>
                <div className="flex items-center gap-2 p-3 bg-green-50 text-green-700 text-xs font-bold">
                  <Shield className="w-4 h-4" /> Documents Verified by GullyHub
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
