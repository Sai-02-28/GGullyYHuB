'use client';
import { useState, useEffect } from 'react';
import { 
  Plus, Pencil, Trash2, ChevronRight, Hash, 
  Layers, Settings2, Search, Info, AlertTriangle,
  FolderTree, Target, Activity, CheckCircle2
} from 'lucide-react';
import { 
  useIndustries, useCreateIndustry, useUpdateIndustry, useDeleteIndustry,
  useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory,
  useCapabilities, useCreateCapability, useUpdateCapability, useDeleteCapability,
} from '@/hooks/useApi';
import { useToast } from '@/components/ui/Toast';
import { AutosuggestInput } from '@/components/ui/AutosuggestInput';

// --- Types ---
interface Industry {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  _count?: { categories: number };
}

interface Category {
  id: string;
  name: string;
  slug: string;
  industryId: string;
  _count?: { capabilities: number };
}

interface Capability {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
}

export default function AdminTaxonomyPage() {
  const { toast } = useToast();
  
  // --- Global State ---
  const [selectedIndustry, setSelectedIndustry] = useState<Industry | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  
  // --- Form States ---
  const [industryForm, setIndustryForm] = useState({ name: '', icon: '' });
  const [categoryForm, setCategoryForm] = useState({ name: '', industryId: '' });
  const [editingId, setEditingId] = useState<string | null>(null);

  // --- API Hooks ---
  const { data: industries = [], isLoading: loadingInd } = useIndustries();
  const { data: categories = [], isLoading: loadingCat } = useCategories(selectedIndustry?.id);
  const { data: capabilities = [], isLoading: loadingCap } = useCapabilities(selectedCategory?.id);

  const createInd = useCreateIndustry();
  const updateInd = useUpdateIndustry();
  const deleteInd = useDeleteIndustry();

  const createCat = useCreateCategory();
  const updateCat = useUpdateCategory();
  const deleteCat = useDeleteCategory();

  const createCap = useCreateCapability();
  const updateCap = useUpdateCapability();
  const deleteCap = useDeleteCapability();

  // --- Reset logic ---
  const resetForms = () => {
    setIndustryForm({ name: '', icon: '' });
    setCategoryForm({ name: '', industryId: '' });
    setEditingId(null);
  };

  // --- Industry Actions ---
  const handleIndustryAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!industryForm.name.trim()) return;
    try {
      if (editingId) {
        await updateInd.mutateAsync({ id: editingId, name: industryForm.name.trim() });
        toast('Industry updated successfully', 'success');
      } else {
        await createInd.mutateAsync(industryForm.name.trim());
        toast('New industry created', 'success');
      }
      resetForms();
    } catch (err: any) {
      toast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  const handleDeleteIndustry = async (id: string, name: string) => {
    if (!confirm(`CAUTION: Deleting Industry "${name}" will remove all its categories and capabilities. Proceed?`)) return;
    try {
      await deleteInd.mutateAsync(id);
      if (selectedIndustry?.id === id) {
        setSelectedIndustry(null);
        setSelectedCategory(null);
      }
      toast('Industry removed', 'info');
    } catch (err: any) {
      toast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  // --- Category Actions ---
  const handleCategoryAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryForm.name.trim() || !categoryForm.industryId) return;
    try {
      if (editingId) {
        await updateCat.mutateAsync({ 
          id: editingId, 
          data: { name: categoryForm.name.trim(), industryId: categoryForm.industryId } 
        });
        toast('Category updated', 'success');
      } else {
        await createCat.mutateAsync({ 
          name: categoryForm.name.trim(), 
          industryId: categoryForm.industryId 
        });
        toast('New category added', 'success');
      }
      resetForms();
    } catch (err: any) {
      toast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!confirm(`Delete Category "${name}" and all its capabilities?`)) return;
    try {
      await deleteCat.mutateAsync(id);
      if (selectedCategory?.id === id) setSelectedCategory(null);
      toast('Category removed', 'info');
    } catch (err: any) {
      toast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  // --- Capability Actions ---
  const handleAddCapability = async (name: string) => {
    if (!selectedCategory) {
      toast('Please select a category first', 'warning');
      return;
    }
    try {
      await createCap.mutateAsync({ name, categoryId: selectedCategory.id });
      toast(`Capability "${name}" added`, 'success');
    } catch (err: any) {
      toast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  const handleDeleteCapability = async (id: string) => {
    try {
      await deleteCap.mutateAsync(id);
      toast('Capability removed', 'info');
    } catch (err: any) {
      toast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  // --- Helpers ---
  const slugify = (t: string) => t.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <FolderTree className="w-7 h-7 text-orange-500" />
            Marketplace Taxonomy
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Restructure and manage the Industry → Main Category → Capability hierarchy for RFQ routing.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 bg-slate-100 border border-slate-200 text-[10px] font-black uppercase tracking-widest text-slate-500 rounded-none">
            3-Level Hierarchy Enforced
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-12 gap-6">
        
        {/* COLUMN 1: Industries */}
        <div className="col-span-12 lg:col-span-3 space-y-4">
          <div className="bg-white border border-slate-200 rounded-none shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-600 flex items-center gap-2">
                <Target className="w-3.5 h-3.5" /> Industries
              </h3>
              <button 
                onClick={() => { resetForms(); setEditingId(null); }}
                className="text-orange-500 hover:text-orange-600 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            
            <div className="p-2 space-y-1 max-h-[500px] overflow-y-auto">
              {loadingInd ? (
                Array(5).fill(0).map((_, i) => <div key={i} className="h-10 bg-slate-50 animate-pulse mb-1" />)
              ) : industries.map((ind: Industry) => (
                <div 
                  key={ind.id}
                  onClick={() => { setSelectedIndustry(ind); setSelectedCategory(null); }}
                  className={`group flex items-center justify-between p-2.5 cursor-pointer transition-all border-l-2 ${
                    selectedIndustry?.id === ind.id 
                      ? 'bg-orange-50 border-orange-500 text-orange-700 font-bold' 
                      : 'border-transparent hover:bg-slate-50 text-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-lg">{ind.icon || '🏭'}</span>
                    <span className="text-sm truncate">{ind.name}</span>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={(e) => { e.stopPropagation(); setEditingId(ind.id); setIndustryForm({ name: ind.name, icon: ind.icon || '' }); }}
                      className="p-1 hover:text-orange-500"
                    ><Pencil className="w-3 h-3" /></button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDeleteIndustry(ind.id, ind.name); }}
                      className="p-1 hover:text-red-500"
                    ><Trash2 className="w-3 h-3" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Create/Edit Industry Form */}
          <div className="bg-slate-50 border border-slate-200 p-4 space-y-3">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              {editingId ? 'Edit Industry' : 'New Industry'}
            </h4>
            <form onSubmit={handleIndustryAction} className="space-y-3">
              <input 
                className="inp text-sm w-full" 
                placeholder="Industry Name"
                value={industryForm.name}
                onChange={(e) => setIndustryForm({ ...industryForm, name: e.target.value })}
              />
              {industryForm.name && (
                <div className="text-[10px] text-slate-400 font-mono">
                  Slug: {slugify(industryForm.name)}
                </div>
              )}
              <div className="flex gap-2">
                <button type="submit" className="btn btn-primary btn-sm flex-1">
                  {editingId ? 'Update' : 'Create'}
                </button>
                {editingId && (
                  <button type="button" onClick={resetForms} className="btn btn-ghost btn-sm">Cancel</button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* COLUMN 2: Main Categories */}
        <div className="col-span-12 lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-none shadow-sm overflow-hidden h-full">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-600 flex items-center gap-2">
                <Layers className="w-3.5 h-3.5" /> Main Categories
              </h3>
              {selectedIndustry && (
                <button 
                  onClick={() => { resetForms(); setCategoryForm({ name: '', industryId: selectedIndustry.id }); }}
                  className="text-orange-500 hover:text-orange-600 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              )}
            </div>

            {!selectedIndustry ? (
              <div className="p-12 text-center text-slate-400">
                <Info className="w-8 h-8 mx-auto mb-3 opacity-20" />
                <p className="text-sm">Select an industry to manage categories</p>
              </div>
            ) : (
              <div className="p-2 space-y-1 max-h-[500px] overflow-y-auto">
                {loadingCat ? (
                  Array(5).fill(0).map((_, i) => <div key={i} className="h-10 bg-slate-50 animate-pulse mb-1" />)
                ) : categories.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-sm">No categories found in {selectedIndustry.name}</div>
                ) : categories.map((cat: Category) => (
                  <div 
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat)}
                    className={`group flex items-center justify-between p-3 cursor-pointer transition-all border-l-2 ${
                      selectedCategory?.id === cat.id 
                        ? 'bg-slate-900 border-orange-500 text-white font-bold' 
                        : 'border-transparent hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <div className="flex flex-col truncate">
                      <span className="text-sm truncate">{cat.name}</span>
                      <span className={`text-[10px] uppercase font-bold ${selectedCategory?.id === cat.id ? 'text-orange-400' : 'text-slate-400'}`}>
                        {cat._count?.capabilities || 0} Capabilities
                      </span>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={(e) => { e.stopPropagation(); setEditingId(cat.id); setCategoryForm({ name: cat.name, industryId: cat.industryId }); }}
                        className="p-1 hover:text-orange-500"
                      ><Pencil className="w-3 h-3" /></button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleDeleteCategory(cat.id, cat.name); }}
                        className="p-1 hover:text-red-500"
                      ><Trash2 className="w-3 h-3" /></button>
                      <ChevronRight className="w-4 h-4 text-slate-300 ml-1" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedIndustry && (
            <div className="bg-slate-50 border border-slate-200 p-4 space-y-3">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                {editingId ? 'Edit Category' : 'New Category in ' + selectedIndustry.name}
              </h4>
              <form onSubmit={handleCategoryAction} className="space-y-3">
                <input 
                  className="inp text-sm w-full" 
                  placeholder="Main Category Name"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                />
                <div className="relative">
                  <select 
                    className="inp text-sm w-full appearance-none"
                    value={categoryForm.industryId}
                    onChange={(e) => setCategoryForm({ ...categoryForm, industryId: e.target.value })}
                  >
                    <option value="">-- Move to Industry --</option>
                    {industries.map((ind: Industry) => (
                      <option key={ind.id} value={ind.id}>{ind.name}</option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="btn btn-primary btn-sm flex-1">
                    {editingId ? 'Update' : 'Add Category'}
                  </button>
                  {editingId && (
                    <button type="button" onClick={resetForms} className="btn btn-ghost btn-sm">Cancel</button>
                  )}
                </div>
              </form>
            </div>
          )}
        </div>

        {/* COLUMN 3: Capabilities */}
        <div className="col-span-12 lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-none shadow-md overflow-hidden min-h-[400px]">
            <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-orange-400 flex items-center gap-2">
                <Activity className="w-3.5 h-3.5" /> Taxonomy Capabilities
              </h3>
            </div>

            {!selectedCategory ? (
              <div className="p-12 text-center text-slate-400 flex flex-col items-center justify-center min-h-[300px]">
                <Settings2 className="w-10 h-10 mb-4 opacity-20" />
                <p className="text-sm font-medium">Select a main category to manage its capabilities</p>
                <p className="text-xs mt-2 max-w-[200px]">Capabilities are the exact technical services matched to RFQs.</p>
              </div>
            ) : (
              <div className="flex flex-col h-full">
                {/* Autosuggest Box */}
                <div className="p-5 bg-slate-50 border-b border-slate-200">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Add to {selectedCategory.name}</span>
                    <span className="text-[10px] font-bold text-orange-500 bg-orange-50 px-2 py-0.5 border border-orange-100">Autosuggestion Active</span>
                  </div>
                  <AutosuggestInput 
                    categoryId={selectedCategory.id}
                    onSelect={handleAddCapability}
                    placeholder="Type to search or add new capability..."
                  />
                  <div className="mt-3 flex items-start gap-2 p-3 bg-blue-50 border border-blue-100 rounded-none">
                    <Info className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                    <p className="text-[11px] text-blue-700 leading-relaxed">
                      <strong>Pro-tip:</strong> Use standardized names (e.g., "5 Axis Machining" instead of "Five axis cnc") to improve marketplace matching precision.
                    </p>
                  </div>
                </div>

                {/* List */}
                <div className="p-4 space-y-2 max-h-[400px] overflow-y-auto bg-white">
                  {loadingCap ? (
                    Array(8).fill(0).map((_, i) => <div key={i} className="h-10 bg-slate-50 animate-pulse mb-1" />)
                  ) : capabilities.length === 0 ? (
                    <div className="p-12 text-center text-slate-300 italic text-sm">No capabilities defined yet. Use the search box above to add some.</div>
                  ) : (
                    <div className="grid grid-cols-1 gap-2">
                      {capabilities.map((cap: Capability) => (
                        <div 
                          key={cap.id}
                          className="flex items-center justify-between p-3 bg-white border border-slate-100 group hover:border-orange-200 hover:shadow-sm transition-all"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-2 h-2 bg-orange-400"></div>
                            <div>
                              <p className="text-sm font-bold text-slate-800">{cap.name}</p>
                              <p className="text-[10px] font-mono text-slate-400">slug: {cap.slug}</p>
                            </div>
                          </div>
                          <button 
                            onClick={() => handleDeleteCapability(cap.id)}
                            className="p-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Guidelines Card */}
          <div className="bg-slate-900 p-5 border-l-4 border-orange-500 text-white">
            <h4 className="text-xs font-black uppercase tracking-widest text-orange-400 mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> Governance Rules
            </h4>
            <ul className="space-y-2">
              <li className="flex items-start gap-2 text-xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-400 mt-0.5 flex-shrink-0" />
                <span>Industry → Category → Capability ONLY. Deep nesting is blocked at API level.</span>
              </li>
              <li className="flex items-start gap-2 text-xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-400 mt-0.5 flex-shrink-0" />
                <span>Slugs are unique across the system for clean SEO URLs and filtering.</span>
              </li>
              <li className="flex items-start gap-2 text-xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-400 mt-0.5 flex-shrink-0" />
                <span>Capabilities power the RFQ Matching Engine. Precision matters.</span>
              </li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
}
