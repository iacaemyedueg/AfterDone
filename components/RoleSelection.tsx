
import React from 'react';
import { User, UserRole } from '../types';
import { ArrowRight, Globe } from 'lucide-react';
import { translations, Language } from '../translations';

interface RoleSelectionProps {
  onSelect: (user: User) => void;
  guides: User[];
  lang: Language;
  toggleLang: () => void;
}

const RoleSelection: React.FC<RoleSelectionProps> = ({ onSelect, guides, lang, toggleLang }) => {
  const t = translations[lang];
  const roles = [
    { id: 'admin-1', name: t.masterAdmin, role: UserRole.ADMIN, email: 'admin@nublatours.com' },
    ...guides,
    { id: 'sales-1', name: t.primarySales, role: UserRole.SALES, email: 'sales@nublatours.com' }
  ];

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="min-h-screen bg-[#f0f4f8] flex items-center justify-center p-4">
      <div className="bg-white rounded-[24px] shadow-2xl w-full max-w-md p-10 relative overflow-hidden">
        <div className="absolute top-10 right-10 rtl:right-auto rtl:left-10">
          <button 
            onClick={toggleLang}
            className="bg-[#eef2f6] text-[#3b82f6] px-3 py-1 rounded-md text-xs font-bold tracking-wider uppercase flex items-center gap-2"
          >
            <Globe className="w-3 h-3" />
            {lang === 'ar' ? 'EN' : 'AR'}
          </button>
        </div>
        
        <div className="flex items-center gap-4 mb-2">
          <div className="w-[3px] h-8 bg-[#1e293b]"></div>
          <h1 className="text-[32px] font-bold text-[#1e293b]">{t.welcome}</h1>
        </div>
        <p className="text-[#64748b] text-base mb-8">{t.selectRole}</p>

        <div className="space-y-4">
          {roles.map((user) => (
            <button
              key={user.id}
              onClick={() => onSelect(user)}
              className="w-full flex items-center justify-between p-5 bg-white border border-[#e2e8f0] rounded-[16px] hover:border-[#3b82f6] hover:bg-blue-50/30 transition-all group"
            >
              <div className="text-left rtl:text-right">
                <p className="font-bold text-[#1e293b] text-lg">{user.name}</p>
                <p className="text-[12px] font-bold text-[#94a3b8] tracking-widest uppercase">{user.role}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-[#f1f5f9] flex items-center justify-center group-hover:bg-[#3b82f6] group-hover:text-white transition-colors">
                <ArrowRight className={`w-5 h-5 ${lang === 'ar' ? 'rotate-180' : ''}`} />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;
