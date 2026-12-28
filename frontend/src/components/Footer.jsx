import React from 'react';

export default function Footer({ setCurrentView }) {
  return (
    <footer className="bg-white border-t border-slate-200 mt-16 py-6 text-xs text-slate-500">
      <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-3">
        <div>
          <span className="font-semibold text-slate-700">Student Internship Portal</span> — College Relational DBMS Project (MySQL + Node.js + React)
        </div>
        <div className="flex space-x-4">
          <button onClick={() => setCurrentView('landing')} className="hover:text-slate-800">Home</button>
          <button onClick={() => setCurrentView('internships')} className="hover:text-slate-800">Internships</button>
          <button onClick={() => setCurrentView('login')} className="hover:text-slate-800">Sign In</button>
        </div>
      </div>
    </footer>
  );
}
