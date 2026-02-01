
import React, { useState } from 'react';
import { 
  X, 
  User, 
  Settings, 
  Shield, 
  Building, 
  Bell, 
  Clock, 
  Check, 
  Save, 
  Loader2, 
  DollarSign, 
  Sparkles, 
  Car, 
  MapPin, 
  Phone 
} from 'lucide-react';
import { UserRole, User as UserType } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  role: UserRole;
  user: UserType;
  onUpdateUser: (uid: string, updates: Partial<UserType>) => void;
  workshopSettings: any;
  onUpdateWorkshopSettings: (settings: any) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ 
  isOpen, 
  onClose, 
  role, 
  user, 
  onUpdateUser, 
  workshopSettings,
  onUpdateWorkshopSettings 
}) => {
  const [isSaving, setIsSaving] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'profile' | 'system' | 'business'>('profile');

  // Form states
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone || '');
  
  // Workshop specific states (Admin only)
  const [wName, setWName] = useState(workshopSettings.workshopName);
  const [wAddr, setWAddr] = useState(workshopSettings.address);
  const [wTax, setWTax] = useState(workshopSettings.taxRate);
  const [wAi, setWAi] = useState(workshopSettings.aiEnabled);

  // Staff specific states
  const [available, setAvailable] = useState(true);
  const [notifs, setNotifs] = useState(true);

  if (!isOpen) return null;

  const handleSaveProfile = () => {
    setIsSaving(true);
    setTimeout(() => {
      onUpdateUser(user.uid, { name, phone });
      setIsSaving(false);
      onClose();
    }, 800);
  };

  const handleSaveWorkshop = () => {
    setIsSaving(true);
    setTimeout(() => {
      onUpdateWorkshopSettings({
        ...workshopSettings,
        workshopName: wName,
        address: wAddr,
        taxRate: wTax,
        aiEnabled: wAi
      });
      setIsSaving(false);
      onClose();
    }, 1000);
  };

  const renderAdminSettings = () => (
    <div className="space-y-6">
      <div className="flex gap-2 p-1 bg-slate-100 rounded-xl mb-4">
        <button 
          onClick={() => setActiveSubTab('profile')}
          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${activeSubTab === 'profile' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}
        >
          My Profile
        </button>
        <button 
          onClick={() => setActiveSubTab('business')}
          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${activeSubTab === 'business' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}
        >
          Business Info
        </button>
        <button 
          onClick={() => setActiveSubTab('system')}
          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${activeSubTab === 'system' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}
        >
          System
        </button>
      </div>

      {activeSubTab === 'profile' && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Admin Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>
          <button 
            onClick={handleSaveProfile}
            className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-blue-700 shadow-lg shadow-blue-500/20"
          >
            {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
            Update Profile
          </button>
        </div>
      )}

      {activeSubTab === 'business' && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Workshop Name</label>
            <div className="relative">
              <Building className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                value={wName}
                onChange={(e) => setWName(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Business Address</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                value={wAddr}
                onChange={(e) => setWAddr(e.target.value)}
              />
            </div>
          </div>
          <button 
            onClick={handleSaveWorkshop}
            className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-black"
          >
            {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
            Save Business Details
          </button>
        </div>
      )}

      {activeSubTab === 'system' && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <div className="p-4 bg-slate-50 border rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-slate-800">AI Predictive Maintenance</p>
                <p className="text-[10px] text-slate-500">Auto-suggest next service dates to customers</p>
              </div>
              <button 
                onClick={() => setWAi(!wAi)}
                className={`w-12 h-6 rounded-full transition-all relative ${wAi ? 'bg-blue-600' : 'bg-slate-300'}`}
              >
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${wAi ? 'left-7' : 'left-1'}`} />
              </button>
            </div>
            <div className="flex items-center justify-between pt-4 border-t">
              <div>
                <p className="text-sm font-bold text-slate-800">Tax / SST Rate</p>
                <p className="text-[10px] text-slate-500">Global tax applied to all invoices</p>
              </div>
              <div className="flex items-center gap-1">
                <input 
                  type="number" 
                  className="w-16 px-2 py-1 border rounded font-bold text-right text-sm"
                  value={wTax}
                  onChange={(e) => setWTax(Number(e.target.value))}
                />
                <span className="text-sm font-bold text-slate-400">%</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderStaffSettings = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-1">Personal Profile</h4>
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Staff Name</label>
          <input 
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        
        <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-1 mt-6">Work Preferences</h4>
        <div className="bg-slate-50 p-4 border rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                <Clock size={16} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">Working Status</p>
                <p className="text-[10px] text-slate-500">Available for new assignments</p>
              </div>
            </div>
            <button 
              onClick={() => setAvailable(!available)}
              className={`w-12 h-6 rounded-full transition-all relative ${available ? 'bg-emerald-600' : 'bg-slate-300'}`}
            >
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${available ? 'left-7' : 'left-1'}`} />
            </button>
          </div>
          <div className="flex items-center justify-between pt-4 border-t">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                <Bell size={16} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">Job Alerts</p>
                <p className="text-[10px] text-slate-500">Notify me of new bookings</p>
              </div>
            </div>
            <button 
              onClick={() => setNotifs(!notifs)}
              className={`w-12 h-6 rounded-full transition-all relative ${notifs ? 'bg-blue-600' : 'bg-slate-300'}`}
            >
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${notifs ? 'left-7' : 'left-1'}`} />
            </button>
          </div>
        </div>

        <button 
          onClick={handleSaveProfile}
          className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-blue-700 shadow-lg shadow-blue-500/20 mt-4"
        >
          {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
          Save Settings
        </button>
      </div>
    </div>
  );

  const renderCustomerSettings = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-1">My Account</h4>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Full Name</label>
            <input 
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Phone</label>
            <input 
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
        </div>

        <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-1 mt-6">My Vehicles</h4>
        <div className="space-y-2">
          <div className="p-3 bg-slate-50 border rounded-xl flex items-center justify-between group hover:border-blue-200 transition-all">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white rounded-lg border group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                <Car size={18} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">Toyota Camry</p>
                <p className="text-[10px] text-slate-400">Plate: ABC 1234 • MY-2020</p>
              </div>
            </div>
            <button className="text-[10px] font-black text-blue-600 hover:underline">Edit</button>
          </div>
          <button className="w-full p-3 border border-dashed rounded-xl text-[10px] font-black uppercase text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-all tracking-widest">
            + Add New Vehicle
          </button>
        </div>

        <button 
          onClick={handleSaveProfile}
          className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-blue-700 shadow-lg shadow-blue-500/20 mt-4"
        >
          {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
          Update Personal Info
        </button>
      </div>
    </div>
  );

  const getHeaderIcon = () => {
    switch (role) {
      case UserRole.ADMIN: return <Shield className="text-purple-600" size={24} />;
      case UserRole.STAFF: return <Settings className="text-blue-600" size={24} />;
      default: return <User className="text-emerald-600" size={24} />;
    }
  };

  const getRoleTitle = () => {
    switch (role) {
      case UserRole.ADMIN: return "Admin Control Center";
      case UserRole.STAFF: return "Technical Preferences";
      default: return "My Preferences";
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
        <div className="p-6 border-b flex justify-between items-center bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-xl border flex items-center justify-center shadow-sm">
              {getHeaderIcon()}
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800 tracking-tight">{getRoleTitle()}</h3>
              <p className="text-xs text-slate-500 uppercase tracking-tighter font-medium">{role} Configuration</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white border border-transparent hover:border-slate-200 rounded-full transition-all">
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        <div className="p-6">
          {role === UserRole.ADMIN && renderAdminSettings()}
          {role === UserRole.STAFF && renderStaffSettings()}
          {role === UserRole.CUSTOMER && renderCustomerSettings()}
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t flex items-center justify-center gap-2">
          <Sparkles size={14} className="text-blue-500 fill-blue-500" />
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Powered by AutoCare AI Intelligence</span>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
