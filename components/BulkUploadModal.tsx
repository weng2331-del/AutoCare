
import React, { useState, useRef } from 'react';
import { X, FileText, Upload, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import { InventoryItem } from '../types';

interface BulkUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (parts: Omit<InventoryItem, 'id' | 'lastRestocked'>[]) => void;
}

const BulkUploadModal: React.FC<BulkUploadModalProps> = ({ isOpen, onClose, onConfirm }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setIsProcessing(true);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        // Validation & Parsing logic
        const parsedItems = data.map((row: any) => ({
          partName: row['Part Name'] || row['name'] || 'Unknown Part',
          category: row['Category'] || row['category'] || 'General',
          quantity: parseInt(row['Quantity'] || row['stock'] || 0),
          minThreshold: parseInt(row['Min Threshold'] || row['threshold'] || 5),
          price: parseFloat(row['Price'] || row['price'] || 0),
          imageUrl: row['Image Base64'] || '' // Specific column for base64 images
        }));

        setPreview(parsedItems);
        setIsProcessing(false);
      } catch (err) {
        setError("Could not parse file. Ensure it's a valid Excel or CSV.");
        setIsProcessing(false);
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleConfirm = () => {
    onConfirm(preview);
    onClose();
    setPreview([]);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
        <div className="p-6 border-b flex justify-between items-center bg-slate-50">
          <div>
            <h3 className="text-xl font-bold text-slate-800 tracking-tight">Bulk Inventory Upload</h3>
            <p className="text-sm text-slate-500">Upload multiple parts via Excel or CSV file</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white border border-transparent hover:border-slate-200 rounded-full transition-all">
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {!preview.length ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="h-64 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-slate-50 transition-all group"
            >
              <div className="bg-blue-50 p-4 rounded-full mb-4 group-hover:scale-110 transition-transform">
                <FileText className="text-blue-500" size={32} />
              </div>
              <p className="text-sm font-bold text-slate-700">Click to upload spreadsheet</p>
              <p className="text-xs text-slate-400 mt-2">Supports .xlsx, .xls, .csv</p>
              <input 
                ref={fileInputRef}
                type="file" 
                accept=".xlsx, .xls, .csv" 
                className="hidden" 
                onChange={handleFileUpload}
              />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-emerald-50 p-3 rounded-xl border border-emerald-100">
                <div className="flex items-center gap-2 text-emerald-700">
                  <CheckCircle size={20} />
                  <span className="text-sm font-bold">{preview.length} items parsed successfully</span>
                </div>
                <button 
                  onClick={() => setPreview([])}
                  className="text-xs font-bold text-slate-400 hover:text-slate-600 underline"
                >
                  Change File
                </button>
              </div>

              <div className="max-h-60 overflow-y-auto border rounded-xl divide-y text-xs no-scrollbar">
                {preview.slice(0, 10).map((p, i) => (
                  <div key={i} className="p-3 flex justify-between bg-white hover:bg-slate-50">
                    <div>
                      <span className="font-bold text-slate-800">{p.partName}</span>
                      <span className="ml-2 text-slate-400">{p.category}</span>
                    </div>
                    <span className="font-medium text-slate-600">RM {p.price.toFixed(2)}</span>
                  </div>
                ))}
                {preview.length > 10 && (
                  <div className="p-3 text-center text-slate-400 italic">
                    And {preview.length - 10} more items...
                  </div>
                )}
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 text-red-500 bg-red-50 p-3 rounded-xl border border-red-100 text-sm">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all active:scale-[0.98]"
            >
              Cancel
            </button>
            <button
              disabled={!preview.length || isProcessing}
              onClick={handleConfirm}
              className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-all active:scale-[0.98] disabled:opacity-70 shadow-lg shadow-blue-500/20"
            >
              {isProcessing ? <Loader2 className="animate-spin" size={20} /> : (
                <>
                  <Upload size={18} />
                  Confirm Upload
                </>
              )}
            </button>
          </div>
        </div>

        <div className="p-4 bg-slate-50 border-t flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
          <AlertCircle size={12} />
          <span>Column mapping: Part Name, Category, Quantity, Min Threshold, Price, Image Base64</span>
        </div>
      </div>
    </div>
  );
};

export default BulkUploadModal;
