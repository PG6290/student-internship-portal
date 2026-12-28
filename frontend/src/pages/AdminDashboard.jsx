import React, { useState, useEffect } from 'react';
import { Trash2, Megaphone, PlusCircle, Search, X } from 'lucide-react';
import { api } from '../services/api';

export default function AdminDashboard({ currentUser }) {
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  const [activeTab, setActiveTab] = useState('overview');

  const [students, setStudents] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [internships, setInternships] = useState([]);
  const [applications, setApplications] = useState([]);
  const [reports, setReports] = useState(null);
  const [announcements, setAnnouncements] = useState([]);

  const [studentSearch, setStudentSearch] = useState('');
  const [companySearch, setCompanySearch] = useState('');

  const [annModalOpen, setAnnModalOpen] = useState(false);
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', message: '', expiry_date: '' });

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const res = await api.admin.getDashboard();
      if (res.success) {
        setStats(res.stats);
        setCharts(res.charts);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadTabContent = async (tab) => {
    setActiveTab(tab);
    try {
      if (tab === 'students') {
        const res = await api.admin.getStudents({ search: studentSearch });
        if (res.success) setStudents(res.students);
      } else if (tab === 'companies' || tab === 'pending-companies') {
        const res = await api.admin.getCompanies({ search: companySearch });
        if (res.success) setCompanies(res.companies);
      } else if (tab === 'internships') {
        const res = await api.admin.getInternships();
        if (res.success) setInternships(res.internships);
      } else if (tab === 'applications') {
        const res = await api.admin.getApplications();
        if (res.success) setApplications(res.applications);
      } else if (tab === 'reports') {
        const res = await api.admin.getReports();
        if (res.success) setReports(res.reports);
      } else if (tab === 'announcements') {
        const res = await api.admin.getAnnouncements();
        if (res.success) setAnnouncements(res.announcements);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleVerifyCompany = async (companyId, status) => {
    try {
      const res = await api.admin.verifyCompany(companyId, status);
      if (res.success) {
        setAlert({ type: 'success', message: `Company ${status.toLowerCase()} successfully.` });
        loadDashboard();
        loadTabContent(activeTab);
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  };

  const handleDeleteStudent = async (studentId) => {
    if (!window.confirm('Delete student account?')) return;
    try {
      const res = await api.admin.deleteStudent(studentId);
      if (res.success) {
        setAlert({ type: 'success', message: 'Student account deleted.' });
        loadTabContent('students');
        loadDashboard();
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  };

  const handleDeleteCompany = async (companyId) => {
    if (!window.confirm('Delete company and all postings?')) return;
    try {
      const res = await api.admin.deleteCompany(companyId);
      if (res.success) {
        setAlert({ type: 'success', message: 'Company account deleted.' });
        loadTabContent('companies');
        loadDashboard();
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  };

  const handleUpdateInternshipStatus = async (id, status) => {
    try {
      const res = await api.admin.updateInternshipStatus(id, status);
      if (res.success) {
        setAlert({ type: 'success', message: `Status updated to ${status}.` });
        loadTabContent('internships');
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  };

  const handleDeleteInternship = async (id) => {
    if (!window.confirm('Remove internship posting?')) return;
    try {
      const res = await api.admin.deleteInternship(id);
      if (res.success) {
        setAlert({ type: 'success', message: 'Internship posting removed.' });
        loadTabContent('internships');
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    try {
      const res = await api.admin.createAnnouncement(newAnnouncement);
      if (res.success) {
        setAlert({ type: 'success', message: 'Announcement published.' });
        setAnnModalOpen(false);
        setNewAnnouncement({ title: '', message: '', expiry_date: '' });
        loadTabContent('announcements');
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    try {
      const res = await api.admin.deleteAnnouncement(id);
      if (res.success) {
        setAlert({ type: 'success', message: 'Announcement deleted.' });
        loadTabContent('announcements');
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  };

  const pendingCompanies = companies.filter(c => c.verification_status === 'Pending');

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      
      {/* Clean Simple Header */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Placement Admin Dashboard</h1>
          <p className="text-xs text-slate-500 mt-1">Logged in as {currentUser?.name || 'Administrator'}</p>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => setAnnModalOpen(true)}
            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold"
          >
            + Announcement
          </button>
          <button
            onClick={() => loadTabContent('reports')}
            className="px-3.5 py-1.5 border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-lg text-xs font-semibold"
          >
            Reports
          </button>
        </div>
      </div>

      {alert && (
        <div className={`p-3 rounded-lg text-xs flex justify-between items-center ${
          alert.type === 'success' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'
        }`}>
          <span>{alert.message}</span>
          <button onClick={() => setAlert(null)} className="font-bold">×</button>
        </div>
      )}

      {/* Stats Counter Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
        <div onClick={() => loadTabContent('students')} className="bg-white p-3.5 rounded-xl border border-slate-200 cursor-pointer hover:border-slate-300">
          <span className="text-[11px] text-slate-500">Students</span>
          <span className="text-xl font-bold text-slate-800 block mt-0.5">{stats?.total_students || 0}</span>
        </div>
        <div onClick={() => loadTabContent('companies')} className="bg-white p-3.5 rounded-xl border border-slate-200 cursor-pointer hover:border-slate-300">
          <span className="text-[11px] text-slate-500">Companies</span>
          <span className="text-xl font-bold text-slate-800 block mt-0.5">{stats?.total_companies || 0}</span>
        </div>
        <div onClick={() => loadTabContent('pending-companies')} className="bg-white p-3.5 rounded-xl border border-slate-200 cursor-pointer hover:border-slate-300">
          <span className="text-[11px] text-amber-600 font-semibold">Pending Verifications</span>
          <span className="text-xl font-bold text-amber-700 block mt-0.5">{stats?.pending_verifications || 0}</span>
        </div>
        <div onClick={() => loadTabContent('internships')} className="bg-white p-3.5 rounded-xl border border-slate-200 cursor-pointer hover:border-slate-300">
          <span className="text-[11px] text-slate-500">Internships</span>
          <span className="text-xl font-bold text-slate-800 block mt-0.5">{stats?.total_internships || 0}</span>
        </div>
        <div onClick={() => loadTabContent('applications')} className="bg-white p-3.5 rounded-xl border border-slate-200 cursor-pointer hover:border-slate-300">
          <span className="text-[11px] text-slate-500">Placed / Total Apps</span>
          <span className="text-xl font-bold text-emerald-700 block mt-0.5">{stats?.total_placed || 0} / {stats?.total_applications || 0}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 space-x-5 text-sm font-semibold overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-2.5 border-b-2 whitespace-nowrap ${
            activeTab === 'overview' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => loadTabContent('pending-companies')}
          className={`pb-2.5 border-b-2 whitespace-nowrap flex items-center space-x-1 ${
            activeTab === 'pending-companies' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Pending Verifications</span>
          {stats?.pending_verifications > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
              {stats.pending_verifications}
            </span>
          )}
        </button>
        <button
          onClick={() => loadTabContent('students')}
          className={`pb-2.5 border-b-2 whitespace-nowrap ${
            activeTab === 'students' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Students
        </button>
        <button
          onClick={() => loadTabContent('companies')}
          className={`pb-2.5 border-b-2 whitespace-nowrap ${
            activeTab === 'companies' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Companies
        </button>
        <button
          onClick={() => loadTabContent('internships')}
          className={`pb-2.5 border-b-2 whitespace-nowrap ${
            activeTab === 'internships' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Internships
        </button>
        <button
          onClick={() => loadTabContent('applications')}
          className={`pb-2.5 border-b-2 whitespace-nowrap ${
            activeTab === 'applications' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Applications
        </button>
        <button
          onClick={() => loadTabContent('reports')}
          className={`pb-2.5 border-b-2 whitespace-nowrap ${
            activeTab === 'reports' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Reports
        </button>
        <button
          onClick={() => loadTabContent('announcements')}
          className={`pb-2.5 border-b-2 whitespace-nowrap ${
            activeTab === 'announcements' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Announcements
        </button>
      </div>

      {/* Tab: Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 mb-3">Applications by Status</h3>
            <div className="space-y-2 text-xs">
              {charts?.application_statuses?.map((st) => (
                <div key={st.application_status} className="flex justify-between py-1 border-b border-slate-50">
                  <span className="font-medium text-slate-700">{st.application_status}</span>
                  <span className="font-bold text-slate-900">{st.count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 mb-3">Internships by Domain</h3>
            <div className="space-y-2 text-xs">
              {charts?.domains?.map((dm) => (
                <div key={dm.domain} className="flex justify-between py-1 border-b border-slate-50">
                  <span className="font-medium text-slate-700 truncate max-w-[200px]">{dm.domain}</span>
                  <span className="text-slate-600 font-semibold">{dm.count} (avg ₹{Math.round(dm.avg_stipend || 0)})</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Pending Verifications */}
      {activeTab === 'pending-companies' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {pendingCompanies.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">No pending company registrations.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {pendingCompanies.map((c) => (
                <div key={c.company_id} className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{c.company_name}</h4>
                    <p className="text-slate-500">{c.industry} • {c.location} • {c.email}</p>
                    <p className="text-slate-600 mt-1 italic">{c.description || 'No description'}</p>
                  </div>
                  <div className="flex space-x-2 flex-shrink-0">
                    <button
                      onClick={() => handleVerifyCompany(c.company_id, 'Approved')}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-medium text-xs"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleVerifyCompany(c.company_id, 'Rejected')}
                      className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded font-medium text-xs"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Students */}
      {activeTab === 'students' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="p-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">Registered Students</span>
            <input
              type="text"
              placeholder="Search..."
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') loadTabContent('students'); }}
              className="text-xs p-1.5 rounded border border-slate-300 w-48"
            />
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-3">Student</th>
                <th className="p-3">Department</th>
                <th className="p-3">CGPA</th>
                <th className="p-3">Applications</th>
                <th className="p-3 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((st) => (
                <tr key={st.student_id} className="hover:bg-slate-50/50">
                  <td className="p-3 font-semibold text-slate-900">
                    {st.full_name}
                    <span className="block text-[11px] text-slate-400 font-mono font-normal">{st.registration_number} • {st.email}</span>
                  </td>
                  <td className="p-3 text-slate-600">{st.department}</td>
                  <td className="p-3 font-bold text-blue-600">{st.cgpa}</td>
                  <td className="p-3 text-slate-700">{st.total_applications || 0} applied</td>
                  <td className="p-3 text-right">
                    <button onClick={() => handleDeleteStudent(st.student_id)} className="text-red-600 hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab: Companies */}
      {activeTab === 'companies' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-3">Company</th>
                <th className="p-3">Industry</th>
                <th className="p-3">Status</th>
                <th className="p-3">Postings</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {companies.map((c) => (
                <tr key={c.company_id} className="hover:bg-slate-50/50">
                  <td className="p-3 font-semibold text-slate-900">
                    {c.company_name}
                    <span className="block text-[11px] text-slate-400 font-normal">{c.email} • {c.location}</span>
                  </td>
                  <td className="p-3 text-slate-600">{c.industry}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                      c.verification_status === 'Approved' ? 'bg-emerald-50 text-emerald-700' :
                      c.verification_status === 'Pending' ? 'bg-amber-50 text-amber-700' :
                      'bg-red-50 text-red-700'
                    }`}>
                      {c.verification_status}
                    </span>
                  </td>
                  <td className="p-3 text-slate-700">{c.total_internships || 0}</td>
                  <td className="p-3 text-right space-x-2">
                    {c.verification_status !== 'Approved' && (
                      <button onClick={() => handleVerifyCompany(c.company_id, 'Approved')} className="text-emerald-600 hover:underline">
                        Approve
                      </button>
                    )}
                    <button onClick={() => handleDeleteCompany(c.company_id)} className="text-red-600 hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab: Internships */}
      {activeTab === 'internships' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-3">Title</th>
                <th className="p-3">Company</th>
                <th className="p-3">Domain</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {internships.map((int) => (
                <tr key={int.internship_id} className="hover:bg-slate-50/50">
                  <td className="p-3 font-semibold text-slate-900">{int.title}</td>
                  <td className="p-3 text-slate-700">{int.company_name}</td>
                  <td className="p-3 text-slate-500">{int.domain}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${int.status === 'Open' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                      {int.status}
                    </span>
                  </td>
                  <td className="p-3 text-right space-x-2">
                    {int.status !== 'Open' ? (
                      <button onClick={() => handleUpdateInternshipStatus(int.internship_id, 'Open')} className="text-blue-600 hover:underline">
                        Open
                      </button>
                    ) : (
                      <button onClick={() => handleUpdateInternshipStatus(int.internship_id, 'Closed')} className="text-slate-600 hover:underline">
                        Close
                      </button>
                    )}
                    <button onClick={() => handleDeleteInternship(int.internship_id)} className="text-red-600 hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab: Applications */}
      {activeTab === 'applications' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-3">Student</th>
                <th className="p-3">Role</th>
                <th className="p-3">Company</th>
                <th className="p-3">CGPA</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map((app) => (
                <tr key={app.application_id} className="hover:bg-slate-50/50">
                  <td className="p-3 font-semibold text-slate-900">
                    {app.student_name}
                    <span className="block text-[11px] text-slate-400 font-normal">{app.department}</span>
                  </td>
                  <td className="p-3 text-slate-800">{app.internship_title}</td>
                  <td className="p-3 text-slate-600">{app.company_name}</td>
                  <td className="p-3 font-bold text-blue-600">{app.cgpa}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                      app.application_status === 'Selected' ? 'bg-emerald-50 text-emerald-800 font-bold' :
                      app.application_status === 'Shortlisted' ? 'bg-purple-50 text-purple-700' :
                      app.application_status === 'Rejected' ? 'bg-red-50 text-red-700' :
                      'bg-blue-50 text-blue-700'
                    }`}>
                      {app.application_status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab: Reports */}
      {activeTab === 'reports' && reports && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="p-3 border-b border-slate-200 bg-slate-50 font-semibold text-xs text-slate-800">
              Placed Students Report (View: v_selected_students_report)
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="p-3">Reg No</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Company</th>
                  <th className="p-3">Stipend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reports.placed_students?.map((s) => (
                  <tr key={s.student_id}>
                    <td className="p-3 font-mono font-medium">{s.registration_number}</td>
                    <td className="p-3 font-semibold text-slate-900">{s.student_name}</td>
                    <td className="p-3 text-slate-600">{s.department}</td>
                    <td className="p-3 text-slate-800">{s.role}</td>
                    <td className="p-3 font-bold text-emerald-700">{s.company_name}</td>
                    <td className="p-3 text-emerald-600 font-semibold">₹{parseFloat(s.stipend).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Announcements */}
      {activeTab === 'announcements' && (
        <div className="space-y-3">
          {announcements.map((ann) => (
            <div key={ann.announcement_id} className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-start text-xs">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">{ann.title}</h4>
                <p className="text-slate-600 mt-1">{ann.message}</p>
                <div className="text-[10px] text-slate-400 mt-2">
                  Published: {ann.published_at?.slice(0, 10)}
                </div>
              </div>
              <button onClick={() => handleDeleteAnnouncement(ann.announcement_id)} className="text-red-600 hover:underline">
                Delete
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Announcement Modal */}
      {annModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 relative shadow-lg">
            <button onClick={() => setAnnModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-bold text-slate-900 text-base mb-3">Broadcast Announcement</h3>
            <form onSubmit={handleCreateAnnouncement} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-600 block mb-0.5">Headline</label>
                <input
                  type="text"
                  required
                  value={newAnnouncement.title}
                  onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                  className="w-full p-2 rounded border border-slate-300"
                />
              </div>
              <div>
                <label className="text-slate-600 block mb-0.5">Message</label>
                <textarea
                  rows={3}
                  required
                  value={newAnnouncement.message}
                  onChange={(e) => setNewAnnouncement({ ...newAnnouncement, message: e.target.value })}
                  className="w-full p-2 rounded border border-slate-300"
                />
              </div>
              <div>
                <label className="text-slate-600 block mb-0.5">Expiry Date (optional)</label>
                <input
                  type="date"
                  value={newAnnouncement.expiry_date}
                  onChange={(e) => setNewAnnouncement({ ...newAnnouncement, expiry_date: e.target.value })}
                  className="w-full p-2 rounded border border-slate-300"
                />
              </div>
              <div className="pt-2 flex justify-end space-x-2">
                <button type="button" onClick={() => setAnnModalOpen(false)} className="px-3 py-1.5 border border-slate-300 rounded">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-1.5 bg-blue-600 text-white rounded font-medium">
                  Publish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
