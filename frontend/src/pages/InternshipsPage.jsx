import React, { useState, useEffect } from 'react';
import { Search, MapPin, IndianRupee, Clock, Award, X, Send, AlertCircle, CheckCircle } from 'lucide-react';
import { api } from '../services/api';

export default function InternshipsPage({ currentUser, setCurrentView, initialInternshipId }) {
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  
  // Filter States
  const [search, setSearch] = useState('');
  const [domain, setDomain] = useState('All');
  const [workMode, setWorkMode] = useState('All');
  const [paidType, setPaidType] = useState('all');

  // Application Form State
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [applying, setApplying] = useState(false);
  const [applyMessage, setApplyMessage] = useState(null);

  useEffect(() => {
    fetchInternships();
  }, [domain, workMode, paidType]);

  useEffect(() => {
    if (initialInternshipId && internships.length > 0) {
      const match = internships.find(i => i.internship_id === initialInternshipId);
      if (match) setSelectedInternship(match);
    }
  }, [initialInternshipId, internships]);

  const fetchInternships = async () => {
    try {
      setLoading(true);
      const params = {
        search: search.trim() || undefined,
        domain: domain !== 'All' ? domain : undefined,
        work_mode: workMode !== 'All' ? workMode : undefined,
        paid_type: paidType !== 'all' ? paidType : undefined
      };
      const res = await api.internships.getAll(params);
      if (res.success) setInternships(res.internships);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchInternships();
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      setCurrentView('login');
      return;
    }
    if (currentUser.role !== 'student') {
      setApplyMessage({ type: 'error', text: 'Only registered students can apply for internships.' });
      return;
    }

    try {
      setApplying(true);
      setApplyMessage(null);

      const formData = new FormData();
      formData.append('internship_id', selectedInternship.internship_id);
      formData.append('cover_letter', coverLetter);
      if (resumeFile) formData.append('resume', resumeFile);

      const res = await api.student.apply(formData);
      if (res.success) {
        setApplyMessage({ type: 'success', text: 'Application submitted successfully!' });
        setTimeout(() => {
          setApplyModalOpen(false);
          setApplyMessage(null);
          setCoverLetter('');
          setResumeFile(null);
        }, 1500);
      }
    } catch (err) {
      setApplyMessage({ type: 'error', text: err.message || 'Failed to submit application.' });
    } finally {
      setApplying(false);
    }
  };

  const domainsList = [
    'All',
    'Full Stack Development',
    'Backend Engineering',
    'Cloud & DevOps',
    'AI & Machine Learning',
    'Data Science',
    'Cybersecurity',
    'UI/UX Design',
    'Mobile App Development',
    'Database Administration'
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Internship Listings</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Explore active internship postings and apply with your profile.</p>
      </div>

      {/* Clean Filters Bar */}
      <form onSubmit={handleSearchSubmit} className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-wrap gap-2 items-center">
        <div className="flex-1 min-w-[200px] relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, skill, or company..."
            className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <select
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          className="text-xs py-1.5 px-2.5 rounded-lg border border-slate-200 bg-white"
        >
          {domainsList.map(d => <option key={d} value={d}>{d}</option>)}
        </select>

        <select
          value={workMode}
          onChange={(e) => setWorkMode(e.target.value)}
          className="text-xs py-1.5 px-2.5 rounded-lg border border-slate-200 bg-white"
        >
          <option value="All">All Modes</option>
          <option value="Remote">Remote</option>
          <option value="Hybrid">Hybrid</option>
          <option value="On-site">On-site</option>
        </select>

        <select
          value={paidType}
          onChange={(e) => setPaidType(e.target.value)}
          className="text-xs py-1.5 px-2.5 rounded-lg border border-slate-200 bg-white"
        >
          <option value="all">All Stipends</option>
          <option value="paid">Paid Only</option>
          <option value="unpaid">Unpaid</option>
        </select>

        <button
          type="submit"
          className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold"
        >
          Search
        </button>
      </form>

      {/* List of Internships */}
      {loading ? (
        <div className="text-center py-12 text-sm text-slate-500">Loading internships...</div>
      ) : internships.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-xl border border-slate-200 text-slate-500 text-sm">
          No internships match your selected criteria.
        </div>
      ) : (
        <div className="space-y-3">
          {internships.map((item) => (
            <div
              key={item.internship_id}
              className="bg-white p-5 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                    {item.domain}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                    {item.work_mode}
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-700">
                    {parseFloat(item.stipend) > 0 ? `₹${parseFloat(item.stipend).toLocaleString()}/month` : 'Unpaid'}
                  </span>
                </div>

                <h3 
                  onClick={() => setSelectedInternship(item)}
                  className="font-bold text-base text-slate-900 hover:text-blue-600 cursor-pointer"
                >
                  {item.title}
                </h3>
                <p className="text-xs font-semibold text-slate-700">{item.company_name} • <span className="font-normal text-slate-500">{item.location}</span></p>

                <p className="text-xs text-slate-500 line-clamp-2 max-w-3xl">{item.description}</p>

                <div className="flex flex-wrap gap-4 text-[11px] text-slate-500 pt-1">
                  <span>Duration: {item.duration_months} mo</span>
                  <span>Min CGPA: {item.minimum_cgpa}</span>
                  <span>Deadline: {item.application_deadline}</span>
                  <span>Openings: {item.openings}</span>
                </div>
              </div>

              <div className="flex md:flex-col gap-2 flex-shrink-0">
                <button
                  onClick={() => setSelectedInternship(item)}
                  className="px-3.5 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg"
                >
                  View Details
                </button>
                <button
                  onClick={() => {
                    setSelectedInternship(item);
                    setApplyModalOpen(true);
                  }}
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg"
                >
                  Apply
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details Modal */}
      {selectedInternship && !applyModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 relative shadow-lg">
            <button
              onClick={() => setSelectedInternship(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex gap-2 text-xs mb-2">
              <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium">{selectedInternship.domain}</span>
              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600">{selectedInternship.work_mode}</span>
            </div>

            <h2 className="text-xl font-bold text-slate-900">{selectedInternship.title}</h2>
            <p className="text-xs font-semibold text-slate-700 mt-0.5">{selectedInternship.company_name} • {selectedInternship.location}</p>

            <div className="grid grid-cols-3 gap-2 my-4 text-center text-xs">
              <div className="p-2 bg-slate-50 rounded-lg">
                <span className="text-slate-500 block">Stipend</span>
                <span className="font-bold text-emerald-700">
                  {parseFloat(selectedInternship.stipend) > 0 ? `₹${parseFloat(selectedInternship.stipend).toLocaleString()}` : 'Unpaid'}
                </span>
              </div>
              <div className="p-2 bg-slate-50 rounded-lg">
                <span className="text-slate-500 block">Duration</span>
                <span className="font-bold text-slate-800">{selectedInternship.duration_months} mo</span>
              </div>
              <div className="p-2 bg-slate-50 rounded-lg">
                <span className="text-slate-500 block">Eligibility</span>
                <span className="font-bold text-slate-800">CGPA ≥ {selectedInternship.minimum_cgpa}</span>
              </div>
            </div>

            <div className="space-y-3 text-xs text-slate-600 max-h-60 overflow-y-auto">
              <div>
                <strong className="text-slate-800 block mb-0.5">Description:</strong>
                <p className="leading-relaxed">{selectedInternship.description}</p>
              </div>
              <div>
                <strong className="text-slate-800 block mb-0.5">Required Skills:</strong>
                <p>{selectedInternship.required_skills}</p>
              </div>
              <div>
                <strong className="text-slate-800 block mb-0.5">Eligibility Notes:</strong>
                <p>{selectedInternship.eligibility_criteria || 'Open to all eligible students.'}</p>
              </div>
            </div>

            <div className="mt-6 pt-3 border-t border-slate-100 flex justify-between items-center text-xs">
              <span className="text-slate-400">Deadline: {selectedInternship.application_deadline}</span>
              <button
                onClick={() => setApplyModalOpen(true)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg"
              >
                Apply Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Apply Modal */}
      {applyModalOpen && selectedInternship && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 relative shadow-lg">
            <button
              onClick={() => { setApplyModalOpen(false); setApplyMessage(null); }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-lg font-bold text-slate-900">Apply: {selectedInternship.title}</h2>
            <p className="text-xs text-slate-500 mt-0.5">{selectedInternship.company_name}</p>

            {applyMessage && (
              <div className={`mt-3 p-2.5 rounded-lg text-xs flex items-center space-x-2 ${
                applyMessage.type === 'success' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'
              }`}>
                {applyMessage.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                <span>{applyMessage.text}</span>
              </div>
            )}

            {!currentUser ? (
              <div className="mt-4 text-center py-4">
                <p className="text-xs text-slate-600 mb-3">Please sign in as a student to apply.</p>
                <button
                  onClick={() => setCurrentView('login')}
                  className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg"
                >
                  Sign In
                </button>
              </div>
            ) : currentUser.role !== 'student' ? (
              <div className="mt-4 text-center py-4 text-xs text-red-600">
                Logged in as {currentUser.role}. Only students can submit applications.
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Cover Note</label>
                  <textarea
                    rows={3}
                    required
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Briefly state your interest and skills..."
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Resume (PDF/DOCX, optional if on profile)</label>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setResumeFile(e.target.files[0])}
                    className="w-full text-xs"
                  />
                </div>

                <div className="pt-2 flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setApplyModalOpen(false)}
                    className="px-3 py-1.5 border border-slate-300 text-slate-700 text-xs rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={applying}
                    className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg disabled:opacity-50"
                  >
                    {applying ? 'Submitting...' : 'Submit'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
