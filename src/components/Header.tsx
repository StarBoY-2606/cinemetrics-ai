import React from 'react';
import { Search, Bell, Settings, User } from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  title: string;
  subtitle: string;
}

export default function Header({ searchQuery, setSearchQuery, title, subtitle }: HeaderProps) {
  return (
    <header className="fixed top-0 right-0 w-[calc(100%-280px)] h-16 backdrop-blur-md border-b border-[#464554]/10 flex justify-between items-center px-8 z-40 bg-[#0b1326]/30">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative w-96 group">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#c7c4d7]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#131b2e] border border-[#464554]/30 rounded-full py-1.5 pl-10 pr-4 text-xs font-sans text-[#dae2fd] focus:outline-none focus:ring-2 focus:ring-[#8083ff]/40 transition-all placeholder:text-[#c7c4d7]/40"
            placeholder="Search analytics, models, features..."
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <button className="relative hover:bg-[#31394d]/20 rounded-full p-2 transition-all cursor-pointer">
          <Bell className="w-4 h-4 text-[#c7c4d7] hover:text-[#primary]" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-[#ff5447] rounded-full"></span>
        </button>
        <button className="hover:bg-[#31394d]/20 rounded-full p-2 transition-all cursor-pointer">
          <Settings className="w-4 h-4 text-[#c7c4d7] hover:text-[#primary]" />
        </button>

        <div className="flex items-center gap-3 pl-4 border-l border-[#464554]/20">
          <div className="text-right">
            <p className="text-xs font-bold text-[#dae2fd]">User</p>
            <p className="text-[10px] text-[#c7c4d7] uppercase tracking-widest font-mono">Chief Analyst</p>
          </div>
          <div className="w-9 h-9 rounded-full border border-[#8083ff]/30 flex items-center justify-center bg-[#8083ff]/10 shadow-md shadow-[#8083ff]/10">
            <User className="w-4 h-4 text-[#8083ff]" />
          </div>
        </div>
      </div>
    </header>
  );
}
