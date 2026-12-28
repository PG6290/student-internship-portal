import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LandingPage from './pages/LandingPage';
import InternshipsPage from './pages/InternshipsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StudentDashboard from './pages/StudentDashboard';
import CompanyDashboard from './pages/CompanyDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AboutDbmsPage from './pages/AboutDbmsPage';
import { api, authStorage } from './services/api';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => authStorage.getUser());
  const [currentView, setCurrentView] = useState('landing');
  const [selectedInternshipId, setSelectedInternshipId] = useState(null);

  useEffect(() => {
    // Verify token validity on load
    const token = authStorage.getToken();
    if (token) {
      api.auth.getMe()
        .then((res) => {
          if (res.success && res.user) {
            setCurrentUser(res.user);
            authStorage.setUser(res.user);
          }
        })
        .catch(() => {
          authStorage.clear();
          setCurrentUser(null);
        });
    }
  }, []);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    if (user.role === 'admin') setCurrentView('admin-dashboard');
    else if (user.role === 'company') setCurrentView('company-dashboard');
    else setCurrentView('student-dashboard');
  };

  const handleLogout = async () => {
    await api.auth.logout();
    setCurrentUser(null);
    setCurrentView('landing');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
      <Navbar
        currentView={currentView}
        setCurrentView={setCurrentView}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {currentView === 'landing' && (
          <LandingPage
            setCurrentView={setCurrentView}
            setSelectedInternshipId={setSelectedInternshipId}
          />
        )}

        {currentView === 'internships' && (
          <InternshipsPage
            currentUser={currentUser}
            setCurrentView={setCurrentView}
            initialInternshipId={selectedInternshipId}
          />
        )}

        {currentView === 'login' && (
          <LoginPage
            setCurrentView={setCurrentView}
            onLoginSuccess={handleLoginSuccess}
          />
        )}

        {currentView === 'register' && (
          <RegisterPage
            setCurrentView={setCurrentView}
            onLoginSuccess={handleLoginSuccess}
          />
        )}

        {currentView === 'student-dashboard' && (
          <StudentDashboard
            currentUser={currentUser}
            setCurrentView={setCurrentView}
            setSelectedInternshipId={setSelectedInternshipId}
          />
        )}

        {currentView === 'company-dashboard' && (
          <CompanyDashboard
            currentUser={currentUser}
            setCurrentView={setCurrentView}
          />
        )}

        {currentView === 'admin-dashboard' && (
          <AdminDashboard
            currentUser={currentUser}
            setCurrentView={setCurrentView}
          />
        )}

        {currentView === 'about-dbms' && (
          <AboutDbmsPage />
        )}
      </main>

      <Footer setCurrentView={setCurrentView} />
    </div>
  );
}
