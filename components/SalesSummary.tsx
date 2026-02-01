
import React, { useState, useMemo } from 'react';
import { Invoice } from '../types';
import { 
  DollarSign, 
  TrendingUp, 
  ArrowUpRight, 
  Calendar,
  FileText,
  FileSpreadsheet,
  Loader2,
  Table as TableIcon,
  Search,
  MessageCircle,
  Mail
} from 'lucide-react';
import { generatePDFFromElement } from '../services/pdfService';
import * as XLSX from 'xlsx';

interface SalesSummaryProps {
  invoices: Invoice[];
}

type Period = 'daily' | 'monthly' | 'yearly';

const SalesSummary: React.FC<SalesSummaryProps> = ({ invoices }) => {
  const [period, setPeriod] = useState<Period>('monthly');
  const [isExporting, setIsExporting] = useState<'PDF' | 'EXCEL' | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const stats = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const thisMonth = todayStr.substring(0, 7);
    const thisYear = todayStr.substring(0, 4);

    const filtered = invoices.filter(inv => {
      if (period === 'daily') return inv.date === todayStr;
      if (period === 'monthly') return inv.date.startsWith(thisMonth);
      if (period === 'yearly') return inv.date.startsWith(thisYear);
      return true;
    });

    const revenue = filtered.reduce((sum, inv) => sum + inv.amount, 0);
    const count = filtered.length;
    const average = count > 0 ? revenue / count : 0;

    return { revenue, count, average, filtered };
  }, [invoices, period]);

  const tableData = useMemo(() => {
    const data = stats.filtered;
    
    const filteredBySearch = data.filter(inv => 
      inv.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.id.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return filteredBySearch.sort((a, b) => b.date.localeCompare(a.date)).map(inv => ({
      label: inv.id,
      subLabel: inv.customerName,
      date: inv.date,
      amount: inv.amount,
      status: inv.status
    }));
  }, [stats.filtered, period, searchTerm]);

  const handleExportPDF = async () => {
    setIsExporting('PDF');
    await generatePDFFromElement('sales-report-content', `Sales_Report_${period}_${new Date().toISOString().split('T')[0]}.pdf`);
    setIsExporting(null);
  };

  const handleExportExcel = () => {
    setIsExporting('EXCEL');
    setTimeout(() => {
      try {
        const worksheet = XLSX.utils.json_to_sheet(tableData.map(item => ({
          'Transaction ID': item.label,
          'Customer': item.subLabel,
          'Date': item.date,
          'Amount (RM)': item.amount,
          'Status': item.status
        })));
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Sales Report");
        XLSX.writeFile(workbook, `AutoCare_Sales_${period}_${new Date().toISOString().split('T')[0]}.xlsx`);
      } finally {
        setIsExporting(null);
      }
    }, 500);
  };

  const handleShareWhatsApp = () => {
    const text = `AutoCare Sales Summary (${period.toUpperCase()}) - ${new Date().toLocaleDateString()}\nTotal Revenue: RM ${stats.revenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}\nTransactions: ${stats.count}\nAvg Ticket: RM ${stats.average.toFixed(2)}\n\nPlease refer to the system for the full transaction ledger.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleShareEmail = () => {
    const subject = `AutoCare Sales Report Summary - ${period.toUpperCase()} - ${new Date().toLocaleDateString()}`;
    const body = `Hello,\n\nHere is the AutoCare sales summary for the ${period} period as of ${new Date().toLocaleString()}:\n\nTotal Revenue: RM ${stats.revenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}\nTotal Transactions: ${stats.count}\nAverage Ticket Size: RM ${stats.average.toFixed(2)}\n\nBest regards,\nAutoCare AI Team`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Sales Intelligence</h2>
          <p className="text-sm text-slate-500">Actual revenue figures and transaction ledger.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-2">
            <button 
              onClick={handleShareWhatsApp}
              className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-100 transition-all active:scale-95"
              title="Share via WhatsApp"
            >
              <MessageCircle size={20} />
            </button>
            <button 
              onClick={handleShareEmail}
              className="p-2.5 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-all active:scale-95"
              title="Share via Email"
            >
              <Mail size={20} />
            </button>
          </div>
          <div className="h-8 w-[1px] bg-slate-200 mx-1"></div>
          <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
            {(['daily', 'monthly', 'yearly'] as Period[]).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all capitalize ${
                  period === p ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button 
              onClick={handleExportExcel}
              disabled={!!isExporting}
              className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-500/20 active:scale-95 disabled:opacity-50"
            >
              {isExporting === 'EXCEL' ? <Loader2 className="animate-spin" size={18} /> : <FileSpreadsheet size={18} />}
              Export Excel
            </button>
            <button 
              onClick={handleExportPDF}
              disabled={!!isExporting}
              className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg active:scale-95 disabled:opacity-50"
            >
              {isExporting === 'PDF' ? <Loader2 className="animate-spin" size={18} /> : <FileText size={18} />}
              Export PDF
            </button>
          </div>
        </div>
      </div>

      <div id="sales-report-content" className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                <DollarSign size={20} />
              </div>
              <div className="flex items-center gap-1 text-emerald-600 text-xs font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
                <ArrowUpRight size={12} /> 14.2%
              </div>
            </div>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Total Revenue</p>
            <h3 className="text-3xl font-black text-slate-800 mt-1">RM {stats.revenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
            <p className="text-[10px] text-slate-400 mt-2">Aggregated from {stats.count} invoices</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                <TrendingUp size={20} />
              </div>
              <div className="flex items-center gap-1 text-emerald-600 text-xs font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
                <ArrowUpRight size={12} /> 3.1%
              </div>
            </div>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Average Ticket</p>
            <h3 className="text-3xl font-black text-slate-800 mt-1">RM {stats.average.toFixed(2)}</h3>
            <p className="text-[10px] text-slate-400 mt-2">Revenue per successful service</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                <Calendar size={20} />
              </div>
            </div>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Transaction Count</p>
            <h3 className="text-3xl font-black text-slate-800 mt-1">{stats.count}</h3>
            <p className="text-[10px] text-slate-400 mt-2">Volume for selected period</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b bg-slate-50/50 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <TableIcon className="text-slate-400" size={20} />
              <h3 className="text-lg font-black text-slate-800">Sales Ledger</h3>
            </div>
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="Search ledger..."
                className="w-full pl-10 pr-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-widest border-b">
                  <th className="px-6 py-4">Transaction ID</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actual Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tableData.length > 0 ? tableData.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4 font-bold text-slate-800 text-sm">
                      {row.label}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {row.subLabel}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-400 font-medium">
                      {row.date}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-tighter ${
                        row.status === 'PAID' ? 'bg-emerald-100 text-emerald-700' : 
                        row.status === 'UNPAID' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-black text-slate-800 text-sm">
                      RM {row.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-20 text-center text-slate-400 italic text-sm bg-slate-50/20">
                      No transaction records found for the selected {period} period.
                    </td>
                  </tr>
                )}
              </tbody>
              {tableData.length > 0 && (
                <tfoot className="bg-slate-50/50 font-black">
                  <tr>
                    <td colSpan={4} className="px-6 py-4 text-right text-slate-500 uppercase text-[10px] tracking-widest">
                      Ledger Total
                    </td>
                    <td className="px-6 py-4 text-right text-blue-600 text-base">
                      RM {stats.revenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesSummary;
