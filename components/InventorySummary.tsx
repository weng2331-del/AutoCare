
import React, { useState, useMemo } from 'react';
import { InventoryItem } from '../types';
import { 
  Package, 
  AlertTriangle, 
  BrainCircuit, 
  Loader2, 
  FileText,
  FileSpreadsheet,
  Share2,
  Mail,
  MessageCircle,
  Search,
  Table as TableIcon,
  TrendingUp,
  PackageCheck,
  Download
} from 'lucide-react';
import { generateInventoryInsights } from '../services/geminiService';
import { generatePDFFromElement } from '../services/pdfService';
import * as XLSX from 'xlsx';

interface InventorySummaryProps {
  inventory: InventoryItem[];
}

const InventorySummary: React.FC<InventorySummaryProps> = ({ inventory }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiInsights, setAiInsights] = useState<any>(null);
  const [isExporting, setIsExporting] = useState<'PDF' | 'EXCEL' | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const stats = useMemo(() => {
    const filtered = inventory.filter(item => 
      item.partName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalValue = filtered.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const lowStock = filtered.filter(item => item.quantity <= item.minThreshold);
    const totalItems = filtered.reduce((sum, item) => sum + item.quantity, 0);

    return { totalValue, lowStock, totalItems, filtered };
  }, [inventory, searchTerm]);

  const handleAIAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const insights = await generateInventoryInsights(inventory);
      setAiInsights(insights);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleExportExcel = () => {
    setIsExporting('EXCEL');
    setTimeout(() => {
      try {
        const data = stats.filtered.map(item => ({
          'Part Name': item.partName,
          'Category': item.category,
          'Quantity': item.quantity,
          'Min Threshold': item.minThreshold,
          'Price (RM)': item.price,
          'Total Value (RM)': item.price * item.quantity,
          'Status': item.quantity <= item.minThreshold ? 'LOW STOCK' : 'IN STOCK'
        }));
        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Inventory Summary");
        XLSX.writeFile(workbook, `AutoCare_Inventory_Summary_${new Date().toISOString().split('T')[0]}.xlsx`);
      } finally {
        setIsExporting(null);
      }
    }, 500);
  };

  const handleExportPDF = async () => {
    setIsExporting('PDF');
    await generatePDFFromElement('inventory-report-content', `Inventory_Report_${new Date().toISOString().split('T')[0]}.pdf`);
    setIsExporting(null);
  };

  const handleShareWhatsApp = () => {
    const text = `AutoCare Inventory Report - ${new Date().toLocaleDateString()}\nTotal Items: ${stats.totalItems}\nTotal Valuation: RM ${stats.totalValue.toLocaleString()}\nLow Stock Items: ${stats.lowStock.length}\n\nTop Critical Parts:\n${stats.lowStock.slice(0, 5).map(item => `- ${item.partName} (${item.quantity} left)`).join('\n')}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleShareEmail = () => {
    const subject = `Inventory Report Summary - ${new Date().toLocaleDateString()}`;
    const body = `Hello,\n\nHere is the AutoCare inventory summary as of ${new Date().toLocaleString()}:\n\nTotal Inventory Valuation: RM ${stats.totalValue.toLocaleString()}\nTotal Stock Volume: ${stats.totalItems} units\nLow Stock Alerts: ${stats.lowStock.length}\n\nPlease review the attached system logs for full details.`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Stock Intelligence</h2>
          <p className="text-sm text-slate-500">Inventory ledger, valuation, and AI-driven stock optimization.</p>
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

      <div id="inventory-report-content" className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Inventory Valuation</p>
            <h3 className="text-3xl font-black text-slate-800 mt-1">RM {stats.totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
            <div className="mt-2 flex items-center gap-2 text-[10px] text-emerald-600 font-bold uppercase tracking-wider">
              <TrendingUp size={14} /> Total Asset Value
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Total Stock Volume</p>
            <h3 className="text-3xl font-black text-slate-800 mt-1">{stats.totalItems.toLocaleString()} units</h3>
            <div className="mt-2 flex items-center gap-2 text-[10px] text-blue-600 font-bold uppercase tracking-wider">
              <PackageCheck size={14} /> Across {stats.filtered.length} SKUs
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Critical Shortages</p>
            <h3 className="text-3xl font-black text-red-600 mt-1">{stats.lowStock.length} items</h3>
            <div className="mt-2 flex items-center gap-2 text-[10px] text-red-600 font-bold uppercase tracking-wider">
              <AlertTriangle size={14} /> Below safety threshold
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b bg-slate-50/50 flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-2">
                <TableIcon className="text-slate-400" size={20} />
                <h3 className="text-lg font-black text-slate-800">Inventory Ledger</h3>
              </div>
              <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  type="text" 
                  placeholder="Filter stock..."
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
                    <th className="px-6 py-4">Part Name</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Stock Level</th>
                    <th className="px-6 py-4">Price (RM)</th>
                    <th className="px-6 py-4 text-right">Total Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.filtered.length > 0 ? stats.filtered.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-slate-800">{item.partName}</p>
                        <p className="text-[10px] text-slate-400 font-medium">SKU: {item.id}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-600 font-medium">
                          {item.category}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className={`text-sm font-black ${item.quantity <= item.minThreshold ? 'text-red-600' : 'text-slate-700'}`}>
                            {item.quantity}
                          </span>
                          {item.quantity <= item.minThreshold && (
                            <AlertTriangle size={14} className="text-red-500" />
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {item.price.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-right font-black text-slate-800 text-sm">
                        RM {(item.price * item.quantity).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-20 text-center text-slate-400 italic text-sm bg-slate-50/20">
                        No inventory matches for your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-slate-900 p-8 rounded-2xl shadow-xl relative overflow-hidden flex flex-col h-fit lg:sticky lg:top-8">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <BrainCircuit size={120} className="text-white" />
            </div>
            <div className="relative z-10 flex flex-col">
              <div className="flex items-center gap-2 mb-6 text-indigo-400">
                <BrainCircuit size={24} />
                <h3 className="text-lg font-black text-white">AI Stock Consultant</h3>
              </div>
              
              {aiInsights ? (
                <div className="space-y-6">
                  <p className="text-slate-300 text-sm leading-relaxed italic">
                    "{aiInsights.summary}"
                  </p>
                  <div className="space-y-3">
                    <p className="text-[10px] font-black uppercase text-indigo-400 tracking-widest">Urgent Recommendations</p>
                    {aiInsights.criticalItems?.map((item: any, i: number) => (
                      <div key={i} className="bg-white/5 border border-white/10 p-3 rounded-xl flex justify-between items-center group hover:bg-white/10 transition-all">
                        <div>
                          <p className="text-sm font-bold text-white">{item.name}</p>
                          <p className="text-xs text-slate-400">{item.reason}</p>
                        </div>
                        <div className="bg-indigo-600/20 text-indigo-400 px-2 py-1 rounded text-[10px] font-black">
                          ORD: {item.suggestedOrder || '--'}
                        </div>
                      </div>
                    ))}
                  </div>
                  <button 
                    onClick={() => setAiInsights(null)}
                    className="w-full py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[10px] font-black uppercase text-slate-400 hover:text-white transition-colors tracking-widest"
                  >
                    Clear Analysis
                  </button>
                </div>
              ) : (
                <div className="text-center py-8 space-y-6">
                  <div className="bg-white/5 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Package className="text-slate-500" size={32} />
                  </div>
                  <p className="text-slate-400 text-sm">
                    Generate an AI report to identify critical shortages and optimize ordering.
                  </p>
                  <button 
                    onClick={handleAIAnalysis}
                    disabled={isAnalyzing}
                    className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 disabled:opacity-50"
                  >
                    {isAnalyzing ? <Loader2 className="animate-spin" size={20} /> : <BrainCircuit size={20} />}
                    Generate Insights
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InventorySummary;
