/**
 * Student Internship Portal Management System
 * Vanilla JavaScript Single-Page Application Engine
 * Connects directly to Node.js + Express + MySQL Backend
 */

const app = {
  state: {
    currentUser: null,
    currentView: 'home',
    authTab: 'login',
    authRole: 'student',
    internships: [],
    studentApplications: [],
    companyListings: [],
    companyApplicants: [],
    adminStats: null,
    adminStudents: [],
    adminCompanies: [],
    adminInternships: [],
    adminApplications: [],
    activeModal: null,
    confirmActionCallback: null
  },

  // --------------------------------------------------------------------------
  // Initialization
  // --------------------------------------------------------------------------
  async init() {
    console.log('Initializing Internship Portal Web Client...');
    
    // Setup filter listeners
    const searchInput = document.getElementById('filter-search');
    const locInput = document.getElementById('filter-location');
    const stipendInput = document.getElementById('filter-min-stipend');
    const deadlineInput = document.getElementById('filter-deadline');

    if (searchInput) searchInput.addEventListener('input', () => app.debounce(app.loadInternships, 300)());
    if (locInput) locInput.addEventListener('input', () => app.debounce(app.loadInternships, 300)());
    if (stipendInput) stipendInput.addEventListener('input', () => app.debounce(app.loadInternships, 300)());
    if (deadlineInput) deadlineInput.addEventListener('change', () => app.loadInternships());

    // Check user session
    await app.checkSession();

    // Load initial views
    await app.loadHomeStats();
    await app.loadInternships();

    // Navigate to hash or default home
    const hash = window.location.hash.replace('#', '') || 'home';
    app.navigate(hash);
  },

  // Simple debounce helper for search inputs
  debounceTimer: null,
  debounce(func, delay) {
    return (...args) => {
      clearTimeout(app.debounceTimer);
      app.debounceTimer = setTimeout(() => func.apply(this, args), delay);
    };
  },

  // --------------------------------------------------------------------------
  // Navigation & View Routing
  // --------------------------------------------------------------------------
  navigate(viewName) {
    // Permission check for dashboards
    if (viewName === 'dashboard') {
      if (!app.state.currentUser) {
        app.openAuth('login');
        return;
      }
      if (app.state.currentUser.role === 'admin') viewName = 'admin-dashboard';
      else if (app.state.currentUser.role === 'company') viewName = 'company-dashboard';
      else viewName = 'student-dashboard';
    }

    if (viewName.includes('dashboard') && !app.state.currentUser) {
      app.openAuth('login');
      return;
    }

    // Hide all view sections
    document.querySelectorAll('.view-section').forEach(el => el.classList.add('hidden'));

    // Deactivate all nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));

    const targetSection = document.getElementById(`view-${viewName}`);
    if (targetSection) {
      targetSection.classList.remove('hidden');
      app.state.currentView = viewName;
      window.location.hash = viewName;
    } else {
      document.getElementById('view-home').classList.remove('hidden');
      app.state.currentView = 'home';
    }

    // Update active navbar button
    if (viewName === 'home') document.getElementById('nav-home').classList.add('active');
    else if (viewName === 'internships') document.getElementById('nav-internships').classList.add('active');
    else if (viewName.includes('dashboard')) {
      const dbBtn = document.getElementById('nav-dashboard');
      if (dbBtn) dbBtn.classList.add('active');
    }

    // Trigger view-specific data refresh
    if (viewName === 'home') app.loadHomeStats();
    else if (viewName === 'internships') app.loadInternships();
    else if (viewName === 'student-dashboard') app.loadStudentDashboard();
    else if (viewName === 'company-dashboard') app.loadCompanyDashboard();
    else if (viewName === 'admin-dashboard') app.loadAdminDashboard();

    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  // --------------------------------------------------------------------------
  // Authentication & Session Management
  // --------------------------------------------------------------------------
  async checkSession() {
    try {
      const res = await fetch('/api/auth/me', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          app.state.currentUser = data.user;
          app.updateNavbarAuthUI();
          return;
        }
      }
      app.state.currentUser = null;
      app.updateNavbarAuthUI();
    } catch (e) {
      app.state.currentUser = null;
      app.updateNavbarAuthUI();
    }
  },

  updateNavbarAuthUI() {
    const loggedOutDiv = document.getElementById('auth-logged-out');
    const loggedInDiv = document.getElementById('auth-logged-in');
    const navDashboardBtn = document.getElementById('nav-dashboard');
    const userRoleBadge = document.getElementById('user-role-badge');
    const userNameDisplay = document.getElementById('user-name-display');

    if (app.state.currentUser) {
      loggedOutDiv.classList.add('hidden');
      loggedInDiv.classList.remove('hidden');
      navDashboardBtn.classList.remove('hidden');

      const user = app.state.currentUser;
      userNameDisplay.textContent = user.name || user.company_name || user.email;
      userRoleBadge.textContent = user.role;
      userRoleBadge.className = `role-tag ${user.role}`;
    } else {
      loggedOutDiv.classList.remove('hidden');
      loggedInDiv.classList.add('hidden');
      navDashboardBtn.classList.add('hidden');
    }
  },

  openAuth(tab = 'login', role = 'student') {
    app.navigate('auth');
    app.switchAuthTab(tab);
    app.selectAuthRole(role);
  },

  switchAuthTab(tab) {
    app.state.authTab = tab;
    const loginForm = document.getElementById('form-login');
    const regForm = document.getElementById('form-register');
    const tabLoginBtn = document.getElementById('auth-tab-btn-login');
    const tabRegBtn = document.getElementById('auth-tab-btn-register');
    const adminRoleBtn = document.getElementById('role-btn-admin');

    if (tab === 'login') {
      tabLoginBtn.classList.add('active');
      tabRegBtn.classList.remove('active');
      loginForm.classList.remove('hidden');
      regForm.classList.add('hidden');
      adminRoleBtn.classList.remove('hidden');
    } else {
      tabRegBtn.classList.add('active');
      tabLoginBtn.classList.remove('active');
      regForm.classList.remove('hidden');
      loginForm.classList.add('hidden');
      adminRoleBtn.classList.add('hidden'); // Admins cannot be registered publicly

      // If admin was selected, switch to student
      if (app.state.authRole === 'admin') {
        app.selectAuthRole('student');
      }
    }
  },

  selectAuthRole(role) {
    app.state.authRole = role;
    const roles = ['student', 'company', 'admin'];
    roles.forEach(r => {
      const btn = document.getElementById(`role-btn-${r}`);
      if (btn) {
        if (r === role) {
          btn.className = 'btn btn-sm btn-primary';
        } else {
          btn.className = 'btn btn-sm btn-secondary';
        }
      }
    });

    const regStudentFields = document.getElementById('register-fields-student');
    const regCompanyFields = document.getElementById('register-fields-company');

    if (role === 'student') {
      regStudentFields.classList.remove('hidden');
      regCompanyFields.classList.add('hidden');
    } else if (role === 'company') {
      regStudentFields.classList.add('hidden');
      regCompanyFields.classList.remove('hidden');
    }
  },

  async handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const role = app.state.authRole;
    const submitBtn = document.getElementById('btn-login-submit');

    submitBtn.disabled = true;
    submitBtn.textContent = 'Authenticating...';

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password, role })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        app.showToast(data.message || 'Login failed. Please check your credentials.', 'error');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Sign In';
        return;
      }

      app.state.currentUser = data.user;
      app.updateNavbarAuthUI();
      app.showToast(`Welcome back, ${data.user.name || data.user.company_name}!`, 'success');

      // Clear login inputs
      document.getElementById('login-password').value = '';
      submitBtn.disabled = false;
      submitBtn.textContent = 'Sign In';

      // Redirect to role dashboard
      if (data.user.role === 'admin') app.navigate('admin-dashboard');
      else if (data.user.role === 'company') app.navigate('company-dashboard');
      else app.navigate('student-dashboard');

    } catch (err) {
      console.error(err);
      app.showToast('Server communication error during login.', 'error');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Sign In';
    }
  },

  async handleRegister(e) {
    e.preventDefault();
    const role = app.state.authRole;
    const submitBtn = document.getElementById('btn-register-submit');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating Account...';

    try {
      let endpoint = '';
      let payload = {};

      if (role === 'student') {
        endpoint = '/api/auth/register/student';
        payload = {
          name: document.getElementById('reg-student-name').value.trim(),
          email: document.getElementById('reg-student-email').value.trim(),
          password: document.getElementById('reg-student-password').value,
          department: document.getElementById('reg-student-dept').value.trim(),
          graduation_year: document.getElementById('reg-student-grad').value,
          phone: document.getElementById('reg-student-phone').value.trim()
        };
      } else if (role === 'company') {
        endpoint = '/api/auth/register/company';
        payload = {
          company_name: document.getElementById('reg-company-name').value.trim(),
          email: document.getElementById('reg-company-email').value.trim(),
          password: document.getElementById('reg-company-password').value,
          industry: document.getElementById('reg-company-industry').value.trim(),
          description: document.getElementById('reg-company-desc').value.trim()
        };
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        app.showToast(data.message || 'Registration failed.', 'error');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Account';
        return;
      }

      app.state.currentUser = data.user;
      app.updateNavbarAuthUI();
      app.showToast(data.message || 'Account successfully created!', 'success');

      submitBtn.disabled = false;
      submitBtn.textContent = 'Create Account';

      if (data.user.role === 'company') app.navigate('company-dashboard');
      else app.navigate('student-dashboard');

    } catch (err) {
      console.error(err);
      app.showToast('Network error during registration.', 'error');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Create Account';
    }
  },

  async logout() {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
      app.state.currentUser = null;
      app.updateNavbarAuthUI();
      app.showToast('You have been securely logged out.', 'info');
      app.navigate('home');
    } catch (err) {
      console.error(err);
      app.state.currentUser = null;
      app.updateNavbarAuthUI();
      app.navigate('home');
    }
  },

  // --------------------------------------------------------------------------
  // Home Page Stats
  // --------------------------------------------------------------------------
  async loadHomeStats() {
    try {
      const res = await fetch('/api/internships');
      if (res.ok) {
        const data = await res.json();
        const internshipsCountEl = document.getElementById('home-stat-internships');
        if (internshipsCountEl && data.count !== undefined) {
          internshipsCountEl.textContent = data.count;
        }
      }

      const compRes = await fetch('/api/companies');
      if (compRes.ok) {
        const compData = await compRes.json();
        const companiesCountEl = document.getElementById('home-stat-companies');
        if (companiesCountEl && compData.count !== undefined) {
          companiesCountEl.textContent = compData.count;
        }
      }
    } catch (e) {
      console.warn('Could not refresh public home counters:', e.message);
    }
  },

  // --------------------------------------------------------------------------
  // Browse & Search Internships
  // --------------------------------------------------------------------------
  clearFilters() {
    document.getElementById('filter-search').value = '';
    document.getElementById('filter-location').value = '';
    document.getElementById('filter-min-stipend').value = '';
    document.getElementById('filter-deadline').value = '';
    app.loadInternships();
  },

  async loadInternships() {
    const listContainer = document.getElementById('internships-list');
    const countBadge = document.getElementById('internships-count-badge');
    if (!listContainer) return;

    listContainer.innerHTML = '<div style="padding: 2rem; color: var(--text-muted); text-align: center;">Loading available internships...</div>';

    const search = document.getElementById('filter-search') ? document.getElementById('filter-search').value.trim() : '';
    const location = document.getElementById('filter-location') ? document.getElementById('filter-location').value.trim() : '';
    const minStipend = document.getElementById('filter-min-stipend') ? document.getElementById('filter-min-stipend').value : '';
    const deadline = document.getElementById('filter-deadline') ? document.getElementById('filter-deadline').value : '';

    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (location) params.append('location', location);
    if (minStipend) params.append('minStipend', minStipend);
    if (deadline) params.append('deadline', deadline);

    try {
      // If student logged in, fetch their submitted applications to show "Applied" badge
      let appliedInternshipIds = new Set();
      if (app.state.currentUser && app.state.currentUser.role === 'student') {
        const appsRes = await fetch('/api/applications/me', { credentials: 'include' });
        if (appsRes.ok) {
          const appsData = await appsRes.json();
          if (appsData.success && appsData.applications) {
            appsData.applications.forEach(a => appliedInternshipIds.add(a.internship_id));
          }
        }
      }

      const res = await fetch(`/api/internships?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch internships');
      const data = await res.json();

      app.state.internships = data.internships || [];
      if (countBadge) countBadge.textContent = `${app.state.internships.length} Open Positions`;

      if (app.state.internships.length === 0) {
        listContainer.innerHTML = `
          <div class="empty-state" style="grid-column: 1 / -1;">
            <div class="empty-icon">🔍</div>
            <h3 class="empty-title">No Matching Internships Found</h3>
            <p class="empty-desc">Try clearing your search query or adjusting your stipend/location filters.</p>
            <button class="btn btn-secondary btn-sm" onclick="app.clearFilters()">Clear Filters</button>
          </div>
        `;
        return;
      }

      listContainer.innerHTML = app.state.internships.map(job => {
        const stipendFormatted = parseFloat(job.stipend) > 0 
          ? `₹${Number(job.stipend).toLocaleString('en-IN')} / month`
          : 'Unpaid / Certificate';

        const isApplied = appliedInternshipIds.has(job.internship_id);

        let actionBtnHtml = '';
        if (!app.state.currentUser) {
          actionBtnHtml = `<button class="btn btn-secondary btn-sm" onclick="app.openAuth('login', 'student')">Sign In to Apply</button>`;
        } else if (app.state.currentUser.role === 'student') {
          if (isApplied) {
            actionBtnHtml = `<button class="btn btn-secondary btn-sm" disabled style="color: var(--success); font-weight: 700;">✓ Applied</button>`;
          } else {
            actionBtnHtml = `<button class="btn btn-primary btn-sm" onclick="app.openApplyModal(${job.internship_id}, '${app.escapeHtml(job.title)}', '${app.escapeHtml(job.company_name)}')">Apply Now</button>`;
          }
        } else {
          actionBtnHtml = `<span style="font-size: 0.75rem; color: var(--text-muted);">${job.applicant_count || 0} applicants</span>`;
        }

        return `
          <div class="internship-card">
            <div>
              <div class="internship-header">
                <div>
                  <span class="company-title">${app.escapeHtml(job.company_name)}</span>
                  <h3 class="internship-title">${app.escapeHtml(job.title)}</h3>
                </div>
                <span class="stipend-pill">${stipendFormatted}</span>
              </div>

              <div class="meta-row mt-4 mb-4">
                <span class="meta-item">📍 ${app.escapeHtml(job.location)}</span>
                <span class="meta-item">📅 Deadline: ${job.deadline}</span>
              </div>

              <p class="internship-desc">${app.escapeHtml(job.description)}</p>

              ${job.eligibility ? `<div class="eligibility-info mt-4"><strong>Eligibility:</strong> ${app.escapeHtml(job.eligibility)}</div>` : ''}
            </div>

            <div class="internship-footer">
              <span class="deadline-text">Status: <span class="badge badge-open">Open</span></span>
              ${actionBtnHtml}
            </div>
          </div>
        `;
      }).join('');

    } catch (err) {
      console.error(err);
      listContainer.innerHTML = '<div style="padding: 2rem; color: var(--danger); text-align: center;">Unable to load internships from database.</div>';
    }
  },

  // --------------------------------------------------------------------------
  // Application Submission Modal (Student)
  // --------------------------------------------------------------------------
  openApplyModal(internshipId, title, company) {
    if (!app.state.currentUser || app.state.currentUser.role !== 'student') {
      app.openAuth('login', 'student');
      return;
    }

    document.getElementById('apply-modal-internship-id').value = internshipId;
    document.getElementById('apply-modal-title').textContent = title;
    document.getElementById('apply-modal-company').textContent = company;
    document.getElementById('apply-modal-cover-letter').value = '';

    app.openModal('modal-apply');
  },

  async submitApplication(e) {
    e.preventDefault();
    const internshipId = document.getElementById('apply-modal-internship-id').value;
    const coverLetter = document.getElementById('apply-modal-cover-letter').value.trim();
    const submitBtn = document.getElementById('btn-submit-app');

    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          internship_id: internshipId,
          cover_letter: coverLetter
        })
      });

      const data = await res.json();
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Application';

      if (!res.ok || !data.success) {
        app.showToast(data.message || 'Application submission failed.', 'error');
        return;
      }

      app.closeModal('modal-apply');
      app.showToast('Application successfully submitted!', 'success');
      
      // Refresh internships view to update status
      app.loadInternships();
    } catch (err) {
      console.error(err);
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Application';
      app.showToast('Network error while submitting application.', 'error');
    }
  },

  // --------------------------------------------------------------------------
  // Student Dashboard
  // --------------------------------------------------------------------------
  async loadStudentDashboard() {
    if (!app.state.currentUser || app.state.currentUser.role !== 'student') return;

    const user = app.state.currentUser;
    const welcomeSubtitle = document.getElementById('student-welcome-subtitle');
    if (welcomeSubtitle) {
      welcomeSubtitle.textContent = `${user.name} • ${user.department || 'Student'} (Graduating ${user.graduation_year || ''})`;
    }

    // Populate profile inputs
    document.getElementById('sp-name').value = user.name || '';
    document.getElementById('sp-email').value = user.email || '';
    document.getElementById('sp-dept').value = user.department || '';
    document.getElementById('sp-grad').value = user.graduation_year || '';
    document.getElementById('sp-phone').value = user.phone || '';

    try {
      // Fetch available internships count
      const intRes = await fetch('/api/internships');
      if (intRes.ok) {
        const intData = await intRes.json();
        document.getElementById('student-stat-available').textContent = intData.count || 0;
      }

      // Fetch student's applications
      const res = await fetch('/api/applications/me', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch applications');
      const data = await res.json();

      app.state.studentApplications = data.applications || [];

      // Update counters
      const total = app.state.studentApplications.length;
      const pending = app.state.studentApplications.filter(a => a.status === 'Pending').length;
      const accepted = app.state.studentApplications.filter(a => a.status === 'Accepted').length;

      document.getElementById('student-stat-submitted').textContent = total;
      document.getElementById('student-stat-pending').textContent = pending;
      document.getElementById('student-stat-accepted').textContent = accepted;

      // Render applications table
      const tbody = document.getElementById('student-apps-tbody');
      if (!tbody) return;

      if (total === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="7" style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
              You haven't applied to any internships yet.
              <div style="margin-top: 0.75rem;">
                <button class="btn btn-primary btn-sm" onclick="app.navigate('internships')">Explore Opportunities</button>
              </div>
            </td>
          </tr>
        `;
        return;
      }

      tbody.innerHTML = app.state.studentApplications.map(appItem => {
        let statusBadge = '<span class="badge badge-pending">Pending Review</span>';
        if (appItem.status === 'Accepted') statusBadge = '<span class="badge badge-accepted">Accepted</span>';
        else if (appItem.status === 'Rejected') statusBadge = '<span class="badge badge-rejected">Rejected</span>';

        const stipend = parseFloat(appItem.internship_stipend) > 0
          ? `₹${Number(appItem.internship_stipend).toLocaleString('en-IN')}`
          : 'Unpaid';

        return `
          <tr>
            <td style="font-weight: 600;">${app.escapeHtml(appItem.company_name)}</td>
            <td>${app.escapeHtml(appItem.internship_title)}</td>
            <td>${app.escapeHtml(appItem.internship_location || 'N/A')}</td>
            <td>${stipend}</td>
            <td>${appItem.applied_at ? appItem.applied_at.slice(0, 10) : 'N/A'}</td>
            <td>${statusBadge}</td>
            <td>
              <button class="btn btn-secondary btn-sm" onclick="app.viewCoverLetter('${app.escapeHtml(app.state.currentUser.name)}', '${app.escapeHtml(appItem.internship_title)}', '${app.escapeHtml(appItem.cover_letter || 'No cover letter provided.')}')">View Note</button>
            </td>
          </tr>
        `;
      }).join('');

    } catch (err) {
      console.error(err);
      app.showToast('Could not load student dashboard applications.', 'error');
    }
  },

  switchStudentTab(tab) {
    const tabApps = document.getElementById('student-tab-apps');
    const tabProfile = document.getElementById('student-tab-profile');
    const btnApps = document.getElementById('tab-student-apps-btn');
    const btnProfile = document.getElementById('tab-student-profile-btn');

    if (tab === 'apps') {
      btnApps.classList.add('active');
      btnProfile.classList.remove('active');
      tabApps.classList.remove('hidden');
      tabProfile.classList.add('hidden');
    } else {
      btnProfile.classList.add('active');
      btnApps.classList.remove('active');
      tabProfile.classList.remove('hidden');
      tabApps.classList.add('hidden');
    }
  },

  async updateStudentProfile(e) {
    e.preventDefault();
    const name = document.getElementById('sp-name').value.trim();
    const department = document.getElementById('sp-dept').value.trim();
    const graduation_year = document.getElementById('sp-grad').value;
    const phone = document.getElementById('sp-phone').value.trim();

    try {
      const res = await fetch('/api/students/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name, department, graduation_year, phone })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        app.showToast(data.message || 'Profile update failed.', 'error');
        return;
      }

      app.state.currentUser.name = name;
      app.state.currentUser.department = department;
      app.state.currentUser.graduation_year = graduation_year;
      app.state.currentUser.phone = phone;
      app.updateNavbarAuthUI();

      app.showToast('Academic profile updated successfully!', 'success');
      app.switchStudentTab('apps');
    } catch (err) {
      console.error(err);
      app.showToast('Error updating student profile.', 'error');
    }
  },

  // --------------------------------------------------------------------------
  // Company Dashboard
  // --------------------------------------------------------------------------
  async loadCompanyDashboard() {
    if (!app.state.currentUser || app.state.currentUser.role !== 'company') return;

    const user = app.state.currentUser;
    const verificationStatus =
      user.verification_status || user.status || 'Pending';
    const welcomeSub = document.getElementById('comp-welcome-subtitle');
    if (welcomeSub) {
      welcomeSub.textContent = `${user.company_name} • ${user.industry || 'Corporate Partner'} (Status: ${verificationStatus})`;
    }

    // Check verification status banner
    const pendingBanner = document.getElementById('comp-pending-banner');
    const postModalBtn = document.getElementById('btn-post-internship-modal');
    if (verificationStatus !== 'Approved') {
      if (pendingBanner) pendingBanner.classList.remove('hidden');
      if (postModalBtn) postModalBtn.disabled = true;
    } else {
      if (pendingBanner) pendingBanner.classList.add('hidden');
      if (postModalBtn) postModalBtn.disabled = false;
    }

    // Fill profile fields
    document.getElementById('cp-name').value = user.company_name || '';
    document.getElementById('cp-email').value = user.email || '';
    document.getElementById('cp-industry').value = user.industry || '';
    document.getElementById('cp-desc').value = user.description || '';

    try {
      // 1. Fetch company's own internships
      const listingsRes = await fetch('/api/company/internships', { credentials: 'include' });
      if (listingsRes.ok) {
        const data = await listingsRes.json();
        app.state.companyListings = data.internships || [];
      }

      // 2. Fetch company's applicants
      const appsRes = await fetch('/api/company/applications', { credentials: 'include' });
      if (appsRes.ok) {
        const data = await appsRes.json();
        app.state.companyApplicants = data.applications || [];
      }

      // 3. Update stats
      const totalListings = app.state.companyListings.length;
      const activeListings = app.state.companyListings.filter(i => i.status === 'Open').length;
      const totalApps = app.state.companyApplicants.length;
      const acceptedApps = app.state.companyApplicants.filter(a => a.status === 'Accepted').length;

      document.getElementById('comp-stat-total').textContent = totalListings;
      document.getElementById('comp-stat-active').textContent = activeListings;
      document.getElementById('comp-stat-apps').textContent = totalApps;
      document.getElementById('comp-stat-accepted').textContent = acceptedApps;

      // 4. Render listings table
      const listingsTbody = document.getElementById('comp-listings-tbody');
      if (listingsTbody) {
        if (totalListings === 0) {
          listingsTbody.innerHTML = `
            <tr>
              <td colspan="7" style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
                No internships posted yet. Click "+ Post New Internship" to publish an opening.
              </td>
            </tr>
          `;
        } else {
          listingsTbody.innerHTML = app.state.companyListings.map(job => {
            const stipend = parseFloat(job.stipend) > 0 ? `₹${Number(job.stipend).toLocaleString('en-IN')}` : 'Unpaid';
            const statusBadge = job.status === 'Open' ? '<span class="badge badge-open">Open</span>' : '<span class="badge badge-closed">Closed</span>';
            return `
              <tr>
                <td style="font-weight: 600;">${app.escapeHtml(job.title)}</td>
                <td>${app.escapeHtml(job.location)}</td>
                <td>${stipend}</td>
                <td>${job.deadline}</td>
                <td>${statusBadge}</td>
                <td><strong>${job.applicant_count || 0}</strong> candidates</td>
                <td>
                  <div style="display: flex; gap: 0.35rem;">
                    <button class="btn btn-secondary btn-sm" onclick="app.openInternshipModal(${job.internship_id})">Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="app.confirmDeleteInternship(${job.internship_id}, '${app.escapeHtml(job.title)}')">Delete</button>
                  </div>
                </td>
              </tr>
            `;
          }).join('');
        }
      }

      // 5. Render applicants table
      const appsTbody = document.getElementById('comp-applicants-tbody');
      if (appsTbody) {
        if (totalApps === 0) {
          appsTbody.innerHTML = `
            <tr>
              <td colspan="8" style="text-align: center; padding: 2.5rem; color: var(--text-muted);">
                No student applications received yet.
              </td>
            </tr>
          `;
        } else {
          appsTbody.innerHTML = app.state.companyApplicants.map(appItem => {
            let statusBadge = '<span class="badge badge-pending">Pending</span>';
            if (appItem.status === 'Accepted') statusBadge = '<span class="badge badge-accepted">Accepted</span>';
            else if (appItem.status === 'Rejected') statusBadge = '<span class="badge badge-rejected">Rejected</span>';

            return `
              <tr>
                <td style="font-weight: 600;">${app.escapeHtml(appItem.student_name)}</td>
                <td><a href="mailto:${app.escapeHtml(appItem.student_email)}" style="color: var(--primary); text-decoration: none;">${app.escapeHtml(appItem.student_email)}</a></td>
                <td>${app.escapeHtml(appItem.student_department)}</td>
                <td>${appItem.student_graduation_year || 'N/A'}</td>
                <td style="font-weight: 500;">${app.escapeHtml(appItem.internship_title)}</td>
                <td>
                  <button class="btn btn-secondary btn-sm" onclick="app.viewCoverLetter('${app.escapeHtml(appItem.student_name)}', '${app.escapeHtml(appItem.internship_title)}', '${app.escapeHtml(appItem.cover_letter || 'No cover letter provided.')}')">View Letter</button>
                </td>
                <td>${statusBadge}</td>
                <td>
                  <select class="form-select" style="padding: 0.25rem 0.5rem; font-size: 0.775rem;" onchange="app.updateApplicationStatus(${appItem.application_id}, this.value)">
                    <option value="" disabled selected>Change Status...</option>
                    <option value="Accepted">Accept Candidate</option>
                    <option value="Rejected">Reject</option>
                    <option value="Pending">Mark Pending</option>
                  </select>
                </td>
              </tr>
            `;
          }).join('');
        }
      }

    } catch (err) {
      console.error(err);
      app.showToast('Could not load company dashboard data.', 'error');
    }
  },

  switchCompanyTab(tab) {
    const tabListings = document.getElementById('comp-tab-listings');
    const tabApps = document.getElementById('comp-tab-applicants');
    const tabProfile = document.getElementById('comp-tab-profile');
    const btnListings = document.getElementById('tab-comp-listings-btn');
    const btnApps = document.getElementById('tab-comp-applicants-btn');
    const btnProfile = document.getElementById('tab-comp-profile-btn');

    [btnListings, btnApps, btnProfile].forEach(b => b.classList.remove('active'));
    [tabListings, tabApps, tabProfile].forEach(t => t.classList.add('hidden'));

    if (tab === 'listings') {
      btnListings.classList.add('active');
      tabListings.classList.remove('hidden');
    } else if (tab === 'applicants') {
      btnApps.classList.add('active');
      tabApps.classList.remove('hidden');
    } else if (tab === 'profile') {
      btnProfile.classList.add('active');
      tabProfile.classList.remove('hidden');
    }
  },

  // Modal to Post or Edit an internship
  openInternshipModal(internshipId = null) {
    const heading = document.getElementById('internship-modal-heading');
    const idInput = document.getElementById('im-id');
    const titleInput = document.getElementById('im-title');
    const descInput = document.getElementById('im-desc');
    const locInput = document.getElementById('im-location');
    const stipendInput = document.getElementById('im-stipend');
    const eligInput = document.getElementById('im-eligibility');
    const deadlineInput = document.getElementById('im-deadline');
    const statusSelect = document.getElementById('im-status');

    if (internshipId) {
      const existing = app.state.companyListings.find(j => j.internship_id === internshipId);
      if (!existing) return;

      heading.textContent = 'Edit Internship Listing';
      idInput.value = existing.internship_id;
      titleInput.value = existing.title;
      descInput.value = existing.description;
      locInput.value = existing.location;
      stipendInput.value = existing.stipend;
      eligInput.value = existing.eligibility || '';
      deadlineInput.value = existing.deadline;
      statusSelect.value = existing.status;
    } else {
      heading.textContent = 'Post New Internship';
      idInput.value = '';
      titleInput.value = '';
      descInput.value = '';
      locInput.value = '';
      stipendInput.value = '20000';
      eligInput.value = '';
      deadlineInput.value = '';
      statusSelect.value = 'Open';
    }

    app.openModal('modal-internship');
  },

  async handleSaveInternship(e) {
    e.preventDefault();
    const id = document.getElementById('im-id').value;
    const title = document.getElementById('im-title').value.trim();
    const description = document.getElementById('im-desc').value.trim();
    const location = document.getElementById('im-location').value.trim();
    const stipend = document.getElementById('im-stipend').value;
    const eligibility = document.getElementById('im-eligibility').value.trim();
    const deadline = document.getElementById('im-deadline').value;
    const status = document.getElementById('im-status').value;
    const saveBtn = document.getElementById('btn-save-internship');

    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving...';

    const isEdit = !!id;
    const url = isEdit ? `/api/internships/${id}` : '/api/internships';
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          title,
          description,
          location,
          stipend,
          eligibility,
          deadline,
          status
        })
      });

      const data = await res.json();
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save Listing';

      if (!res.ok || !data.success) {
        app.showToast(data.message || 'Could not save internship.', 'error');
        return;
      }

      app.closeModal('modal-internship');
      app.showToast(data.message || 'Internship successfully saved!', 'success');
      app.loadCompanyDashboard();
      app.loadInternships();
    } catch (err) {
      console.error(err);
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save Listing';
      app.showToast('Network error while saving internship.', 'error');
    }
  },

  confirmDeleteInternship(internshipId, title) {
    app.openConfirm(
      'Delete Internship',
      `Are you sure you want to permanently delete the listing "${title}"? All associated student applications will also be deleted from the database.`,
      async () => {
        try {
          const res = await fetch(`/api/internships/${internshipId}`, {
            method: 'DELETE',
            credentials: 'include'
          });
          const data = await res.json();
          if (res.ok && data.success) {
            app.showToast('Internship listing deleted.', 'success');
            app.loadCompanyDashboard();
            app.loadInternships();
          } else {
            app.showToast(data.message || 'Could not delete internship.', 'error');
          }
        } catch (e) {
          app.showToast('Failed to delete internship.', 'error');
        }
      }
    );
  },

  async updateApplicationStatus(applicationId, newStatus) {
    if (!newStatus) return;

    try {
      const res = await fetch(`/api/applications/${applicationId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status: newStatus })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        app.showToast(data.message || 'Failed to update application decision.', 'error');
        return;
      }

      app.showToast(`Application decision updated to ${newStatus}.`, 'success');
      app.loadCompanyDashboard();
    } catch (e) {
      console.error(e);
      app.showToast('Network error updating application status.', 'error');
    }
  },

  async updateCompanyProfile(e) {
    e.preventDefault();
    const company_name = document.getElementById('cp-name').value.trim();
    const industry = document.getElementById('cp-industry').value.trim();
    const description = document.getElementById('cp-desc').value.trim();

    try {
      const res = await fetch('/api/companies/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ company_name, industry, description })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        app.showToast(data.message || 'Could not update company profile.', 'error');
        return;
      }

      app.state.currentUser.company_name = company_name;
      app.state.currentUser.industry = industry;
      app.state.currentUser.description = description;
      app.updateNavbarAuthUI();

      app.showToast('Company profile details saved.', 'success');
      app.switchCompanyTab('listings');
    } catch (err) {
      console.error(err);
      app.showToast('Network error saving company profile.', 'error');
    }
  },

  // --------------------------------------------------------------------------
  // Admin Dashboard
  // --------------------------------------------------------------------------
  async loadAdminDashboard() {
    if (!app.state.currentUser || app.state.currentUser.role !== 'admin') return;

    try {
      // 1. Fetch system statistics
      const statsRes = await fetch('/api/admin/stats', { credentials: 'include' });
      if (statsRes.ok) {
        const data = await statsRes.json();
        app.state.adminStats = data.stats;
        document.getElementById('admin-stat-students').textContent = data.stats.total_students;
        document.getElementById('admin-stat-companies').textContent = data.stats.total_companies;
        document.getElementById('admin-stat-pending-companies').textContent = `${data.stats.pending_companies} pending approval`;
        document.getElementById('admin-stat-internships').textContent = data.stats.total_internships;
        document.getElementById('admin-stat-open-internships').textContent = `${data.stats.open_internships} open positions`;
        document.getElementById('admin-stat-applications').textContent = data.stats.total_applications;
      }

      // 2. Fetch Companies
      const compRes = await fetch('/api/companies?status=', { credentials: 'include' });
      if (compRes.ok) {
        const data = await compRes.json();
        app.state.adminCompanies = data.companies || [];
        const tbody = document.getElementById('admin-companies-tbody');
        if (tbody) {
          tbody.innerHTML = app.state.adminCompanies.map(c => {
            let statusBadge = '<span class="badge badge-pending">Pending</span>';
            if (c.status === 'Approved') statusBadge = '<span class="badge badge-approved">Approved</span>';
            else if (c.status === 'Rejected') statusBadge = '<span class="badge badge-rejected">Rejected</span>';

            return `
              <tr>
                <td>#${c.company_id}</td>
                <td style="font-weight: 600;">${app.escapeHtml(c.company_name)}</td>
                <td>${app.escapeHtml(c.email)}</td>
                <td>${app.escapeHtml(c.industry)}</td>
                <td>${statusBadge}</td>
                <td>${c.created_at ? c.created_at.slice(0, 10) : 'N/A'}</td>
                <td>
                  <div style="display: flex; gap: 0.35rem;">
                    ${c.status !== 'Approved' ? `<button class="btn btn-success btn-sm" onclick="app.updateCompanyStatusAdmin(${c.company_id}, 'Approved')">Approve</button>` : ''}
                    ${c.status !== 'Rejected' ? `<button class="btn btn-danger btn-sm" onclick="app.updateCompanyStatusAdmin(${c.company_id}, 'Rejected')">Reject</button>` : ''}
                  </div>
                </td>
              </tr>
            `;
          }).join('');
        }
      }

      // 3. Fetch Students
      const studRes = await fetch('/api/students', { credentials: 'include' });
      if (studRes.ok) {
        const data = await studRes.json();
        app.state.adminStudents = data.students || [];
        const tbody = document.getElementById('admin-students-tbody');
        if (tbody) {
          tbody.innerHTML = app.state.adminStudents.map(s => `
            <tr>
              <td>#${s.student_id}</td>
              <td style="font-weight: 600;">${app.escapeHtml(s.name)}</td>
              <td>${app.escapeHtml(s.email)}</td>
              <td>${app.escapeHtml(s.department)}</td>
              <td>${s.graduation_year}</td>
              <td>${s.phone || 'N/A'}</td>
              <td>${s.created_at ? s.created_at.slice(0, 10) : 'N/A'}</td>
              <td>
                <button class="btn btn-danger btn-sm" onclick="app.deleteStudentAdmin(${s.student_id}, '${app.escapeHtml(s.name)}')">Delete</button>
              </td>
            </tr>
          `).join('');
        }
      }

      // 4. Fetch All Internships
      const intRes = await fetch('/api/admin/internships', { credentials: 'include' });
      if (intRes.ok) {
        const data = await intRes.json();
        app.state.adminInternships = data.internships || [];
        const tbody = document.getElementById('admin-internships-tbody');
        if (tbody) {
          tbody.innerHTML = app.state.adminInternships.map(job => {
            const statusBadge = job.status === 'Open' ? '<span class="badge badge-open">Open</span>' : '<span class="badge badge-closed">Closed</span>';
            return `
              <tr>
                <td>#${job.internship_id}</td>
                <td style="font-weight: 600;">${app.escapeHtml(job.title)}</td>
                <td>${app.escapeHtml(job.company_name)}</td>
                <td>${app.escapeHtml(job.location)}</td>
                <td>₹${Number(job.stipend).toLocaleString('en-IN')}</td>
                <td>${job.deadline}</td>
                <td>${statusBadge}</td>
                <td>${job.applicant_count || 0}</td>
                <td>
                  <button class="btn btn-danger btn-sm" onclick="app.deleteInternshipAdmin(${job.internship_id}, '${app.escapeHtml(job.title)}')">Delete</button>
                </td>
              </tr>
            `;
          }).join('');
        }
      }

      // 5. Fetch All Applications
      const appsRes = await fetch('/api/admin/applications', { credentials: 'include' });
      if (appsRes.ok) {
        const data = await appsRes.json();
        app.state.adminApplications = data.applications || [];
        const tbody = document.getElementById('admin-applications-tbody');
        if (tbody) {
          tbody.innerHTML = app.state.adminApplications.map(a => {
            let statusBadge = '<span class="badge badge-pending">Pending</span>';
            if (a.status === 'Accepted') statusBadge = '<span class="badge badge-accepted">Accepted</span>';
            else if (a.status === 'Rejected') statusBadge = '<span class="badge badge-rejected">Rejected</span>';

            return `
              <tr>
                <td>#${a.application_id}</td>
                <td style="font-weight: 600;">${app.escapeHtml(a.student_name)}</td>
                <td>${app.escapeHtml(a.company_name)}</td>
                <td>${app.escapeHtml(a.internship_title)}</td>
                <td>${a.applied_at ? a.applied_at.slice(0, 10) : 'N/A'}</td>
                <td>${statusBadge}</td>
                <td>
                  <button class="btn btn-secondary btn-sm" onclick="app.viewCoverLetter('${app.escapeHtml(a.student_name)}', '${app.escapeHtml(a.internship_title)}', '${app.escapeHtml(a.cover_letter || 'No cover letter provided.')}')">View Note</button>
                </td>
              </tr>
            `;
          }).join('');
        }
      }

    } catch (err) {
      console.error(err);
      app.showToast('Failed to load administrative console records.', 'error');
    }
  },

  switchAdminTab(tab) {
    const tabs = ['companies', 'students', 'internships', 'applications'];
    tabs.forEach(t => {
      const container = document.getElementById(`admin-tab-${t}`);
      const btn = document.getElementById(`tab-admin-${t}-btn`);
      if (container && btn) {
        if (t === tab) {
          container.classList.remove('hidden');
          btn.classList.add('active');
        } else {
          container.classList.add('hidden');
          btn.classList.remove('active');
        }
      }
    });
  },

  async updateCompanyStatusAdmin(companyId, status) {
    try {
      const res = await fetch(`/api/companies/${companyId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        app.showToast(`Company status updated to ${status}.`, 'success');
        app.loadAdminDashboard();
        app.loadInternships();
      } else {
        app.showToast(data.message || 'Status update failed.', 'error');
      }
    } catch (e) {
      app.showToast('Network error updating company status.', 'error');
    }
  },

  deleteStudentAdmin(studentId, name) {
    app.openConfirm(
      'Delete Student Account',
      `Are you sure you want to delete the student "${name}"? All associated applications will be permanently removed from the relational database.`,
      async () => {
        try {
          const res = await fetch(`/api/students/${studentId}`, {
            method: 'DELETE',
            credentials: 'include'
          });
          const data = await res.json();
          if (res.ok && data.success) {
            app.showToast('Student account deleted.', 'success');
            app.loadAdminDashboard();
          } else {
            app.showToast(data.message || 'Could not delete student account.', 'error');
          }
        } catch (e) {
          app.showToast('Network error deleting student account.', 'error');
        }
      }
    );
  },

  deleteInternshipAdmin(internshipId, title) {
    app.openConfirm(
      'Delete Internship Listing',
      `Delete internship listing "${title}"? This cannot be undone.`,
      async () => {
        try {
          const res = await fetch(`/api/internships/${internshipId}`, {
            method: 'DELETE',
            credentials: 'include'
          });
          const data = await res.json();
          if (res.ok && data.success) {
            app.showToast('Internship listing deleted.', 'success');
            app.loadAdminDashboard();
            app.loadInternships();
          } else {
            app.showToast(data.message || 'Could not delete internship.', 'error');
          }
        } catch (e) {
          app.showToast('Network error deleting internship.', 'error');
        }
      }
    );
  },

  // --------------------------------------------------------------------------
  // Modals & UI Helpers
  // --------------------------------------------------------------------------
  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('active');
      app.state.activeModal = modalId;
    }
  },

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('active');
      app.state.activeModal = null;
    }
  },

  viewCoverLetter(name, internshipTitle, text) {
    document.getElementById('cl-modal-meta').innerHTML = `
      <strong>Applicant:</strong> ${name} &nbsp;|&nbsp; <strong>Role:</strong> ${internshipTitle}
    `;
    document.getElementById('cl-modal-text').textContent = text;
    app.openModal('modal-cover-letter');
  },

  openConfirm(title, message, onConfirm) {
    document.getElementById('confirm-modal-title').textContent = title;
    document.getElementById('confirm-modal-message').textContent = message;
    
    const actionBtn = document.getElementById('confirm-modal-action-btn');
    actionBtn.onclick = () => {
      app.closeModal('modal-confirm');
      if (onConfirm) onConfirm();
    };

    app.openModal('modal-confirm');
  },

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = 'ℹ️';
    if (type === 'success') icon = '✓';
    else if (type === 'error') icon = '⚠️';
    else if (type === 'warning') icon = '🔔';

    toast.innerHTML = `<span>${icon}</span> <span>${app.escapeHtml(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => toast.remove(), 250);
    }, 3500);
  },

  escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
};

// Auto-run on window load
window.addEventListener('DOMContentLoaded', () => {
  app.init();
});
