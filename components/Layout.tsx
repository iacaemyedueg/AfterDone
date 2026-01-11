
import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { LayoutDashboard, LogOut, Globe, ShieldCheck, Menu, X } from 'lucide-react';
import { translations, Language } from '../translations';

interface LayoutProps {
  children: React.ReactNode;
  currentUser: User;
  onLogout: () => void;
  toggleLang: () => void;
  lang: Language;
}

const Layout: React.FC<LayoutProps> = ({ children, currentUser, onLogout, toggleLang, lang }) => {
  const t = translations[lang];
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const getNavLabel = () => {
    switch(currentUser.role) {
      case UserRole.ADMIN: return t.adminConsole;
      case UserRole.SALES: return t.salesPortal;
      default: return t.availability;
    }
  };

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  return (
    <div className="min-h-screen flex bg-[#f8fafc] relative">
      {/* Mobile Header Overlay */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-[#0f172a] text-white flex items-center justify-between px-6 z-40 shadow-md">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#3b82f6] rounded-lg flex items-center justify-center font-bold text-lg italic">N</div>
          <span className="font-bold tracking-tight">NublaTours</span>
        </div>
        <button onClick={toggleSidebar} className="p-2 hover:bg-slate-800 rounded-lg transition-colors">
          {isSidebarOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar - responsive */}
      <aside className={`
        fixed lg:static top-0 bottom-0 z-50 w-[280px] bg-[#0f172a] text-white flex flex-col shrink-0 transition-transform duration-300
        ${isSidebarOpen ? 'translate-x-0' : lang === 'ar' ? 'translate-x-[280px] lg:translate-x-0' : '-translate-x-[280px] lg:translate-x-0'}
      `}>
        <div className="p-8 mb-4 hidden lg:block">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#3b82f6] rounded-xl flex items-center justify-center font-bold text-2xl italic">N</div>
            <h1 className="font-bold text-2xl tracking-tight">NublaTours</h1>
          </div>
        </div>

        {/* Mobile close button inside sidebar */}
        <div className="lg:hidden p-8 flex justify-end">
           <button onClick={toggleSidebar} className="p-2 hover:bg-slate-800 rounded-lg"><X /></button>
        </div>

        <nav className="px-4 space-y-1 flex-1">
          <div className="bg-[#3b82f6] text-white flex items-center gap-3 px-6 py-4 rounded-[14px] shadow-lg shadow-blue-500/20">
            <LayoutDashboard className="w-5 h-5" />
            <span className="font-bold text-base">{getNavLabel()}</span>
          </div>
        </nav>

        <div className="p-6 space-y-6">
          <button 
            onClick={toggleLang}
            className="flex items-center gap-3 text-[#94a3b8] hover:text-white transition-colors px-2 w-full"
          >
            <Globe className="w-5 h-5" />
            <span className="font-medium text-sm">{lang === 'ar' ? t.english : t.arabic}</span>
          </button>
          
          <div className="pt-6 border-t border-slate-800">
            <div className="flex items-center gap-4 mb-6 px-2">
              <div className="w-12 h-12 rounded-full bg-[#334155] flex items-center justify-center text-xl">
                <ShieldCheck className="w-6 h-6 text-slate-400" />
              </div>
              <div>
                <p className="font-bold text-base truncate max-w-[140px]">{currentUser.name}</p>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  {currentUser.role === UserRole.ADMIN ? t.masterAdmin : currentUser.role === UserRole.SALES ? t.primarySales : t.guide}
                </p>
              </div>
            </div>
            
            <button 
              onClick={onLogout}
              className="flex items-center gap-3 text-[#94a3b8] hover:text-white transition-colors px-2 w-full"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium text-sm">{t.logout}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/50 z-40 transition-opacity" onClick={toggleSidebar}></div>
      )}

      {/* Content */}
      <main className="flex-1 overflow-y-auto custom-scrollbar pt-16 lg:pt-0">
        <div className="p-6 sm:p-10">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
