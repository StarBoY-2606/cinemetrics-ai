import React from 'react';
import { Tab } from '../types';
import { 
  LayoutDashboard, 
  Database, 
  BarChart3, 
  Sparkles, 
  FolderGit2, 
  Settings, 
  HelpCircle,
  Film
} from 'lucide-react';

interface SidebarProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  activeModel: 'SVD' | 'CF';
  toggleModel: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, activeModel, toggleModel }: SidebarProps) {
  const menuItems = [
    { id: 'overview' as Tab, label: 'Overview', icon: LayoutDashboard },
    { id: 'exploration' as Tab, label: 'Data Exploration', icon: Database },
    { id: 'performance' as Tab, label: 'Model Performance', icon: BarChart3 },
    { id: 'recommendations' as Tab, label: 'Recommendations', icon: Sparkles },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-[280px] border-r border-[#464554]/20 backdrop-blur-xl bg-[#0b1326]/50 flex flex-col py-8 z-50 shadow-2xl shadow-[#8083ff]/10">
      <div className="px-6 mb-10 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#7c03d3] to-[#8083ff] flex items-center justify-center shadow-lg shadow-[#8083ff]/30">
          <Film className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="font-sans text-xl font-bold tracking-tighter text-[#c0c1ff]">CineMetrics AI</h1>
          <p className="text-[10px] font-sans text-[#c7c4d7]/70 uppercase tracking-widest font-semibold">Production Hub</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1.5 px-3">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-5 py-3.5 rounded-xl transition-all duration-300 text-left cursor-pointer group ${
                isActive
                  ? 'bg-gradient-to-r from-[#8083ff]/15 to-[#8083ff]/5 text-[#c0c1ff] font-semibold border-l-2 border-[#ff5447] shadow-[inset_15px_0_15px_-15px_rgba(255,84,71,0.25)]'
                  : 'text-[#c7c4d7] hover:text-[#dae2fd] hover:bg-[#222a3d]/40'
              }`}
            >
              <Icon className={`w-4 h-4 transition-transform group-hover:scale-115 ${isActive ? 'text-[#c0c1ff]' : 'text-[#c7c4d7]'}`} />
              <span className="text-sm tracking-wide">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="px-6 space-y-4">
        <div className="p-4 rounded-xl bg-[#131b2e]/60 border border-[#8083ff]/10">
          <p className="text-[10px] uppercase text-[#c7c4d7]/50 tracking-widest mb-1.5">Selected Core Model</p>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold font-mono text-[#dae2fd]">
              {activeModel === 'SVD' ? 'SVD (Latent Matrix)' : 'CF (User-Based)'}
            </span>
            <span className="w-2 h-2 rounded-full bg-[#34d399] animate-pulse"></span>
          </div>
        </div>

        <button 
          onClick={toggleModel}
          className="w-full py-3 bg-[#7c03d3] text-[#f0dbff] rounded-xl font-bold hover:brightness-110 active:scale-[0.98] transition-all shadow-lg shadow-[#7c03d3]/20 cursor-pointer text-xs uppercase tracking-wider"
        >
          Change Model Variant
        </button>

        <div className="pt-4 border-t border-[#464554]/20 space-y-1">
          <a className="flex items-center gap-3 px-3 py-2 text-xs text-[#c7c4d7] hover:text-[#dae2fd] transition-all" href="#">
            <Settings className="w-3.5 h-3.5" />
            <span>Settings</span>
          </a>
          <a className="flex items-center gap-3 px-3 py-2 text-xs text-[#c7c4d7] hover:text-[#dae2fd] transition-all" href="#">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Support Helpdesk</span>
          </a>
        </div>
      </div>
    </aside>
  );
}
