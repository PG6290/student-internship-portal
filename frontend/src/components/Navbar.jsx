import React, { useState, useEffect } from 'react';
import { Bell, LogOut, Menu, X } from 'lucide-react';
import { api } from '../services/api';

export default function Navbar({ currentView, setCurrentView, currentUser, onLogout }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  useEffect(() => {
    if (currentUser) {
      loadNotifications();
    }
  }, [currentUser]);

  const loadNotifications = async () => {
    try {
      const res = await api.notifications.getAll();
      if (res.success) {
        setNotifications(res.notifications || []);
        const unread = (res.notifications || []).filter(n => !n.is_read).length;
        setUnreadCount(unread);
      }
    } catch (e) {}
  };

  const handleMarkAllRead = async () => {
    try {
      await api.notifications.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
      setUnreadCount(0);
    } catch (e) {}
  };

  const getDashboardView = () => {
    if (!currentUser) return 'landing';
    if (currentUser.role === 'admin') return 'admin-dashboard';
    if (currentUser.role === 'company') return 'company-dashboard';
    return 'student-dashboard';
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center h-14">
          
          {/* Logo */}
          <button 
            onClick={() => setCurrentView('landing')} 
            className="flex items-center space-x-2 text-left"
          >
            <span className="font-bold text-lg text-slate-900 tracking-tight">
              Internship<span className="text-blue-600">Portal</span>
            </span>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-4 text-sm font-medium">
            <button
              onClick={() => setCurrentView('landing')}
              className={`px-2 py-1 rounded transition-colors ${
                currentView === 'landing' ? 'text-blue-600 font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => setCurrentView('internships')}
              className={`px-2 py-1 rounded transition-colors ${
                currentView === 'internships' ? 'text-blue-600 font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Internships
            </button>
            {currentUser && (
              <button
                onClick={() => setCurrentView(getDashboardView())}
                className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                  currentView.includes('dashboard') ? 'bg-blue-50 text-blue-700' : 'text-blue-600 hover:bg-slate-50'
                }`}
              >
                Dashboard
              </button>
            )}
          </nav>

          {/* User / Auth */}
          <div className="hidden md:flex items-center space-x-3">
            {currentUser ? (
              <div className="flex items-center space-x-3 text-sm">
                
                {/* Notifications */}
                <div className="relative">
                  <button
                    onClick={() => setShowNotifMenu(!showNotifMenu)}
                    className="p-1.5 rounded-full text-slate-500 hover:text-slate-700 hover:bg-slate-100 relative"
                    title="Notifications"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                    )}
                  </button>

                  {showNotifMenu && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50">
                      <div className="px-3 py-1.5 border-b border-slate-100 flex justify-between items-center text-xs">
                        <span className="font-semibold text-slate-800">Notifications</span>
                        {unreadCount > 0 && (
                          <button onClick={handleMarkAllRead} className="text-blue-600 hover:underline">
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 text-xs">
                        {notifications.length === 0 ? (
                          <div className="p-3 text-center text-slate-500">No notifications.</div>
                        ) : (
                          notifications.map((n) => (
                            <div key={n.notification_id} className={`p-2.5 ${n.is_read ? 'bg-white' : 'bg-blue-50/50'}`}>
                              <p className="text-slate-800">{n.message}</p>
                              <span className="text-[10px] text-slate-400 mt-1 block">{n.created_at?.slice(0, 16)}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="text-right">
                  <span className="font-medium text-slate-800 block text-xs leading-none">
                    {currentUser.name || currentUser.full_name || currentUser.company_name}
                  </span>
                  <span className="text-[11px] text-slate-400 capitalize">{currentUser.role}</span>
                </div>

                <button
                  onClick={onLogout}
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2 text-xs font-semibold">
                <button
                  onClick={() => setCurrentView('login')}
                  className="px-3 py-1.5 text-slate-700 hover:text-blue-600 rounded"
                >
                  Sign In
                </button>
                <button
                  onClick={() => setCurrentView('register')}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
                >
                  Register
                </button>
              </div>
            )}
          </div>

          {/* Mobile button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 text-slate-600 hover:bg-slate-100 rounded"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 px-4 py-2 space-y-1 bg-white text-sm">
          <button
            onClick={() => { setCurrentView('landing'); setMobileMenuOpen(false); }}
            className="block w-full text-left py-1.5 text-slate-700"
          >
            Home
          </button>
          <button
            onClick={() => { setCurrentView('internships'); setMobileMenuOpen(false); }}
            className="block w-full text-left py-1.5 text-slate-700"
          >
            Internships
          </button>
          {currentUser && (
            <button
              onClick={() => { setCurrentView(getDashboardView()); setMobileMenuOpen(false); }}
              className="block w-full text-left py-1.5 font-semibold text-blue-600"
            >
              Dashboard
            </button>
          )}
          <div className="pt-2 border-t border-slate-100 flex gap-2">
            {currentUser ? (
              <button
                onClick={() => { onLogout(); setMobileMenuOpen(false); }}
                className="w-full py-1 text-center text-xs text-red-600 border border-red-200 rounded"
              >
                Sign Out
              </button>
            ) : (
              <>
                <button
                  onClick={() => { setCurrentView('login'); setMobileMenuOpen(false); }}
                  className="w-1/2 py-1.5 text-center text-xs border border-slate-300 rounded font-semibold text-slate-700"
                >
                  Sign In
                </button>
                <button
                  onClick={() => { setCurrentView('register'); setMobileMenuOpen(false); }}
                  className="w-1/2 py-1.5 text-center text-xs bg-blue-600 text-white rounded font-semibold"
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
