
import React, { useState } from 'react';
import { Appointment, UserRole } from '../types';
import { Calendar, Search, Filter, MoreHorizontal, Clock, CheckCircle, AlertCircle, Plus, XCircle, RotateCcw, PlayCircle, PackageCheck } from 'lucide-react';
import BookingModal from './BookingModal';
import RescheduleModal from './RescheduleModal';

interface AppointmentsListProps {
  appointments: Appointment[];
  role: UserRole;
  customerName: string;
  onAddAppointment: (appointment: Omit<Appointment, 'id' | 'status'>) => void;
  onUpdateAppointment: (id: string, updates: Partial<Appointment>) => void;
}

const AppointmentsList: React.FC<AppointmentsListProps> = ({ appointments, role, customerName, onAddAppointment, onUpdateAppointment }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [rescheduleApt, setRescheduleApt] = useState<Appointment | null>(null);

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'CONFIRMED': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'PENDING': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'IN_PROGRESS': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'CANCELLED': return 'bg-red-100 text-red-700 border-red-200';
      case 'COMPLETED': return 'bg-slate-800 text-white border-slate-900';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const filteredAppointments = appointments.filter(apt => 
    apt.vehicleInfo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    apt.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    apt.serviceType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCancel = (id: string) => {
    if (window.confirm("Are you sure you want to cancel this appointment?")) {
      onUpdateAppointment(id, { status: 'CANCELLED' });
    }
  };

  const handleStatusChange = (id: string, newStatus: Appointment['status']) => {
    onUpdateAppointment(id, { status: newStatus });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Service Appointments</h2>
          <p className="text-slate-500">
            {role === UserRole.CUSTOMER ? 'Your upcoming visits to our workshop.' : 'Manage workshop schedule and confirmations.'}
          </p>
        </div>
        <button 
          onClick={() => setIsBookingModalOpen(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20 active:scale-[0.98]"
        >
          <Plus size={20} />
          {role === UserRole.CUSTOMER ? 'Book Service' : 'Schedule New'}
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b bg-slate-50/50 flex flex-col md:flex-row gap-4 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search appointments..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-2 px-3 py-2 border rounded-lg text-sm font-medium hover:bg-white bg-slate-50">
              <Filter size={18} />
              Filter
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider border-b">
                <th className="px-6 py-4">Vehicle & Customer</th>
                <th className="px-6 py-4">Date & Time</th>
                <th className="px-6 py-4">Service Type</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAppointments.length > 0 ? filteredAppointments.map((apt) => (
                <tr key={apt.id} className={`hover:bg-slate-50 transition-colors group ${apt.status === 'CANCELLED' ? 'opacity-60' : ''}`}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg transition-colors ${
                        apt.status === 'CANCELLED' ? 'bg-slate-200 text-slate-400' : 'bg-slate-100 text-slate-600 group-hover:bg-blue-100 group-hover:text-blue-600'
                      }`}>
                        <Calendar size={20} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{apt.vehicleInfo}</p>
                        <p className="text-xs text-slate-500">{apt.customerName}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-slate-800">{apt.date}</div>
                    <div className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock size={12} /> {apt.time}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-semibold px-2 py-1 bg-slate-100 rounded text-slate-600">
                      {apt.serviceType}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${getStatusStyle(apt.status)}`}>
                      {apt.status === 'CONFIRMED' && <CheckCircle size={12} />}
                      {apt.status === 'PENDING' && <AlertCircle size={12} />}
                      {apt.status === 'CANCELLED' && <XCircle size={12} />}
                      {apt.status === 'IN_PROGRESS' && <PlayCircle size={12} />}
                      {apt.status === 'COMPLETED' && <PackageCheck size={12} />}
                      {apt.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      {role !== UserRole.CUSTOMER && apt.status !== 'CANCELLED' && apt.status !== 'COMPLETED' && (
                        <div className="flex gap-1 mr-2 bg-slate-50 p-1 rounded-lg border">
                          {apt.status === 'PENDING' && (
                            <button 
                              onClick={() => handleStatusChange(apt.id, 'CONFIRMED')}
                              className="text-[10px] font-black uppercase tracking-tighter bg-emerald-600 text-white px-2 py-1 rounded hover:bg-emerald-700 transition-all"
                            >
                              Confirm
                            </button>
                          )}
                          {apt.status === 'CONFIRMED' && (
                            <button 
                              onClick={() => handleStatusChange(apt.id, 'IN_PROGRESS')}
                              className="text-[10px] font-black uppercase tracking-tighter bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700 transition-all"
                            >
                              Start Work
                            </button>
                          )}
                          {apt.status === 'IN_PROGRESS' && (
                            <button 
                              onClick={() => handleStatusChange(apt.id, 'COMPLETED')}
                              className="text-[10px] font-black uppercase tracking-tighter bg-slate-800 text-white px-2 py-1 rounded hover:bg-black transition-all"
                            >
                              Finish
                            </button>
                          )}
                        </div>
                      )}

                      {apt.status !== 'CANCELLED' && apt.status !== 'COMPLETED' && (
                        <>
                          <button 
                            onClick={() => setRescheduleApt(apt)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                            title="Reschedule"
                          >
                            <RotateCcw size={18} />
                          </button>
                          <button 
                            onClick={() => handleCancel(apt.id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                            title="Cancel"
                          >
                            <XCircle size={18} />
                          </button>
                        </>
                      )}
                      <button className="text-slate-400 hover:text-slate-800 transition-colors p-2 rounded-lg hover:bg-slate-100">
                        <MoreHorizontal size={20} />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic text-sm">
                    No appointments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <BookingModal 
        isOpen={isBookingModalOpen} 
        onClose={() => setIsBookingModalOpen(false)} 
        onConfirm={onAddAppointment}
        customerName={customerName}
      />

      <RescheduleModal
        isOpen={!!rescheduleApt}
        appointment={rescheduleApt}
        onClose={() => setRescheduleApt(null)}
        onConfirm={(updates) => {
          if (rescheduleApt) {
            onUpdateAppointment(rescheduleApt.id, updates);
          }
        }}
      />
    </div>
  );
};

export default AppointmentsList;
