
import React from 'react';
import { UserRole } from '../types';
import { NAVIGATION_ITEMS } from '../constants';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface SidebarProps {
  currentRole: UserRole;
  activeTab: string;
  onTabChange: (tab: string) => void;
  userName: string;
  isCollapsed: boolean;
  onToggle: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  currentRole, 
  activeTab, 
  onTabChange, 
  userName,
  isCollapsed,
  onToggle
}) => {
  const filteredNav = NAVIGATION_ITEMS.filter(item => item.roles.includes(currentRole));

  return (
    <div className={`h-screen bg-slate-900 text-white flex flex-col fixed left-0 top-0 z-50 transition-all duration-300 border-r border-slate-800 ${isCollapsed ? 'w-20' : 'w-64'}`}>
      <div className={`p-4 border-b border-slate-800 flex flex-col gap-4 ${isCollapsed ? 'items-center' : 'items-stretch'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 overflow-hidden">
            <span className="bg-blue-600 p-1.5 rounded-lg text-white shrink-0 shadow-lg shadow-blue-500/20">
              <span className="text-sm font-black">AC</span>
            </span>
            {!isCollapsed && (
              <div className="animate-in fade-in slide-in-from-left-2 duration-300 whitespace-nowrap">
                <h1 className="text-lg font-bold tracking-tight">AutoCare AI</h1>
                <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest leading-none mt-0.5">Management</p>
              </div>
            )}
          </div>
          
          {!isCollapsed && (
            <button 
              onClick={onToggle}
              className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-800 rounded-lg transition-all border border-transparent hover:border-slate-700/50"
              title="Collapse Sidebar"
            >
              <ChevronLeft size={18} />
            </button>
          )}
        </div>

        {isCollapsed && (
          <button 
            onClick={onToggle}
            className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-800 rounded-lg transition-all border border-transparent hover:border-slate-700/50"
            title="Expand Sidebar"
          >
            <ChevronRight size={18} />
          </button>
        )}
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto no-scrollbar">
        {filteredNav.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            title={isCollapsed ? item.label : ''}
            className={`w-full flex items-center transition-all duration-200 group relative ${
              isCollapsed ? 'justify-center p-3' : 'gap-3 px-4 py-3'
            } rounded-xl ${
              activeTab === item.id 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
            }`}
          >
            <div className={`${activeTab === item.id ? 'scale-110' : 'group-hover:scale-110'} transition-transform shrink-0`}>
              {item.icon}
            </div>
            {!isCollapsed && (
              <span className="font-bold text-sm tracking-tight animate-in fade-in duration-300 whitespace-nowrap">
                {item.label}
              </span>
            )}
            
            {isCollapsed && activeTab === item.id && (
              <div className="absolute left-0 w-1 h-6 bg-blue-400 rounded-r-full shadow-glow" />
            )}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : 'px-2'}`}>
          <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-black text-blue-400 shrink-0 shadow-inner">
            {userName.substring(0, 2).toUpperCase()}
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0 animate-in fade-in duration-300">
              <p className="text-sm font-bold truncate text-slate-100">{userName}</p>
              <p className="text-[10px] text-slate-500 uppercase font-black tracking-tighter">{currentRole}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
