/**
 * InternHub - Student Internship Portal Management System
 * Core JavaScript Engine & Relational Client Data Layer
 * 100% Vanilla JavaScript (Zero External Frameworks)
 * Designed for seamless PHP + MySQL integration
 */

// ==========================================================================
// 1. Initial Relational Seed Data (Simulates MySQL Relational Tables)
// ==========================================================================

const SEED_STUDENTS = [
  {
    student_id: 1,
    name: "Rahul Sharma",
    email: "rahul.sharma@college.edu",
    phone: "9876543210",
    department: "Computer Science & Engineering",
    year: "3rd Year",
    cgpa: 8.85,
    skills: ["Java", "Python", "SQL", "JavaScript", "Spring Boot"],
    resume_name: "Rahul_Sharma_Resume.pdf",
    status: "Active"
  },
  {
    student_id: 2,
    name: "Priya Patel",
    email: "priya.patel@college.edu",
    phone: "9876543211",
    department: "Information Technology",
    year: "4th Year",
    cgpa: 9.12,
    skills: ["React", "TypeScript", "Node.js", "MongoDB", "UI/UX"],
    resume_name: "Priya_Patel_Resume.pdf",
    status: "Active"
  },
  {
    student_id: 3,
    name: "Aman Verma",
    email: "aman.verma@college.edu",
    phone: "9876543212",
    department: "Artificial Intelligence & Data Science",
    year: "3rd Year",
    cgpa: 8.45,
    skills: ["Python", "Pandas", "Scikit-Learn", "SQL", "TensorFlow"],
    resume_name: "Aman_Verma_Resume.pdf",
    status: "Active"
  },
  {
    student_id: 4,
    name: "Ananya Iyer",
    email: "ananya.iyer@college.edu",
    phone: "9876543213",
    department: "Electronics & Communication",
    year: "3rd Year",
    cgpa: 8.20,
    skills: ["Embedded C", "Python", "IoT", "Linux", "SQL"],
    resume_name: "Ananya_Iyer_Resume.pdf",
    status: "Active"
  },
  {
    student_id: 5,
    name: "Karthik Reddy",
    email: "karthik.reddy@college.edu",
    phone: "9876543214",
    department: "Computer Science & Engineering",
    year: "4th Year",
    cgpa: 7.90,
    skills: ["Docker", "Kubernetes", "Linux", "AWS", "Go"],
    resume_name: "Karthik_Reddy_Resume.pdf",
    status: "Active"
  }
];

const SEED_COMPANIES = [
  {
    company_id: 1,
    name: "TechNova Solutions",
    email: "careers@technovasolutions.io",
    phone: "9123456780",
    location: "Hyderabad, India",
    industry: "Software & IT",
    description: "TechNova Solutions is a tier-1 enterprise technology company building cloud platforms, microservices architecture, and distributed database systems.",
    logo_letter: "T",
    website: "https://technova.example.com"
  },
  {
    company_id: 2,
    name: "InnoSoft Labs",
    email: "talent@innosoftlabs.dev",
    phone: "9234567891",
    location: "Bengaluru, India",
    industry: "Product Engineering",
    description: "InnoSoft Labs crafts high-throughput digital products, scalable web apps, and modern developer infrastructure for global enterprises.",
    logo_letter: "I",
    website: "https://innosoft.example.com"
  },
  {
    company_id: 3,
    name: "DataEdge Analytics",
    email: "recruitment@dataedge.ai",
    phone: "9345678902",
    location: "Pune, India",
    industry: "Data Science & AI",
    description: "DataEdge provides predictive analytics, business intelligence, and real-time big data pipelines to accelerate digital transformation.",
    logo_letter: "D",
    website: "https://dataedge.example.com"
  },
  {
    company_id: 4,
    name: "CloudSphere",
    email: "hr@cloudsphere.net",
    phone: "9456789013",
    location: "Remote",
    industry: "Cloud & DevOps",
    description: "CloudSphere specializes in automated Kubernetes orchestrations, multi-cloud governance, and zero-downtime CI/CD delivery.",
    logo_letter: "C",
    website: "https://cloudsphere.example.com"
  },
  {
    company_id: 5,
    name: "NextGen Technologies",
    email: "contact@nextgentech.in",
    phone: "9567890124",
    location: "Chennai, India",
    industry: "Web & Mobile",
    description: "NextGen Technologies is a pioneer in interactive user experiences, modern progressive web apps, and hybrid mobile interfaces.",
    logo_letter: "N",
    website: "https://nextgen.example.com"
  },
  {
    company_id: 6,
    name: "CyberGuard Systems",
    email: "jobs@cyberguardsys.com",
    phone: "9678901235",
    location: "Mumbai, India",
    industry: "Cybersecurity",
    description: "CyberGuard Systems safeguards mission-critical banking architectures and critical enterprise networks with automated threat detection.",
    logo_letter: "G",
    website: "https://cyberguard.example.com"
  }
];

const SEED_INTERNSHIPS = [
  {
    internship_id: 1,
    company_id: 1,
    company_name: "TechNova Solutions",
    title: "Software Development Intern",
    location: "Hyderabad",
    industry: "Software & IT",
    work_mode: "On-site",
    duration: "6 Months",
    stipend: 25000,
    openings: 4,
    deadline: "2026-11-15",
    skills: ["Java", "SQL", "Spring Boot", "Git"],
    description: "Join our core backend engineering team to design, build, and optimize high-concurrency microservices and database query engines.",
    responsibilities: [
      "Develop and maintain RESTful web services using Java and Spring Boot.",
      "Design normalized relational database schemas and tune query execution plans.",
      "Write automated integration tests and collaborate with team leads in daily scrums."
    ],
    eligibility: "B.Tech/BE in CSE, IT or allied branches with CGPA 7.5 and above.",
    benefits: ["Pre-Placement Offer (PPO) opportunity", "Free corporate shuttle & meals", "Mentorship from Senior Staff Engineers"],
    status: "Active"
  },
  {
    internship_id: 2,
    company_id: 3,
    company_name: "DataEdge Analytics",
    title: "Data Analyst Intern",
    location: "Pune",
    industry: "Data Science & AI",
    work_mode: "Hybrid",
    duration: "3 Months",
    stipend: 20000,
    openings: 3,
    deadline: "2026-10-30",
    skills: ["Python", "SQL", "Tableau", "Pandas"],
    description: "Help transform unstructured operational data into interactive dashboards, cohort analytics, and strategic business forecasts.",
    responsibilities: [
      "Extract and aggregate datasets using advanced SQL and Python scripting.",
      "Build executive dashboards in Tableau and PowerBI.",
      "Perform exploratory data analysis to detect trends, anomalies, and performance metrics."
    ],
    eligibility: "Students with strong mathematical foundations and working SQL proficiency.",
    benefits: ["Direct interaction with VP of Analytics", "Flexible hybrid schedule", "Certificate of Merit"],
    status: "Active"
  },
  {
    internship_id: 3,
    company_id: 5,
    company_name: "NextGen Technologies",
    title: "Frontend Developer Intern",
    location: "Chennai",
    industry: "Web & Mobile",
    work_mode: "On-site",
    duration: "4 Months",
    stipend: 22000,
    openings: 5,
    deadline: "2026-11-05",
    skills: ["HTML5", "CSS3", "JavaScript", "Responsive Design"],
    description: "Craft pixel-perfect, accessible, and fast web user interfaces for consumer-facing SaaS portals.",
    responsibilities: [
      "Translate Figma design systems into reusable, responsive HTML/CSS/JS components.",
      "Ensure cross-browser compatibility and mobile-first touch responsiveness.",
      "Optimize frontend bundle sizes and core web vital rendering metrics."
    ],
    eligibility: "Demonstrated portfolio of web projects and strong knowledge of modern CSS.",
    benefits: ["Latest developer hardware provided", "Stipend plus performance bonus", "Career grooming sessions"],
    status: "Active"
  },
  {
    internship_id: 4,
    company_id: 2,
    company_name: "InnoSoft Labs",
    title: "Backend Developer Intern",
    location: "Bengaluru",
    industry: "Product Engineering",
    work_mode: "On-site",
    duration: "6 Months",
    stipend: 28000,
    openings: 2,
    deadline: "2026-11-20",
    skills: ["Node.js", "Express", "PostgreSQL", "REST APIs"],
    description: "Build robust server-side APIs, database transactions, and real-time WebSocket communication pipelines.",
    responsibilities: [
      "Architect relational data models with ACID compliance for transactional payments.",
      "Implement authentication, authorization, and rate-limiting middleware.",
      "Profile slow database queries and implement caching with Redis."
    ],
    eligibility: "Final or pre-final year students with backend server experience.",
    benefits: ["Industry leading stipend", "PPO conversion tracks", "Conference passes"],
    status: "Active"
  },
  {
    internship_id: 5,
    company_id: 5,
    company_name: "NextGen Technologies",
    title: "UI/UX Design Intern",
    location: "Remote",
    industry: "Web & Mobile",
    work_mode: "Remote",
    duration: "3 Months",
    stipend: 18000,
    openings: 2,
    deadline: "2026-10-25",
    skills: ["Figma", "Wireframing", "Prototyping", "Design Systems"],
    description: "Conduct user interviews, design wireframes, and create high-fidelity design systems for enterprise software.",
    responsibilities: [
      "Create intuitive user flows, interaction models, and click-through prototypes.",
      "Conduct usability tests with real students and recruiters to uncover friction points.",
      "Maintain consistent typography, colors, and accessibility standards."
    ],
    eligibility: "Strong design portfolio with case studies.",
    benefits: ["Fully remote flexibility", "Paid Figma & Adobe creative suite licenses"],
    status: "Active"
  },
  {
    internship_id: 6,
    company_id: 3,
    company_name: "DataEdge Analytics",
    title: "Machine Learning Intern",
    location: "Bengaluru",
    industry: "Data Science & AI",
    work_mode: "Hybrid",
    duration: "6 Months",
    stipend: 30000,
    openings: 3,
    deadline: "2026-11-10",
    skills: ["Python", "TensorFlow", "PyTorch", "NLP", "Scikit-Learn"],
    description: "Develop, evaluate, and deploy NLP models and LLM agent pipelines for automated document parsing.",
    responsibilities: [
      "Preprocess large text corpuses and construct domain-specific vector embeddings.",
      "Fine-tune transformer models and evaluate precision/recall tradeoffs.",
      "Package models into Docker containers for cloud inference."
    ],
    eligibility: "CSE/IT/AI students with coursework in machine learning and linear algebra.",
    benefits: ["Access to GPU compute clusters", "Co-authorship on research patents"],
    status: "Active"
  },
  {
    internship_id: 7,
    company_id: 6,
    company_name: "CyberGuard Systems",
    title: "Cybersecurity Intern",
    location: "Mumbai",
    industry: "Cybersecurity",
    work_mode: "On-site",
    duration: "4 Months",
    stipend: 24000,
    openings: 2,
    deadline: "2026-10-28",
    skills: ["Network Security", "Linux", "Penetration Testing", "Wireshark"],
    description: "Assist security engineers in conducting vulnerability assessments, network packet audits, and code audits.",
    responsibilities: [
      "Scan applications against OWASP Top 10 vulnerabilities.",
      "Audit firewall configurations and analyze intrusion detection logs.",
      "Document incident response protocols and security recommendations."
    ],
    eligibility: "Demonstrated knowledge of TCP/IP, Linux fundamentals, and security protocols.",
    benefits: ["Sponsorship for certified security credentials", "Stipend & travel allowance"],
    status: "Active"
  },
  {
    internship_id: 8,
    company_id: 4,
    company_name: "CloudSphere",
    title: "Cloud Engineering Intern",
    location: "Remote",
    industry: "Cloud & DevOps",
    work_mode: "Remote",
    duration: "5 Months",
    stipend: 26000,
    openings: 3,
    deadline: "2026-11-12",
    skills: ["Linux", "AWS", "Terraform", "Docker", "Bash"],
    description: "Automate cloud infrastructure deployments using Terraform and configure resilient server clusters.",
    responsibilities: [
      "Write infrastructure-as-code scripts for AWS VPCs, EC2 instances, and RDS databases.",
      "Containerize applications and configure CI/CD deployment pipelines.",
      "Monitor cluster metrics and set up alerting thresholds."
    ],
    eligibility: "Familiarity with cloud concepts and Linux command line utilities.",
    benefits: ["AWS certification vouchers", "Flexible work hours", "Equipment grant"],
    status: "Active"
  }
];

