
import React, { useState, useMemo, useEffect } from 'react';
import { User, Availability, BookingRequest, BookingStatus } from '../types';
import { Search, Send, Calendar, Clock, Check, X, ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import { translations, Language } from '../translations';

interface SalesViewProps {
  user: User;
  allAvailabilities: Availability[];
  guides: User[];
  onSubmit: (guideId: string, start: string, end: string, touristName: string) => void;
  requests: BookingRequest[];
  lang: Language;
}

const ITEMS_PER_PAGE = 12;

const SalesView: React.FC<SalesViewProps> = ({ allAvailabilities, guides, onSubmit, requests, lang }) => {
  const t = translations[lang];
  const [touristName, setTouristName] = useState('');
  const [selectedSlotIds, setSelectedSlotIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [selectedWeek, setSelectedWeek] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);

  // Exclusive availability logic
  const availableSlots = useMemo(() => {
    return allAvailabilities.filter(av => {
      const isAlreadyAssigned = av.isAssigned || av.isLocked;
      const hasActiveRequest = requests.some(r => 
        r.guideId === av.guideId && 
        r.startDate === av.startDate && 
        (r.status === BookingStatus.PENDING || r.status === BookingStatus.ASSIGNED)
      );
      return !isAlreadyAssigned && !hasActiveRequest;
    });
  }, [allAvailabilities, requests]);

  const getGuideName = (id: string) => guides.find(g => g.id === id)?.name || 'Elena Woods';

  const filteredSlots = useMemo(() => {
    return availableSlots.filter(av => {
      const guideName = getGuideName(av.guideId).toLowerCase();
      const matchesSearch = guideName.includes(searchQuery.toLowerCase());
      
      const date = new Date(av.startDate);
      const month = date.getMonth().toString();
      const matchesMonth = selectedMonth === 'all' || month === selectedMonth;

      // Logic for week: Calculate day of month and map to Week 1-5
      const day = date.getDate();
      const weekNum = Math.ceil(day / 7).toString();
      const matchesWeek = selectedWeek === 'all' || weekNum === selectedWeek;

      return matchesSearch && matchesMonth && matchesWeek;
    }).sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [availableSlots, searchQuery, selectedMonth, selectedWeek]);

  // Handle page resets when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedMonth, selectedWeek]);

  const totalPages = Math.ceil(filteredSlots.length / ITEMS_PER_PAGE);
  const paginatedSlots = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredSlots.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredSlots, currentPage]);

  const toggleSlotSelection = (av: Availability) => {
    const newSet = new Set(selectedSlotIds);
    if (newSet.has(av.id)) {
      newSet.delete(av.id);
    } else {
      newSet.add(av.id);
    }
    setSelectedSlotIds(newSet);
  };

  const handleBatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSlotIds.size === 0 || !touristName) return;

    selectedSlotIds.forEach(id => {
      const av = allAvailabilities.find(a => a.id === id);
      if (av) {
        onSubmit(av.guideId, av.startDate, av.endDate, touristName);
      }
    });

    setTouristName('');
    setSelectedSlotIds(new Set());
  };

  const selectedSlotsData = allAvailabilities.filter(av => selectedSlotIds.has(av.id));

  // Generate month list for filter
  const months = [
    { value: '0', label: 'January' }, { value: '1', label: 'February' }, { value: '2', label: 'March' },
    { value: '3', label: 'April' }, { value: '4', label: 'May' }, { value: '5', label: 'June' },
    { value: '6', label: 'July' }, { value: '7', label: 'August' }, { value: '8', label: 'September' },
    { value: '9', label: 'October' }, { value: '10', label: 'November' }, { value: '11', label: 'December' }
  ];

  return (
    <div className="max-w-7xl mx-auto pb-10">
      <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6">
        <div className="w-full">
          <h2 className="text-[32px] font-bold text-[#1e293b] mb-1">{t.salesPortal}</h2>
          <p className="text-[#64748b] text-lg">{lang === 'ar' ? 'ابحث عن مرشد سياحي واحجز مكاناً لعملائك.' : 'Search for a guide and secure multiple slots for your clients.'}</p>
        </div>
        <div className="w-full max-w-sm relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-[#2563eb] transition-colors rtl:left-auto rtl:right-4" />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchGuides}
            className="w-full pl-12 pr-6 py-4 bg-white border border-slate-200 rounded-[20px] focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-[#2563eb] transition-all shadow-sm rtl:pr-12 rtl:pl-6"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Main Selection Area */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <h3 className="text-2xl font-bold text-[#1e293b] flex items-center gap-3">
              <Calendar className="w-6 h-6 text-[#2563eb]" />
              {t.globalSlots}
              <span className="text-sm font-normal text-slate-400 bg-slate-100 px-3 py-1 rounded-full">{filteredSlots.length}</span>
            </h3>
            
            <div className="flex items-center gap-3 bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
              <div className="flex items-center gap-2 px-2 text-slate-400">
                <Filter className="w-4 h-4" />
                <span className="text-[10px] font-bold uppercase tracking-wider">{t.filterBy}</span>
              </div>
              <select 
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-slate-50 border-none rounded-xl px-3 py-1.5 text-xs font-bold text-slate-700 focus:ring-2 focus:ring-blue-100 outline-none"
              >
                <option value="all">{t.allMonths}</option>
                {months.map(m => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
              <select 
                value={selectedWeek}
                onChange={(e) => setSelectedWeek(e.target.value)}
                className="bg-slate-50 border-none rounded-xl px-3 py-1.5 text-xs font-bold text-slate-700 focus:ring-2 focus:ring-blue-100 outline-none"
              >
                <option value="all">{t.allWeeks}</option>
                <option value="1">{t.week} 1</option>
                <option value="2">{t.week} 2</option>
                <option value="3">{t.week} 3</option>
                <option value="4">{t.week} 4</option>
                <option value="5">{t.week} 5</option>
              </select>
            </div>
          </div>

          <div className={`bg-white border-2 border-dashed border-slate-200 rounded-[40px] min-h-[600px] p-8 flex flex-col relative ${filteredSlots.length === 0 ? 'items-center justify-center text-center' : ''}`}>
            {filteredSlots.length === 0 ? (
              <>
                <div className="w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-200 mb-6">
                  <Calendar className="w-10 h-10" />
                </div>
                <p className="text-xl font-bold text-slate-300">{t.noSlots}</p>
              </>
            ) : (
              <div className="flex-1">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 w-full">
                  {paginatedSlots.map(av => {
                    const isSelected = selectedSlotIds.has(av.id);
                    return (
                      <button 
                        key={av.id}
                        onClick={() => toggleSlotSelection(av)}
                        className={`p-6 rounded-[28px] border-2 text-left rtl:text-right transition-all group relative overflow-hidden h-full flex flex-col justify-between ${
                          isSelected 
                            ? 'border-[#2563eb] bg-blue-50/50 shadow-lg ring-4 ring-blue-100 scale-[1.02]' 
                            : 'border-slate-50 bg-slate-50/50 hover:bg-white hover:border-blue-200 hover:shadow-md'
                        }`}
                      >
                        {isSelected && (
                          <div className="absolute top-0 right-0 bg-[#2563eb] text-white p-2 rounded-bl-2xl rtl:rounded-bl-none rtl:rounded-br-2xl">
                            <Check className="w-4 h-4 stroke-[3px]" />
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-lg text-slate-800 group-hover:text-[#2563eb] transition-colors">{getGuideName(av.guideId)}</p>
                          <div className="flex items-center gap-2 mt-3 text-slate-500">
                            <Clock className="w-4 h-4" />
                            <p className="text-sm font-bold uppercase tracking-widest">
                              {new Date(av.startDate).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </p>
                          </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                          <span>{t.available}</span>
                          <span className="text-[#2563eb] opacity-0 group-hover:opacity-100 transition-opacity underline decoration-2 underline-offset-4">{t.selected}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-4 border-t border-slate-100 pt-8">
                <button 
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="w-12 h-12 flex items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-sm"
                >
                  <ChevronLeft className={`w-6 h-6 ${lang === 'ar' ? 'rotate-180' : ''}`} />
                </button>
                
                <div className="flex items-center gap-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-12 h-12 rounded-2xl font-bold transition-all ${
                        currentPage === page 
                          ? 'bg-[#2563eb] text-white shadow-lg shadow-blue-600/20' 
                          : 'bg-white border border-slate-200 text-slate-400 hover:border-blue-300 hover:text-blue-600'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button 
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="w-12 h-12 flex items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-sm"
                >
                  <ChevronRight className={`w-6 h-6 ${lang === 'ar' ? 'rotate-180' : ''}`} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Form and Pending Panel */}
        <div className="lg:col-span-4 space-y-8">
          {/* Multi-Request Form */}
          <div className="bg-[#0f172a] rounded-[32px] p-8 text-white shadow-2xl relative overflow-hidden group border border-white/5 sticky top-10">
            <div className="absolute top-0 right-0 w-48 h-48 bg-blue-600/10 rounded-full -mr-24 -mt-24 blur-3xl group-hover:bg-blue-600/20 transition-all duration-500"></div>
            
            <div className="flex items-center gap-3 mb-8 relative z-10">
              <div className="w-12 h-12 bg-[#2563eb] rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/20">
                <Send className={`w-6 h-6 ${lang === 'ar' ? 'rotate-180' : ''}`} />
              </div>
              <h4 className="text-xl font-bold">{t.requestBooking}</h4>
            </div>

            <form onSubmit={handleBatchSubmit} className="space-y-6 relative z-10">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3 ml-1">{t.touristName}</label>
                <input 
                  type="text" 
                  value={touristName}
                  onChange={(e) => setTouristName(e.target.value)}
                  placeholder={lang === 'ar' ? 'أدخل اسم السائح...' : 'Enter full name...'}
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-[20px] px-6 py-4 placeholder:text-slate-500 focus:outline-none focus:border-[#2563eb] transition-colors focus:ring-1 focus:ring-blue-500/50"
                  required
                />
              </div>

              {selectedSlotIds.size > 0 && (
                <div className="space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-300">
                  <div className="flex items-center justify-between mb-1 px-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-blue-400">
                      {lang === 'ar' ? `الفترات المختارة (${selectedSlotIds.size})` : `Selected Slots (${selectedSlotIds.size})`}
                    </p>
                    <button 
                      type="button"
                      onClick={() => setSelectedSlotIds(new Set())}
                      className="text-[10px] font-bold uppercase tracking-widest text-red-400 hover:text-red-300"
                    >
                      {lang === 'ar' ? 'مسح الكل' : 'Clear All'}
                    </button>
                  </div>
                  <div className="max-h-[200px] overflow-y-auto custom-scrollbar pr-2 space-y-2">
                    {selectedSlotsData.map(av => (
                      <div key={av.id} className="p-3 bg-white/5 rounded-xl border border-white/5 flex justify-between items-center group/item hover:bg-white/10 transition-colors">
                        <div>
                          <p className="text-sm font-bold text-white">{getGuideName(av.guideId)}</p>
                          <p className="text-[10px] text-slate-400">{new Date(av.startDate).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', { dateStyle: 'medium' })}</p>
                        </div>
                        <button 
                          type="button"
                          onClick={() => toggleSlotSelection(av)}
                          className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button 
                type="submit"
                disabled={selectedSlotIds.size === 0 || !touristName}
                className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-40 disabled:bg-slate-800 text-white font-bold py-5 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-blue-600/20 active:scale-[0.98] text-lg"
              >
                <Send className={`w-5 h-5 ${lang === 'ar' ? 'rotate-180' : ''}`} />
                {t.submitRequest} {selectedSlotIds.size > 0 ? `(${selectedSlotIds.size})` : ''}
              </button>
            </form>
          </div>

          {/* Pending List */}
          <div className="bg-[#fffbeb] rounded-[32px] p-8 border border-amber-100 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <h4 className="font-bold text-slate-800 flex items-center gap-3">
                <Clock className="w-5 h-5 text-amber-500" />
                {t.pendingRequests}
              </h4>
              <span className="bg-amber-500 text-white w-7 h-7 flex items-center justify-center rounded-full text-xs font-bold shadow-sm shadow-amber-500/20">
                {requests.filter(r => r.status === BookingStatus.PENDING).length}
              </span>
            </div>

            <div className="space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
              {requests.filter(r => r.status === BookingStatus.PENDING).reverse().map(req => (
                <div key={req.id} className="bg-white p-6 rounded-[24px] shadow-sm border border-slate-50 hover:shadow-md transition-shadow group">
                  <div className="flex justify-between items-start mb-3">
                    <p className="font-bold text-slate-800 group-hover:text-[#2563eb] transition-colors">{req.touristName}</p>
                    <span className="flex items-center gap-1 text-[9px] font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-md uppercase tracking-wider">
                      {lang === 'ar' ? 'معلق' : 'PENDING'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-[10px] text-slate-500 font-bold border border-slate-200">
                      {getGuideName(req.guideId).charAt(0)}
                    </div>
                    <p className="text-xs font-bold text-slate-500">{getGuideName(req.guideId)}</p>
                  </div>
                  <div className="bg-[#0f172a] text-white py-2.5 px-4 rounded-xl inline-flex items-center gap-3 text-[11px] font-bold shadow-md shadow-slate-200">
                    <Calendar className="w-3.5 h-3.5 text-blue-400" />
                    {new Date(req.startDate).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesView;
