/**
 * End-to-End Automated API Test Suite
 * Student Internship Portal Management System
 */

const assert = require('assert');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const BASE_URL = `http://localhost:${process.env.PORT || 5000}`;

// Helper function to manage cookie jar between session requests
class ApiClient {
  constructor() {
    this.cookie = null;
  }

  async request(endpoint, options = {}) {
    const url = `${BASE_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };

    if (this.cookie) {
      headers['Cookie'] = this.cookie;
    }

    const fetchOptions = {
      method: options.method || 'GET',
      headers
    };

    if (options.body) {
      fetchOptions.body = JSON.stringify(options.body);
    }

    const response = await fetch(url, fetchOptions);
    const setCookie = response.headers.get('set-cookie');
    if (setCookie) {
      this.cookie = setCookie.split(';')[0];
    }

    let data;
    try {
      data = await response.json();
    } catch (e) {
      data = null;
    }

    return { status: response.status, data };
  }
}

async function runTests() {
  console.log(`\n======================================================`);
  console.log(`🧪 Starting Internship Portal API Test Suite`);
  console.log(`📡 Target Server: ${BASE_URL}`);
  console.log(`======================================================\n`);

  let passedCount = 0;
  let failedCount = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(`  ✓ ${name}`);
      passedCount++;
    } catch (err) {
      console.error(`  ✗ ${name}`);
      console.error(`    Error: ${err.message}`);
      failedCount++;
    }
  }

  const timestamp = Date.now();
  const testStudentEmail = `test_student_${timestamp}@college.edu`;
  const testCompanyEmail = `test_comp_${timestamp}@enterprise.io`;

  // 1. Health check
  await test('GET /api/health - Database connectivity confirmed', async () => {
    const client = new ApiClient();
    const res = await client.request('/api/health');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.status, 'healthy');
    assert.strictEqual(res.data.database.status, 'connected');
  });

  // 2. Student registration
  const studentClient = new ApiClient();
  await test('POST /api/auth/register/student - Student registration', async () => {
    const res = await studentClient.request('/api/auth/register/student', {
      method: 'POST',
      body: {
        name: 'Automated Test Student',
        email: testStudentEmail,
        password: 'Password@123',
        department: 'Information Science',
        graduation_year: 2026,
        phone: '9888877777'
      }
    });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.data.success, true);
    assert.strictEqual(res.data.user.role, 'student');
  });

  // 3. Student /me endpoint
  await test('GET /api/auth/me - Student session verified', async () => {
    const res = await studentClient.request('/api/auth/me');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.user.email, testStudentEmail);
  });

  // 4. Update student profile
  await test('PUT /api/students/me - Update student profile', async () => {
    const res = await studentClient.request('/api/students/me', {
      method: 'PUT',
      body: {
        name: 'Automated Test Student (Updated)',
        department: 'Information Science & Engineering',
        graduation_year: 2026,
        phone: '9999988888'
      }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    assert.strictEqual(res.data.student.name, 'Automated Test Student (Updated)');
  });

  // 5. Company registration
  const companyClient = new ApiClient();
  await test('POST /api/auth/register/company - Company registration (Pending approval)', async () => {
    const res = await companyClient.request('/api/auth/register/company', {
      method: 'POST',
      body: {
        company_name: 'Apex Robotics Test Corp',
        email: testCompanyEmail,
        password: 'Password@123',
        industry: 'Robotics',
        description: 'Advanced automated robotics systems'
      }
    });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.data.success, true);
    assert.strictEqual(res.data.user.status, 'Pending');
  });

  // 6. Admin login
  const adminClient = new ApiClient();
  await test('POST /api/auth/login - Admin authentication', async () => {
    const res = await adminClient.request('/api/auth/login', {
      method: 'POST',
      body: {
        email: 'admin@portal.edu',
        password: 'Admin@123',
        role: 'admin'
      }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    assert.strictEqual(res.data.user.role, 'admin');
  });

  // 7. Admin views stats
  await test('GET /api/admin/stats - System statistics retrieval', async () => {
    const res = await adminClient.request('/api/admin/stats');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    assert(res.data.stats.total_students >= 1);
    assert(res.data.stats.total_companies >= 1);
  });

  // 8. Admin approves test company
  let testCompanyId = null;
  await test('PATCH /api/companies/:id/status - Admin approves company', async () => {
    const compRes = await adminClient.request('/api/companies?status=Pending');
    assert.strictEqual(compRes.status, 200);
    const found = compRes.data.companies.find(c => c.email === testCompanyEmail);
    assert(found, 'Created company should be in pending list');
    testCompanyId = found.company_id;

    const approveRes = await adminClient.request(`/api/companies/${testCompanyId}/status`, {
      method: 'PATCH',
      body: { status: 'Approved' }
    });
    assert.strictEqual(approveRes.status, 200);
    assert.strictEqual(approveRes.data.success, true);
  });

  // 9. Approved Company creates internship
  let testInternshipId = null;
  await test('POST /api/internships - Company posts internship listing', async () => {
    // Log back in to refresh status in session
    await companyClient.request('/api/auth/login', {
      method: 'POST',
      body: {
        email: testCompanyEmail,
        password: 'Password@123',
        role: 'company'
      }
    });

    const res = await companyClient.request('/api/internships', {
      method: 'POST',
      body: {
        title: 'Robotics Software Intern',
        description: 'Design ROS 2 control algorithms and relational telemetry data pipelines.',
        location: 'Remote',
        stipend: 27000.00,
        eligibility: 'B.Tech with C++ or Python experience',
        deadline: '2026-12-31'
      }
    });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.data.success, true);
    testInternshipId = res.data.internship.internship_id;
  });

  // 10. Student browses and searches internships
  await test('GET /api/internships - Student search and filter listings', async () => {
    const res = await studentClient.request('/api/internships?search=Robotics');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    assert(res.data.internships.length >= 1);
  });

  // 11. Student applies for internship
  let testApplicationId = null;
  await test('POST /api/applications - Student submits internship application', async () => {
    const res = await studentClient.request('/api/applications', {
      method: 'POST',
      body: {
        internship_id: testInternshipId,
        cover_letter: 'I have extensive robotics coursework and database project experience.'
      }
    });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.data.success, true);
    testApplicationId = res.data.application_id;
  });

  // 12. Prevent duplicate application
  await test('POST /api/applications - Duplicate application rejected (HTTP 409)', async () => {
    const res = await studentClient.request('/api/applications', {
      method: 'POST',
      body: {
        internship_id: testInternshipId,
        cover_letter: 'Applying again should fail.'
      }
    });
    assert.strictEqual(res.status, 409);
    assert.strictEqual(res.data.success, false);
  });

  // 13. Student views their application history
  await test('GET /api/applications/me - Student views application status', async () => {
    const res = await studentClient.request('/api/applications/me');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    const myApp = res.data.applications.find(a => a.internship_id === testInternshipId);
    assert(myApp, 'Application should exist in student history');
    assert.strictEqual(myApp.status, 'Pending');
  });

  // 14. Company views applicants
  await test('GET /api/company/applications - Company views applicants', async () => {
    const res = await companyClient.request('/api/company/applications');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    const foundApp = res.data.applications.find(a => a.application_id === testApplicationId);
    assert(foundApp, 'Application should appear in company applicants review');
  });

  // 15. Company accepts applicant
  await test('PATCH /api/applications/:id/status - Company updates application status to Accepted', async () => {
    const res = await companyClient.request(`/api/applications/${testApplicationId}/status`, {
      method: 'PATCH',
      body: { status: 'Accepted' }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
  });

  // 16. Verify status updated in student view
  await test('GET /api/applications/me - Student sees updated "Accepted" status', async () => {
    const res = await studentClient.request('/api/applications/me');
    assert.strictEqual(res.status, 200);
    const myApp = res.data.applications.find(a => a.internship_id === testInternshipId);
    assert.strictEqual(myApp.status, 'Accepted');
  });

  // 17. Security: Unauthorized role attempt
  await test('Unauthorized access rejected - Student cannot access Admin stats (HTTP 403)', async () => {
    const res = await studentClient.request('/api/admin/stats');
    assert.strictEqual(res.status, 403);
    assert.strictEqual(res.data.success, false);
  });

  // 18. Logout
  await test('POST /api/auth/logout - Secure logout clears session', async () => {
    const res = await studentClient.request('/api/auth/logout', { method: 'POST' });
    assert.strictEqual(res.status, 200);

    const meRes = await studentClient.request('/api/auth/me');
    assert.strictEqual(meRes.status, 401);
  });

  console.log(`\n======================================================`);
  console.log(`📊 Test Summary: ${passedCount} Passed, ${failedCount} Failed`);
  console.log(`======================================================\n`);

  if (failedCount > 0) {
    process.exit(1);
  }
}

if (require.main === module) {
  runTests().catch(err => {
    console.error('Test suite execution failed:', err);
    process.exit(1);
  });
}

module.exports = runTests;