const SEED_APPLICATIONS = [
  {
    application_id: 101,
    internship_id: 1,
    student_id: 1,
    student_name: "Rahul Sharma",
    internship_title: "Software Development Intern",
    company_name: "TechNova Solutions",
    company_id: 1,
    department: "Computer Science & Engineering",
    cgpa: 8.85,
    applied_date: "2026-09-02",
    status: "Shortlisted"
  },
  {
    application_id: 102,
    internship_id: 2,
    student_id: 1,
    student_name: "Rahul Sharma",
    internship_title: "Data Analyst Intern",
    company_name: "DataEdge Analytics",
    company_id: 3,
    department: "Computer Science & Engineering",
    cgpa: 8.85,
    applied_date: "2026-09-05",
    status: "Pending"
  },
  {
    application_id: 103,
    internship_id: 3,
    student_id: 1,
    student_name: "Rahul Sharma",
    internship_title: "Frontend Developer Intern",
    company_name: "NextGen Technologies",
    company_id: 5,
    department: "Computer Science & Engineering",
    cgpa: 8.85,
    applied_date: "2026-08-28",
    status: "Selected"
  },
  {
    application_id: 104,
    internship_id: 4,
    student_id: 1,
    student_name: "Rahul Sharma",
    internship_title: "Backend Developer Intern",
    company_name: "InnoSoft Labs",
    company_id: 2,
    department: "Computer Science & Engineering",
    cgpa: 8.85,
    applied_date: "2026-08-15",
    status: "Rejected"
  },
  {
    application_id: 105,
    internship_id: 1,
    student_id: 2,
    student_name: "Priya Patel",
    internship_title: "Software Development Intern",
    company_name: "TechNova Solutions",
    company_id: 1,
    department: "Information Technology",
    cgpa: 9.12,
    applied_date: "2026-09-04",
    status: "Selected"
  },
  {
    application_id: 106,
    internship_id: 1,
    student_id: 3,
    student_name: "Aman Verma",
    internship_title: "Software Development Intern",
    company_name: "TechNova Solutions",
    company_id: 1,
    department: "Artificial Intelligence & Data Science",
    cgpa: 8.45,
    applied_date: "2026-09-06",
    status: "Pending"
  },
  {
    application_id: 107,
    internship_id: 1,
    student_id: 5,
    student_name: "Karthik Reddy",
    internship_title: "Software Development Intern",
    company_name: "TechNova Solutions",
    company_id: 1,
    department: "Computer Science & Engineering",
    cgpa: 7.90,
    applied_date: "2026-09-07",
    status: "Pending"
  }
];

// ==========================================================================
// 2. Data Store Service (Database abstraction using localStorage)
// ==========================================================================

const DataStore = {
  init() {
    if (!localStorage.getItem("internhub_students")) {
      localStorage.setItem("internhub_students", JSON.stringify(SEED_STUDENTS));
    }
    if (!localStorage.getItem("internhub_companies")) {
      localStorage.setItem("internhub_companies", JSON.stringify(SEED_COMPANIES));
    }
    if (!localStorage.getItem("internhub_internships")) {
      localStorage.setItem("internhub_internships", JSON.stringify(SEED_INTERNSHIPS));
    }
    if (!localStorage.getItem("internhub_applications")) {
      localStorage.setItem("internhub_applications", JSON.stringify(SEED_APPLICATIONS));
    }
    if (!localStorage.getItem("internhub_session")) {
      // Default to Student session for demo convenience
      localStorage.setItem("internhub_session", JSON.stringify({
        role: "student",
        id: 1,
        name: "Rahul Sharma",
        email: "rahul.sharma@college.edu",
        department: "Computer Science & Engineering"
      }));
    }
  },

  getStudents() {
    return JSON.parse(localStorage.getItem("internhub_students")) || [];
  },
  saveStudents(data) {
    localStorage.setItem("internhub_students", JSON.stringify(data));
  },

  getCompanies() {
    return JSON.parse(localStorage.getItem("internhub_companies")) || [];
  },
  saveCompanies(data) {
    localStorage.setItem("internhub_companies", JSON.stringify(data));
  },

  getInternships() {
    return JSON.parse(localStorage.getItem("internhub_internships")) || [];
  },
  saveInternships(data) {
    localStorage.setItem("internhub_internships", JSON.stringify(data));
  },

  getApplications() {
    return JSON.parse(localStorage.getItem("internhub_applications")) || [];
  },
  saveApplications(data) {
    localStorage.setItem("internhub_applications", JSON.stringify(data));
  },

  getSession() {
    return JSON.parse(localStorage.getItem("internhub_session")) || null;
  },
  setSession(sessionObj) {
    localStorage.setItem("internhub_session", JSON.stringify(sessionObj));
  },
  clearSession() {
    localStorage.removeItem("internhub_session");
  },

  // Reset database back to seed defaults
  resetAll() {
    localStorage.setItem("internhub_students", JSON.stringify(SEED_STUDENTS));
    localStorage.setItem("internhub_companies", JSON.stringify(SEED_COMPANIES));
    localStorage.setItem("internhub_internships", JSON.stringify(SEED_INTERNSHIPS));
    localStorage.setItem("internhub_applications", JSON.stringify(SEED_APPLICATIONS));
  }
};

// ==========================================================================
// 3. Global Notification & UI Utilities
// ==========================================================================

