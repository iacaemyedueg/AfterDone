
import React, { useState, useMemo } from 'react';
import { User, Availability } from '../types';
import { Calendar as CalendarIcon, Lock, ShieldCheck, ChevronLeft, ChevronRight, Trash2, Check } from 'lucide-react';
import { translations, Language } from '../translations';

interface GuideViewProps {
  user: User;
  availabilities: Availability[];
  onAdd: (start: string, end: string) => void;
  onDelete: (id: string) => void;
  lang: Language;
}

const GuideView: React.FC<GuideViewProps> = ({ availabilities, onAdd, onDelete, lang }) => {
  const t = translations[lang];
  // Defaulting to January 2026 as per user context
  const [currentMonth, setCurrentMonth] = useState(new Date(2026, 0, 1)); 
  const [selectedDays, setSelectedDays] = useState<Set<string>>(new Set());

  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const daysInMonth = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const date = new Date(year, month, 1);
    const days = [];
    while (date.getMonth() === month) {
      days.push(new Date(date));
      date.setDate(date.getDate() + 1);
    }
    return days;
  }, [currentMonth]);

  const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();

  const isDayAvailable = (date: Date) => {
    const dStr = date.toISOString().split('T')[0];
    return availabilities.find(a => a.startDate === dStr);
  };

  const toggleDaySelection = (date: Date) => {
    // Disable past days selection
    if (date < today) return;

    const dStr = date.toISOString().split('T')[0];
    const existing = isDayAvailable(date);
    
    // Cannot change if locked by admin
    if (existing?.isLocked) return;

    const newSet = new Set(selectedDays);
    if (newSet.has(dStr)) {
      newSet.delete(dStr);
    } else {
      newSet.add(dStr);
    }
    setSelectedDays(newSet);
  };

  const handlePublish = () => {
    selectedDays.forEach(day => {
      if (!availabilities.find(a => a.startDate === day)) {
        onAdd(day, day);
      }
    });
    setSelectedDays(new Set());
  };

  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));

  const weekDays = [t.sun, t.mon, t.tue, t.wed, t.thu, t.fri, t.sat];

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-[#1e293b] mb-1 flex items-center gap-3">
          <CalendarIcon className="w-6 h-6 text-[#2563eb]" />
          {t.myAvailability}
        </h2>
        <p className="text-[#64748b] text-sm">{t.availabilitySub}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Calendar Section */}
        <div className="lg:col-span-7 bg-white rounded-[24px] border border-slate-100 p-6 shadow-sm ring-1 ring-slate-200/50">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-[#1e293b] capitalize flex items-center gap-2">
              <span className="w-2 h-2 bg-[#2563eb] rounded-full"></span>
              {currentMonth.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', { month: 'long', year: 'numeric' })}
            </h3>
            <div className="flex gap-2">
              <button 
                onClick={prevMonth} 
                className="w-10 h-10 flex items-center justify-center bg-white hover:bg-slate-50 text-slate-600 rounded-xl transition-colors border border-slate-200 shadow-sm"
                title={t.prevMonth}
              >
                <ChevronLeft className={`w-5 h-5 ${lang === 'ar' ? 'rotate-180' : ''}`} />
              </button>
              <button 
                onClick={nextMonth} 
                className="w-10 h-10 flex items-center justify-center bg-white hover:bg-slate-50 text-slate-600 rounded-xl transition-colors border border-slate-200 shadow-sm"
                title={t.nextMonth}
              >
                <ChevronRight className={`w-5 h-5 ${lang === 'ar' ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {weekDays.map(day => (
              <div key={day} className="text-center text-[10px] font-bold text-slate-400 uppercase py-2">
                {day}
              </div>
            ))}
            
            {Array.from({ length: firstDayOfMonth }).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square"></div>
            ))}

            {daysInMonth.map(day => {
              const dStr = day.toISOString().split('T')[0];
              const isSelected = selectedDays.has(dStr);
              const availability = isDayAvailable(day);
              const isLocked = availability?.isLocked;
              const isPast = day < today;

              return (
                <button
                  key={dStr}
                  disabled={isPast}
                  onClick={() => toggleDaySelection(day)}
                  className={`aspect-square rounded-xl flex flex-col items-center justify-center relative transition-all border-2 text-sm font-bold ${
                    isLocked 
                      ? 'bg-[#2563eb] border-[#2563eb] text-white cursor-default shadow-md' 
                      : availability
                      ? 'bg-blue-50 border-blue-200 text-[#1d4ed8]'
                      : isSelected
                      ? 'bg-[#2563eb] border-[#2563eb] text-white scale-105 z-10'
                      : isPast
                      ? 'bg-slate-50 border-slate-50 text-slate-200 cursor-not-allowed opacity-40'
                      : 'bg-white border-slate-100 text-slate-700 hover:border-[#3b82f6] hover:text-[#2563eb]'
                  }`}
                >
                  {day.getDate()}
                  {isLocked && <Lock className="w-2.5 h-2.5 mt-0.5" />}
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap gap-5 text-[10px] font-bold uppercase tracking-widest text-slate-400 border-t border-slate-50 pt-5">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-white border border-slate-200"></div>
              <span>{lang === 'ar' ? 'متاح' : 'Available'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-[#2563eb]"></div>
              <span>{t.selected}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-blue-50 border border-blue-200"></div>
              <span>{lang === 'ar' ? 'تم النشر' : 'Published'}</span>
            </div>
          </div>
        </div>

        {/* Action Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#0f172a] rounded-[24px] p-8 text-white shadow-xl relative overflow-hidden border border-white/5">
             <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/20 rounded-full -mr-16 -mt-16 blur-3xl"></div>
             <h3 className="text-lg font-bold mb-4 flex items-center gap-3 relative z-10">
               <ShieldCheck className="w-6 h-6 text-blue-400" />
               {t.addDates}
             </h3>
             <p className="text-slate-400 text-sm mb-8 leading-relaxed relative z-10">
               {lang === 'ar' ? 'اختر الأيام التي ترغب في العمل بها من التقويم، ثم اضغط على زر التأكيد أدناه.' : 'Select the days you want to work on the calendar, then press the confirmation button below.'}
             </p>
             <button 
               onClick={handlePublish}
               disabled={selectedDays.size === 0}
               className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-40 disabled:bg-slate-800 text-white font-bold py-5 rounded-2xl shadow-xl shadow-blue-600/30 transition-all active:scale-95 relative z-10 flex items-center justify-center gap-3 text-lg"
             >
               <Check className="w-5 h-5 stroke-[3px]" />
               {t.publish} ({selectedDays.size})
             </button>
          </div>

          {availabilities.length > 0 && (
            <div className="bg-white rounded-[24px] border border-slate-100 p-6 shadow-sm ring-1 ring-slate-200/50">
              <h3 className="text-base font-bold text-slate-800 mb-5 flex items-center gap-2">
                <div className="w-1.5 h-6 bg-[#2563eb] rounded-full"></div>
                {t.privateSchedule}
              </h3>
              <div className="space-y-3 max-h-[350px] overflow-y-auto custom-scrollbar pr-2">
                {availabilities.sort((a,b) => b.startDate.localeCompare(a.startDate)).map(av => (
                  <div key={av.id} className="group flex items-center justify-between p-4 bg-slate-50/70 rounded-2xl border border-slate-100 hover:border-blue-200 hover:bg-white transition-all">
                    <div className="flex items-center gap-4">
                       <div className={`w-2 h-2 rounded-full ${av.isLocked ? 'bg-[#2563eb]' : 'bg-blue-400 animate-pulse'}`}></div>
                       <div>
                         <p className="text-sm font-bold text-slate-900">{new Date(av.startDate).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                         <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mt-0.5">{av.isLocked ? t.lockedAdmin : t.available}</p>
                       </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      {!av.isLocked && (
                        <button 
                          onClick={() => onDelete(av.id)}
                          className="w-10 h-10 flex items-center justify-center text-red-600 bg-white border-2 border-red-50 hover:bg-red-50 hover:border-red-600 rounded-xl transition-all shadow-sm group/trash"
                          title={t.cancel}
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      )}
                      {av.isLocked && (
                        <div className="w-10 h-10 flex items-center justify-center bg-blue-50 rounded-xl text-[#2563eb] border border-blue-100">
                          <Lock className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GuideView;
