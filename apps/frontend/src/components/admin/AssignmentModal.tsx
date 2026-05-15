'use client';
import { useState, useEffect } from 'react';
import { X, AlertCircle, CheckCircle2 } from 'lucide-react';
import { apiClient, salesAssignmentApi } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';

interface AssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  category: { id: string; name: string };
  onSuccess: () => void;
}

const DEFAULT_FORM = {
  assignedToId: '',
  priority: 'MEDIUM',
  notes: '',
  acquisitionGoal: 5,
  deadline: '',
};

export function AssignmentModal({ isOpen, onClose, category, onSuccess }: AssignmentModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({ ...DEFAULT_FORM });

  useEffect(() => {
    if (isOpen) {
      setFormData({ ...DEFAULT_FORM });
      setError(null);
      setSuccess(false);
      setLoading(false);
    }
  }, [isOpen]);

  const { data: admins, isLoading: loadingAdmins } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => apiClient.get('/users?role=ADMIN').then(r => r.data),
    enabled: isOpen,
    staleTime: 5 * 60 * 1000,
  });

  if (!isOpen) return null;

  const handleClose = () => {
    if (!loading) onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.assignedToId || !formData.deadline) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await salesAssignmentApi.create({
        categoryId: category.id,
        assignedToId: formData.assignedToId,
        priority: formData.priority,
        notes: formData.notes || undefined,
        acquisitionGoal: Number(formData.acquisitionGoal),
        deadline: new Date(formData.deadline).toISOString(),
      });
      setSuccess(true);
      onSuccess();
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to create assignment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-bg" onClick={handleClose}>
      <div className="modal max-w-md p-0 overflow-hidden" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="bg-[#0B1D3A] p-5 text-white flex items-center justify-between">
          <div>
            <h3 className="font-bold">Assign Sales Team</h3>
            <p className="text-[10px] text-white/50 uppercase font-black mt-1">Target: {category.name}</p>
          </div>
          <button onClick={handleClose} className="p-1 hover:bg-white/10 transition-colors">
            <X size={18} />
          </button>
        </div>

        {success ? (
          <div className="p-12 text-center">
            <div className="w-14 h-14 bg-green-50 border border-green-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="text-green-600 w-7 h-7" />
            </div>
            <h4 className="text-base font-bold text-[#0B1D3A] mb-1">Assignment Created</h4>
            <p className="text-sm text-[#9AA3B5]">The sales task has been logged successfully.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-100 flex items-start gap-2 text-red-600 text-xs font-bold">
                <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="lbl lbl-req">Sales Employee</label>
              <select
                required
                className="inp"
                value={formData.assignedToId}
                onChange={e => setFormData(f => ({ ...f, assignedToId: e.target.value }))}
                disabled={loadingAdmins}
              >
                <option value="">{loadingAdmins ? 'Loading...' : 'Select employee...'}</option>
                {(admins ?? []).map((admin: any) => (
                  <option key={admin.id} value={admin.id}>{admin.name}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="lbl">Priority</label>
                <select
                  className="inp"
                  value={formData.priority}
                  onChange={e => setFormData(f => ({ ...f, priority: e.target.value }))}
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical</option>
                </select>
              </div>
              <div>
                <label className="lbl">Acquisition Goal</label>
                <input
                  type="number"
                  min="1"
                  className="inp"
                  value={formData.acquisitionGoal}
                  onChange={e => setFormData(f => ({ ...f, acquisitionGoal: Number(e.target.value) }))}
                />
              </div>
            </div>

            <div>
              <label className="lbl lbl-req">Target Deadline</label>
              <input
                type="date"
                required
                className="inp"
                value={formData.deadline}
                onChange={e => setFormData(f => ({ ...f, deadline: e.target.value }))}
              />
            </div>

            <div>
              <label className="lbl">Strategic Notes</label>
              <textarea
                rows={3}
                placeholder="Specific instructions for the sales team..."
                className="inp-area"
                value={formData.notes}
                onChange={e => setFormData(f => ({ ...f, notes: e.target.value }))}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={handleClose} disabled={loading} className="btn btn-ghost flex-1">
                Cancel
              </button>
              <button type="submit" disabled={loading} className="btn btn-primary flex-1">
                {loading ? 'Saving...' : 'Create Assignment'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