const UI = {
  showToast(message, type = "info") {
    let container = document.querySelector(".toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "toast-container";
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    // Icon based on type
    let iconSvg = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>
      </svg>
    `;
    if (type === "success") {
      iconSvg = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>
        </svg>
      `;
    } else if (type === "error") {
      iconSvg = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2">
          <circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line>
        </svg>
      `;
    }

    toast.innerHTML = `
      <div style="display: flex; align-items: center; gap: 10px;">
        ${iconSvg}
        <span>${message}</span>
      </div>
      <button style="color: #94a3b8; font-size: 1.2rem; cursor: pointer;" onclick="this.parentElement.remove()">&times;</button>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(50px)";
      setTimeout(() => toast.remove(), 300);
    }, 3600);
  },

  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add("active");
    }
  },

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove("active");
    }
  },

  confirmAction(title, message, confirmText = "Confirm", onConfirm) {
    let confirmModal = document.getElementById("internhub-confirm-modal");
    if (!confirmModal) {
      confirmModal = document.createElement("div");
      confirmModal.id = "internhub-confirm-modal";
      confirmModal.className = "modal-overlay";
      confirmModal.innerHTML = `
        <div class="modal-dialog">
          <div class="modal-header">
            <h3 class="modal-title" id="confirm-modal-title">Confirm Action</h3>
            <button class="modal-close" onclick="UI.closeModal('internhub-confirm-modal')">&times;</button>
          </div>
          <div class="modal-body" id="confirm-modal-body">
            Are you sure you want to proceed?
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="UI.closeModal('internhub-confirm-modal')">Cancel</button>
            <button class="btn btn-danger" id="confirm-modal-action-btn">Confirm</button>
          </div>
        </div>
      `;
      document.body.appendChild(confirmModal);
    }

    document.getElementById("confirm-modal-title").innerText = title;
    document.getElementById("confirm-modal-body").innerText = message;
    const actionBtn = document.getElementById("confirm-modal-action-btn");
    actionBtn.innerText = confirmText;

    // Remove old listeners
    const newBtn = actionBtn.cloneNode(true);
    actionBtn.parentNode.replaceChild(newBtn, actionBtn);

    newBtn.addEventListener("click", () => {
      UI.closeModal("internhub-confirm-modal");
      if (typeof onConfirm === "function") {
        onConfirm();
      }
    });

    UI.openModal("internhub-confirm-modal");
  },

  formatCurrency(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN") + "/mo";
  },

  formatDate(dateString) {
    if (!dateString) return "N/A";
    const options = { year: "numeric", month: "short", day: "numeric" };
    return new Date(dateString).toLocaleDateString("en-IN", options);
  },

  getStatusBadge(status) {
    const s = (status || "Pending").toLowerCase();
    return `<span class="badge badge-${s}"><span class="badge-dot"></span>${status}</span>`;
  },

  setupSidebarToggle() {
    const menuBtn = document.querySelector(".menu-toggle-btn");
    const sidebar = document.querySelector(".sidebar");
    const backdrop = document.querySelector(".sidebar-backdrop");

    if (menuBtn && sidebar) {
      menuBtn.addEventListener("click", () => {
        sidebar.classList.toggle("open");
        if (backdrop) backdrop.classList.toggle("active");
      });
    }

    if (backdrop) {
      backdrop.addEventListener("click", () => {
        if (sidebar) sidebar.classList.remove("open");
        backdrop.classList.remove("active");
      });
    }
  }
};

// ==========================================================================
// 4. Client-side Form Validation Engine
// ==========================================================================

const Validator = {
  validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  },

  validatePhone(phone) {
    const re = /^[6-9]\d{9}$/;
    return re.test(String(phone).replace(/[\s-]/g, ""));
  },

  validateCGPA(cgpa) {
    const val = parseFloat(cgpa);
    return !isNaN(val) && val >= 0.0 && val <= 10.0;
  },

  setError(inputElement, errorMsg) {
    inputElement.classList.add("is-invalid");
    let errorElem = inputElement.nextElementSibling;
    if (!errorElem || !errorElem.classList.contains("error-message")) {
      errorElem = inputElement.parentElement.querySelector(".error-message");
    }
    if (errorElem) {
      errorElem.innerText = errorMsg;
      errorElem.style.display = "block";
    }
  },

  clearError(inputElement) {
    inputElement.classList.remove("is-invalid");
    let errorElem = inputElement.nextElementSibling;
    if (!errorElem || !errorElem.classList.contains("error-message")) {
      errorElem = inputElement.parentElement.querySelector(".error-message");
    }
    if (errorElem) {
      errorElem.style.display = "none";
    }
  }
};

// ==========================================================================
// 5. Page Controllers & Interactive Behaviors
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
  // 1. Initialize local relational data
  DataStore.init();

  // 2. Setup mobile sidebar menu if on dashboard page
  UI.setupSidebarToggle();

  // 3. Identify current page
  const path = window.location.pathname.toLowerCase();
  
  // Dynamic greeting based on time of day for dashboards
  const greetingElem = document.getElementById("time-greeting");
  if (greetingElem) {
    const hours = new Date().getHours();
    if (hours < 12) greetingElem.innerText = "Good Morning";
    else if (hours < 17) greetingElem.innerText = "Good Afternoon";
    else greetingElem.innerText = "Good Evening";
  }

  // Route to specific page controllers
  if (path.includes("login.html") && !path.includes("admin/login.html")) {
    initLoginPage();
  } else if (path.includes("admin/login.html")) {
    initAdminLoginPage();
  } else if (path.includes("register.html")) {
    initRegisterPage();
  } else if (path.includes("student/dashboard.html")) {
    initStudentDashboard();
  } else if (path.includes("student/internships.html")) {
    initStudentInternships();
  } else if (path.includes("student/internship-details.html")) {
    initStudentInternshipDetails();
  } else if (path.includes("student/applications.html")) {
    initStudentApplications();
  } else if (path.includes("student/profile.html")) {
    initStudentProfile();
  } else if (path.includes("company/dashboard.html")) {
    initCompanyDashboard();
  } else if (path.includes("company/post-internship.html")) {
    initCompanyPostInternship();
  } else if (path.includes("company/internships.html")) {
    initCompanyInternships();
  } else if (path.includes("company/applicants.html")) {
    initCompanyApplicants();
  } else if (path.includes("company/profile.html")) {
    initCompanyProfile();
  } else if (path.includes("admin/dashboard.html")) {
    initAdminDashboard();
  } else if (path.includes("admin/students.html")) {
    initAdminStudents();
  } else if (path.includes("admin/companies.html")) {
    initAdminCompanies();
  } else if (path.includes("admin/internships.html")) {
    initAdminInternships();
  } else if (path.includes("admin/applications.html")) {
    initAdminApplications();
  } else if (path.endsWith("index.html") || path.endsWith("/") || path.endsWith("portal/")) {
    initLandingPage();
  }
});

// --------------------------------------------------------------------------
// Controller: Landing Page
// --------------------------------------------------------------------------
function initLandingPage() {
  const container = document.getElementById("featured-internships-grid");
  if (!container) return;

  const internships = DataStore.getInternships().slice(0, 3);
  container.innerHTML = internships.map(item => `
    <div class="internship-card">
      <div class="internship-card-top">
        <div class="company-logo">${item.company_name.charAt(0)}</div>
        <div class="internship-title-box">
          <h3 class="internship-title">${item.title}</h3>
          <p class="company-name">${item.company_name} &bull; ${item.location}</p>
        </div>
      </div>
      <div class="internship-meta-grid">
        <div class="meta-item">
          <span class="meta-label">Stipend</span>
          <span class="meta-value">${UI.formatCurrency(item.stipend)}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Duration</span>
          <span class="meta-value">${item.duration}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Deadline</span>
          <span class="meta-value">${UI.formatDate(item.deadline)}</span>
        </div>
      </div>
      <div class="skills-container" style="margin-bottom: 18px;">
        ${item.skills.map(s => `<span class="skill-tag">${s}</span>`).join("")}
      </div>
      <div class="internship-card-footer">
        <span class="badge badge-primary">${item.work_mode || "Full Time"}</span>
        <a href="student/internship-details.html?id=${item.internship_id}" class="btn btn-outline btn-sm">View Details</a>
      </div>
    </div>
  `).join("");
}

// --------------------------------------------------------------------------
// Controller: Public Login Page
// --------------------------------------------------------------------------
function initLoginPage() {
  let selectedRole = "student";
  const roleButtons = document.querySelectorAll(".role-btn");
  const loginForm = document.getElementById("login-form");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");

  roleButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      roleButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      selectedRole = btn.dataset.role;
    });
  });

  // Quick demo credentials auto-fill
  window.fillDemoCredentials = (role) => {
    selectedRole = role;
    roleButtons.forEach(b => {
      if (b.dataset.role === role) b.classList.add("active");
      else b.classList.remove("active");
    });

    if (role === "student") {
      emailInput.value = "rahul.sharma@college.edu";
      passwordInput.value = "student123";
    } else if (role === "company") {
      emailInput.value = "careers@technovasolutions.io";
      passwordInput.value = "company123";
    } else if (role === "admin") {
      emailInput.value = "admin@internhub.edu";
      passwordInput.value = "admin123";
    }
    UI.showToast(`Loaded demo credentials for ${role.toUpperCase()}`, "info");
  };

  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      let isValid = true;

      // Validate email
      if (!emailInput.value.trim()) {
        Validator.setError(emailInput, "Email address is required.");
        isValid = false;
      } else if (!Validator.validateEmail(emailInput.value.trim())) {
        Validator.setError(emailInput, "Please enter a valid email address.");
        isValid = false;
      } else {
        Validator.clearError(emailInput);
      }

      // Validate password
      if (!passwordInput.value) {
        Validator.setError(passwordInput, "Password is required.");
        isValid = false;
      } else if (passwordInput.value.length < 6) {
        Validator.setError(passwordInput, "Password must be at least 6 characters.");
        isValid = false;
      } else {
        Validator.clearError(passwordInput);
      }

      if (!isValid) return;

      // Simulate successful login
      DataStore.setSession({
        role: selectedRole,
        id: 1,
        email: emailInput.value.trim(),
        name: selectedRole === "company" ? "TechNova Solutions" : (selectedRole === "admin" ? "Placement Admin" : "Rahul Sharma")
      });

      UI.showToast("Login successful! Redirecting...", "success");

      setTimeout(() => {
        if (selectedRole === "student") {
          window.location.href = "student/dashboard.html";
        } else if (selectedRole === "company") {
          window.location.href = "company/dashboard.html";
        } else {
          window.location.href = "admin/dashboard.html";
        }
      }, 700);
    });
  }
}

