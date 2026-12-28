import React, { useState } from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';
import { api, authStorage } from '../services/api';

export default function RegisterPage({ setCurrentView, onLoginSuccess }) {
  const [activeTab, setActiveTab] = useState('student');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const [studentForm, setStudentForm] = useState({
    registration_number: '',
    full_name: '',
    email: '',
    phone: '',
    password: '',
    department: 'Computer Science & Engineering',
    degree: 'B.Tech',
    year_of_study: '3rd Year',
    cgpa: '',
    skills: '',
    github_url: '',
    linkedin_url: ''
  });
  const [resumeFile, setResumeFile] = useState(null);

  const [companyForm, setCompanyForm] = useState({
    company_name: '',
    email: '',
    phone: '',
    password: '',
    website: '',
    industry: 'Information Technology',
    location: '',
    description: ''
  });

  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const formData = new FormData();
      Object.entries(studentForm).forEach(([k, v]) => formData.append(k, v));
      if (resumeFile) formData.append('resume', resumeFile);

      const res = await api.auth.registerStudent(formData);
      if (res.success && res.token) {
        authStorage.setToken(res.token);
        authStorage.setUser(res.user);
        onLoginSuccess(res.user);
        setSuccessMsg('Account created successfully!');
        setTimeout(() => setCurrentView('student-dashboard'), 1000);
      }
    } catch (err) {
      setError(err.message || 'Student registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleCompanySubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.auth.registerCompany(companyForm);
      if (res.success) {
        setSuccessMsg(res.message);
        setTimeout(() => setCurrentView('login'), 2500);
      }
    } catch (err) {
      setError(err.message || 'Company registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-10 px-4">
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
        
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Create Account</h2>
          <p className="text-xs text-slate-500 mt-1">Register as a student or company recruiter</p>

          <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-lg mt-4 text-xs font-semibold">
            <button
              onClick={() => { setActiveTab('student'); setError(null); setSuccessMsg(null); }}
              className={`py-1.5 rounded transition-colors ${
                activeTab === 'student' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Student
            </button>
            <button
              onClick={() => { setActiveTab('company'); setError(null); setSuccessMsg(null); }}
              className={`py-1.5 rounded transition-colors ${
                activeTab === 'company' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Company
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center space-x-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {activeTab === 'student' ? (
          <form onSubmit={handleStudentSubmit} className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-slate-600 block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rahul Verma"
                  value={studentForm.full_name}
                  onChange={(e) => setStudentForm({ ...studentForm, full_name: e.target.value })}
                  className="w-full p-2 rounded border border-slate-300"
                />
              </div>
              <div>
                <label className="text-slate-600 block mb-1">Registration Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 2023CSE099"
                  value={studentForm.registration_number}
                  onChange={(e) => setStudentForm({ ...studentForm, registration_number: e.target.value })}
                  className="w-full p-2 rounded border border-slate-300"
                />
              </div>
              <div>
                <label className="text-slate-600 block mb-1">College Email</label>
                <input
                  type="email"
                  required
                  placeholder="student@college.edu"
                  value={studentForm.email}
                  onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                  className="w-full p-2 rounded border border-slate-300"
                />
              </div>
              <div>
                <label className="text-slate-600 block mb-1">Phone</label>
                <input
                  type="text"
                  required
                  placeholder="+91 98765 43210"
                  value={studentForm.phone}
                  onChange={(e) => setStudentForm({ ...studentForm, phone: e.target.value })}
                  className="w-full p-2 rounded border border-slate-300"
                />
              </div>
              <div>
                <label className="text-slate-600 block mb-1">Department</label>
                <select
                  value={studentForm.department}
                  onChange={(e) => setStudentForm({ ...studentForm, department: e.target.value })}
                  className="w-full p-2 rounded border border-slate-300 bg-white"
                >
                  <option value="Computer Science & Engineering">Computer Science & Engineering</option>
                  <option value="Information Technology">Information Technology</option>
                  <option value="Artificial Intelligence & Data Science">AI & Data Science</option>
                  <option value="Electronics & Communication">Electronics & Communication</option>
                  <option value="Mechanical Engineering">Mechanical Engineering</option>
                  <option value="Civil Engineering">Civil Engineering</option>
                </select>
              </div>
              <div>
                <label className="text-slate-600 block mb-1">CGPA (0 - 10)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  required
                  placeholder="e.g. 8.5"
                  value={studentForm.cgpa}
                  onChange={(e) => setStudentForm({ ...studentForm, cgpa: e.target.value })}
                  className="w-full p-2 rounded border border-slate-300"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-600 block mb-1">Skills (Comma-separated)</label>
              <input
                type="text"
                placeholder="React, Node.js, MySQL, Python"
                value={studentForm.skills}
                onChange={(e) => setStudentForm({ ...studentForm, skills: e.target.value })}
                className="w-full p-2 rounded border border-slate-300"
              />
            </div>

            <div>
              <label className="text-slate-600 block mb-1">Resume Document (PDF)</label>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => setResumeFile(e.target.files[0])}
                className="w-full p-1.5 rounded border border-slate-200 bg-slate-50"
              />
            </div>

            <div>
              <label className="text-slate-600 block mb-1">Password</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={studentForm.password}
                onChange={(e) => setStudentForm({ ...studentForm, password: e.target.value })}
                className="w-full p-2 rounded border border-slate-300"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg text-xs mt-3 disabled:opacity-50"
            >
              {loading ? 'Registering...' : 'Register as Student'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleCompanySubmit} className="space-y-3 text-xs">
            <div className="p-2.5 bg-amber-50 border border-amber-200 rounded text-amber-800 text-[11px] mb-2">
              Note: Company accounts require admin verification before publishing internships.
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-slate-600 block mb-1">Company Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Acme Tech"
                  value={companyForm.company_name}
                  onChange={(e) => setCompanyForm({ ...companyForm, company_name: e.target.value })}
                  className="w-full p-2 rounded border border-slate-300"
                />
              </div>
              <div>
                <label className="text-slate-600 block mb-1">Corporate Email</label>
                <input
                  type="email"
                  required
                  placeholder="careers@acme.com"
                  value={companyForm.email}
                  onChange={(e) => setCompanyForm({ ...companyForm, email: e.target.value })}
                  className="w-full p-2 rounded border border-slate-300"
                />
              </div>
              <div>
                <label className="text-slate-600 block mb-1">Phone</label>
                <input
                  type="text"
                  required
                  placeholder="+91 80 1234 5678"
                  value={companyForm.phone}
                  onChange={(e) => setCompanyForm({ ...companyForm, phone: e.target.value })}
                  className="w-full p-2 rounded border border-slate-300"
                />
              </div>
              <div>
                <label className="text-slate-600 block mb-1">Website</label>
                <input
                  type="url"
                  placeholder="https://acme.com"
                  value={companyForm.website}
                  onChange={(e) => setCompanyForm({ ...companyForm, website: e.target.value })}
                  className="w-full p-2 rounded border border-slate-300"
                />
              </div>
              <div>
                <label className="text-slate-600 block mb-1">Industry</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Information Technology"
                  value={companyForm.industry}
                  onChange={(e) => setCompanyForm({ ...companyForm, industry: e.target.value })}
                  className="w-full p-2 rounded border border-slate-300"
                />
              </div>
              <div>
                <label className="text-slate-600 block mb-1">Location</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bengaluru, Karnataka"
                  value={companyForm.location}
                  onChange={(e) => setCompanyForm({ ...companyForm, location: e.target.value })}
                  className="w-full p-2 rounded border border-slate-300"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-600 block mb-1">Company Description</label>
              <textarea
                rows={2}
                placeholder="Brief company overview..."
                value={companyForm.description}
                onChange={(e) => setCompanyForm({ ...companyForm, description: e.target.value })}
                className="w-full p-2 rounded border border-slate-300"
              />
            </div>

            <div>
              <label className="text-slate-600 block mb-1">Password</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={companyForm.password}
                onChange={(e) => setCompanyForm({ ...companyForm, password: e.target.value })}
                className="w-full p-2 rounded border border-slate-300"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg text-xs mt-3 disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Register Company'}
            </button>
          </form>
        )}

        <div className="mt-4 pt-3 border-t border-slate-100 text-center text-xs text-slate-500">
          Already have an account?{' '}
          <button onClick={() => setCurrentView('login')} className="text-blue-600 font-semibold hover:underline">
            Sign In
          </button>
        </div>

      </div>
    </div>
  );
}
