import React, { useState, useEffect } from 'react';
import { GraduationCap, Building2, ShieldCheck, Briefcase, Megaphone, ArrowRight } from 'lucide-react';
import { api } from '../services/api';

export default function LandingPage({ setCurrentView }) {
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    api.announcements.getActive()
      .then(res => {
        if (res.success) setAnnouncements(res.announcements || []);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-10">
      
      {/* Notice Banner */}
      {announcements.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 text-blue-900 px-4 py-3 rounded-xl flex items-center space-x-3 text-xs sm:text-sm">
          <Megaphone className="w-4 h-4 text-blue-600 flex-shrink-0" />
          <span className="font-semibold">Notice:</span>
          <span className="truncate">{announcements[0].title} — {announcements[0].message}</span>
        </div>
      )}

      {/* Main Welcome */}
      <div className="text-center space-y-3 pt-4">
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
          Student Internship Portal
        </h1>
        <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
          A centralized platform connecting students, companies, and the college placement cell for internship recruitment and applications.
        </p>
        <div className="pt-2">
          <button
            onClick={() => setCurrentView('internships')}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-colors inline-flex items-center space-x-2"
          >
            <span>Browse All Internships</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3 Simple Module Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4">
        
        {/* Student Card */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900">Student Portal</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Explore available opportunities, submit applications with resume documents, and track selection stages.
            </p>
          </div>
          <div className="space-y-2 pt-2">
            <button
              onClick={() => setCurrentView('login')}
              className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors"
            >
              Student Login
            </button>
            <button
              onClick={() => setCurrentView('register')}
              className="w-full py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg transition-colors"
            >
              New Student Registration
            </button>
          </div>
        </div>

        {/* Company Card */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900">Company Portal</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Publish internship postings, inspect candidate profiles and resumes, and update hiring statuses.
            </p>
          </div>
          <div className="space-y-2 pt-2">
            <button
              onClick={() => setCurrentView('login')}
              className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors"
            >
              Company Login
            </button>
            <button
              onClick={() => setCurrentView('register')}
              className="w-full py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg transition-colors"
            >
              Company Registration
            </button>
          </div>
        </div>

        {/* Admin Card */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-slate-900">Placement Cell</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Verify company accounts, moderate listings, monitor applications, and manage announcements.
            </p>
          </div>
          <div className="space-y-2 pt-2">
            <button
              onClick={() => setCurrentView('login')}
              className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors"
            >
              Admin Sign In
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
