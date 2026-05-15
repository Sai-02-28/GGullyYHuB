'use client';
import React from 'react';
import { useCategoryPerformance } from '@/hooks/useApi';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer
} from 'recharts';
import { TrendingUp, AlertCircle, Zap, RefreshCcw, BarChart3, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function MarketplaceIntelligence() {
  const { data: performance, isLoading, refetch } = useCategoryPerformance();
  const router = useRouter();

  if (isLoading) return <div className="h-64 bg-[#F8F9FC] animate-pulse" />;

  if (!performance || performance.length === 0) return (
    <div className="admin-card text-center py-12 bg-[#F8F9FC] border border-dashed border-[#EEF1F6]">
      <h3 className="text-lg font-bold text-[#0B1D3A]">No Intelligence Data Available</h3>
      <p className="text-xs text-[#9AA3B5] mt-2 font-medium">Add more enquiries and approved manufacturers to see insights.</p>
      <button 
        onClick={() => refetch()} 
        className="btn btn-outline btn-sm mt-6"
      >
        <RefreshCcw size={14} className="mr-2" /> Refresh Engine
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#0B1D3A] flex items-center gap-2">
            <BarChart3 className="text-[#F5A623]" /> Marketplace Intelligence
          </h2>
          <p className="text-xs text-[#9AA3B5] font-bold uppercase tracking-widest mt-1">Operational Analytics Overview</p>
        </div>
        <button 
          onClick={() => router.push('/admin/marketplace-intelligence')}
          className="btn btn-primary btn-sm"
        >
          <Zap size={14} className="mr-2" /> View Full Insights
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="admin-card">
          <h3 className="text-[10px] font-black text-[#0B1D3A] uppercase tracking-widest mb-6 flex items-center gap-2">
            <TrendingUp size={14} className="text-green-600" /> Demand Distribution
          </h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={performance?.slice(0, 5)}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF1F6" />
                <XAxis dataKey="categoryName" fontSize={9} fontWeight="bold" tick={{fill: '#9AA3B5'}} tickLine={false} axisLine={false} />
                <YAxis fontSize={9} fontWeight="bold" tick={{fill: '#9AA3B5'}} tickLine={false} axisLine={false} />
                <RechartsTooltip 
                  contentStyle={{ background: '#fff', border: '1px solid #EEF1F6', fontSize: 10, fontWeight: 'bold' }} 
                />
                <Bar dataKey="totalEnquiries" fill="#0B1D3A" name="Enquiries" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="admin-card space-y-4">
          <h3 className="text-[10px] font-black text-[#0B1D3A] uppercase tracking-widest flex items-center gap-2">
            <AlertCircle size={14} className="text-[#F5A623]" /> Critical Opportunities
          </h3>
          <div className="space-y-3 overflow-y-auto max-h-[190px] pr-2">
            {performance?.filter((p:any) => p.categoryHealth === 'HIGH_DEMAND').slice(0, 4).map((p:any) => (
              <div key={p.id} className="flex items-center justify-between p-3 bg-[#F8F9FC] border-l-4 border-[#F5A623]">
                <div>
                  <p className="text-xs font-bold text-[#0B1D3A] uppercase tracking-tight">{p.categoryName}</p>
                  <p className="text-[9px] text-[#9AA3B5] font-bold mt-0.5">Ratio {p.demandSupplyRatio}:1</p>
                </div>
                <div className="text-right">
                  <p className="text-[9px] font-black text-[#F5A623] uppercase">Acquire Suppliers</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
