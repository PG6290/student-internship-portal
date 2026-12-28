import React, { useState, useEffect } from 'react';
import { PlusCircle, Trash2, X, AlertTriangle } from 'lucide-react';
import { api } from '../services/api';

export default function CompanyDashboard({ currentUser }) {
  const [stats, setStats] = useState(null);
  const [companyProfile, setCompanyProfile] = useState(null);
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  const [activeTab, setActiveTab] = useState('internships');

  const [postModalOpen, setPostModalOpen] = useState(false);
  const [newInternship, setNewInternship] = useState({
    title: '',
    description: '',
    domain: 'Full Stack Development',
    required_skills: '',
    openings: 2,
    eligibility_criteria: '',
    minimum_cgpa: 7.0,
    stipend: 20000,
    work_mode: 'Remote',
    location: '',
    duration_months: 6,
    start_date: '2026-06-01',
    application_deadline: '2026-05-15'
  });

  const [selectedInternshipId, setSelectedInternshipId] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);

  useEffect(() => {
    loadCompanyData();
  }, []);

  const loadCompanyData = async () => {
    try {
      setLoading(true);
      const [statsRes, profileRes, intRes] = await Promise.all([
        api.company.getStats(),
        api.company.getProfile(),
        api.company.getInternships()
      ]);

      if (statsRes.success) setStats(statsRes.stats);
      if (profileRes.success) setCompanyProfile(profileRes.profile);
      if (intRes.success) {
        setInternships(intRes.internships || []);
        if (intRes.internships.length > 0 && !selectedInternshipId) {
          setSelectedInternshipId(intRes.internships[0].internship_id);
          fetchApplicants(intRes.internships[0].internship_id);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchApplicants = async (internshipId) => {
    try {
      setLoadingApplicants(true);
      setSelectedInternshipId(internshipId);
      const res = await api.company.getApplicants(internshipId);
      if (res.success) setApplicants(res.applicants || []);
    } catch (err) {
      console.error(err);
      setApplicants([]);
    } finally {
      setLoadingApplicants(false);
    }
  };

  const handleCreateInternship = async (e) => {
    e.preventDefault();
    try {
      const res = await api.company.createInternship(newInternship);
      if (res.success) {
        setAlert({ type: 'success', message: 'Internship posting published.' });
        setPostModalOpen(false);
        loadCompanyData();
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to publish internship.' });
    }
  };

  const handleCloseInternship = async (id) => {
    try {
      const res = await api.company.closeInternship(id);
      if (res.success) {
        setAlert({ type: 'success', message: 'Internship status updated to Closed.' });
        loadCompanyData();
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  };

  const handleDeleteInternship = async (id) => {
    if (!window.confirm('Delete this internship posting?')) return;
    try {
      const res = await api.company.deleteInternship(id);
      if (res.success) {
        setAlert({ type: 'success', message: 'Internship removed.' });
        loadCompanyData();
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message });
    }
  };

  const handleUpdateStatus = async (applicationId, newStatus) => {
    try {
      const res = await api.company.updateApplicantStatus(applicationId, { status: newStatus });
      if (res.success) {
        setAlert({ type: 'success', message: `Applicant status set to ${newStatus}.` });
        fetchApplicants(selectedInternshipId);
        loadCompanyData();
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to update status.' });
    }
  };

  const isApproved = companyProfile?.verification_status === 'Approved';

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      
      {/* Verification Notice */}
      {!isApproved && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-center space-x-2 text-xs">
          <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
          <span>
            <strong>Account Verification Pending:</strong> Your company profile is awaiting admin approval before you can publish internships.
          </span>
        </div>
      )}

      {/* Simple Header */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl font-bold text-slate-900">{companyProfile?.company_name || currentUser?.name}</h1>
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
              isApproved ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'
            }`}>
              {companyProfile?.verification_status || 'Pending'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {companyProfile?.industry} • {companyProfile?.location} • {companyProfile?.email}
          </p>
        </div>

        <button
          onClick={() => {
            if (!isApproved) {
              setAlert({ type: 'error', message: 'You must be approved by admin before posting internships.' });
              return;
            }
            setPostModalOpen(true);
          }}
          disabled={!isApproved}
          className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center space-x-1.5 ${
            isApproved ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          <PlusCircle className="w-4 h-4" />
          <span>Post New Internship</span>
        </button>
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
        <div className="bg-white p-3.5 rounded-xl border border-slate-200">
          <span className="text-[11px] text-slate-500">Total Postings</span>
          <span className="text-xl font-bold text-slate-800 block mt-0.5">{stats?.total_internships || 0}</span>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200">
          <span className="text-[11px] text-slate-500">Active</span>
          <span className="text-xl font-bold text-blue-600 block mt-0.5">{stats?.active_internships || 0}</span>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200">
          <span className="text-[11px] text-slate-500">Applicants</span>
          <span className="text-xl font-bold text-purple-600 block mt-0.5">{stats?.total_applications_received || 0}</span>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200">
          <span className="text-[11px] text-slate-500">Shortlisted</span>
          <span className="text-xl font-bold text-amber-600 block mt-0.5">{stats?.shortlisted_count || 0}</span>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200">
          <span className="text-[11px] text-slate-500">Selected</span>
          <span className="text-xl font-bold text-emerald-600 block mt-0.5">{stats?.selected_count || 0}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 space-x-6 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('internships')}
          className={`pb-2.5 border-b-2 ${
            activeTab === 'internships' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          My Postings ({internships.length})
        </button>
        <button
          onClick={() => setActiveTab('applicants')}
          className={`pb-2.5 border-b-2 ${
            activeTab === 'applicants' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Review Applicants
        </button>
      </div>

      {/* Tab 1: Internships */}
      {activeTab === 'internships' && (
        <div className="space-y-3">
          {internships.length === 0 ? (
            <div className="bg-white p-8 text-center rounded-xl border border-slate-200 text-slate-500 text-xs">
              No internships published yet.
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Title</th>
                    <th className="p-3">Domain</th>
                    <th className="p-3">Stipend</th>
                    <th className="p-3">Openings</th>
                    <th className="p-3">Applicants</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {internships.map((int) => (
                    <tr key={int.internship_id} className="hover:bg-slate-50/50">
                      <td className="p-3 font-semibold text-slate-900">
                        {int.title}
                        <span className="block text-[11px] text-slate-400 font-normal">{int.work_mode} • {int.duration_months} mo</span>
                      </td>
                      <td className="p-3 text-slate-600">{int.domain}</td>
                      <td className="p-3 font-medium text-emerald-700">
                        {parseFloat(int.stipend) > 0 ? `₹${parseFloat(int.stipend).toLocaleString()}` : 'Unpaid'}
                      </td>
                      <td className="p-3 text-slate-700">{int.openings}</td>
                      <td className="p-3 font-semibold text-blue-600">
                        <button
                          onClick={() => {
                            setSelectedInternshipId(int.internship_id);
                            fetchApplicants(int.internship_id);
                            setActiveTab('applicants');
                          }}
                          className="hover:underline"
                        >
                          {int.total_applications || 0} candidates
                        </button>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                          int.status === 'Open' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {int.status}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-1">
                        {int.status === 'Open' && (
                          <button
                            onClick={() => handleCloseInternship(int.internship_id)}
                            className="px-2 py-1 text-slate-600 hover:bg-slate-100 border border-slate-200 rounded text-xs"
                          >
                            Close
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteInternship(int.internship_id)}
                          className="p-1 text-slate-400 hover:text-red-600 rounded"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Applicants */}
      {activeTab === 'applicants' && (
        <div className="space-y-4">
          <div className="flex items-center space-x-2 bg-white p-3 rounded-xl border border-slate-200">
            <span className="text-xs font-semibold text-slate-700">Internship:</span>
            <select
              value={selectedInternshipId || ''}
              onChange={(e) => fetchApplicants(e.target.value)}
              className="text-xs p-1.5 rounded border border-slate-200 flex-1 max-w-md bg-white font-medium"
            >
              {internships.map((int) => (
                <option key={int.internship_id} value={int.internship_id}>
                  {int.title} ({int.total_applications || 0} applicants)
                </option>
              ))}
            </select>
          </div>

          {loadingApplicants ? (
            <div className="text-center py-8 text-xs text-slate-500">Loading applicants...</div>
          ) : applicants.length === 0 ? (
            <div className="bg-white p-8 text-center rounded-xl border border-slate-200 text-slate-500 text-xs">
              No applicants for this role.
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Candidate</th>
                    <th className="p-3">Department</th>
                    <th className="p-3">CGPA</th>
                    <th className="p-3">Cover Letter & Resume</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Update Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applicants.map((a) => (
                    <tr key={a.application_id} className="hover:bg-slate-50/50">
                      <td className="p-3">
                        <span className="font-semibold text-slate-900 block">{a.full_name}</span>
                        <span className="text-[11px] text-slate-400 font-mono">{a.registration_number} • {a.email}</span>
                      </td>
                      <td className="p-3 text-slate-700">
                        {a.department}
                        <span className="block text-[11px] text-slate-400">{a.year_of_study}</span>
                      </td>
                      <td className="p-3 font-bold text-blue-600">{a.cgpa}</td>
                      <td className="p-3 max-w-[250px]">
                        {a.resume_url && (
                          <a href={a.resume_url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline block text-[11px] font-semibold mb-0.5">
                            View Resume ↗
                          </a>
                        )}
                        <p className="text-[11px] text-slate-500 truncate" title={a.cover_letter}>
                          "{a.cover_letter}"
                        </p>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                          a.application_status === 'Selected' ? 'bg-emerald-50 text-emerald-800 font-bold' :
                          a.application_status === 'Shortlisted' ? 'bg-purple-50 text-purple-700' :
                          a.application_status === 'Rejected' ? 'bg-red-50 text-red-700' :
                          'bg-blue-50 text-blue-700'
                        }`}>
                          {a.application_status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <select
                          value={a.application_status}
                          onChange={(e) => handleUpdateStatus(a.application_id, e.target.value)}
                          className="text-xs p-1 rounded border border-slate-300 bg-white"
                        >
                          <option value="Under Review">Under Review</option>
                          <option value="Shortlisted">Shortlist</option>
                          <option value="Selected">Select</option>
                          <option value="Rejected">Reject</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Post Modal */}
      {postModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 relative shadow-lg">
            <button
              onClick={() => setPostModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-lg font-bold text-slate-900 mb-3">Create Internship Posting</h2>

            <form onSubmit={handleCreateInternship} className="space-y-3 text-xs max-h-[75vh] overflow-y-auto pr-1">
              <div>
                <label className="text-slate-600 block mb-0.5">Internship Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Software Engineering Intern"
                  value={newInternship.title}
                  onChange={(e) => setNewInternship({ ...newInternship, title: e.target.value })}
                  className="w-full p-2 rounded border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-600 block mb-0.5">Domain</label>
                  <select
                    value={newInternship.domain}
                    onChange={(e) => setNewInternship({ ...newInternship, domain: e.target.value })}
                    className="w-full p-2 rounded border border-slate-300 bg-white"
                  >
                    <option value="Full Stack Development">Full Stack Development</option>
                    <option value="Backend Engineering">Backend Engineering</option>
                    <option value="Cloud & DevOps">Cloud & DevOps</option>
                    <option value="AI & Machine Learning">AI & Machine Learning</option>
                    <option value="Data Science">Data Science</option>
                    <option value="Cybersecurity">Cybersecurity</option>
                    <option value="UI/UX Design">UI/UX Design</option>
                    <option value="Mobile App Development">Mobile App Development</option>
                    <option value="Database Administration">Database Administration</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-600 block mb-0.5">Work Mode</label>
                  <select
                    value={newInternship.work_mode}
                    onChange={(e) => setNewInternship({ ...newInternship, work_mode: e.target.value })}
                    className="w-full p-2 rounded border border-slate-300 bg-white"
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-600 block mb-0.5">Description</label>
                <textarea
                  rows={2}
                  required
                  value={newInternship.description}
                  onChange={(e) => setNewInternship({ ...newInternship, description: e.target.value })}
                  className="w-full p-2 rounded border border-slate-300"
                />
              </div>

              <div>
                <label className="text-slate-600 block mb-0.5">Required Skills (Comma-separated)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. React, Node.js, MySQL"
                  value={newInternship.required_skills}
                  onChange={(e) => setNewInternship({ ...newInternship, required_skills: e.target.value })}
                  className="w-full p-2 rounded border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-slate-600 block mb-0.5">Openings</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newInternship.openings}
                    onChange={(e) => setNewInternship({ ...newInternship, openings: e.target.value })}
                    className="w-full p-2 rounded border border-slate-300"
                  />
                </div>
                <div>
                  <label className="text-slate-600 block mb-0.5">Min CGPA</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    required
                    value={newInternship.minimum_cgpa}
                    onChange={(e) => setNewInternship({ ...newInternship, minimum_cgpa: e.target.value })}
                    className="w-full p-2 rounded border border-slate-300"
                  />
                </div>
                <div>
                  <label className="text-slate-600 block mb-0.5">Stipend (₹/mo)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newInternship.stipend}
                    onChange={(e) => setNewInternship({ ...newInternship, stipend: e.target.value })}
                    className="w-full p-2 rounded border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-600 block mb-0.5">Location</label>
                  <input
                    type="text"
                    required
                    value={newInternship.location}
                    onChange={(e) => setNewInternship({ ...newInternship, location: e.target.value })}
                    className="w-full p-2 rounded border border-slate-300"
                  />
                </div>
                <div>
                  <label className="text-slate-600 block mb-0.5">Duration (Months)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newInternship.duration_months}
                    onChange={(e) => setNewInternship({ ...newInternship, duration_months: e.target.value })}
                    className="w-full p-2 rounded border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-600 block mb-0.5">Start Date</label>
                  <input
                    type="date"
                    required
                    value={newInternship.start_date}
                    onChange={(e) => setNewInternship({ ...newInternship, start_date: e.target.value })}
                    className="w-full p-2 rounded border border-slate-300"
                  />
                </div>
                <div>
                  <label className="text-slate-600 block mb-0.5">Application Deadline</label>
                  <input
                    type="date"
                    required
                    value={newInternship.application_deadline}
                    onChange={(e) => setNewInternship({ ...newInternship, application_deadline: e.target.value })}
                    className="w-full p-2 rounded border border-slate-300"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setPostModalOpen(false)}
                  className="px-3 py-1.5 border border-slate-300 rounded text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium"
                >
                  Post
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
