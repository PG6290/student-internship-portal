const BASE_URL = '/api';

export const authStorage = {
  getToken: () => localStorage.getItem('portal_token'),
  setToken: (token) => localStorage.setItem('portal_token', token),
  getUser: () => {
    try {
      return JSON.parse(localStorage.getItem('portal_user') || 'null');
    } catch {
      return null;
    }
  },
  setUser: (user) => localStorage.setItem('portal_user', JSON.stringify(user)),
  clear: () => {
    localStorage.removeItem('portal_token');
    localStorage.removeItem('portal_user');
  }
};

async function apiRequest(endpoint, options = {}) {
  const token = authStorage.getToken();
  const headers = {
    ...options.headers
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // If body is NOT FormData, set application/json
  if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}

export const api = {
  // Auth
  auth: {
    login: (credentials) => apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    }),
    registerStudent: (formData) => apiRequest('/auth/register/student', {
      method: 'POST',
      body: formData instanceof FormData ? formData : JSON.stringify(formData)
    }),
    registerCompany: (data) => apiRequest('/auth/register/company', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    getMe: () => apiRequest('/auth/me'),
    logout: () => {
      authStorage.clear();
      return apiRequest('/auth/logout', { method: 'POST' }).catch(() => {});
    }
  },

  // Public Internships
  internships: {
    getAll: (params = {}) => {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') searchParams.append(k, v);
      });
      return apiRequest(`/internships?${searchParams.toString()}`);
    },
    getById: (id) => apiRequest(`/internships/${id}`)
  },

  // Student Actions
  student: {
    getProfile: () => apiRequest('/students/profile'),
    updateProfile: (data) => apiRequest('/students/profile', {
      method: 'PUT',
      body: data instanceof FormData ? data : JSON.stringify(data)
    }),
    changePassword: (data) => apiRequest('/students/change-password', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    getApplications: () => apiRequest('/students/applications'),
    apply: (formData) => apiRequest('/students/applications', {
      method: 'POST',
      body: formData instanceof FormData ? formData : JSON.stringify(formData)
    }),
    withdraw: (id) => apiRequest(`/students/applications/${id}/withdraw`, {
      method: 'PATCH'
    })
  },

  // Company Actions
  company: {
    getProfile: () => apiRequest('/company/profile'),
    updateProfile: (data) => apiRequest('/company/profile', {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    getStats: () => apiRequest('/company/stats'),
    getInternships: () => apiRequest('/company/internships'),
    createInternship: (data) => apiRequest('/company/internships', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    updateInternship: (id, data) => apiRequest(`/company/internships/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    closeInternship: (id) => apiRequest(`/company/internships/${id}/close`, {
      method: 'PATCH'
    }),
    deleteInternship: (id) => apiRequest(`/company/internships/${id}`, {
      method: 'DELETE'
    }),
    getApplicants: (id) => apiRequest(`/company/internships/${id}/applications`),
    updateApplicantStatus: (id, data) => apiRequest(`/company/applications/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    })
  },

  // Admin Actions
  admin: {
    getDashboard: () => apiRequest('/admin/dashboard'),
    getStudents: (params = {}) => {
      const sp = new URLSearchParams(params);
      return apiRequest(`/admin/students?${sp.toString()}`);
    },
    updateStudent: (id, data) => apiRequest(`/admin/students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    deleteStudent: (id) => apiRequest(`/admin/students/${id}`, { method: 'DELETE' }),
    getCompanies: (params = {}) => {
      const sp = new URLSearchParams(params);
      return apiRequest(`/admin/companies?${sp.toString()}`);
    },
    updateCompany: (id, data) => apiRequest(`/admin/companies/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    verifyCompany: (id, status) => apiRequest(`/admin/companies/${id}/verification`, {
      method: 'PATCH',
      body: JSON.stringify({ verification_status: status })
    }),
    deleteCompany: (id) => apiRequest(`/admin/companies/${id}`, { method: 'DELETE' }),
    getInternships: () => apiRequest('/admin/internships'),
    updateInternshipStatus: (id, status) => apiRequest(`/admin/internships/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    }),
    deleteInternship: (id) => apiRequest(`/admin/internships/${id}`, { method: 'DELETE' }),
    getApplications: () => apiRequest('/admin/applications'),
    getReports: () => apiRequest('/admin/reports'),
    getAnnouncements: () => apiRequest('/admin/announcements'),
    createAnnouncement: (data) => apiRequest('/admin/announcements', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    deleteAnnouncement: (id) => apiRequest(`/admin/announcements/${id}`, { method: 'DELETE' })
  },

  // Announcements & Notifications
  announcements: {
    getActive: () => apiRequest('/announcements')
  },
  notifications: {
    getAll: () => apiRequest('/notifications'),
    markRead: (id) => apiRequest(`/notifications/${id}/read`, { method: 'PATCH' }),
    markAllRead: () => apiRequest('/notifications/read-all', { method: 'PATCH' })
  }
};
