
import React, { useState, useMemo, useEffect } from 'react';
import { BookingRequest, BookingStatus, LogEntry, User } from '../types';
import { Clock, TrendingUp, X, Check, Calendar, Users, ShieldCheck, Trash2, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import { translations, Language } from '../translations';

interface AdminViewProps {
  requests: BookingRequest[];
  onUpdateStatus: (id: string, status: BookingStatus) => void;
  onDeleteRequest: (id: string) => void;
  logs: LogEntry[];
  guides: User[];
  lang: Language;
}

const ITEMS_PER_PAGE = 5;

const AdminView: React.FC<AdminViewProps> = ({ requests, onUpdateStatus, onDeleteRequest, guides, lang }) => {
  const t = translations[lang];
  
  // Filtering and Pagination State
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [selectedWeek, setSelectedWeek] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);

  // Stats Calculation with explicit Approved/Rejected counts
  const stats = useMemo(() => {
    return {
      pending: requests.filter(r => r.status === BookingStatus.PENDING).length,
      approved: requests.filter(r => r.status === BookingStatus.ASSIGNED).length,
      rejected: requests.filter(r => r.status === BookingStatus.REJECTED).length,
      total: requests.length
    };
  }, [requests]);

  const getGuideName = (id: string) => guides.find(g => g.id === id)?.name || 'Elena Woods';

  // Filter Logic for Review Queue - apply month and week filters
  const filteredPending = useMemo(() => {
    return requests
      .filter(r => r.status === BookingStatus.PENDING)
      .filter(req => {
        const date = new Date(req.startDate);
        const month = date.getMonth().toString();
        const matchesMonth = selectedMonth === 'all' || month === selectedMonth;

        const day = date.getDate();
        const weekNum = Math.ceil(day / 7).toString();
        const matchesWeek = selectedWeek === 'all' || weekNum === selectedWeek;

        return matchesMonth && matchesWeek;
      })
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [requests, selectedMonth, selectedWeek]);

  // Reset page when filters change to avoid showing an empty page
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedMonth, selectedWeek]);

  // Pagination Logic for Review Queue
  const totalPages = Math.ceil(filteredPending.length / ITEMS_PER_PAGE);
  const paginatedPending = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredPending.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredPending, currentPage]);

  const history = requests.filter(r => r.status !== BookingStatus.PENDING);

  const months = [
    { value: '0', label: 'January' }, { value: '1', label: 'February' }, { value: '2', label: 'March' },
    { value: '3', label: 'April' }, { value: '4', label: 'May' }, { value: '5', label: 'June' },
    { value: '6', label: 'July' }, { value: '7', label: 'August' }, { value: '8', label: 'September' },
    { value: '9', label: 'October' }, { value: '10', label: 'November' }, { value: '11', label: 'December' }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-10">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-[32px] font-bold text-[#1e293b] mb-1">{t.adminCenter}</h2>
          <p className="text-[#64748b] text-lg">{t.adminSub}</p>
        </div>
        <div className="bg-[#eff6ff] text-[#3b82f6] border border-blue-100 rounded-full px-4 py-2 flex items-center gap-2 text-sm font-bold shrink-0">
          <ShieldCheck className="w-4 h-4" />
          NublaTours Secure
        </div>
      </div>

      {/* Summary Cards with Real-time Count Figures */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-[#fffbeb] p-6 sm:p-8 rounded-[24px] border border-amber-100 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-amber-100/50 rounded-xl text-amber-600"><Clock className="w-6 h-6" /></div>
            <span className="text-3xl font-black text-amber-600">{stats.pending}</span>
          </div>
          <p className="text-[11px] font-bold text-amber-800/60 uppercase tracking-widest">{t.pendingApproval}</p>
        </div>
        
        <div className="bg-[#f0fdf4] p-6 sm:p-8 rounded-[24px] border border-emerald-100 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-emerald-100/50 rounded-xl text-emerald-600"><TrendingUp className="w-6 h-6" /></div>
            <span className="text-3xl font-black text-emerald-600">{stats.approved}</span>
          </div>
          <p className="text-[11px] font-bold text-emerald-800/60 uppercase tracking-widest">{t.confirmedBookings}</p>
        </div>

        <div className="bg-[#fef2f2] p-6 sm:p-8 rounded-[24px] border border-red-100 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-red-100/50 rounded-xl text-red-600"><X className="w-6 h-6" /></div>
            <span className="text-3xl font-black text-red-600">{stats.rejected}</span>
          </div>
          <p className="text-[11px] font-bold text-red-800/60 uppercase tracking-widest">{t.rejectedRequests}</p>
        </div>

        <div className="bg-[#eff6ff] p-6 sm:p-8 rounded-[24px] border border-blue-100 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-100/50 rounded-xl text-blue-600"><Users className="w-6 h-6" /></div>
            <span className="text-3xl font-black text-blue-600">{stats.total}</span>
          </div>
          <p className="text-[11px] font-bold text-blue-800/60 uppercase tracking-widest">{t.totalRequests}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-6">
          {/* Header and Filters for Review Queue */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <h3 className="text-2xl font-bold text-[#1e293b] flex items-center gap-3">
              <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>
              {t.reviewQueue}
              <span className="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full">{filteredPending.length}</span>
            </h3>
            
            <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
              <div className="flex items-center gap-2 px-2 text-slate-400 border-r border-slate-100 mr-1 rtl:border-r-0 rtl:border-l rtl:mr-0 rtl:ml-1">
                <Filter className="w-4 h-4" />
                <span className="text-[10px] font-bold uppercase tracking-wider hidden sm:inline">{t.filterBy}</span>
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

          {/* Paginated Review Cards */}
          <div className="space-y-4 min-h-[400px]">
            {paginatedPending.length === 0 ? (
              <div className="bg-white p-12 sm:p-20 rounded-[40px] border-2 border-dashed border-slate-200 text-center flex flex-col items-center">
                <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-200 mb-4">
                  <Calendar className="w-8 h-8" />
                </div>
                <p className="text-slate-400 font-medium">{t.noPending}</p>
              </div>
            ) : (
              paginatedPending.map(req => (
                <div key={req.id} className="bg-white p-6 sm:p-8 rounded-[32px] shadow-sm border border-slate-100 flex flex-col md:flex-row items-center justify-between group gap-6 transition-all hover:shadow-lg hover:border-blue-100">
                  <div className="flex items-center gap-6 w-full md:w-auto">
                    <div className="w-14 h-14 bg-[#f8fafc] rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors shrink-0">
                      <Calendar className="w-7 h-7" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xl font-bold text-[#1e293b] truncate">{req.touristName}</h4>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1">
                        <p className="text-sm text-slate-500">{t.guide}: <span className="text-blue-600 font-bold">{getGuideName(req.guideId)}</span></p>
                        <p className="text-sm font-bold text-slate-400 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(req.startDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 w-full md:w-auto">
                    <button 
                      onClick={() => onDeleteRequest(req.id)}
                      className="p-4 rounded-2xl border-2 border-slate-100 text-slate-400 hover:text-red-500 hover:bg-red-50 hover:border-red-200 transition-all shrink-0"
                      title={t.delete}
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => onUpdateStatus(req.id, BookingStatus.REJECTED)}
                      className="flex-1 md:flex-none px-6 py-4 rounded-2xl border-2 border-[#fecaca] text-[#ef4444] font-bold hover:bg-red-50 transition-colors"
                    >
                      {t.reject}
                    </button>
                    <button 
                      onClick={() => onUpdateStatus(req.id, BookingStatus.ASSIGNED)}
                      className="flex-1 md:flex-none px-8 py-4 rounded-2xl bg-[#2563eb] text-white font-bold shadow-lg shadow-blue-500/20 hover:bg-blue-600 transition-colors whitespace-nowrap"
                    >
                      {t.approveLock}
                    </button>
                  </div>
                </div>
              ))
            )}

            {/* Review Queue Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 py-6">
                <button 
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="w-12 h-12 flex items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-30 transition-all shadow-sm"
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
                          ? 'bg-[#2563eb] text-white shadow-lg' 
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
                  className="w-12 h-12 flex items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-30 transition-all shadow-sm"
                >
                  <ChevronRight className={`w-6 h-6 ${lang === 'ar' ? 'rotate-180' : ''}`} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Processing History Sidebar */}
        <div className="space-y-6">
          <h3 className="text-2xl font-bold text-[#1e293b]">{t.history}</h3>
          <div className="bg-white rounded-[32px] border border-slate-100 divide-y divide-slate-50 overflow-hidden shadow-sm">
            {history.length === 0 ? (
               <div className="p-10 text-center text-slate-400 text-sm italic">{t.noRecord}</div>
            ) : (
              history.slice().reverse().slice(0, 10).map(req => (
                <div key={req.id} className="p-6 hover:bg-slate-50 transition-colors">
                  <div className="flex justify-between items-start mb-2 gap-2">
                    <h5 className="font-bold text-[#1e293b] text-base truncate">{req.touristName}</h5>
                    <span className={`shrink-0 px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest ${
                      req.status === BookingStatus.ASSIGNED ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                    }`}>
                      {req.status === BookingStatus.ASSIGNED ? 'APPROVED' : 'REJECTED'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] text-[#94a3b8] font-bold uppercase tracking-tighter truncate max-w-[60%]">
                      {t.guide}: {getGuideName(req.guideId)}
                    </p>
                    <p className="text-[11px] text-[#94a3b8] font-bold shrink-0">{new Date(req.startDate).toLocaleDateString()}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          {history.length > 0 && (
            <p className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              {lang === 'ar' ? `أظهر أحدث ${Math.min(history.length, 10)} سجلات` : `Showing latest ${Math.min(history.length, 10)} records`}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminView;
