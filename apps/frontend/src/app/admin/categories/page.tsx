'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Check, ArrowRight, ChevronRight, Sparkles, LayoutList } from 'lucide-react';
import { industriesApi } from '@/lib/api';
import {
  useIndustries, useCreateIndustry, useUpdateIndustry, useDeleteIndustry,
  useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory,
  useCapabilities, useCreateCapability, useUpdateCapability, useDeleteCapability,
} from '@/hooks/useApi';
import { useToast } from '@/components/ui/Toast';

function Stepper({ step }: { step: number }) {
  const steps = [{ n:1, label:'Industry' },{ n:2, label:'Categories' },{ n:3, label:'Capabilities' }];
  return (
    <div style={{ display:'flex', alignItems:'center', gap:0, marginBottom:28 }}>
      {steps.map((s, i) => {
        const done = step > s.n, active = step === s.n;
        return (
          <div key={s.n} style={{ display:'flex', alignItems:'center' }}>
            <div style={{ textAlign:'center' }}>
              <div style={{ width:36, height:36, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:14, margin:'0 auto', background:done?'#10B981':active?'#F5A623':'#F0F2F5', color:done||active?'#fff':'#9AA3B5', border:`2px solid ${done?'#10B981':active?'#F5A623':'#EEF1F6'}` }}>
                {done?'✓':s.n}
              </div>
              <p style={{ fontSize:10, fontWeight:700, color:'#9AA3B5', marginTop:4 }}>Step {s.n}</p>
              <p style={{ fontSize:11, fontWeight:active?800:600, color:active?'#F5A623':done?'#10B981':'#9AA3B5' }}>{s.label}</p>
            </div>
            {i < 2 && <div style={{ width:80, height:2, background:done?'#10B981':'#EEF1F6', margin:'0 8px', marginBottom:28 }} />}
          </div>
        );
      })}
    </div>
  );
}