// --------------------------------------------------------------------------
// Controller: Admin Login Page
// --------------------------------------------------------------------------
function initAdminLoginPage() {
  const form = document.getElementById("admin-login-form");
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");

  window.fillAdminDemo = () => {
    usernameInput.value = "admin";
    passwordInput.value = "admin123";
    UI.showToast("Admin credentials loaded", "info");
  };

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let isValid = true;

      if (!usernameInput.value.trim()) {
        Validator.setError(usernameInput, "Admin username is required.");
        isValid = false;
      } else {
        Validator.clearError(usernameInput);
      }

      if (!passwordInput.value) {
        Validator.setError(passwordInput, "Password is required.");
        isValid = false;
      } else {
        Validator.clearError(passwordInput);
      }

      if (!isValid) return;

      DataStore.setSession({
        role: "admin",
        id: 999,
        name: "Placement Cell Director",
        email: "admin@internhub.edu"
      });

      UI.showToast("Admin access authenticated!", "success");
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 700);
    });
  }
}

// --------------------------------------------------------------------------
// Controller: Registration Page
// --------------------------------------------------------------------------
function initRegisterPage() {
  const tabStudent = document.getElementById("tab-student");
  const tabCompany = document.getElementById("tab-company");
  const studentForm = document.getElementById("student-register-form");
  const companyForm = document.getElementById("company-register-form");

  if (tabStudent && tabCompany) {
    tabStudent.addEventListener("click", () => {
      tabStudent.classList.add("active");
      tabCompany.classList.remove("active");
      studentForm.style.display = "block";
      companyForm.style.display = "none";
    });

    tabCompany.addEventListener("click", () => {
      tabCompany.classList.add("active");
      tabStudent.classList.remove("active");
      studentForm.style.display = "none";
      companyForm.style.display = "block";
    });
  }

  // Student Registration Validation
  if (studentForm) {
    studentForm.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;

      const name = document.getElementById("stu-name");
      const email = document.getElementById("stu-email");
      const password = document.getElementById("stu-password");
      const confirmPass = document.getElementById("stu-confirm-password");
      const phone = document.getElementById("stu-phone");
      const dept = document.getElementById("stu-dept");
      const year = document.getElementById("stu-year");
      const cgpa = document.getElementById("stu-cgpa");
      const skills = document.getElementById("stu-skills");

      if (!name.value.trim()) { Validator.setError(name, "Full Name is required."); valid = false; } else Validator.clearError(name);
      if (!email.value.trim() || !Validator.validateEmail(email.value.trim())) { Validator.setError(email, "Valid college email required."); valid = false; } else Validator.clearError(email);
      if (!password.value || password.value.length < 6) { Validator.setError(password, "Password must be at least 6 characters."); valid = false; } else Validator.clearError(password);
      if (confirmPass.value !== password.value) { Validator.setError(confirmPass, "Passwords do not match."); valid = false; } else Validator.clearError(confirmPass);
      if (!phone.value || !Validator.validatePhone(phone.value)) { Validator.setError(phone, "10-digit mobile number required."); valid = false; } else Validator.clearError(phone);
      if (!dept.value) { Validator.setError(dept, "Select department."); valid = false; } else Validator.clearError(dept);
      if (!year.value) { Validator.setError(year, "Select current year."); valid = false; } else Validator.clearError(year);
      if (!cgpa.value || !Validator.validateCGPA(cgpa.value)) { Validator.setError(cgpa, "Enter valid CGPA between 0.0 and 10.0."); valid = false; } else Validator.clearError(cgpa);

      if (!valid) return;

      const students = DataStore.getStudents();
      const newStudent = {
        student_id: Date.now(),
        name: name.value.trim(),
        email: email.value.trim(),
        phone: phone.value.trim(),
        department: dept.value,
        year: year.value,
        cgpa: parseFloat(cgpa.value),
        skills: skills.value ? skills.value.split(",").map(s => s.trim()) : ["Java", "SQL"],
        resume_name: "My_Resume.pdf",
        status: "Active"
      };
      students.push(newStudent);
      DataStore.saveStudents(students);

      DataStore.setSession({ role: "student", id: newStudent.student_id, name: newStudent.name, email: newStudent.email });
      UI.showToast("Student profile registered successfully!", "success");
      setTimeout(() => { window.location.href = "student/dashboard.html"; }, 800);
    });
  }

  // Company Registration Validation
  if (companyForm) {
    companyForm.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;

      const cName = document.getElementById("comp-name");
      const cEmail = document.getElementById("comp-email");
      const cPassword = document.getElementById("comp-password");
      const cConfirm = document.getElementById("comp-confirm-password");
      const cPhone = document.getElementById("comp-phone");
      const cLocation = document.getElementById("comp-location");
      const cIndustry = document.getElementById("comp-industry");
      const cDesc = document.getElementById("comp-desc");

      if (!cName.value.trim()) { Validator.setError(cName, "Company name is required."); valid = false; } else Validator.clearError(cName);
      if (!cEmail.value.trim() || !Validator.validateEmail(cEmail.value.trim())) { Validator.setError(cEmail, "Valid corporate email required."); valid = false; } else Validator.clearError(cEmail);
      if (!cPassword.value || cPassword.value.length < 6) { Validator.setError(cPassword, "Password must be at least 6 characters."); valid = false; } else Validator.clearError(cPassword);
      if (cConfirm.value !== cPassword.value) { Validator.setError(cConfirm, "Passwords do not match."); valid = false; } else Validator.clearError(cConfirm);
      if (!cPhone.value || !Validator.validatePhone(cPhone.value)) { Validator.setError(cPhone, "10-digit phone required."); valid = false; } else Validator.clearError(cPhone);
      if (!cLocation.value.trim()) { Validator.setError(cLocation, "Headquarters location required."); valid = false; } else Validator.clearError(cLocation);
      if (!cIndustry.value) { Validator.setError(cIndustry, "Select primary industry."); valid = false; } else Validator.clearError(cIndustry);
      if (!cDesc.value.trim()) { Validator.setError(cDesc, "Company description required."); valid = false; } else Validator.clearError(cDesc);

      if (!valid) return;

      const companies = DataStore.getCompanies();
      const newCompany = {
        company_id: Date.now(),
        name: cName.value.trim(),
        email: cEmail.value.trim(),
        phone: cPhone.value.trim(),
        location: cLocation.value.trim(),
        industry: cIndustry.value,
        description: cDesc.value.trim(),
        logo_letter: cName.value.trim().charAt(0).toUpperCase()
      };
      companies.push(newCompany);
      DataStore.saveCompanies(companies);

      DataStore.setSession({ role: "company", id: newCompany.company_id, name: newCompany.name, email: newCompany.email });
      UI.showToast("Company registered successfully!", "success");
      setTimeout(() => { window.location.href = "company/dashboard.html"; }, 800);
    });
  }
}

