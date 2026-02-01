
import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, PieChart, Pie, Cell
} from 'recharts';
import { UserRole, InventoryItem, Appointment, Invoice } from '../types';
import { 
  Wrench, 
  Calendar, 
  AlertTriangle, 
  // Added AlertCircle to fix missing import error
  AlertCircle,
  DollarSign,
  TrendingUp,
  Clock,
  Download,
  Loader2,
  FileSpreadsheet,
  FileText,
  BarChart3,
  PieChart as PieChartIcon,
  ArrowUpRight,
  ArrowDownRight,
  PackageCheck,
  User,
  Info,
  Sparkles,
  ShieldCheck,
  Package
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { generatePDFFromElement } from '../services/pdfService';

interface DashboardProps {
  role: UserRole;
  userName: string;
  inventory: InventoryItem[];
  appointments: Appointment[];
  invoices: Invoice[];
}

type ReportPeriod = 'daily' | 'monthly' | 'yearly';

const Dashboard: React.FC<DashboardProps> = ({ role, userName, inventory, appointments, invoices }) => {
  const [isDownloading, setIsDownloading] = useState<'EXCEL' | 'PDF' | null>(null);
  const [reportPeriod, setReportPeriod] = useState<ReportPeriod>('monthly');

  const lowStockItems = inventory.filter(item => item.quantity <= item.minThreshold);
  const pendingAppointments = appointments.filter(a => a.status === 'PENDING');

  // Aggregated Data for Admin Reports
  const reportStats = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const thisMonthStr = todayStr.substring(0, 7);
    const thisYearStr = todayStr.substring(0, 4);

    const filteredInvoices = invoices.filter(inv => {
      if (reportPeriod === 'daily') return inv.date === todayStr;
      if (reportPeriod === 'monthly') return inv.date.startsWith(thisMonthStr);
      if (reportPeriod === 'yearly') return inv.date.startsWith(thisYearStr);
      return true;
    });

    const revenue = filteredInvoices.reduce((sum, inv) => sum + inv.amount, 0);
    const invoiceCount = filteredInvoices.length;
    const avgTicket = invoiceCount > 0 ? revenue / invoiceCount : 0;
    
    // Inventory Valuations
    const totalInventoryValue = inventory.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    const criticalValue = lowStockItems.reduce((sum, item) => sum + (item.quantity * item.price), 0);

    return {
      revenue,
      invoiceCount,
      avgTicket,
      totalInventoryValue,
      criticalValue,
      periodLabel: reportPeriod === 'daily' ? 'Today' : reportPeriod === 'monthly' ? 'This Month' : 'This Year'
    };
  }, [invoices, inventory, reportPeriod, lowStockItems]);

  const handleDownloadExcel = () => {
    setIsDownloading('EXCEL');
    setTimeout(() => {
      try {
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(inventory), "Inventory");
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(invoices), "Invoices");
        const dateStr = new Date().toISOString().split('T')[0];
        XLSX.writeFile(wb, `AutoCare_Report_${dateStr}.xlsx`);
      } finally {
        setIsDownloading(null);
      }
    }, 1000);
  };

  const handleDownloadPDF = async () => {
    setIsDownloading('PDF');
    try {
      await generatePDFFromElement('dashboard-content', `AutoCare_Summary_${new Date().toISOString().split('T')[0]}.pdf`);
    } finally {
      setIsDownloading(null);
    }
  };

  // --- CUSTOMER VIEW COMPONENTS ---
  const CustomerDashboard = () => {
    const myAppointments = appointments.filter(a => a.customerName === userName);
    return (
      <div id="dashboard-content" className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <header>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Hello, {userName}!</h2>
          <p className="text-slate-500">Welcome to your personal vehicle care dashboard.</p>
        </header>

        {/* Personal Intelligence Card */}
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-8 text-white shadow-2xl shadow-blue-500/20 relative overflow-hidden">
          <Sparkles className="absolute top-[-10px] right-[-10px] opacity-10" size={160} />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4 bg-white/20 w-fit px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
              <Sparkles size={14} /> AI Personal Insight
            </div>
            <h3 className="text-2xl font-bold mb-2">Vehicle Health Status: Optimal</h3>
            <p className="text-blue-100 max-w-xl leading-relaxed">
              Based on your last service in May, your engine oil levels are healthy. 
              We recommend your next maintenance in <strong>3,400 km</strong> or by <strong>October 2024</strong> to keep your Toyota Camry in peak condition.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Information Section */}
          <div className="lg:col-span-1 space-y-6">
            <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
              <Info className="text-blue-500" size={20} /> Workshop Information
            </h3>
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
              <div className="flex items-center gap-4">
                <div className="bg-emerald-50 text-emerald-600 p-2 rounded-lg">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Status</p>
                  <p className="text-sm font-bold text-slate-700">Workshop Operational</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="bg-blue-50 text-blue-600 p-2 rounded-lg">
                  <Clock size={20} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Hours</p>
                  <p className="text-sm font-bold text-slate-700">Mon-Sat: 9AM - 6PM</p>
                </div>
              </div>
            </div>
          </div>

          {/* Upcoming Service Section */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
              <Calendar className="text-blue-500" size={20} /> Your Upcoming Services
            </h3>
            <div className="space-y-4">
              {myAppointments.length > 0 ? myAppointments.map(apt => (
                <div key={apt.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between group hover:border-blue-200 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="bg-slate-50 p-4 rounded-xl text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                      <Wrench size={24} />
                    </div>
                    <div>
                      <p className="text-sm font-black text-slate-800">{apt.vehicleInfo}</p>
                      <p className="text-xs text-slate-500">{apt.serviceType} • {apt.date} at {apt.time}</p>
                    </div>
                  </div>
                  <span className={`px-4 py-1 rounded-full text-xs font-bold ${
                    apt.status === 'CONFIRMED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {apt.status}
                  </span>
                </div>
              )) : (
                <div className="bg-slate-50 border border-dashed rounded-3xl p-12 text-center">
                  <p className="text-slate-400 italic">No upcoming services scheduled.</p>
                  <button className="mt-4 text-blue-600 font-bold hover:underline">Book a service now</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // --- STAFF VIEW COMPONENTS ---
  const StaffDashboard = () => {
    return (
      <div id="dashboard-content" className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <header>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Workshop Operations</h2>
          <p className="text-slate-500">Daily schedule and essential inventory monitoring.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Customer Upcoming Schedule */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
              <Calendar className="text-emerald-500" size={20} /> Customer Schedule
            </h3>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b">
                  <tr className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                    <th className="px-6 py-4">Time</th>
                    <th className="px-6 py-4">Customer & Vehicle</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {appointments.filter(a => a.status !== 'CANCELLED').map(apt => (
                    <tr key={apt.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="text-xs font-black text-slate-800">{apt.time}</p>
                        <p className="text-[10px] text-slate-400">{apt.date}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-slate-800">{apt.customerName}</p>
                        <p className="text-xs text-slate-500">{apt.vehicleInfo}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-widest ${
                          apt.status === 'CONFIRMED' ? 'bg-emerald-100 text-emerald-700' : 
                          apt.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {apt.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Inventory Balance Quantity */}
          <div className="lg:col-span-1 space-y-6">
            <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
              <Package className="text-blue-500" size={20} /> Inventory Balance
            </h3>
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
              <div className="flex justify-between items-center pb-2 border-b">
                <span className="text-[10px] font-black uppercase text-slate-400">Part Name</span>
                <span className="text-[10px] font-black uppercase text-slate-400">Qty</span>
              </div>
              {inventory.map(item => (
                <div key={item.id} className="flex justify-between items-center group">
                  <span className="text-sm font-bold text-slate-700 group-hover:text-blue-600 transition-colors">{item.partName}</span>
                  <div className="flex items-center gap-2">
                    {item.quantity <= item.minThreshold && (
                      <AlertCircle size={14} className="text-red-500" />
                    )}
                    <span className={`text-sm font-black ${item.quantity <= item.minThreshold ? 'text-red-600' : 'text-slate-800'}`}>
                      {item.quantity}
                    </span>
                  </div>
                </div>
              ))}
              <div className="pt-4 mt-2 border-t flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                <AlertCircle size={14} className="text-amber-500" /> {lowStockItems.length} items below threshold
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // --- ADMIN VIEW COMPONENTS (Existing) ---
  const AdminDashboard = () => {
    const chartData = useMemo(() => {
      if (reportPeriod === 'daily') {
        return [
          { name: '08:00', revenue: 450 },
          { name: '10:00', revenue: 1200 },
          { name: '12:00', revenue: 800 },
          { name: '14:00', revenue: 2100 },
          { name: '16:00', revenue: 1500 },
          { name: '18:00', revenue: 600 },
        ];
      }
      if (reportPeriod === 'yearly') {
        return [
          { name: 'Q1', revenue: 45000 },
          { name: 'Q2', revenue: 52000 },
          { name: 'Q3', revenue: 48000 },
          { name: 'Q4', revenue: 61000 },
        ];
      }
      return [
        { name: 'Week 1', revenue: 12000 },
        { name: 'Week 2', revenue: 15400 },
        { name: 'Week 3', revenue: 9800 },
        { name: 'Week 4', revenue: 18200 },
      ];
    }, [reportPeriod]);

    const inventoryCategoryData = useMemo(() => {
      const categories: Record<string, number> = {};
      inventory.forEach(item => {
        categories[item.category] = (categories[item.category] || 0) + (item.quantity * item.price);
      });
      return Object.entries(categories).map(([name, value]) => ({ name, value }));
    }, [inventory]);

    const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

    const StatCard = ({ title, value, icon, color, subValue, trend }: any) => (
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <div className={`p-2.5 rounded-xl ${color}`}>
            {icon}
          </div>
          {trend && (
            <div className={`flex items-center gap-0.5 text-xs font-bold ${trend > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
              {trend > 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
              {Math.abs(trend)}%
            </div>
          )}
        </div>
        <div className="mt-4">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">{title}</p>
          <h3 className="text-2xl font-black mt-1 text-slate-800">{value}</h3>
          {subValue && <p className="text-[10px] text-slate-400 mt-1 font-medium">{subValue}</p>}
        </div>
      </div>
    );

    return (
      <div id="dashboard-content" className="space-y-6">
        {/* Admin Header & Period Toggles */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Workshop Intelligence</h2>
            <p className="text-sm text-slate-500">Analytics and reporting engine for AutoCare AI.</p>
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-inner">
              {(['daily', 'monthly', 'yearly'] as ReportPeriod[]).map((p) => (
                <button
                  key={p}
                  onClick={() => setReportPeriod(p)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all capitalize ${
                    reportPeriod === p 
                      ? 'bg-white text-blue-600 shadow-sm' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button 
                onClick={handleDownloadPDF}
                disabled={!!isDownloading}
                className="p-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition-all shadow-sm active:scale-95 disabled:opacity-50"
              >
                {isDownloading === 'PDF' ? <Loader2 className="animate-spin" size={20} /> : <FileText size={20} className="text-red-500" />}
              </button>
              <button 
                onClick={handleDownloadExcel}
                disabled={!!isDownloading}
                className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 active:scale-95 disabled:opacity-50"
              >
                {isDownloading === 'EXCEL' ? <Loader2 className="animate-spin" size={20} /> : <FileSpreadsheet size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            title={`Revenue (${reportStats.periodLabel})`}
            value={`RM ${reportStats.revenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
            icon={<DollarSign className="text-blue-600" size={20} />}
            color="bg-blue-50"
            trend={12.5}
            subValue={`${reportStats.invoiceCount} invoices processed`}
          />
          <StatCard 
            title="Avg. Ticket Size" 
            value={`RM ${reportStats.avgTicket.toFixed(2)}`}
            icon={<TrendingUp className="text-emerald-600" size={20} />}
            color="bg-emerald-50"
            trend={4.2}
            subValue="Value per service visit"
          />
          <StatCard 
            title="Total Stock Value" 
            value={`RM ${reportStats.totalInventoryValue.toLocaleString()}`}
            icon={<PackageCheck className="text-indigo-600" size={20} />}
            color="bg-indigo-50"
            subValue={`${inventory.length} active SKUs in warehouse`}
          />
          <StatCard 
            title="Critical Stock Items" 
            value={lowStockItems.length} 
            icon={<AlertTriangle className="text-amber-600" size={20} />}
            color="bg-amber-50"
            subValue={`RM ${reportStats.criticalValue.toLocaleString()} value at risk`}
          />
        </div>

        {/* Chart Rows */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="font-black text-slate-800 tracking-tight mb-8">Revenue Trends</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} fontWeight="bold" tickLine={false} axisLine={false} dy={10} />
                  <YAxis stroke="#94a3b8" fontSize={11} fontWeight="bold" tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                  <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fillOpacity={1} fill="url(#colorRevenue)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="font-black text-slate-800 tracking-tight mb-8">Inventory Distribution</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={inventoryCategoryData} cx="50%" cy="50%" innerRadius={60} outerRadius={85} paddingAngle={5} dataKey="value">
                    {inventoryCategoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val) => `RM ${Number(val).toLocaleString()}`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 space-y-2">
              {inventoryCategoryData.map((cat, idx) => (
                <div key={cat.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                    <span className="font-bold text-slate-600">{cat.name}</span>
                  </div>
                  <span className="text-slate-400 font-medium">RM {cat.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderDashboardByRole = () => {
    switch (role) {
      case UserRole.CUSTOMER:
        return <CustomerDashboard />;
      case UserRole.STAFF:
        return <StaffDashboard />;
      case UserRole.ADMIN:
      default:
        return <AdminDashboard />;
    }
  };

  return (
    <div className="space-y-6">
      {renderDashboardByRole()}
    </div>
  );
};

export default Dashboard;
