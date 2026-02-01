
import React, { useState, useEffect } from 'react';
import { UserRole, User, InventoryItem, Appointment, Invoice, PaymentMethod } from './types';
import { MOCK_INVENTORY, MOCK_APPOINTMENTS } from './constants';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import InventoryManagement from './components/InventoryManagement';
import UserManagement from './components/UserManagement';
import AppointmentsList from './components/AppointmentsList';
import ServiceRecords from './components/ServiceRecords';
import Billing from './components/Billing';
import AIChatDrawer from './components/AIChatDrawer';
import SalesSummary from './components/SalesSummary';
import InventorySummary from './components/InventorySummary';
import SettingsModal from './components/SettingsModal';
import { 
  LogIn, 
  UserCircle, 
  Settings, 
  LogOut, 
  Mail, 
  Lock, 
  User as UserIcon, 
  ArrowRight, 
  Loader2,
  Wrench,
  ShieldCheck,
  Zap,
  Eye,
  EyeOff,
  Menu
} from 'lucide-react';

const MOCK_SERVICES_INIT = [
  {
    id: 'SR-101',
    vehicle: 'Toyota Camry (2020)',
    customer: 'John Doe',
    date: '2024-05-15',
    type: 'Full Maintenance',
    status: 'COMPLETED',
    technicalReport: 'Replaced engine oil and filter. Inspected brake pads - front pads at 40%, recommended replacement in 5k miles. Tire rotation completed. Air filter replaced.',
    laborCost: 60.50,
    partsUsed: [{ partId: '1', name: 'Engine Oil', quantity: 1, cost: 45.00 }, { partId: '3', name: 'Oil Filter', quantity: 1, cost: 15.00 }],
    totalCost: 185.50
  },
  {
    id: 'SR-102',
    vehicle: 'Honda CR-V (2018)',
    customer: 'Sarah Wilson',
    date: '2024-05-18',
    type: 'Brake Repair',
    status: 'IN_PROGRESS',
    technicalReport: 'Squealing noise reported. Found worn rotors on front axle. Replacing rotors and ceramic pads. Bleeding brake lines.',
    laborCost: 120.00,
    partsUsed: [{ partId: '2', name: 'Brake Pads (Front)', quantity: 1, cost: 85.00 }],
    totalCost: 420.00
  }
];

const todayStr = new Date().toISOString().split('T')[0];
const thisMonth = todayStr.substring(0, 7);

