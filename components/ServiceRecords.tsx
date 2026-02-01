
import React, { useState } from 'react';
import { UserRole, InventoryItem } from '../types';
import { Wrench, FileText, BrainCircuit, ChevronRight, Hammer, DollarSign, Clock, CheckCircle, Plus, Loader2, Download, Edit3 } from 'lucide-react';
import ServiceLogModal from './ServiceLogModal';
import { generateServiceReportPDF } from '../services/pdfService';

interface ServiceRecordsProps {
  role: UserRole;
  records: any[];
  onAddRecord: (record: any) => void;
  onUpdateRecord: (id: string, updates: any) => void;
  inventory: InventoryItem[];
}

const ServiceRecords: React.FC<ServiceRecordsProps> = ({ role, records, onAddRecord, onUpdateRecord, inventory }) => {
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(records[0]?.id || null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const selectedRecord = records.find(r => r.id === selectedRecordId);

  const handleDownloadPDF = () => {
    if (!selectedRecord) return;
    setIsGenerating(true);
    setTimeout(() => {
      generateServiceReportPDF(selectedRecord);
      setIsGenerating(false);
    }, 1000);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Service Records</h2>
          <p className="text-slate-500">History of vehicle maintenance and technical reports.</p>
        </div>
        {role !== UserRole.CUSTOMER && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-500/20 active:scale-[0.98]"
          >
            <Plus size={20} />
            Log New Service
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          {records.length > 0 ? records.map((service) => (
            <button
              key={service.id}
              onClick={() => setSelectedRecordId(service.id)}
              className={`w-full text-left p-4 rounded-xl border transition-all ${
                selectedRecordId === service.id 
                  ? 'bg-emerald-50 border-emerald-200 shadow-sm' 
                  : 'bg-white border-slate-100 hover:border-emerald-100 shadow-sm'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{service.id}</span>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                  service.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                }`}>
                  {service.status}
                </span>
              </div>
              <p className="font-bold text-slate-800 truncate">{service.vehicle}</p>
              <p className="text-xs text-slate-500 mb-3">{service.customer}</p>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1"><Clock size={12}/> {service.date}</span>
                <ChevronRight size={14} className={selectedRecordId === service.id ? 'text-emerald-500' : 'text-slate-300'} />
              </div>
            </button>
          )) : (
            <div className="p-8 text-center bg-white rounded-xl border border-dashed text-slate-400 text-sm">
              No service records found.
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          {selectedRecord ? (
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden flex flex-col h-full min-h-[500px]">
              <div className="p-6 border-b bg-slate-50/50 flex flex-wrap gap-4 justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold text-slate-800">Technical Report</h3>
                  <p className="text-xs text-slate-500 mt-1">Record ID: {selectedRecord.id} • {selectedRecord.type}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {role !== UserRole.CUSTOMER && (
                    <>
                      <button 
                        onClick={() => setIsEditModalOpen(true)}
                        className="flex items-center gap-2 bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg text-sm font-bold hover:bg-slate-200 transition-colors border border-slate-200"
                      >
                        <Edit3 size={16} />
                        Edit Record
                      </button>
                      <button className="flex items-center gap-2 bg-purple-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors shadow-sm">
                        <BrainCircuit size={16} />
                        AI Summary
                      </button>
                    </>
                  )}
                  <button 
                    onClick={handleDownloadPDF}
                    disabled={isGenerating}
                    className="flex items-center gap-2 p-2 border rounded-lg hover:bg-white text-slate-400 hover:text-slate-600 transition-all active:scale-95 disabled:opacity-50"
                  >
                    {isGenerating ? <Loader2 className="animate-spin" size={18} /> : <Download size={18} />}
                    <span className="text-sm font-medium pr-1">Export PDF</span>
                  </button>
                </div>
              </div>

              <div id="service-report-content" className="p-8 flex-1 space-y-8">
                <section>
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <FileText size={14} /> Technician Findings
                  </h4>
                  <p className="text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100 italic">
                    "{selectedRecord.technicalReport}"
                  </p>
                </section>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <section>
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <Hammer size={14} /> Materials & Parts
                    </h4>
                    {selectedRecord.partsUsed && selectedRecord.partsUsed.length > 0 ? (
                      <ul className="space-y-3">
                        {selectedRecord.partsUsed.map((p: any, i: number) => (
                          <li key={i} className="flex justify-between items-center text-sm">
                            <div className="flex items-center gap-2 text-slate-600">
                              <CheckCircle size={14} className="text-emerald-500" />
                              <span>{p.name} <span className="text-slate-400 text-xs">x{p.quantity}</span></span>
                            </div>
                            <span className="text-slate-500 font-medium">RM {(p.cost * p.quantity).toFixed(2)}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-slate-400 italic">No parts were billed for this service.</p>
                    )}
                  </section>
                  <section>
                    <div className="flex items-center justify-between mb-4">
                       <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <DollarSign size={14} /> Cost Breakdown
                      </h4>
                      {role !== UserRole.CUSTOMER && (
                        <button 
                          onClick={() => setIsEditModalOpen(true)}
                          className="text-[10px] text-blue-600 font-bold hover:underline"
                        >
                          Edit Costs
                        </button>
                      )}
                    </div>
                    <div className="space-y-1.5 p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="flex justify-between text-sm text-slate-600">
                        <span>Parts Total</span>
                        <span>RM {(selectedRecord.totalCost - (selectedRecord.laborCost || 0)).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm text-slate-600">
                        <span>Labour</span>
                        <span>RM {(selectedRecord.laborCost || 0).toFixed(2)}</span>
                      </div>
                      <div className="border-t border-slate-200 mt-2 pt-2 flex justify-between font-bold text-slate-800 text-lg">
                        <span>Grand Total</span>
                        <span className="text-emerald-600">RM {selectedRecord.totalCost.toFixed(2)}</span>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 rounded-xl border border-dashed border-slate-200 h-full flex flex-col items-center justify-center p-12 text-center">
              <div className="bg-white p-4 rounded-full shadow-sm mb-4">
                <FileText size={40} className="text-slate-300" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">No Record Selected</h3>
              <p className="text-sm text-slate-500 mt-2 max-w-xs">Select a service record from the list to view technical details and work history.</p>
            </div>
          )}
        </div>
      </div>

      <ServiceLogModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onConfirm={onAddRecord}
        inventory={inventory}
      />

      {selectedRecord && (
        <ServiceLogModal 
          isOpen={isEditModalOpen} 
          onClose={() => setIsEditModalOpen(false)} 
          onConfirm={(updates) => onUpdateRecord(selectedRecord.id, updates)}
          inventory={inventory}
          record={selectedRecord}
        />
      )}
    </div>
  );
};

export default ServiceRecords;