// --------------------------------------------------------------------------
// Controller: Student Dashboard
// --------------------------------------------------------------------------
function initStudentDashboard() {
  const session = DataStore.getSession() || { id: 1, name: "Rahul Sharma" };
  const allInternships = DataStore.getInternships();
  const allApplications = DataStore.getApplications();

  // Student specific applications
  const myApplications = allApplications.filter(a => a.student_id === session.id);
  const shortlistedCount = myApplications.filter(a => a.status === "Shortlisted").length;
  const selectedCount = myApplications.filter(a => a.status === "Selected").length;

  // Update stat cards
  const elAvailable = document.getElementById("stat-available-internships");
  const elApplied = document.getElementById("stat-my-applications");
  const elShortlisted = document.getElementById("stat-shortlisted");
  const elSelected = document.getElementById("stat-selected");

  if (elAvailable) elAvailable.innerText = allInternships.length;
  if (elApplied) elApplied.innerText = myApplications.length;
  if (elShortlisted) elShortlisted.innerText = shortlistedCount;
  if (elSelected) elSelected.innerText = selectedCount;

  // Render Recommended Internships (show 3 internships)
  const recContainer = document.getElementById("recommended-internships-grid");
  if (recContainer) {
    const recommended = allInternships.slice(0, 3);
    recContainer.innerHTML = recommended.map(item => `
      <div class="internship-card">
        <div class="internship-card-top">
          <div class="company-logo">${item.company_name.charAt(0)}</div>
          <div class="internship-title-box">
            <h4 class="internship-title">${item.title}</h4>
            <p class="company-name">${item.company_name} &bull; ${item.location}</p>
          </div>
        </div>
        <div class="internship-meta-grid">
          <div class="meta-item">
            <span class="meta-label">Stipend</span>
            <span class="meta-value">${UI.formatCurrency(item.stipend)}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Duration</span>
            <span class="meta-value">${item.duration}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Deadline</span>
            <span class="meta-value">${UI.formatDate(item.deadline)}</span>
          </div>
        </div>
        <div class="skills-container" style="margin-bottom: 14px;">
          ${item.skills.map(s => `<span class="skill-tag">${s}</span>`).join("")}
        </div>
        <div class="internship-card-footer">
          <span class="badge badge-primary">${item.work_mode || "On-site"}</span>
          <a href="internship-details.html?id=${item.internship_id}" class="btn btn-outline btn-sm">View Internship</a>
        </div>
      </div>
    `).join("");
  }

  // Render Recent Applications Table
  const tableBody = document.getElementById("recent-applications-tbody");
  if (tableBody) {
    if (myApplications.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="5" class="text-center" style="padding: 24px;">No applications submitted yet. Browse internships to get started!</td></tr>`;
    } else {
      tableBody.innerHTML = myApplications.slice(0, 5).map(app => `
        <tr>
          <td><strong>${app.internship_title}</strong></td>
          <td>${app.company_name}</td>
          <td>${UI.formatDate(app.applied_date)}</td>
          <td>${UI.getStatusBadge(app.status)}</td>
          <td>
            <a href="internship-details.html?id=${app.internship_id}" class="btn btn-secondary btn-sm">Details</a>
          </td>
        </tr>
      `).join("");
    }
  }
}

// --------------------------------------------------------------------------
// Controller: Student Explore Internships (Search, Filter, Sort)
// --------------------------------------------------------------------------
function initStudentInternships() {
  const container = document.getElementById("internships-listing-container");
  const countDisplay = document.getElementById("matching-count");
  const searchInput = document.getElementById("search-input");
  const locationFilter = document.getElementById("filter-location");
  const industryFilter = document.getElementById("filter-industry");
  const stipendFilter = document.getElementById("filter-stipend");
  const durationFilter = document.getElementById("filter-duration");
  const sortSelect = document.getElementById("sort-select");
  const resetBtn = document.getElementById("reset-filters-btn");

  function renderListings() {
    let list = DataStore.getInternships();

    // 1. Search Query
    const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
    if (query) {
      list = list.filter(item => 
        item.title.toLowerCase().includes(query) ||
        item.company_name.toLowerCase().includes(query) ||
        item.skills.some(s => s.toLowerCase().includes(query)) ||
        item.location.toLowerCase().includes(query)
      );
    }

    // 2. Filter: Location
    if (locationFilter && locationFilter.value) {
      list = list.filter(item => item.location.toLowerCase().includes(locationFilter.value.toLowerCase()));
    }

    // 3. Filter: Industry
    if (industryFilter && industryFilter.value) {
      list = list.filter(item => item.industry === industryFilter.value);
    }

    // 4. Filter: Stipend Minimum
    if (stipendFilter && stipendFilter.value) {
      const minVal = parseInt(stipendFilter.value, 10);
      list = list.filter(item => item.stipend >= minVal);
    }

    // 5. Filter: Duration
    if (durationFilter && durationFilter.value) {
      list = list.filter(item => item.duration.toLowerCase().includes(durationFilter.value.toLowerCase()));
    }

    // 6. Sorting
    const sortBy = sortSelect ? sortSelect.value : "newest";
    if (sortBy === "stipend-high") {
      list.sort((a, b) => b.stipend - a.stipend);
    } else if (sortBy === "deadline-soon") {
      list.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    } else {
      list.sort((a, b) => b.internship_id - a.internship_id);
    }

    if (countDisplay) {
      countDisplay.innerText = `Showing ${list.length} opportunities`;
    }

    if (!container) return;

    if (list.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <h3>No internships found</h3>
          <p>Try clearing your filters or changing your search criteria.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = list.map(item => `
      <div class="internship-card">
        <div class="internship-card-top">
          <div class="company-logo">${item.company_name.charAt(0)}</div>
          <div class="internship-title-box">
            <h3 class="internship-title">${item.title}</h3>
            <p class="company-name">${item.company_name} &bull; ${item.location}</p>
          </div>
        </div>
        <div class="internship-meta-grid">
          <div class="meta-item">
            <span class="meta-label">Stipend</span>
            <span class="meta-value">${UI.formatCurrency(item.stipend)}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Duration</span>
            <span class="meta-value">${item.duration}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Deadline</span>
            <span class="meta-value">${UI.formatDate(item.deadline)}</span>
          </div>
        </div>
        <div class="skills-container" style="margin-bottom: 18px;">
          ${item.skills.map(s => `<span class="skill-tag">${s}</span>`).join("")}
        </div>
        <div class="internship-card-footer">
          <span class="badge badge-primary">${item.work_mode || "Full Time"}</span>
          <a href="internship-details.html?id=${item.internship_id}" class="btn btn-outline btn-sm">View Details</a>
        </div>
      </div>
    `).join("");
  }

  // Attach event listeners
  if (searchInput) searchInput.addEventListener("input", renderListings);
  if (locationFilter) locationFilter.addEventListener("change", renderListings);
  if (industryFilter) industryFilter.addEventListener("change", renderListings);
  if (stipendFilter) stipendFilter.addEventListener("change", renderListings);
  if (durationFilter) durationFilter.addEventListener("change", renderListings);
  if (sortSelect) sortSelect.addEventListener("change", renderListings);

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (searchInput) searchInput.value = "";
      if (locationFilter) locationFilter.value = "";
      if (industryFilter) industryFilter.value = "";
      if (stipendFilter) stipendFilter.value = "";
      if (durationFilter) durationFilter.value = "";
      if (sortSelect) sortSelect.value = "newest";
      renderListings();
      UI.showToast("Filters reset", "info");
    });
  }

  renderListings();
}

// --------------------------------------------------------------------------
// Controller: Internship Details Page
// --------------------------------------------------------------------------
function initStudentInternshipDetails() {
  const urlParams = new URLSearchParams(window.location.search);
  const internshipId = parseInt(urlParams.get("id") || "1", 10);
  
  const allInternships = DataStore.getInternships();
  const item = allInternships.find(i => i.internship_id === internshipId) || allInternships[0];
  const allCompanies = DataStore.getCompanies();
  const company = allCompanies.find(c => c.company_id === item.company_id) || allCompanies[0];
  const session = DataStore.getSession() || { id: 1, name: "Rahul Sharma" };
  const applications = DataStore.getApplications();

  // Check if already applied
  const existingApp = applications.find(a => a.internship_id === item.internship_id && a.student_id === session.id);

  // Populate UI
  document.getElementById("detail-title").innerText = item.title;
  document.getElementById("detail-company").innerText = item.company_name;
  document.getElementById("detail-location").innerText = item.location;
  document.getElementById("detail-stipend").innerText = UI.formatCurrency(item.stipend);
  document.getElementById("detail-duration").innerText = item.duration;
  document.getElementById("detail-deadline").innerText = UI.formatDate(item.deadline);
  document.getElementById("detail-openings").innerText = item.openings || "3";
  document.getElementById("detail-description").innerText = item.description;

  const respContainer = document.getElementById("detail-responsibilities");
  if (respContainer && item.responsibilities) {
    respContainer.innerHTML = item.responsibilities.map(r => `<li>${r}</li>`).join("");
  }

  const skillsContainer = document.getElementById("detail-skills");
  if (skillsContainer && item.skills) {
    skillsContainer.innerHTML = item.skills.map(s => `<span class="skill-tag">${s}</span>`).join("");
  }

  const eligContainer = document.getElementById("detail-eligibility");
  if (eligContainer) eligContainer.innerText = item.eligibility;

  const perksContainer = document.getElementById("detail-perks");
  if (perksContainer && item.benefits) {
    perksContainer.innerHTML = item.benefits.map(b => `<li>${b}</li>`).join("");
  }

  // Company info sidebar
  document.getElementById("sidebar-company-name").innerText = company.name;
  document.getElementById("sidebar-company-desc").innerText = company.description;
  document.getElementById("sidebar-company-industry").innerText = company.industry;
  document.getElementById("sidebar-company-location").innerText = company.location;

  // Setup Apply Button State
  const applyBtn = document.getElementById("apply-btn");
  if (applyBtn) {
    if (existingApp) {
      applyBtn.innerText = "Already Applied (" + existingApp.status + ")";
      applyBtn.classList.remove("btn-primary");
      applyBtn.classList.add("btn-secondary");
      applyBtn.disabled = true;
    } else {
      applyBtn.addEventListener("click", () => {
        // Open apply modal or apply directly
        UI.confirmAction(
          "Submit Internship Application",
          `Are you sure you want to apply for "${item.title}" at ${item.company_name}? Your profile and uploaded resume will be shared with the recruiter.`,
          "Submit Application",
          () => {
            const newApp = {
              application_id: Date.now(),
              internship_id: item.internship_id,
              student_id: session.id,
              student_name: session.name || "Rahul Sharma",
              internship_title: item.title,
              company_name: item.company_name,
              company_id: item.company_id,
              department: session.department || "Computer Science & Engineering",
              cgpa: 8.85,
              applied_date: new Date().toISOString().split("T")[0],
              status: "Pending"
            };
            const currentApps = DataStore.getApplications();
            currentApps.push(newApp);
            DataStore.saveApplications(currentApps);

            UI.showToast("Application submitted successfully!", "success");
            applyBtn.innerText = "Already Applied (Pending)";
            applyBtn.classList.remove("btn-primary");
            applyBtn.classList.add("btn-secondary");
            applyBtn.disabled = true;
          }
        );
      });
    }
  }
}

// --------------------------------------------------------------------------
// Controller: Student Track Applications
// --------------------------------------------------------------------------
function initStudentApplications() {
  const session = DataStore.getSession() || { id: 1, name: "Rahul Sharma" };
  const container = document.getElementById("applications-tbody");
  const filterSelect = document.getElementById("status-filter");
  const searchInput = document.getElementById("app-search");

  function render() {
    const allApps = DataStore.getApplications();
    let myApps = allApps.filter(a => a.student_id === session.id);

    // Filter by status
    const statusVal = filterSelect ? filterSelect.value : "all";
    if (statusVal !== "all") {
      myApps = myApps.filter(a => a.status.toLowerCase() === statusVal.toLowerCase());
    }

    // Search
    const q = searchInput ? searchInput.value.trim().toLowerCase() : "";
    if (q) {
      myApps = myApps.filter(a => 
        a.internship_title.toLowerCase().includes(q) || 
        a.company_name.toLowerCase().includes(q)
      );
    }

    if (!container) return;

    if (myApps.length === 0) {
      container.innerHTML = `<tr><td colspan="6" class="text-center" style="padding: 30px;">No applications found matching your criteria.</td></tr>`;
      return;
    }

    container.innerHTML = myApps.map(app => `
      <tr>
        <td>
          <div style="font-weight: 700;">${app.internship_title}</div>
          <div class="text-muted text-xs">App ID: #${app.application_id}</div>
        </td>
        <td><strong>${app.company_name}</strong></td>
        <td>${UI.formatDate(app.applied_date)}</td>
        <td>${UI.getStatusBadge(app.status)}</td>
        <td>
          <div class="action-buttons">
            <a href="internship-details.html?id=${app.internship_id}" class="btn btn-secondary btn-sm">View Posting</a>
            ${app.status === "Pending" ? `<button class="btn btn-danger-outline btn-sm" onclick="withdrawApplication(${app.application_id})">Withdraw</button>` : ""}
          </div>
        </td>
      </tr>
    `).join("");
  }

  window.withdrawApplication = (appId) => {
    UI.confirmAction(
      "Withdraw Application",
      "Are you sure you want to withdraw this application? This action cannot be undone.",
      "Withdraw",
      () => {
        let apps = DataStore.getApplications();
        apps = apps.filter(a => a.application_id !== appId);
        DataStore.saveApplications(apps);
        UI.showToast("Application withdrawn successfully", "info");
        render();
      }
    );
  };

  if (filterSelect) filterSelect.addEventListener("change", render);
  if (searchInput) searchInput.addEventListener("input", render);

  render();
}

// --------------------------------------------------------------------------
// Controller: Student Profile Management
// --------------------------------------------------------------------------
function initStudentProfile() {
  const session = DataStore.getSession() || { id: 1 };
  const students = DataStore.getStudents();
  let student = students.find(s => s.student_id === session.id) || students[0];

  const nameInput = document.getElementById("profile-name");
  const emailInput = document.getElementById("profile-email");
  const phoneInput = document.getElementById("profile-phone");
  const deptInput = document.getElementById("profile-dept");
  const yearInput = document.getElementById("profile-year");
  const cgpaInput = document.getElementById("profile-cgpa");
  const skillsInput = document.getElementById("profile-skills");
  const form = document.getElementById("student-profile-form");
  const resumeUploadInput = document.getElementById("resume-upload-input");
  const resumeNameDisplay = document.getElementById("current-resume-name");

  // Fill initial values
  if (nameInput) nameInput.value = student.name;
  if (emailInput) emailInput.value = student.email;
  if (phoneInput) phoneInput.value = student.phone;
  if (deptInput) deptInput.value = student.department;
  if (yearInput) yearInput.value = student.year;
  if (cgpaInput) cgpaInput.value = student.cgpa;
  if (skillsInput) skillsInput.value = student.skills.join(", ");
  if (resumeNameDisplay && student.resume_name) resumeNameDisplay.innerText = student.resume_name;

  // Header display
  const headerName = document.getElementById("header-student-name");
  const headerDept = document.getElementById("header-student-dept");
  if (headerName) headerName.innerText = student.name;
  if (headerDept) headerDept.innerText = `${student.department} &bull; ${student.year}`;

  // Resume upload trigger
  if (resumeUploadInput) {
    resumeUploadInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        student.resume_name = file.name;
        if (resumeNameDisplay) resumeNameDisplay.innerText = file.name;
        UI.showToast(`Selected resume: ${file.name}`, "success");
      }
    });
  }

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      if (!Validator.validatePhone(phoneInput.value)) {
        Validator.setError(phoneInput, "Enter a valid 10-digit phone number.");
        return;
      } else {
        Validator.clearError(phoneInput);
      }

      if (!Validator.validateCGPA(cgpaInput.value)) {
        Validator.setError(cgpaInput, "CGPA must be between 0.0 and 10.0.");
        return;
      } else {
        Validator.clearError(cgpaInput);
      }

      student.name = nameInput.value.trim();
      student.phone = phoneInput.value.trim();
      student.department = deptInput.value;
      student.year = yearInput.value;
      student.cgpa = parseFloat(cgpaInput.value);
      student.skills = skillsInput.value.split(",").map(s => s.trim()).filter(Boolean);

      // Save to localStorage
      const allStudents = DataStore.getStudents().map(s => s.student_id === student.student_id ? student : s);
      DataStore.saveStudents(allStudents);

      // Update session
      DataStore.setSession({ ...session, name: student.name, department: student.department });

      if (headerName) headerName.innerText = student.name;
      if (headerDept) headerDept.innerText = `${student.department} &bull; ${student.year}`;

      UI.showToast("Profile information updated successfully!", "success");
    });
  }
}

// --------------------------------------------------------------------------
// Controller: Company Dashboard
// --------------------------------------------------------------------------
function initCompanyDashboard() {
  const session = DataStore.getSession() || { id: 1, name: "TechNova Solutions" };
  const allInternships = DataStore.getInternships().filter(i => i.company_id === session.id);
  const allApps = DataStore.getApplications().filter(a => a.company_id === session.id);

  const shortlisted = allApps.filter(a => a.status === "Shortlisted").length;
  const selected = allApps.filter(a => a.status === "Selected").length;

  // Stat displays
  const elActive = document.getElementById("comp-stat-active");
  const elTotalApps = document.getElementById("comp-stat-apps");
  const elShort = document.getElementById("comp-stat-shortlisted");
  const elSel = document.getElementById("comp-stat-selected");

  if (elActive) elActive.innerText = allInternships.length;
  if (elTotalApps) elTotalApps.innerText = allApps.length;
  if (elShort) elShort.innerText = shortlisted;
  if (elSel) elSel.innerText = selected;

  // Render recent applicants table
  const tbody = document.getElementById("comp-recent-applicants-tbody");
  if (tbody) {
    if (allApps.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center" style="padding: 24px;">No student applications received yet.</td></tr>`;
    } else {
      tbody.innerHTML = allApps.slice(0, 5).map(app => `
        <tr>
          <td><strong>${app.student_name}</strong></td>
          <td>${app.department}</td>
          <td><span class="badge badge-primary">${app.cgpa} CGPA</span></td>
          <td>${app.internship_title}</td>
          <td>${UI.formatDate(app.applied_date)}</td>
          <td>${UI.getStatusBadge(app.status)}</td>
          <td>
            <div class="action-buttons">
              <button class="btn btn-sm btn-outline" onclick="updateAppStatus(${app.application_id}, 'Shortlisted')">Shortlist</button>
              <button class="btn btn-sm btn-success" onclick="updateAppStatus(${app.application_id}, 'Selected')">Select</button>
              <button class="btn btn-sm btn-danger-outline" onclick="updateAppStatus(${app.application_id}, 'Rejected')">Reject</button>
            </div>
          </td>
        </tr>
      `).join("");
    }
  }

  window.updateAppStatus = (appId, newStatus) => {
    let apps = DataStore.getApplications();
    apps = apps.map(a => a.application_id === appId ? { ...a, status: newStatus } : a);
    DataStore.saveApplications(apps);
    UI.showToast(`Application #${appId} marked as ${newStatus}`, "success");
    initCompanyDashboard();
  };
}

