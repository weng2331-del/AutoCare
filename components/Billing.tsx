
import React, { useState } from 'react';
import { UserRole, Invoice, PaymentMethod } from '../types';
import { 
  FileText, 
  DollarSign, 
  Download, 
  Plus, 
  Search, 
  Filter, 
  AlertCircle, 
  TrendingUp, 
  CreditCard, 
  Wallet, 
  Landmark, 
  QrCode, 
  Coins, 
  Loader2, 
  CheckCircle,
  MessageCircle,
  Mail
} from 'lucide-react';
import InvoiceModal from './InvoiceModal';
import { generateInvoicePDF } from '../services/pdfService';

interface BillingProps {
  role: UserRole;
  invoices: Invoice[];
  onAddInvoice: (invoice: Omit<Invoice, 'id'>) => void;
  onUpdateInvoice: (id: string, updates: Partial<Invoice>) => void;
}

const Billing: React.FC<BillingProps> = ({ role, invoices, onAddInvoice, onUpdateInvoice }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [showPaymentSelector, setShowPaymentSelector] = useState<string | null>(null);

  const filteredInvoices = invoices.filter(inv => 
    inv.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalReceivables = invoices.reduce((sum, inv) => sum + inv.amount, 0);
  const unpaidInvoices = invoices.filter(inv => inv.status !== 'PAID');
  const unpaidAmount = unpaidInvoices.reduce((sum, inv) => sum + inv.amount, 0);
  const overdueAmount = invoices.filter(inv => inv.status === 'OVERDUE').reduce((sum, inv) => sum + inv.amount, 0);

  const getMethodIcon = (method?: PaymentMethod) => {
    switch (method) {
      case PaymentMethod.CASH: return <Coins size={14} className="text-amber-500" />;
      case PaymentMethod.TNG: 
      case PaymentMethod.DUITNOW: return <QrCode size={14} className="text-blue-500" />;
      case PaymentMethod.CREDIT_CARD: return <CreditCard size={14} className="text-purple-500" />;
      case PaymentMethod.ONLINE_BANKING: return <Landmark size={14} className="text-emerald-500" />;
      default: return <Wallet size={14} className="text-slate-300" />;
    }
  };

  const handleDownload = (invoice: Invoice) => {
    setDownloadingId(invoice.id);
    setTimeout(() => {
      generateInvoicePDF(invoice);
      setDownloadingId(null);
    }, 1000);
  };

  const handleMarkPaid = (id: string, method: PaymentMethod) => {
    onUpdateInvoice(id, { 
      status: 'PAID', 
      paymentMethod: method 
    });
    setShowPaymentSelector(null);
  };

  const handleShareWhatsApp = (invoice: Invoice) => {
    const text = `*AutoCare Invoice Details*\n\n` +
      `Invoice #: ${invoice.id}\n` +
      `Customer: ${invoice.customerName}\n` +
      `Date: ${invoice.date}\n` +
      `Amount: *RM ${invoice.amount.toFixed(2)}*\n` +
      `Status: ${invoice.status}\n\n` +
      `Thank you for choosing AutoCare AI!`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleShareEmail = (invoice: Invoice) => {
    const subject = `Invoice ${invoice.id} from AutoCare AI`;
    const body = `Hello ${invoice.customerName},\n\n` +
      `Here are the details for your recent service invoice:\n\n` +
      `Invoice ID: ${invoice.id}\n` +
      `Date: ${invoice.date}\n` +
      `Total Amount: RM ${invoice.amount.toFixed(2)}\n` +
      `Status: ${invoice.status}\n\n` +
      `You can view your full dashboard for more details.\n\n` +
      `Best regards,\nAutoCare AI Team`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Billing & Invoices</h2>
          <p className="text-slate-500">Track payments, generated invoices, and outstanding balances.</p>
        </div>
        {role !== UserRole.CUSTOMER && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20 active:scale-[0.98]"
          >
            <Plus size={20} />
            Create Invoice
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
          <p className="text-slate-500 text-sm font-medium">Total Lifetime Billing</p>
          <h3 className="text-2xl font-bold text-slate-800 mt-1">RM {totalReceivables.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
          <div className="mt-2 flex items-center gap-1 text-xs text-emerald-600 font-bold">
            <TrendingUp size={14} /> Overall Activity
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
          <p className="text-slate-500 text-sm font-medium">Outstanding Balance</p>
          <h3 className="text-2xl font-bold text-slate-800 mt-1">RM {unpaidAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
          <p className="text-xs text-slate-400 mt-2">{unpaidInvoices.length} invoices pending</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
          <p className="text-slate-500 text-sm font-medium">Overdue Invoices</p>
          <h3 className="text-2xl font-bold text-amber-600 mt-1">RM {overdueAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
          <div className="mt-2 flex items-center gap-1 text-xs text-amber-600 font-bold">
            <AlertCircle size={14} /> Attention required
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b bg-slate-50/50 flex flex-col md:flex-row gap-4 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by invoice # or customer..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="flex items-center gap-2 px-3 py-2 border rounded-lg text-sm font-medium hover:bg-white bg-slate-50">
            <Filter size={18} />
            Filter
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider border-b">
                <th className="px-6 py-4">Invoice #</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Method</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.length > 0 ? filteredInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-800">{inv.id}</span>
                      <span className="text-[10px] text-slate-400 font-medium">{inv.date}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-slate-600">{inv.customerName}</span>
                  </td>
                  <td className="px-6 py-4 font-bold text-slate-800 text-sm">
                    RM {inv.amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                      {getMethodIcon(inv.paymentMethod)}
                      <span>{inv.paymentMethod || '—'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                      inv.status === 'PAID' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                      inv.status === 'UNPAID' ? 'bg-blue-100 text-blue-700 border-blue-200' : 'bg-red-100 text-red-700 border-red-200'
                    }`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-1.5 items-center">
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleShareWhatsApp(inv)}
                          className="p-2 text-emerald-500 hover:bg-emerald-50 rounded-lg transition-all"
                          title="Share via WhatsApp"
                        >
                          <MessageCircle size={18} />
                        </button>
                        <button 
                          onClick={() => handleShareEmail(inv)}
                          className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-all"
                          title="Share via Email"
                        >
                          <Mail size={18} />
                        </button>
                      </div>

                      <div className="h-4 w-[1px] bg-slate-200 mx-1 opacity-0 group-hover:opacity-100"></div>

                      {role !== UserRole.CUSTOMER && inv.status !== 'PAID' && (
                        <div className="relative">
                          {showPaymentSelector === inv.id ? (
                            <div className="absolute right-0 bottom-full mb-2 bg-white border rounded-xl shadow-xl p-2 z-50 flex flex-col gap-1 w-40">
                              <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 px-2 py-1">Method?</p>
                              {[PaymentMethod.CASH, PaymentMethod.DUITNOW, PaymentMethod.TNG, PaymentMethod.CREDIT_CARD, PaymentMethod.ONLINE_BANKING].map(m => (
                                <button 
                                  key={m}
                                  onClick={() => handleMarkPaid(inv.id, m)}
                                  className="text-[10px] font-bold text-left px-2 py-1.5 hover:bg-slate-50 rounded flex items-center gap-2"
                                >
                                  {getMethodIcon(m)} {m}
                                </button>
                              ))}
                              <button 
                                onClick={() => setShowPaymentSelector(null)}
                                className="text-[9px] font-black text-center mt-1 text-red-500 py-1 hover:bg-red-50 rounded uppercase"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button 
                              onClick={() => setShowPaymentSelector(inv.id)}
                              className="flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter hover:bg-emerald-100 border border-emerald-100 transition-all"
                            >
                              <CheckCircle size={14} /> Mark Paid
                            </button>
                          )}
                        </div>
                      )}

                      <button 
                        onClick={() => handleDownload(inv)}
                        disabled={downloadingId === inv.id}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all disabled:opacity-50" 
                        title="Download PDF"
                      >
                        {downloadingId === inv.id ? <Loader2 className="animate-spin" size={18} /> : <Download size={18} />}
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400 italic text-sm">
                    No invoices recorded.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <InvoiceModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onConfirm={onAddInvoice}
      />
    </div>
  );
};

export default Billing;
