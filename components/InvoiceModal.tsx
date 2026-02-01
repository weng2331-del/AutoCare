
import React, { useState } from 'react';
import { X, DollarSign, User, FileText, CreditCard, Loader2, Wallet } from 'lucide-react';
import { Invoice, PaymentMethod } from '../types';

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (invoice: Omit<Invoice, 'id'>) => void;
}

const InvoiceModal: React.FC<InvoiceModalProps> = ({ isOpen, onClose, onConfirm }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    customerName: '',
    customerId: 'temp-cust-id',
    amount: 0,
    status: 'UNPAID' as 'UNPAID' | 'PAID' | 'OVERDUE',
    paymentMethod: PaymentMethod.PENDING,
    serviceId: 'SR-manual'
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    setTimeout(() => {
      onConfirm({
        ...formData,
        date: new Date().toISOString().split('T')[0]
      });
      setIsSubmitting(false);
      onClose();
      // Reset
      setFormData({
        customerName: '',
        customerId: 'temp-cust-id',
        amount: 0,
        status: 'UNPAID',
        paymentMethod: PaymentMethod.PENDING,
        serviceId: 'SR-manual'
      });
    }, 800);
  };

  const handleStatusChange = (status: 'UNPAID' | 'PAID' | 'OVERDUE') => {
    setFormData(prev => ({
      ...prev, 
      status,
      // If setting to paid and method is still pending, default to Cash
      paymentMethod: status === 'PAID' && prev.paymentMethod === PaymentMethod.PENDING 
        ? PaymentMethod.CASH 
        : (status !== 'PAID' ? PaymentMethod.PENDING : prev.paymentMethod)
    }));
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
        <div className="p-6 border-b flex justify-between items-center bg-slate-50">
          <div>
            <h3 className="text-xl font-bold text-slate-800 tracking-tight">Create New Invoice</h3>
            <p className="text-sm text-slate-500">Generate a billing statement for a customer</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white border border-transparent hover:border-slate-200 rounded-full transition-all">
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Customer Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                required
                type="text"
                placeholder="Search or enter customer name"
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                value={formData.customerName}
                onChange={(e) => setFormData({...formData, customerName: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Amount (RM)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">RM</span>
              <input
                required
                type="number"
                step="0.01"
                placeholder="0.00"
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                value={formData.amount || ''}
                onChange={(e) => setFormData({...formData, amount: parseFloat(e.target.value)})}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Status</label>
              <select
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm bg-white"
                value={formData.status}
                onChange={(e) => handleStatusChange(e.target.value as any)}
              >
                <option value="UNPAID">Unpaid</option>
                <option value="PAID">Paid</option>
                <option value="OVERDUE">Overdue</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Payment Method</label>
              <div className="relative">
                <Wallet className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <select
                  disabled={formData.status !== 'PAID'}
                  className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm bg-white disabled:bg-slate-50 disabled:text-slate-400"
                  value={formData.paymentMethod}
                  onChange={(e) => setFormData({...formData, paymentMethod: e.target.value as PaymentMethod})}
                >
                  <option value={PaymentMethod.PENDING}>N/A (Unpaid)</option>
                  <option value={PaymentMethod.CASH}>Cash</option>
                  <option value={PaymentMethod.TNG}>Touch 'n Go</option>
                  <option value={PaymentMethod.DUITNOW}>DuitNow</option>
                  <option value={PaymentMethod.CREDIT_CARD}>Credit Card</option>
                  <option value={PaymentMethod.ONLINE_BANKING}>Online Banking</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Reference ID (Optional)</label>
            <div className="relative">
              <FileText className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="e.g. SR-101"
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                value={formData.serviceId}
                onChange={(e) => setFormData({...formData, serviceId: e.target.value})}
              />
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all active:scale-[0.98]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-all active:scale-[0.98] disabled:opacity-70 shadow-lg shadow-blue-500/20"
            >
              {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : 'Create Invoice'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InvoiceModal;