const MOCK_INVOICES_INIT: Invoice[] = [
  { id: 'INV-2024-001', customerId: 'c1', customerName: 'John Doe', amount: 185.50, date: todayStr, status: 'PAID', serviceId: 'SR-101', paymentMethod: PaymentMethod.CASH },
  { id: 'INV-2024-002', customerId: 'c2', customerName: 'Sarah Wilson', amount: 420.00, date: `${thisMonth}-10`, status: 'UNPAID', serviceId: 'SR-102', paymentMethod: PaymentMethod.PENDING },
  { id: 'INV-2024-003', customerId: 'c3', customerName: 'Mike Johnson', amount: 1200.00, date: `${thisMonth}-05`, status: 'PAID', serviceId: 'SR-103', paymentMethod: PaymentMethod.DUITNOW },
  { id: 'INV-2024-004', customerId: 'c4', customerName: 'Emily Davis', amount: 85.00, date: '2024-01-15', status: 'PAID', serviceId: 'SR-090', paymentMethod: PaymentMethod.CREDIT_CARD },
  { id: 'INV-2024-005', customerId: 'c5', customerName: 'Robert Lim', amount: 3500.00, date: '2023-11-20', status: 'PAID', serviceId: 'SR-085', paymentMethod: PaymentMethod.ONLINE_BANKING },
  { id: 'INV-2024-006', customerId: 'c1', customerName: 'John Doe', amount: 550.00, date: todayStr, status: 'PAID', serviceId: 'SR-105', paymentMethod: PaymentMethod.CASH },
];

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [inventory, setInventory] = useState<InventoryItem[]>(MOCK_INVENTORY);
  const [appointments, setAppointments] = useState<Appointment[]>(MOCK_APPOINTMENTS);
  const [serviceRecords, setServiceRecords] = useState<any[]>(MOCK_SERVICES_INIT);
  const [invoices, setInvoices] = useState<Invoice[]>(MOCK_INVOICES_INIT);
  
  // App UI State
  const [isRegistering, setIsRegistering] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Workshop-wide settings (for Admin)
  const [workshopSettings, setWorkshopSettings] = useState({
    workshopName: 'AutoCare AI Utama',
    address: 'Lot 123, Jalan Workshop, 50450 KL',
    contact: '+60 3-1234 5678',
    taxRate: 6,
    aiEnabled: true
  });

  const [allUsers, setAllUsers] = useState<User[]>([
    { uid: 'u1', email: 'admin@autocare.ai', name: 'Alex Manager', role: UserRole.ADMIN, phone: '+1 555-0101' },
    { uid: 'u2', email: 'staff@autocare.ai', name: 'Bob Tech', role: UserRole.STAFF, phone: '+1 555-0102' },
    { uid: 'u3', email: 'customer@gmail.com', name: 'Jane Customer', role: UserRole.CUSTOMER, phone: '+1 555-0103' },
  ]);

  // Form State
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: UserRole.CUSTOMER
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      const user = allUsers.find(u => u.email === formData.email) || allUsers[2];
      setCurrentUser(user);
      setIsLoading(false);
      setActiveTab('dashboard');
    }, 1000);
  };

  const handleDemoLogin = (role: UserRole) => {
    setIsLoading(true);
    setTimeout(() => {
      const demoUser = allUsers.find(u => u.role === role) || allUsers[0];
      setCurrentUser(demoUser);
      setIsLoading(false);
      setActiveTab('dashboard');
    }, 800);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      const newUser: User = {
        uid: `u${allUsers.length + 1}`,
        email: formData.email,
        name: formData.name,
        role: UserRole.CUSTOMER,
      };
      setAllUsers([...allUsers, newUser]);
      setCurrentUser(newUser);
      setIsLoading(false);
      setActiveTab('dashboard');
    }, 1200);
  };

  const handleUpdateUser = (uid: string, updates: Partial<User>) => {
    setAllUsers(prev => prev.map(u => u.uid === uid ? { ...u, ...updates } : u));
    if (currentUser?.uid === uid) {
      setCurrentUser(prev => prev ? { ...prev, ...updates } : null);
    }
  };

  const handleUpdateServiceRecord = (id: string, updates: any) => {
    setServiceRecords(prev => prev.map(record => record.id === id ? { ...record, ...updates } : record));
  };

  const handleUpdateAppointment = (id: string, updates: Partial<Appointment>) => {
    setAppointments(prev => prev.map(apt => apt.id === id ? { ...apt, ...updates } : apt));
  };

  const handleUpdateInvoice = (id: string, updates: Partial<Invoice>) => {
    setInvoices(prev => prev.map(inv => inv.id === id ? { ...inv, ...updates } : inv));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setFormData({ email: '', password: '', name: '', role: UserRole.CUSTOMER });
    setShowPassword(false);
    setIsSettingsOpen(false);
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-6 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-blue-900/20 via-slate-900 to-slate-900">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200">
          <div className="p-8 pb-4 text-center">
            <div className="bg-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center text-white mx-auto mb-6 shadow-xl shadow-blue-500/20">
              <span className="text-2xl font-black">AC</span>
            </div>
            <h1 className="text-3xl font-bold text-slate-800 tracking-tight">
              {isRegistering ? 'Create Account' : 'Welcome Back'}
            </h1>
            <p className="text-slate-500 mt-2">
              {isRegistering ? 'Join AutoCare AI workshop management' : 'Sign in to manage your workshop'}
            </p>
          </div>

          <div className="px-8 py-6">
            <form onSubmit={isRegistering ? handleRegister : handleLogin} className="space-y-4">
              {isRegistering && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Full Name</label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      required
                      type="text"
                      placeholder="Enter your name"
                      className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    required
                    type="email"
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-12 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-all active:scale-[0.98] disabled:opacity-70 mt-4 shadow-lg shadow-blue-500/20"
              >
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : (
                  <>
                    {isRegistering ? 'Create Account' : 'Sign In'}
                    <ArrowRight size={20} />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6">
              <div className="relative flex items-center justify-center py-4">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="flex-shrink mx-4 text-[10px] font-black text-slate-400 uppercase tracking-widest bg-white px-2">Or Quick Demo Login</span>
                <div className="flex-grow border-t border-slate-200"></div>
              </div>
              
              <div className="grid grid-cols-3 gap-3">
                <button 
                  onClick={() => handleDemoLogin(UserRole.CUSTOMER)}
                  disabled={isLoading}
                  className="flex flex-col items-center justify-center p-3 border border-slate-100 rounded-2xl hover:bg-emerald-50 hover:border-emerald-200 transition-all group active:scale-95 shadow-sm"
                  title="Login as Customer"
                >
                  <UserCircle className="text-slate-400 group-hover:text-emerald-600 transition-colors mb-1" size={24} />
                  <span className="text-[10px] font-black text-slate-500 group-hover:text-emerald-700 uppercase tracking-tighter">Customer</span>
                </button>
                <button 
                  onClick={() => handleDemoLogin(UserRole.STAFF)}
                  disabled={isLoading}
                  className="flex flex-col items-center justify-center p-3 border border-slate-100 rounded-2xl hover:bg-blue-50 hover:border-blue-200 transition-all group active:scale-95 shadow-sm"
                  title="Login as Staff"
                >
                  <Wrench className="text-slate-400 group-hover:text-blue-600 transition-colors mb-1" size={24} />
                  <span className="text-[10px] font-black text-slate-500 group-hover:text-blue-700 uppercase tracking-tighter">Staff</span>
                </button>
                <button 
                  onClick={() => handleDemoLogin(UserRole.ADMIN)}
                  disabled={isLoading}
                  className="flex flex-col items-center justify-center p-3 border border-slate-100 rounded-2xl hover:bg-purple-50 hover:border-purple-200 transition-all group active:scale-95 shadow-sm"
                  title="Login as Administrator"
                >
                  <ShieldCheck className="text-slate-400 group-hover:text-purple-600 transition-colors mb-1" size={24} />
                  <span className="text-[10px] font-black text-slate-500 group-hover:text-purple-700 uppercase tracking-tighter">Admin</span>
                </button>
              </div>
            </div>

            <div className="mt-8 text-center">
              <button
                onClick={() => {
                  setIsRegistering(!isRegistering);
                  setShowPassword(false);
                }}
                className="text-sm font-semibold text-slate-500 hover:text-blue-600 transition-colors"
              >
                {isRegistering ? 'Already have an account? Sign In' : "Don't have an account? Create one"}
              </button>
            </div>
          </div>

          <div className="bg-slate-50 p-6 border-t border-slate-100 flex items-center justify-center gap-2">
            <Zap size={14} className="text-amber-500 fill-amber-500" />
            <p className="text-[10px] text-slate-400 text-center uppercase tracking-widest font-bold">
              AI-Powered Workshop Management
            </p>
          </div>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard role={currentUser.role} userName={currentUser.name} inventory={inventory} appointments={appointments} invoices={invoices} />;
      case 'sales-summary':
        return currentUser.role === UserRole.ADMIN ? <SalesSummary invoices={invoices} /> : null;
      case 'inventory-summary':
        return currentUser.role === UserRole.ADMIN ? <InventorySummary inventory={inventory} /> : null;
      case 'inventory':
        return currentUser.role === UserRole.ADMIN ? (
          <InventoryManagement 
            inventory={inventory} 
            onAddItem={() => {}} 
            onBulkUpload={() => {}} 
          />
        ) : null;
      case 'staff':
        return currentUser.role === UserRole.ADMIN ? (
          <UserManagement 
            users={allUsers} 
            onUpdateUser={handleUpdateUser} 
            onInviteMember={() => {}}
            onBulkUpload={() => {}}
          />
        ) : null;
      case 'appointments':
        return <AppointmentsList appointments={appointments} role={currentUser.role} customerName={currentUser.name} onAddAppointment={() => {}} onUpdateAppointment={handleUpdateAppointment} />;
      case 'services':
        return <ServiceRecords role={currentUser.role} records={serviceRecords} onAddRecord={() => {}} onUpdateRecord={handleUpdateServiceRecord} inventory={inventory} />;
      case 'invoices':
        return <Billing role={currentUser.role} invoices={invoices} onAddInvoice={() => {}} onUpdateInvoice={handleUpdateInvoice} />;
      default:
        return <Dashboard role={currentUser.role} userName={currentUser.name} inventory={inventory} appointments={appointments} invoices={invoices} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Sidebar 
        currentRole={currentUser.role} 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        userName={currentUser.name} 
        isCollapsed={isSidebarCollapsed}
        onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />
      
      <main className={`transition-all duration-300 min-h-screen ${isSidebarCollapsed ? 'pl-20' : 'pl-64'}`}>
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-40">
          <div className="flex items-center gap-4 text-slate-400">
            <button 
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="p-2 -ml-2 hover:bg-slate-50 rounded-lg text-slate-500 transition-colors"
            >
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium capitalize opacity-60">Workshop</span>
              <span className="text-slate-300">/</span>
              <span className="text-sm font-bold text-slate-800 capitalize tracking-tight">{activeTab}</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="h-8 w-[1px] bg-slate-100 mx-2"></div>
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all"
              title="Settings"
            >
              <Settings size={20} />
            </button>
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm font-bold text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-all"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto animate-in fade-in duration-500">
          {renderContent()}
        </div>
      </main>

      <AIChatDrawer userRole={currentUser.role} context={""} />

      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        role={currentUser.role}
        user={currentUser}
        onUpdateUser={handleUpdateUser}
        workshopSettings={workshopSettings}
        onUpdateWorkshopSettings={setWorkshopSettings}
      />
    </div>
  );
};

export default App;
