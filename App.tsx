
import React, { useState, useEffect } from 'react';
import { UserRole, User, Availability, BookingRequest, LogEntry, BookingStatus } from './types';
import Layout from './components/Layout';
import GuideView from './components/GuideView';
import SalesView from './components/SalesView';
import AdminView from './components/AdminView';
import RoleSelection from './components/RoleSelection';
import { initialGuides, initialRequests } from './constants';
import { Language } from './translations';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [lang, setLang] = useState<Language>('en');
  const [availabilities, setAvailabilities] = useState<Availability[]>([]);
  const [requests, setRequests] = useState<BookingRequest[]>(initialRequests);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  useEffect(() => {
    // Ensuring we start fresh as requested for the guide
    setAvailabilities([]);
  }, []);

  const addLog = (userId: string, userName: string, action: string) => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      userId,
      userName,
      action,
      timestamp: new Date().toLocaleString()
    };
    setLogs(prev => [newLog, ...prev]);
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    addLog(user.id, user.name, 'System login');
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const toggleLanguage = () => {
    setLang(prev => prev === 'en' ? 'ar' : 'en');
  };

  const addAvailability = (startDate: string, endDate: string) => {
    if (!currentUser) return;
    const newAv: Availability = {
      id: Math.random().toString(36).substr(2, 9),
      guideId: currentUser.id,
      startDate,
      endDate,
      isAssigned: false
    };
    setAvailabilities(prev => [...prev, newAv]);
    addLog(currentUser.id, currentUser.name, `Published availability for ${startDate}`);
  };

  const deleteAvailability = (id: string) => {
    if (!currentUser) return;
    setAvailabilities(prev => prev.filter(av => av.id !== id));
    addLog(currentUser.id, currentUser.name, `Deleted availability entry`);
  };

  const deleteRequest = (id: string) => {
    if (!currentUser) return;
    setRequests(prev => prev.filter(req => req.id !== id));
    addLog(currentUser.id, currentUser.name, `Deleted booking request`);
  };

  const updateRequestStatus = (requestId: string, status: BookingStatus) => {
    if (!currentUser) return;
    setRequests(prev => prev.map(req => {
      if (req.id === requestId) {
        if (status === BookingStatus.ASSIGNED) {
          setAvailabilities(avs => avs.map(av => {
            if (av.guideId === req.guideId && av.startDate === req.startDate && av.endDate === req.endDate) {
              return { ...av, isAssigned: true, assignedTo: req.touristName, isLocked: true };
            }
            return av;
          }));
        }
        return { ...req, status };
      }
      return req;
    }));
    addLog(currentUser.id, currentUser.name, `${status === BookingStatus.ASSIGNED ? 'Approved' : 'Rejected'} request`);
  };

  const submitRequest = (guideId: string, startDate: string, endDate: string, touristName: string) => {
    if (!currentUser) return;
    const newReq: BookingRequest = {
      id: Math.random().toString(36).substr(2, 9),
      salesId: currentUser.id,
      guideId,
      touristName,
      startDate,
      endDate,
      status: BookingStatus.PENDING,
      timestamp: new Date().toISOString()
    };
    setRequests(prev => [...prev, newReq]);
    addLog(currentUser.id, currentUser.name, `Submitted booking request for ${touristName}`);
  };

  if (!currentUser) {
    return <RoleSelection onSelect={handleLogin} guides={initialGuides} lang={lang} toggleLang={toggleLanguage} />;
  }

  const renderView = () => {
    switch (currentUser.role) {
      case UserRole.GUIDE:
        return (
          <GuideView 
            user={currentUser} 
            availabilities={availabilities.filter(a => a.guideId === currentUser.id)}
            onAdd={addAvailability}
            onDelete={deleteAvailability}
            lang={lang}
          />
        );
      case UserRole.SALES:
        return (
          <SalesView 
            user={currentUser} 
            allAvailabilities={availabilities}
            guides={initialGuides}
            onSubmit={submitRequest}
            requests={requests.filter(r => r.salesId === currentUser.id)}
            lang={lang}
          />
        );
      case UserRole.ADMIN:
        return (
          <AdminView 
            requests={requests} 
            onUpdateStatus={updateRequestStatus}
            onDeleteRequest={deleteRequest}
            logs={logs}
            guides={initialGuides}
            lang={lang}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className={lang === 'ar' ? 'font-arabic' : ''}>
      <Layout currentUser={currentUser} onLogout={handleLogout} toggleLang={toggleLanguage} lang={lang}>
        {renderView()}
      </Layout>
    </div>
  );
};

export default App;
