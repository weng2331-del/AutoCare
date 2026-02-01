
import React, { useState } from 'react';
import { InventoryItem } from '../types';
import { Search, Plus, Filter, AlertCircle, ArrowRight, BrainCircuit, Loader2, FileSpreadsheet, Image as ImageIcon } from 'lucide-react';
import { generateInventoryInsights } from '../services/geminiService';
import PartModal from './PartModal';
import BulkUploadModal from './BulkUploadModal';

interface InventoryManagementProps {
  inventory: InventoryItem[];
  onAddItem: (item: Omit<InventoryItem, 'id' | 'lastRestocked'>) => void;
  onBulkUpload: (items: Omit<InventoryItem, 'id' | 'lastRestocked'>[]) => void;
}

const InventoryManagement: React.FC<InventoryManagementProps> = ({ inventory, onAddItem, onBulkUpload }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [insights, setInsights] = useState<any>(null);
  
  const [isPartModalOpen, setIsPartModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);

  const filteredInventory = inventory.filter(item => 
    item.partName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAIAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const data = await generateInventoryInsights(inventory);
      setInsights(data);
    } catch (error) {
      alert("AI analysis failed. Check API configuration.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Inventory Management</h2>
          <p className="text-slate-500">Track and manage spare parts and workshop supplies.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleAIAnalysis}
            disabled={isAnalyzing}
            className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 shadow-md shadow-purple-500/20"
          >
            {isAnalyzing ? <Loader2 className="animate-spin" size={20} /> : <BrainCircuit size={20} />}
            AI Inventory Insight
          </button>
          <button 
            onClick={() => setIsBulkModalOpen(true)}
            className="flex items-center gap-2 border border-slate-200 bg-white text-slate-600 px-4 py-2 rounded-lg font-medium hover:bg-slate-50 transition-colors shadow-sm"
          >
            <FileSpreadsheet size={20} className="text-emerald-600" />
            Bulk Upload
          </button>
          <button 
            onClick={() => setIsPartModalOpen(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20"
          >
            <Plus size={20} />
            Add New Part
          </button>
        </div>
      </div>

      {insights && (
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-100 p-6 rounded-xl shadow-sm animate-in fade-in slide-in-from-top-4">
          <div className="flex items-center gap-2 mb-4">
            <BrainCircuit className="text-purple-600" size={24} />
            <h3 className="text-lg font-bold text-slate-800">AI Stock Analysis</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-slate-700 text-sm leading-relaxed">{insights.summary}</p>
            </div>
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Critical Actions</h4>
              {insights.criticalItems?.map((item: any, idx: number) => (
                <div key={idx} className="bg-white/80 p-3 rounded-lg border border-purple-100 flex justify-between items-center">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{item.name}</p>
                    <p className="text-xs text-slate-500">{item.reason}</p>
                  </div>
                  {item.suggestedOrder && (
                    <div className="text-right">
                      <p className="text-xs font-bold text-purple-600">Order: {item.suggestedOrder}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          <button 
            onClick={() => setInsights(null)}
            className="mt-4 text-xs font-medium text-slate-400 hover:text-slate-600 underline"
          >
            Dismiss Insights
          </button>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b flex flex-col md:flex-row gap-4 justify-between bg-slate-50/50">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search parts by name or category..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium hover:bg-white bg-slate-50 transition-colors">
            <Filter size={18} />
            Filter
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">Part Details</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Quantity</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInventory.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200">
                        {item.imageUrl ? (
                          <img src={item.imageUrl} className="h-full w-full object-cover" alt={item.partName} />
                        ) : (
                          <ImageIcon className="text-slate-300" size={20} />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{item.partName}</p>
                        <p className="text-xs text-slate-400">ID: {item.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-600 font-medium">
                      {item.category}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-slate-800">{item.quantity} units</p>
                    <p className="text-xs text-slate-400">Threshold: {item.minThreshold}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-slate-800">RM {item.price.toFixed(2)}</p>
                  </td>
                  <td className="px-6 py-4">
                    {item.quantity <= item.minThreshold ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700">
                        <AlertCircle size={12} /> Low Stock
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                        In Stock
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-slate-300 group-hover:text-blue-600 transition-colors">
                      <ArrowRight size={20} />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredInventory.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400 italic text-sm">
                    No parts matching your search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <PartModal 
        isOpen={isPartModalOpen} 
        onClose={() => setIsPartModalOpen(false)} 
        onConfirm={onAddItem} 
      />

      <BulkUploadModal 
        isOpen={isBulkModalOpen} 
        onClose={() => setIsBulkModalOpen(false)} 
        onConfirm={onBulkUpload} 
      />
    </div>
  );
};

export default InventoryManagement;
