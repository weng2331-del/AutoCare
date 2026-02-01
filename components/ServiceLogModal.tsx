
import React, { useState, useEffect } from 'react';
import { X, Wrench, FileText, Plus, Trash2, DollarSign, Loader2, Car, User, Save } from 'lucide-react';
import { ServiceRecord, InventoryItem } from '../types';

interface ServiceLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (record: any) => void;
  inventory: InventoryItem[];
  record?: any; // Optional prop for editing
}

const ServiceLogModal: React.FC<ServiceLogModalProps> = ({ isOpen, onClose, onConfirm, inventory, record }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    vehicle: '',
    customer: '',
    type: 'Maintenance',
    technicalReport: '',
    laborCost: 0,
    partsUsed: [] as { partId: string; name: string; quantity: number; cost: number }[]
  });

  useEffect(() => {
    if (record) {
      setFormData({
        vehicle: record.vehicle || '',
        customer: record.customer || '',
        type: record.type || 'Maintenance',
        technicalReport: record.technicalReport || '',
        laborCost: record.laborCost || 0,
        partsUsed: record.partsUsed || []
      });
    } else {
      setFormData({
        vehicle: '',
        customer: '',
        type: 'Maintenance',
        technicalReport: '',
        laborCost: 0,
        partsUsed: []
      });
    }
  }, [record, isOpen]);

  if (!isOpen) return null;

  const handleAddPart = (partId: string) => {
    const part = inventory.find(p => p.id === partId);
    if (!part) return;

    setFormData(prev => ({
      ...prev,
      partsUsed: [...prev.partsUsed, { 
        partId: part.id, 
        name: part.partName, 
        quantity: 1, 
        cost: part.price 
      }]
    }));
  };

  const handleRemovePart = (index: number) => {
    setFormData(prev => ({
      ...prev,
      partsUsed: prev.partsUsed.filter((_, i) => i !== index)
    }));
  };

  const calculateTotal = () => {
    const partsTotal = formData.partsUsed.reduce((sum, p) => sum + (p.cost * p.quantity), 0);
    return partsTotal + Number(formData.laborCost);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    setTimeout(() => {
      onConfirm({
        ...formData,
        date: record?.date || new Date().toISOString().split('T')[0],
        totalCost: calculateTotal(),
        status: record?.status || 'COMPLETED'
      });
      setIsSubmitting(false);
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-300 flex flex-col max-h-[90vh]">
        <div className="p-6 border-b flex justify-between items-center bg-slate-50">
          <div>
            <h3 className="text-xl font-bold text-slate-800 tracking-tight">
              {record ? 'Update Service Record' : 'Log New Service Record'}
            </h3>
            <p className="text-sm text-slate-500">
              {record ? `Modifying record ID: ${record.id}` : 'Record technical details and parts used'}
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white border border-transparent hover:border-slate-200 rounded-full transition-all">
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Vehicle</label>
              <div className="relative">
                <Car className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  required
                  type="text"
                  placeholder="Toyota Camry (2020)"
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm"
                  value={formData.vehicle}
                  onChange={(e) => setFormData({...formData, vehicle: e.target.value})}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Customer Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  required
                  type="text"
                  placeholder="John Doe"
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm"
                  value={formData.customer}
                  onChange={(e) => setFormData({...formData, customer: e.target.value})}
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Service Type</label>
            <select
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm bg-white"
              value={formData.type}
              onChange={(e) => setFormData({...formData, type: e.target.value})}
            >
              <option value="Maintenance">Full Maintenance</option>
              <option value="Brake Repair">Brake Repair</option>
              <option value="Engine Work">Engine Work</option>
              <option value="Electrical">Electrical System</option>
              <option value="Body Work">Body Work</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Technical Report (Internal Notes)</label>
            <textarea
              required
              placeholder="Detailed technical findings, work performed, and recommendations..."
              rows={4}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm resize-none"
              value={formData.technicalReport}
              onChange={(e) => setFormData({...formData, technicalReport: e.target.value})}
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Parts Used</label>
              <div className="relative">
                <select 
                  className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100 outline-none cursor-pointer"
                  onChange={(e) => {
                    if (e.target.value) handleAddPart(e.target.value);
                    e.target.value = "";
                  }}
                >
                  <option value="">+ Add Part from Inventory</option>
                  {inventory.map(item => (
                    <option key={item.id} value={item.id}>{item.partName} (RM {item.price})</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
              {formData.partsUsed.length === 0 ? (
                <div className="text-center py-4 border border-dashed rounded-xl text-slate-400 text-xs">
                  No parts added to this record yet.
                </div>
              ) : (
                formData.partsUsed.map((p, idx) => (
                  <div key={idx} className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100 group">
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-700">{p.name}</p>
                      <p className="text-xs text-slate-400">Unit Cost: RM {p.cost}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <input 
                        type="number" 
                        min="1" 
                        className="w-16 px-2 py-1 border rounded text-sm text-center"
                        value={p.quantity}
                        onChange={(e) => {
                          const newParts = [...formData.partsUsed];
                          newParts[idx].quantity = Number(e.target.value);
                          setFormData({...formData, partsUsed: newParts});
                        }}
                      />
                      <button 
                        type="button"
                        onClick={() => handleRemovePart(idx)}
                        className="text-slate-300 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Labour Cost (RM)</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  required
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm font-bold text-slate-800"
                  value={formData.laborCost}
                  onChange={(e) => setFormData({...formData, laborCost: Number(e.target.value)})}
                />
              </div>
            </div>
            <div className="bg-slate-900 rounded-2xl p-4 flex flex-col justify-center items-end shadow-inner">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Total Calculation</span>
              <span className="text-2xl font-black text-emerald-400">RM {calculateTotal().toFixed(2)}</span>
            </div>
          </div>
        </form>

        <div className="p-6 bg-slate-50 border-t flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all active:scale-[0.98]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            onClick={handleSubmit}
            className="flex-1 bg-emerald-600 text-white px-4 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all active:scale-[0.98] disabled:opacity-70 shadow-lg shadow-emerald-500/20"
          >
            {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : (
              <>
                {record ? <Save size={20} /> : <FileText size={20} />}
                {record ? 'Save Changes' : 'Confirm Record'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ServiceLogModal;