function Step1({ onNext, selected, setSelected }: any) {
  const { data: industries = [], isLoading } = useIndustries();
  const createInd = useCreateIndustry();
  const updateInd = useUpdateIndustry();
  const deleteInd = useDeleteIndustry();
  const { toast } = useToast();
  const [showAdd, setShowAdd] = useState(false);
  const [addName, setAddName] = useState('');
  const [editId, setEditId] = useState<string|null>(null);
  const [editName, setEditName] = useState('');

  const handleAdd = async () => {
    if (!addName.trim()) { toast('Industry name is required','warning'); return; }
    try { await createInd.mutateAsync(addName.trim()); toast(`"${addName}" added!`,'success'); setAddName(''); setShowAdd(false); }
    catch (e:any) { toast(e?.response?.data?.message??'Failed','error'); }
  };
  const handleUpdate = async () => {
    if (!editName.trim()||!editId) return;
    try { await updateInd.mutateAsync({ id:editId, name:editName.trim() }); toast('Updated!','success'); setEditId(null); }
    catch (e:any) { toast(e?.response?.data?.message??'Update failed','error'); }
  };
  const handleDelete = async (id:string, name:string) => {
    if (!confirm(`Delete "${name}"? All categories/capabilities under it will be deleted.`)) return;
    try { await deleteInd.mutateAsync(id); if(selected?.id===id) setSelected(null); toast('Industry deleted','info'); }
    catch (e:any) { toast(e?.response?.data?.message??'Delete failed','error'); }
  };
  const handleNext = () => {
    if (!selected) { toast('Please select an industry first','warning'); return; }
    onNext();
  };

  return (
    <div className="admin-card space-y-5">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div>
          <h2 style={{ fontWeight:800, color:'#0B1D3A', fontSize:16 }}>Manage Industries (Step 1)</h2>
          <p style={{ fontSize:12, color:'#9AA3B5', marginTop:2 }}>Click a row to select, then click Next to add categories</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn btn-primary btn-sm"><Plus style={{ width:14,height:14 }}/> Add Industry</button>
      </div>

      {showAdd && (
        <div style={{ padding:16, borderRadius:10, background:'#FFF9EE', border:'1px solid #FECD6A' }}>
          <label className="lbl">New Industry Name</label>
          <div style={{ display:'flex', gap:8 }}>
            <input value={addName} onChange={e=>setAddName(e.target.value)} className="inp" style={{ flex:1 }}
              placeholder="e.g. Pharmaceutical & Healthcare"
              onKeyDown={e=>e.key==='Enter'&&handleAdd()} autoFocus />
            <button onClick={handleAdd} disabled={createInd.isPending} className="btn btn-success"><Check style={{ width:15,height:15 }}/> Add</button>
            <button onClick={() => { setShowAdd(false); setAddName(''); }} className="btn btn-ghost">Cancel</button>
          </div>
        </div>
      )}

      <div style={{ borderRadius:10, overflow:'hidden', border:'1px solid #EEF1F6' }}>
        <table className="tbl">
          <thead><tr><th style={{ width:48 }}>#</th><th>Industry Name</th><th style={{ width:120 }}>Categories</th><th style={{ width:100 }}>Actions</th></tr></thead>
          <tbody>
            {isLoading ? Array(4).fill(0).map((_,i)=>(<tr key={i}><td colSpan={4}><div className="shim h-4 w-full"/></td></tr>))
            : (industries as any[]).length===0 ? (<tr><td colSpan={4} style={{ textAlign:'center',padding:'32px 0',color:'#9AA3B5',fontSize:13 }}>No industries yet.</td></tr>)
            : (industries as any[]).map((ind:any, idx:number) => (
              <tr key={ind.id} onClick={() => { if(editId!==ind.id) setSelected(selected?.id===ind.id?null:ind); }}
                style={{ cursor:'pointer', background:selected?.id===ind.id?'#FFF9EE':undefined, borderLeft:`3px solid ${selected?.id===ind.id?'#F5A623':'transparent'}` }}>
                <td style={{ color:'#9AA3B5',fontSize:12 }}>{idx+1}</td>
                <td>
                  {editId===ind.id ? (
                    <div style={{ display:'flex',gap:6 }} onClick={e=>e.stopPropagation()}>
                      <input value={editName} onChange={e=>setEditName(e.target.value)} className="inp" style={{ fontSize:13,padding:'6px 10px' }}
                        onKeyDown={e=>{ if(e.key==='Enter')handleUpdate(); if(e.key==='Escape')setEditId(null); }} autoFocus />
                      <button onClick={handleUpdate} disabled={updateInd.isPending} className="btn btn-success btn-sm">Save</button>
                      <button onClick={()=>setEditId(null)} className="btn btn-ghost btn-sm">✕</button>
                    </div>
                  ) : (
                    <div style={{ display:'flex',alignItems:'center',gap:8 }}>
                      <span style={{ fontWeight:600,color:'#0B1D3A',fontSize:14 }}>{ind.name}</span>
                      {selected?.id===ind.id && <span style={{ fontSize:10,fontWeight:700,background:'#F5A623',color:'#0B1D3A',padding:'2px 8px',borderRadius:20 }}>SELECTED</span>}
                    </div>
                  )}
                </td>
                <td><span className="tag">{ind._count?.categories??0} cats</span></td>
                <td onClick={e=>e.stopPropagation()}>
                  <div style={{ display:'flex',gap:4 }}>
                    <button onClick={()=>{ setEditId(ind.id); setEditName(ind.name); }} className="btn btn-ghost btn-sm" style={{ padding:'4px 6px' }}><Pencil style={{ width:13,height:13 }}/></button>
                    <button onClick={()=>handleDelete(ind.id,ind.name)} className="btn btn-ghost btn-sm" style={{ padding:'4px 6px',color:'#DC2626' }}><Trash2 style={{ width:13,height:13 }}/></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ display:'flex', justifyContent:'flex-end' }}>
        <button onClick={handleNext} className="btn btn-primary">Next: Categories <ArrowRight style={{ width:15,height:15 }}/></button>
      </div>
    </div>
  );
}

function Step2({ selectedIndustry, onNext, onBack }: any) {
  const { data: categories = [], isLoading } = useCategories(selectedIndustry?.id);
  const createCat = useCreateCategory(); const updateCat = useUpdateCategory(); const deleteCat = useDeleteCategory();
  const { toast } = useToast();
  const [newName, setNewName] = useState('');
  const [parentId, setParentId] = useState('');
  const [editId, setEditId] = useState<string|null>(null);
  const [editName, setEditName] = useState('');
  const [editParentId, setEditParentId] = useState('');

  const { data: suggestedParents = [] } = useQuery({
    queryKey: ['suggested-parents', selectedIndustry?.id],
    queryFn: () => industriesApi.getSuggestedParents(selectedIndustry.id),
    enabled: !!selectedIndustry?.id,
  });

  const existingParents = (categories as any[]).filter((c:any) => !c.parentId);
  const existingNames = new Set(existingParents.map((c:any) => c.name));
  const suggestionsNotAdded = (suggestedParents as string[]).filter(s => !existingNames.has(s));

  const addSuggested = async (name: string) => {
    try { await createCat.mutateAsync({ name, industryId:selectedIndustry.id, parentId:undefined }); toast(`"${name}" added!`,'success'); }
    catch (e:any) { toast(e?.response?.data?.message??'Failed','error'); }
  };

  const handleAdd = async () => {
    if (!newName.trim()) { toast('Category name is required','warning'); return; }
    try { await createCat.mutateAsync({ name:newName.trim(), industryId:selectedIndustry.id, parentId:parentId||undefined }); toast(`"${newName}" added!`,'success'); setNewName(''); setParentId(''); }
    catch (e:any) { toast(e?.response?.data?.message??'Failed','error'); }
  };
  const handleUpdate = async () => {
    if (!editId) return;
    try { await updateCat.mutateAsync({ id:editId, data:{ name:editName, parentId:editParentId||undefined } }); toast('Updated!','success'); setEditId(null); }
    catch (e:any) { toast(e?.response?.data?.message??'Failed','error'); }
  };
  const handleDelete = async (id:string, name:string) => {
    if (!confirm(`Delete "${name}"? All capabilities under it will also be deleted.`)) return;
    try { await deleteCat.mutateAsync(id); toast('Deleted','info'); }
    catch (e:any) { toast(e?.response?.data?.message??'Cannot delete — enquiries may use this category','error'); }
  };
  const handleNext = () => {
    if ((categories as any[]).length===0) { toast('Add at least one category first','warning'); return; }
    onNext();
  };

  return (
    <div className="admin-card space-y-5">
      <div>
        <h2 style={{ fontWeight:800, color:'#0B1D3A', fontSize:16 }}>Manage Categories (Step 2)</h2>
        <p style={{ fontSize:12, color:'#9AA3B5', marginTop:2 }}>Industry: <span style={{ fontWeight:700,color:'#F5A623' }}>{selectedIndustry?.name}</span></p>
      </div>

      {suggestionsNotAdded.length > 0 && (
        <div style={{ background:'#F0FFF4', border:'1px solid #BBF7D0', borderRadius:10, padding:16 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
            <Sparkles style={{ width:15,height:15,color:'#059669' }}/>
            <span style={{ fontSize:12, fontWeight:700, color:'#065F46' }}>Suggested Parent Categories — click to add instantly</span>
          </div>
          <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
            {suggestionsNotAdded.slice(0,10).map((s:string) => (
              <button key={s} onClick={()=>addSuggested(s)} disabled={createCat.isPending}
                style={{ padding:'4px 12px', borderRadius:20, fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit', background:'#fff', border:'1.5px solid #10B981', color:'#059669', transition:'all .15s' }}>
                + {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <div style={{ background:'#F8F9FC', border:'1px solid #EEF1F6', borderRadius:10, padding:16 }}>
        <p style={{ fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'.06em', color:'#9AA3B5', marginBottom:12 }}>Add New Category</p>
        <div style={{ display:'flex', gap:12 }}>
          <div style={{ flex:1 }}>
            <label className="lbl">Category Name <span style={{ color:'#EF4444' }}>*</span></label>
            <input value={newName} onChange={e=>setNewName(e.target.value)} className="inp" placeholder="e.g. CNC Machining" onKeyDown={e=>e.key==='Enter'&&handleAdd()}/>
          </div>
          <div style={{ flex:1 }}>
            <label className="lbl">Parent Category (optional)</label>
            <select value={parentId} onChange={e=>setParentId(e.target.value)} className="inp">
              <option value="">— No parent (top-level) —</option>
              {existingParents.map((c:any) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div style={{ display:'flex', alignItems:'flex-end' }}>
            <button onClick={handleAdd} disabled={createCat.isPending||!newName.trim()} className="btn btn-primary"><Plus style={{ width:15,height:15 }}/> Add</button>
          </div>
        </div>
      </div>

      <div style={{ borderRadius:10, overflow:'hidden', border:'1px solid #EEF1F6' }}>
        <table className="tbl">
          <thead><tr><th>Category Name</th><th>Parent Category</th><th>Industry</th><th>Actions</th></tr></thead>
          <tbody>
            {isLoading ? Array(3).fill(0).map((_,i)=>(<tr key={i}>{Array(4).fill(0).map((_,j)=>(<td key={j}><div className="shim h-4 w-24"/></td>))}</tr>))
            : (categories as any[]).length===0 ? (<tr><td colSpan={4} style={{ textAlign:'center',padding:'32px 0',color:'#9AA3B5',fontSize:13 }}>No categories yet. Use suggestions above or add manually.</td></tr>)
            : (categories as any[]).map((cat:any) => (
              <tr key={cat.id}>
                {editId===cat.id ? (
                  <>
                    <td><input value={editName} onChange={e=>setEditName(e.target.value)} className="inp" style={{ fontSize:13,padding:'6px 10px',width:160 }} autoFocus/></td>
                    <td>
                      <select value={editParentId} onChange={e=>setEditParentId(e.target.value)} className="inp" style={{ fontSize:13,padding:'6px 10px',width:160 }}>
                        <option value="">— No parent —</option>
                        {existingParents.filter((p:any)=>p.id!==cat.id).map((c:any)=><option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </td>
                    <td style={{ color:'#9AA3B5',fontSize:12 }}>{cat.industry?.name}</td>
                    <td><div style={{ display:'flex',gap:6 }}><button onClick={handleUpdate} disabled={updateCat.isPending} className="btn btn-success btn-sm">Save</button><button onClick={()=>setEditId(null)} className="btn btn-ghost btn-sm">✕</button></div></td>
                  </>
                ) : (
                  <>
                    <td style={{ fontWeight:600,color:'#0B1D3A' }}>{cat.name}</td>
                    <td>{cat.parent?<span className="tag">{cat.parent.name}</span>:<span style={{ color:'#D8DDE8',fontSize:12 }}>—</span>}</td>
                    <td style={{ color:'#9AA3B5',fontSize:12 }}>{cat.industry?.name}</td>
                    <td>
                      <div style={{ display:'flex',gap:4 }}>
                        <button onClick={()=>{ setEditId(cat.id); setEditName(cat.name); setEditParentId(cat.parentId??''); }} className="btn btn-ghost btn-sm" style={{ padding:'4px 6px' }}><Pencil style={{ width:13,height:13 }}/></button>
                        <button onClick={()=>handleDelete(cat.id,cat.name)} className="btn btn-ghost btn-sm" style={{ padding:'4px 6px',color:'#DC2626' }}><Trash2 style={{ width:13,height:13 }}/></button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ display:'flex', justifyContent:'space-between' }}>
        <button onClick={onBack} className="btn btn-ghost">← Back to Industry</button>
        <button onClick={handleNext} className="btn btn-primary">Next: Capabilities <ArrowRight style={{ width:15,height:15 }}/></button>
      </div>
    </div>
  );
}

function Step3({ selectedIndustry, onBack }: any) {
  const { data: allCategories = [] } = useCategories(selectedIndustry?.id);
  const [filterCatId, setFilterCatId] = useState('');
  const { data: capabilities = [], isLoading } = useCapabilities(filterCatId||undefined);
  const createCap = useCreateCapability(); const updateCap = useUpdateCapability(); const deleteCap = useDeleteCapability();
  const { toast } = useToast();
  const [newName, setNewName] = useState('');
  const [newCatId, setNewCatId] = useState('');
  const [editId, setEditId] = useState<string|null>(null);
  const [editName, setEditName] = useState('');
  const [editCatId, setEditCatId] = useState('');

  const displayCaps = filterCatId ? (capabilities as any[]) : [];
  // Wizard complete ONLY when a category is selected AND it has at least 1 capability
  const wizardDone = filterCatId && displayCaps.length > 0;

  const handleAdd = async () => {
    if (!newName.trim()) { toast('Capability name is required','warning'); return; }
    if (!newCatId) { toast('Select a category first','warning'); return; }
    try {
      await createCap.mutateAsync({ name:newName.trim(), categoryId:newCatId });
      toast(`"${newName}" added!`,'success'); setNewName('');
      if (!filterCatId) setFilterCatId(newCatId);
    } catch (e:any) { toast(e?.response?.data?.message??'Failed','error'); }
  };
  const handleUpdate = async () => {
    if (!editId) return;
    try { await updateCap.mutateAsync({ id:editId, data:{ name:editName, categoryId:editCatId } }); toast('Updated!','success'); setEditId(null); }
    catch (e:any) { toast(e?.response?.data?.message??'Failed','error'); }
  };
  const handleDelete = async (id:string, name:string) => {
    if (!confirm(`Delete capability "${name}"?`)) return;
    try { await deleteCap.mutateAsync(id); toast('Deleted','info'); }
    catch (e:any) { toast(e?.response?.data?.message??'Delete failed','error'); }
  };

  return (
    <div className="admin-card space-y-5">
      <div>
        <h2 style={{ fontWeight:800, color:'#0B1D3A', fontSize:16 }}>Manage Capabilities (Step 3)</h2>
        <p style={{ fontSize:12, color:'#9AA3B5', marginTop:2 }}>
          Industry: <span style={{ fontWeight:700,color:'#F5A623' }}>{selectedIndustry?.name}</span>
          {' · '}Select a category to view and add its capabilities
        </p>
      </div>

      <div style={{ background:'#F8F9FC', border:'1px solid #EEF1F6', borderRadius:10, padding:16 }}>
        <p style={{ fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'.06em', color:'#9AA3B5', marginBottom:12 }}>Add New Capability</p>
        <div style={{ display:'flex', gap:12 }}>
          <div style={{ flex:1 }}>
            <label className="lbl">Capability Name <span style={{ color:'#EF4444' }}>*</span></label>
            <input value={newName} onChange={e=>setNewName(e.target.value)} className="inp" placeholder="e.g. 5-Axis Machining" onKeyDown={e=>e.key==='Enter'&&handleAdd()}/>
          </div>
          <div style={{ flex:1 }}>
            <label className="lbl">Category <span style={{ color:'#EF4444' }}>*</span></label>
            <select value={newCatId} onChange={e=>setNewCatId(e.target.value)} className="inp">
              <option value="">Select category</option>
              {(allCategories as any[]).map((c:any)=><option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div style={{ display:'flex', alignItems:'flex-end' }}>
            <button onClick={handleAdd} disabled={createCap.isPending||!newName.trim()||!newCatId} className="btn btn-primary"><Plus style={{ width:15,height:15 }}/> Add</button>
          </div>
        </div>
      </div>

      {/* Filter — JUSTIFIED: Useful for large industries with 100+ capabilities; lets admin see per-category view */}
      <div style={{ display:'flex', alignItems:'flex-end', gap:10 }}>
        <div style={{ maxWidth:320 }}>
          <label className="lbl">View capabilities by Category</label>
          <select value={filterCatId} onChange={e=>setFilterCatId(e.target.value)} className="inp">
            <option value="">— Select a category to view its capabilities —</option>
            {(allCategories as any[]).map((c:any)=><option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        {filterCatId && <button onClick={()=>setFilterCatId('')} className="btn btn-ghost btn-sm">Clear ×</button>}
      </div>

      {!filterCatId ? (
        <div style={{ textAlign:'center', padding:'48px 0', borderRadius:10, border:'2px dashed #EEF1F6' }}>
          <LayoutList style={{ width:36,height:36,margin:'0 auto 12px',color:'#D8DDE8' }}/>
          <p style={{ fontSize:14, fontWeight:600, color:'#9AA3B5' }}>Select a category above to view its capabilities</p>
          <p style={{ fontSize:12, color:'#D8DDE8', marginTop:4 }}>Or add a new capability using the form above</p>
        </div>
      ) : (
        <div style={{ borderRadius:10, overflow:'hidden', border:'1px solid #EEF1F6' }}>
          <table className="tbl">
            <thead><tr><th>Capability Name</th><th>Category</th><th>Industry</th><th>Actions</th></tr></thead>
            <tbody>
              {isLoading ? Array(3).fill(0).map((_,i)=>(<tr key={i}>{Array(4).fill(0).map((_,j)=>(<td key={j}><div className="shim h-4 w-24"/></td>))}</tr>))
              : displayCaps.length===0 ? (<tr><td colSpan={4} style={{ textAlign:'center',padding:'24px 0',color:'#9AA3B5',fontSize:13 }}>No capabilities yet. Add one above.</td></tr>)
              : displayCaps.map((cap:any) => (
                <tr key={cap.id}>
                  {editId===cap.id ? (
                    <>
                      <td><input value={editName} onChange={e=>setEditName(e.target.value)} className="inp" style={{ fontSize:13,padding:'6px 10px',width:160 }} autoFocus/></td>
                      <td><select value={editCatId} onChange={e=>setEditCatId(e.target.value)} className="inp" style={{ fontSize:13,padding:'6px 10px',width:160 }}>{(allCategories as any[]).map((c:any)=><option key={c.id} value={c.id}>{c.name}</option>)}</select></td>
                      <td style={{ color:'#9AA3B5',fontSize:12 }}>{cap.category?.industry?.name}</td>
                      <td><div style={{ display:'flex',gap:6 }}><button onClick={handleUpdate} disabled={updateCap.isPending} className="btn btn-success btn-sm">Save</button><button onClick={()=>setEditId(null)} className="btn btn-ghost btn-sm">✕</button></div></td>
                    </>
                  ) : (
                    <>
                      <td style={{ fontWeight:600,color:'#0B1D3A' }}>{cap.name}</td>
                      <td><span className="tag">{cap.category?.name}</span></td>
                      <td style={{ color:'#9AA3B5',fontSize:12 }}>{cap.category?.industry?.name}</td>
                      <td>
                        <div style={{ display:'flex',gap:4 }}>
                          <button onClick={()=>{ setEditId(cap.id); setEditName(cap.name); setEditCatId(cap.categoryId); }} className="btn btn-ghost btn-sm" style={{ padding:'4px 6px' }}><Pencil style={{ width:13,height:13 }}/></button>
                          <button onClick={()=>handleDelete(cap.id,cap.name)} className="btn btn-ghost btn-sm" style={{ padding:'4px 6px',color:'#DC2626' }}><Trash2 style={{ width:13,height:13 }}/></button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {wizardDone && (
        <div style={{ display:'flex', alignItems:'center', gap:12, padding:'14px 18px', borderRadius:10, background:'#EDFAF4', border:'1px solid #86EFAC' }}>
          <div style={{ width:32,height:32,borderRadius:'50%',background:'#10B981',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}>
            <Check style={{ width:16,height:16,color:'#fff' }}/>
          </div>
          <div>
            <p style={{ fontSize:14, fontWeight:800, color:'#065F46' }}>Wizard Complete!</p>
            <p style={{ fontSize:12, color:'#059669', marginTop:2 }}>
              {displayCaps.length} capability(s) for this category. You can continue adding more or go to Manufacturers.
            </p>
          </div>
        </div>
      )}

      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <button onClick={onBack} className="btn btn-ghost">← Back to Categories</button>
        <a href="/admin/manufacturers" className="btn btn-primary" style={{ textDecoration:'none', display:'flex', alignItems:'center', gap:6 }}>
          Go to Manufacturers <ChevronRight style={{ width:15,height:15 }}/>
        </a>
      </div>
    </div>
  );
}

export default function CategoriesPage() {
  const [step, setStep] = useState(1);
  const [selectedIndustry, setSelectedIndustry] = useState<any>(null);
  return (
    <div className="space-y-6">
      <div>
        <h1 style={{ fontSize:22, fontWeight:800, color:'#0B1D3A' }}>Categories</h1>
        <p style={{ fontSize:13, color:'#9AA3B5', marginTop:4 }}>Hierarchical category structure for manufacturer capabilities</p>
      </div>
      <Stepper step={step} />
      {step===1 && <Step1 selected={selectedIndustry} setSelected={setSelectedIndustry} onNext={()=>setStep(2)} />}
      {step===2 && <Step2 selectedIndustry={selectedIndustry} onNext={()=>setStep(3)} onBack={()=>setStep(1)} />}
      {step===3 && <Step3 selectedIndustry={selectedIndustry} onBack={()=>setStep(2)} />}
    </div>
  );
}