// --------------------------------------------------------------------------
// Controller: Company Post Internship Form
// --------------------------------------------------------------------------
function initCompanyPostInternship() {
  const form = document.getElementById("post-internship-form");
  const session = DataStore.getSession() || { id: 1, name: "TechNova Solutions" };

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const title = document.getElementById("post-title");
      const location = document.getElementById("post-location");
      const mode = document.getElementById("post-mode");
      const duration = document.getElementById("post-duration");
      const stipend = document.getElementById("post-stipend");
      const openings = document.getElementById("post-openings");
      const deadline = document.getElementById("post-deadline");
      const skills = document.getElementById("post-skills");
      const desc = document.getElementById("post-desc");

      let valid = true;
      if (!title.value.trim()) { Validator.setError(title, "Internship Title is required."); valid = false; } else Validator.clearError(title);
      if (!location.value.trim()) { Validator.setError(location, "Location is required."); valid = false; } else Validator.clearError(location);
      if (!stipend.value || parseInt(stipend.value, 10) < 0) { Validator.setError(stipend, "Enter valid monthly stipend."); valid = false; } else Validator.clearError(stipend);
      if (!deadline.value) { Validator.setError(deadline, "Application deadline required."); valid = false; } else Validator.clearError(deadline);
      if (!skills.value.trim()) { Validator.setError(skills, "List required skills."); valid = false; } else Validator.clearError(skills);
      if (!desc.value.trim()) { Validator.setError(desc, "Description is required."); valid = false; } else Validator.clearError(desc);

      if (!valid) return;

      const newInternship = {
        internship_id: Date.now(),
        company_id: session.id || 1,
        company_name: session.name || "TechNova Solutions",
        title: title.value.trim(),
        location: location.value.trim(),
        industry: "Software & IT",
        work_mode: mode ? mode.value : "On-site",
        duration: duration.value,
        stipend: parseInt(stipend.value, 10),
        openings: parseInt(openings.value || "1", 10),
        deadline: deadline.value,
        skills: skills.value.split(",").map(s => s.trim()).filter(Boolean),
        description: desc.value.trim(),
        responsibilities: [
          "Collaborate with the cross-functional agile development team.",
          "Write clean, well-tested code following repository standards.",
          "Participate in sprint demos and architectural brainstorms."
        ],
        eligibility: "Open to enrolled engineering students with relevant skills.",
        benefits: ["Certificate of Internship", "Flexible hours", "Pre-Placement Offer Consideration"],
        status: "Active"
      };

      const internships = DataStore.getInternships();
      internships.unshift(newInternship);
      DataStore.saveInternships(internships);

      UI.showToast("Internship opportunity posted successfully!", "success");
      setTimeout(() => {
        window.location.href = "internships.html";
      }, 800);
    });
  }
}

