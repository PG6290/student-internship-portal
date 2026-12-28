import React, { useState, useEffect } from 'react';
import { Briefcase, User, FileText, Megaphone, Edit3, Save, KeyRound } from 'lucide-react';
import { api } from '../services/api';

export default function StudentDashboard({ currentUser, setCurrentView }) {
  const [activeTab, setActiveTab] = useState('applications');
  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [resumeFile, setResumeFile] = useState(null);

  const [passwordForm, setPasswordForm] = useState({ current_password: '', new_password: '' });
  const [passwordMsg, setPasswordMsg] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [profRes, appsRes, annRes] = await Promise.all([
        api.student.getProfile(),
        api.student.getApplications(),
        api.announcements.getActive()
      ]);

      if (profRes.success) {
        setProfile(profRes.profile);
        setEditForm(profRes.profile);
      }
      if (appsRes.success) setApplications(appsRes.applications || []);
      if (annRes.success) setAnnouncements(annRes.announcements || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async (applicationId) => {
    if (!window.confirm('Withdraw this application?')) return;
    try {
      const res = await api.student.withdraw(applicationId);
      if (res.success) {
        setAlert({ type: 'success', message: 'Application withdrawn.' });
        loadDashboardData();
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to withdraw application.' });
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      Object.entries(editForm).forEach(([k, v]) => {
        if (v !== null && v !== undefined && k !== 'normalized_skills' && k !== 'created_at' && k !== 'updated_at') {
          formData.append(k, v);
        }
      });
      if (resumeFile) formData.append('resume', resumeFile);

      const res = await api.student.updateProfile(formData);
      if (res.success) {
        setAlert({ type: 'success', message: 'Profile updated successfully.' });
        setIsEditing(false);
        loadDashboardData();
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to update profile.' });
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      const res = await api.student.changePassword(passwordForm);
      if (res.success) {
        setPasswordMsg({ type: 'success', text: 'Password changed successfully.' });
        setPasswordForm({ current_password: '', new_password: '' });
      }
    } catch (err) {
      setPasswordMsg({ type: 'error', text: err.message || 'Failed to change password.' });
    }
  };

  const counts = {
    total: applications.length,
    underReview: applications.filter(a => a.application_status === 'Under Review').length,
    shortlisted: applications.filter(a => a.application_status === 'Shortlisted').length,
    selected: applications.filter(a => a.application_status === 'Selected').length,
    rejected: applications.filter(a => a.application_status === 'Rejected').length
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      
      {/* Simple Header */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{profile?.full_name || currentUser?.name}</h1>
          <p className="text-xs text-slate-500 mt-1">
            Reg No: <span className="font-mono">{profile?.registration_number}</span> • Dept: {profile?.department} • CGPA: <strong>{profile?.cgpa}</strong>
          </p>
        </div>
        <button
          onClick={() => setCurrentView('internships')}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold"
        >
          Browse Internships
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
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-center">
          <span className="text-[11px] text-slate-500">Total Applied</span>
          <span className="text-xl font-bold text-slate-800 block mt-0.5">{counts.total}</span>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-center">
          <span className="text-[11px] text-amber-600">Under Review</span>
          <span className="text-xl font-bold text-amber-700 block mt-0.5">{counts.underReview}</span>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-center">
          <span className="text-[11px] text-purple-600">Shortlisted</span>
          <span className="text-xl font-bold text-purple-700 block mt-0.5">{counts.shortlisted}</span>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-center">
          <span className="text-[11px] text-emerald-600">Selected</span>
          <span className="text-xl font-bold text-emerald-700 block mt-0.5">{counts.selected}</span>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-center">
          <span className="text-[11px] text-red-600">Not Selected</span>
          <span className="text-xl font-bold text-slate-600 block mt-0.5">{counts.rejected}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 space-x-6 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('applications')}
          className={`pb-2.5 border-b-2 ${
            activeTab === 'applications' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          My Applications ({applications.length})
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`pb-2.5 border-b-2 ${
            activeTab === 'profile' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Profile Details
        </button>
        <button
          onClick={() => setActiveTab('announcements')}
          className={`pb-2.5 border-b-2 ${
            activeTab === 'announcements' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Announcements ({announcements.length})
        </button>
      </div>

      {/* Tab 1: Applications */}
      {activeTab === 'applications' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {applications.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-xs">No applications yet. Browse internships to apply.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Role</th>
                    <th className="p-3">Company</th>
                    <th className="p-3">Domain</th>
                    <th className="p-3">Stipend</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.map((app) => (
                    <tr key={app.application_id} className="hover:bg-slate-50/50">
                      <td className="p-3 font-semibold text-slate-900">{app.internship_title}</td>
                      <td className="p-3 text-slate-700">{app.company_name}</td>
                      <td className="p-3 text-slate-500">{app.domain}</td>
                      <td className="p-3 text-emerald-700 font-medium">
                        {parseFloat(app.stipend) > 0 ? `₹${parseFloat(app.stipend).toLocaleString()}` : 'Unpaid'}
                      </td>
                      <td className="p-3 text-slate-400 font-mono">{app.applied_at?.slice(0, 10)}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                          app.application_status === 'Selected' ? 'bg-emerald-50 text-emerald-800 font-bold' :
                          app.application_status === 'Shortlisted' ? 'bg-purple-50 text-purple-700' :
                          app.application_status === 'Rejected' ? 'bg-red-50 text-red-700' :
                          app.application_status === 'Withdrawn' ? 'bg-slate-100 text-slate-500' :
                          'bg-blue-50 text-blue-700'
                        }`}>
                          {app.application_status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        {['Applied', 'Under Review', 'Shortlisted'].includes(app.application_status) && (
                          <button
                            onClick={() => handleWithdraw(app.application_id)}
                            className="text-red-600 hover:underline font-medium text-xs"
                          >
                            Withdraw
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Profile */}
      {activeTab === 'profile' && profile && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-white p-6 rounded-xl border border-slate-200">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-800">Academic & Personal Profile</h3>
              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className="text-xs text-blue-600 font-semibold hover:underline"
              >
                {isEditing ? 'Cancel' : 'Edit Details'}
              </button>
            </div>

            <form onSubmit={handleProfileSave} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-600 block mb-1">Full Name</label>
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={editForm.full_name || ''}
                    onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                    className="w-full p-2 rounded border border-slate-300 disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="text-slate-600 block mb-1">Registration Number</label>
                  <input
                    type="text"
                    disabled
                    value={profile.registration_number || ''}
                    className="w-full p-2 rounded border border-slate-200 bg-slate-100 text-slate-500 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-600 block mb-1">Email</label>
                  <input
                    type="email"
                    disabled
                    value={profile.email || ''}
                    className="w-full p-2 rounded border border-slate-200 bg-slate-100 text-slate-500"
                  />
                </div>
                <div>
                  <label className="text-slate-600 block mb-1">Phone</label>
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={editForm.phone || ''}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    className="w-full p-2 rounded border border-slate-300 disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="text-slate-600 block mb-1">Department</label>
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={editForm.department || ''}
                    onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                    className="w-full p-2 rounded border border-slate-300 disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="text-slate-600 block mb-1">CGPA (0 - 10)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    disabled={!isEditing}
                    value={editForm.cgpa || ''}
                    onChange={(e) => setEditForm({ ...editForm, cgpa: e.target.value })}
                    className="w-full p-2 rounded border border-slate-300 disabled:bg-slate-50 font-semibold text-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-600 block mb-1">Skills</label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={editForm.skills || ''}
                  onChange={(e) => setEditForm({ ...editForm, skills: e.target.value })}
                  placeholder="e.g. React, Node.js, Python, MySQL"
                  className="w-full p-2 rounded border border-slate-300 disabled:bg-slate-50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-600 block mb-1">GitHub URL</label>
                  <input
                    type="url"
                    disabled={!isEditing}
                    value={editForm.github_url || ''}
                    onChange={(e) => setEditForm({ ...editForm, github_url: e.target.value })}
                    className="w-full p-2 rounded border border-slate-300 disabled:bg-slate-50"
                  />
                </div>
                <div>
                  <label className="text-slate-600 block mb-1">LinkedIn URL</label>
                  <input
                    type="url"
                    disabled={!isEditing}
                    value={editForm.linkedin_url || ''}
                    onChange={(e) => setEditForm({ ...editForm, linkedin_url: e.target.value })}
                    className="w-full p-2 rounded border border-slate-300 disabled:bg-slate-50"
                  />
                </div>
              </div>

              {isEditing && (
                <div>
                  <label className="text-slate-600 block mb-1">Upload New Resume (PDF)</label>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setResumeFile(e.target.files[0])}
                    className="w-full p-1.5 rounded border border-slate-300 bg-slate-50"
                  />
                </div>
              )}

              {isEditing && (
                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium"
                  >
                    Save Changes
                  </button>
                </div>
              )}
            </form>
          </div>

          <div className="space-y-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 text-xs space-y-2">
              <h4 className="font-bold text-slate-800">Resume Document</h4>
              {profile.resume_url ? (
                <a
                  href={profile.resume_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 hover:underline font-medium block truncate"
                >
                  View uploaded resume ↗
                </a>
              ) : (
                <span className="text-slate-400">No resume uploaded yet.</span>
              )}
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 text-xs space-y-3">
              <h4 className="font-bold text-slate-800">Change Password</h4>
              {passwordMsg && (
                <div className={`p-2 rounded ${passwordMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'}`}>
                  {passwordMsg.text}
                </div>
              )}
              <form onSubmit={handlePasswordChange} className="space-y-2">
                <input
                  type="password"
                  required
                  placeholder="Current password"
                  value={passwordForm.current_password}
                  onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
                  className="w-full p-2 rounded border border-slate-300"
                />
                <input
                  type="password"
                  required
                  placeholder="New password"
                  value={passwordForm.new_password}
                  onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                  className="w-full p-2 rounded border border-slate-300"
                />
                <button
                  type="submit"
                  className="w-full py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded font-medium"
                >
                  Update Password
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Announcements */}
      {activeTab === 'announcements' && (
        <div className="space-y-3">
          {announcements.map((ann) => (
            <div key={ann.announcement_id} className="bg-white p-5 rounded-xl border border-slate-200 space-y-1">
              <h3 className="font-bold text-sm text-slate-900">{ann.title}</h3>
              <p className="text-xs text-slate-600">{ann.message}</p>
              <div className="text-[10px] text-slate-400 pt-2">
                Published: {ann.published_at?.slice(0, 10)} {ann.expiry_date && `• Expiry: ${ann.expiry_date}`}
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