// --------------------------------------------------------------------------
// Controller: Company Internships Management
// --------------------------------------------------------------------------
function initCompanyInternships() {
  const session = DataStore.getSession() || { id: 1 };
  const tbody = document.getElementById("comp-internships-tbody");

  function render() {
    const list = DataStore.getInternships().filter(i => i.company_id === session.id);
    const allApps = DataStore.getApplications();

    if (!tbody) return;

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center" style="padding: 24px;">No internships posted yet. Click "Post Internship" to get started!</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map(item => {
      const appCount = allApps.filter(a => a.internship_id === item.internship_id).length;
      return `
        <tr>
          <td>
            <strong>${item.title}</strong>
            <div class="text-muted text-xs">${item.work_mode || "On-site"} &bull; ${item.duration}</div>
          </td>
          <td>${item.location}</td>
          <td><strong>${UI.formatCurrency(item.stipend)}</strong></td>
          <td>${UI.formatDate(item.deadline)}</td>
          <td><span class="badge badge-primary">${appCount} Applicants</span></td>
          <td><span class="badge badge-active">${item.status || "Active"}</span></td>
          <td>
            <div class="action-buttons">
              <a href="applicants.html?internship_id=${item.internship_id}" class="btn btn-secondary btn-sm">Applicants</a>
              <button class="btn btn-danger-outline btn-sm" onclick="deleteCompanyInternship(${item.internship_id})">Delete</button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  }

  window.deleteCompanyInternship = (id) => {
    UI.confirmAction(
      "Delete Internship",
      "Are you sure you want to remove this internship posting? All associated applications will remain in archive.",
      "Delete",
      () => {
        let list = DataStore.getInternships();
        list = list.filter(i => i.internship_id !== id);
        DataStore.saveInternships(list);
        UI.showToast("Internship removed successfully", "info");
        render();
      }
    );
  };

  render();
}

// --------------------------------------------------------------------------
// Controller: Company Applicants Board
// --------------------------------------------------------------------------
function initCompanyApplicants() {
  const session = DataStore.getSession() || { id: 1 };
  const tbody = document.getElementById("comp-applicants-tbody");
  const filterStatus = document.getElementById("filter-applicant-status");
  const searchInput = document.getElementById("applicant-search");

  function render() {
    let apps = DataStore.getApplications().filter(a => a.company_id === session.id);

    // Status filter
    if (filterStatus && filterStatus.value !== "all") {
      apps = apps.filter(a => a.status.toLowerCase() === filterStatus.value.toLowerCase());
    }

    // Search query
    if (searchInput && searchInput.value.trim()) {
      const q = searchInput.value.trim().toLowerCase();
      apps = apps.filter(a => 
        a.student_name.toLowerCase().includes(q) ||
        a.department.toLowerCase().includes(q) ||
        a.internship_title.toLowerCase().includes(q)
      );
    }

    if (!tbody) return;

    if (apps.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center" style="padding: 24px;">No applicants match the selected criteria.</td></tr>`;
      return;
    }

    tbody.innerHTML = apps.map(app => `
      <tr>
        <td>
          <div style="font-weight: 700;">${app.student_name}</div>
          <div class="text-muted text-xs">App ID: #${app.application_id}</div>
        </td>
        <td>${app.department}</td>
        <td><span class="badge badge-primary">${app.cgpa} CGPA</span></td>
        <td>${app.internship_title}</td>
        <td>${UI.formatDate(app.applied_date)}</td>
        <td>${UI.getStatusBadge(app.status)}</td>
        <td>
          <div class="action-buttons">
            <button class="btn btn-outline btn-sm" onclick="setApplicantStatus(${app.application_id}, 'Shortlisted')">Shortlist</button>
            <button class="btn btn-success btn-sm" onclick="setApplicantStatus(${app.application_id}, 'Selected')">Select</button>
            <button class="btn btn-danger-outline btn-sm" onclick="setApplicantStatus(${app.application_id}, 'Rejected')">Reject</button>
          </div>
        </td>
      </tr>
    `).join("");
  }

  window.setApplicantStatus = (appId, newStatus) => {
    UI.confirmAction(
      `Update Status to ${newStatus}`,
      `Are you sure you want to mark this applicant as "${newStatus}"? The student's dashboard will reflect this update immediately.`,
      "Confirm",
      () => {
        let apps = DataStore.getApplications();
        apps = apps.map(a => a.application_id === appId ? { ...a, status: newStatus } : a);
        DataStore.saveApplications(apps);
        UI.showToast(`Applicant status changed to ${newStatus}`, "success");
        render();
      }
    );
  };

  if (filterStatus) filterStatus.addEventListener("change", render);
  if (searchInput) searchInput.addEventListener("input", render);

  render();
}

// --------------------------------------------------------------------------
// Controller: Company Profile
// --------------------------------------------------------------------------
function initCompanyProfile() {
  const session = DataStore.getSession() || { id: 1 };
  const companies = DataStore.getCompanies();
  let company = companies.find(c => c.company_id === session.id) || companies[0];

  const nameInput = document.getElementById("comp-name");
  const emailInput = document.getElementById("comp-email");
  const phoneInput = document.getElementById("comp-phone");
  const locationInput = document.getElementById("comp-location");
  const industryInput = document.getElementById("comp-industry");
  const descInput = document.getElementById("comp-desc");
  const form = document.getElementById("company-profile-form");

  if (nameInput) nameInput.value = company.name;
  if (emailInput) emailInput.value = company.email;
  if (phoneInput) phoneInput.value = company.phone;
  if (locationInput) locationInput.value = company.location;
  if (industryInput) industryInput.value = company.industry;
  if (descInput) descInput.value = company.description;

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      company.name = nameInput.value.trim();
      company.phone = phoneInput.value.trim();
      company.location = locationInput.value.trim();
      company.industry = industryInput.value;
      company.description = descInput.value.trim();

      const updated = companies.map(c => c.company_id === company.company_id ? company : c);
      DataStore.saveCompanies(updated);
      UI.showToast("Company profile details saved!", "success");
    });
  }
}

// --------------------------------------------------------------------------
// Controller: Admin Dashboard & Charts
// --------------------------------------------------------------------------
function initAdminDashboard() {
  const students = DataStore.getStudents();
  const companies = DataStore.getCompanies();
  const internships = DataStore.getInternships();
  const apps = DataStore.getApplications();

  const pendingApps = apps.filter(a => a.status === "Pending").length;
  const selectedStudents = apps.filter(a => a.status === "Selected").length;
  const shortlistedApps = apps.filter(a => a.status === "Shortlisted").length;
  const rejectedApps = apps.filter(a => a.status === "Rejected").length;

  // Stat cards
  document.getElementById("admin-stat-students").innerText = students.length;
  document.getElementById("admin-stat-companies").innerText = companies.length;
  document.getElementById("admin-stat-internships").innerText = internships.length;
  document.getElementById("admin-stat-applications").innerText = apps.length;
  document.getElementById("admin-stat-pending").innerText = pendingApps;
  document.getElementById("admin-stat-selected").innerText = selectedStudents;

  // Render Pure CSS Bar Chart: Applications by Department
  const deptCounts = {};
  apps.forEach(a => {
    deptCounts[a.department] = (deptCounts[a.department] || 0) + 1;
  });

  const chartContainer = document.getElementById("department-chart");
  if (chartContainer) {
    const maxVal = Math.max(...Object.values(deptCounts), 1);
    chartContainer.innerHTML = Object.entries(deptCounts).map(([dept, count]) => {
      const pct = Math.round((count / maxVal) * 100);
      return `
        <div class="bar-chart-row">
          <span class="bar-label" title="${dept}">${dept}</span>
          <div class="bar-track">
            <div class="bar-fill" style="width: ${pct}%;">${count}</div>
          </div>
          <span class="bar-value">${count}</span>
        </div>
      `;
    }).join("");
  }

  // Render Status Breakdown Pill Bar
  const totalApps = apps.length || 1;
  const pctPending = Math.round((pendingApps / totalApps) * 100);
  const pctShortlisted = Math.round((shortlistedApps / totalApps) * 100);
  const pctSelected = Math.round((selectedStudents / totalApps) * 100);
  const pctRejected = 100 - (pctPending + pctShortlisted + pctSelected);

  const pillBar = document.getElementById("status-pill-bar");
  if (pillBar) {
    pillBar.innerHTML = `
      <div class="status-pill-segment segment-pending" style="width: ${pctPending}%;" title="Pending: ${pctPending}%"></div>
      <div class="status-pill-segment segment-shortlisted" style="width: ${pctShortlisted}%;" title="Shortlisted: ${pctShortlisted}%"></div>
      <div class="status-pill-segment segment-selected" style="width: ${pctSelected}%;" title="Selected: ${pctSelected}%"></div>
      <div class="status-pill-segment segment-rejected" style="width: ${pctRejected}%;" title="Rejected: ${pctRejected}%"></div>
    `;
  }

  // Legend counts
  const elLegPending = document.getElementById("legend-pending-count");
  const elLegShort = document.getElementById("legend-shortlisted-count");
  const elLegSel = document.getElementById("legend-selected-count");
  const elLegRej = document.getElementById("legend-rejected-count");

  if (elLegPending) elLegPending.innerText = `${pendingApps} (${pctPending}%)`;
  if (elLegShort) elLegShort.innerText = `${shortlistedApps} (${pctShortlisted}%)`;
  if (elLegSel) elLegSel.innerText = `${selectedStudents} (${pctSelected}%)`;
  if (elLegRej) elLegRej.innerText = `${rejectedApps} (${pctRejected}%)`;

  // Recent applications table
  const recentTbody = document.getElementById("admin-recent-apps-tbody");
  if (recentTbody) {
    recentTbody.innerHTML = apps.slice(0, 5).map(a => `
      <tr>
        <td><strong>${a.student_name}</strong></td>
        <td>${a.internship_title}</td>
        <td>${a.company_name}</td>
        <td>${UI.formatDate(a.applied_date)}</td>
        <td>${UI.getStatusBadge(a.status)}</td>
      </tr>
    `).join("");
  }
}

// --------------------------------------------------------------------------
// Controller: Admin Students Directory
// --------------------------------------------------------------------------
function initAdminStudents() {
  const tbody = document.getElementById("admin-students-tbody");
  const searchInput = document.getElementById("student-search");
  const deptFilter = document.getElementById("student-dept-filter");

  function render() {
    let list = DataStore.getStudents();

    if (deptFilter && deptFilter.value !== "all") {
      list = list.filter(s => s.department === deptFilter.value);
    }

    if (searchInput && searchInput.value.trim()) {
      const q = searchInput.value.trim().toLowerCase();
      list = list.filter(s => 
        s.name.toLowerCase().includes(q) || 
        s.email.toLowerCase().includes(q) ||
        s.skills.some(sk => sk.toLowerCase().includes(q))
      );
    }

    if (!tbody) return;

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" class="text-center" style="padding: 24px;">No students found matching your criteria.</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map(s => `
      <tr>
        <td>#${s.student_id}</td>
        <td><strong>${s.name}</strong></td>
        <td>${s.email}</td>
        <td>${s.department}</td>
        <td>${s.year}</td>
        <td><span class="badge badge-primary">${s.cgpa}</span></td>
        <td><span class="badge badge-active">${s.status || "Active"}</span></td>
        <td>
          <div class="action-buttons">
            <button class="btn btn-secondary btn-sm" onclick="viewStudentDetails(${s.student_id})">View</button>
            <button class="btn btn-danger-outline btn-sm" onclick="deleteStudent(${s.student_id})">Delete</button>
          </div>
        </td>
      </tr>
    `).join("");
  }

  window.deleteStudent = (id) => {
    UI.confirmAction(
      "Delete Student Record",
      "Are you sure you want to remove this student from the portal? All their associated records will be removed.",
      "Delete",
      () => {
        let students = DataStore.getStudents().filter(s => s.student_id !== id);
        DataStore.saveStudents(students);
        UI.showToast("Student record deleted", "info");
        render();
      }
    );
  };

  window.viewStudentDetails = (id) => {
    const student = DataStore.getStudents().find(s => s.student_id === id);
    if (!student) return;
    UI.confirmAction(
      `Student Details: ${student.name}`,
      `Department: ${student.department}\nYear: ${student.year}\nCGPA: ${student.cgpa}\nEmail: ${student.email}\nPhone: ${student.phone}\nSkills: ${student.skills.join(", ")}\nResume: ${student.resume_name}`,
      "Close",
      () => {}
    );
  };

  if (deptFilter) deptFilter.addEventListener("change", render);
  if (searchInput) searchInput.addEventListener("input", render);

  render();
}

// --------------------------------------------------------------------------
// Controller: Admin Companies Directory
// --------------------------------------------------------------------------
function initAdminCompanies() {
  const tbody = document.getElementById("admin-companies-tbody");
  const searchInput = document.getElementById("company-search");
  const industryFilter = document.getElementById("company-industry-filter");

  function render() {
    let list = DataStore.getCompanies();
    const internships = DataStore.getInternships();

    if (industryFilter && industryFilter.value !== "all") {
      list = list.filter(c => c.industry === industryFilter.value);
    }

    if (searchInput && searchInput.value.trim()) {
      const q = searchInput.value.trim().toLowerCase();
      list = list.filter(c => 
        c.name.toLowerCase().includes(q) || 
        c.location.toLowerCase().includes(q)
      );
    }

    if (!tbody) return;

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center" style="padding: 24px;">No companies found.</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map(c => {
      const count = internships.filter(i => i.company_id === c.company_id).length;
      return `
        <tr>
          <td>
            <div style="display: flex; align-items: center; gap: 10px;">
              <div class="company-logo" style="width: 36px; height: 36px; font-size: 1rem;">${c.name.charAt(0)}</div>
              <strong>${c.name}</strong>
            </div>
          </td>
          <td>${c.email}</td>
          <td>${c.industry}</td>
          <td>${c.location}</td>
          <td><span class="badge badge-primary">${count} Postings</span></td>
          <td>
            <div class="action-buttons">
              <button class="btn btn-secondary btn-sm" onclick="viewCompanyDetails(${c.company_id})">View</button>
              <button class="btn btn-danger-outline btn-sm" onclick="deleteCompany(${c.company_id})">Delete</button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  }

  window.deleteCompany = (id) => {
    UI.confirmAction(
      "Delete Company Partner",
      "Are you sure you want to remove this company? This will delete the company account from the portal.",
      "Delete",
      () => {
        let companies = DataStore.getCompanies().filter(c => c.company_id !== id);
        DataStore.saveCompanies(companies);
        UI.showToast("Company removed", "info");
        render();
      }
    );
  };

  window.viewCompanyDetails = (id) => {
    const c = DataStore.getCompanies().find(item => item.company_id === id);
    if (!c) return;
    UI.confirmAction(
      `Company: ${c.name}`,
      `Industry: ${c.industry}\nLocation: ${c.location}\nEmail: ${c.email}\nPhone: ${c.phone}\nDescription: ${c.description}`,
      "Close",
      () => {}
    );
  };

  if (industryFilter) industryFilter.addEventListener("change", render);
  if (searchInput) searchInput.addEventListener("input", render);

  render();
}

// --------------------------------------------------------------------------
// Controller: Admin Internships Directory
// --------------------------------------------------------------------------
function initAdminInternships() {
  const tbody = document.getElementById("admin-internships-tbody");
  const searchInput = document.getElementById("internship-search");

  function render() {
    let list = DataStore.getInternships();
    const apps = DataStore.getApplications();

    if (searchInput && searchInput.value.trim()) {
      const q = searchInput.value.trim().toLowerCase();
      list = list.filter(i => 
        i.title.toLowerCase().includes(q) || 
        i.company_name.toLowerCase().includes(q) ||
        i.location.toLowerCase().includes(q)
      );
    }

    if (!tbody) return;

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center" style="padding: 24px;">No internships found.</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map(i => {
      const appCount = apps.filter(a => a.internship_id === i.internship_id).length;
      return `
        <tr>
          <td><strong>${i.title}</strong></td>
          <td>${i.company_name}</td>
          <td>${i.location}</td>
          <td><strong>${UI.formatCurrency(i.stipend)}</strong></td>
          <td>${UI.formatDate(i.deadline)}</td>
          <td><span class="badge badge-primary">${appCount}</span></td>
          <td>
            <div class="action-buttons">
              <a href="../student/internship-details.html?id=${i.internship_id}" class="btn btn-secondary btn-sm">Preview</a>
              <button class="btn btn-danger-outline btn-sm" onclick="adminDeleteInternship(${i.internship_id})">Delete</button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  }

  window.adminDeleteInternship = (id) => {
    UI.confirmAction(
      "Delete Internship Opportunity",
      "Are you sure you want to remove this internship opportunity as an administrator?",
      "Delete",
      () => {
        let list = DataStore.getInternships().filter(i => i.internship_id !== id);
        DataStore.saveInternships(list);
        UI.showToast("Internship removed by administrator", "info");
        render();
      }
    );
  };

  if (searchInput) searchInput.addEventListener("input", render);

  render();
}

// --------------------------------------------------------------------------
// Controller: Admin Master Applications Ledger
// --------------------------------------------------------------------------
function initAdminApplications() {
  const tbody = document.getElementById("admin-applications-tbody");
  const filterSelect = document.getElementById("admin-app-status-filter");
  const searchInput = document.getElementById("admin-app-search");

  function render() {
    let list = DataStore.getApplications();

    if (filterSelect && filterSelect.value !== "all") {
      list = list.filter(a => a.status.toLowerCase() === filterSelect.value.toLowerCase());
    }

    if (searchInput && searchInput.value.trim()) {
      const q = searchInput.value.trim().toLowerCase();
      list = list.filter(a => 
        a.student_name.toLowerCase().includes(q) ||
        a.internship_title.toLowerCase().includes(q) ||
        a.company_name.toLowerCase().includes(q)
      );
    }

    if (!tbody) return;

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center" style="padding: 24px;">No applications found matching search filter.</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map(a => `
      <tr>
        <td>#${a.application_id}</td>
        <td><strong>${a.student_name}</strong></td>
        <td>${a.internship_title}</td>
        <td>${a.company_name}</td>
        <td>${UI.formatDate(a.applied_date)}</td>
        <td>${UI.getStatusBadge(a.status)}</td>
      </tr>
    `).join("");
  }

  if (filterSelect) filterSelect.addEventListener("change", render);
  if (searchInput) searchInput.addEventListener("input", render);

  render();
}
