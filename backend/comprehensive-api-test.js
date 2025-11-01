// Comprehensive API Testing Script for HealthTrack Backend
const http = require('http');

const BASE_URL = 'http://localhost:3001';
let AUTH_TOKEN = '';
let PROGRAM_ID = '';
let PATIENT_ID = '';
let MEDICATION_ID = '';
let SESSION_ID = '';
let USER_ID = '';
let DISPENSATION_ID = '';

const results = {
  passed: 0,
  failed: 0,
  errors: []
};

function makeRequest(method, endpoint, data = null, requiresAuth = false) {
  return new Promise((resolve, reject) => {
    const url = new URL(endpoint, BASE_URL);
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
      }
    };

    if (requiresAuth && AUTH_TOKEN) {
      options.headers['Authorization'] = `Bearer ${AUTH_TOKEN}`;
    }

    const req = http.request(url, options, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        try {
          const parsed = body ? JSON.parse(body) : {};
          resolve({ status: res.statusCode, data: parsed, raw: body });
        } catch (e) {
          resolve({ status: res.statusCode, data: body, raw: body });
        }
      });
    });

    req.on('error', reject);
    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function test(description, method, endpoint, data, expectedStatus = 200, requiresAuth = false, extractId = null) {
  try {
    const result = await makeRequest(method, endpoint, data, requiresAuth);
    const success = result.status === expectedStatus || (expectedStatus === '2xx' && result.status >= 200 && result.status < 300);
    
    if (success) {
      console.log(`✅ ${description} - Status: ${result.status}`);
      results.passed++;
      
      if (extractId && result.data && result.data.id) {
        return result.data.id;
      }
      if (extractId && result.data && Array.isArray(result.data) && result.data.length > 0) {
        return result.data[0].id;
      }
      return result.data;
    } else {
      console.log(`❌ ${description} - Expected: ${expectedStatus}, Got: ${result.status}`);
      console.log(`   Response: ${JSON.stringify(result.data).substring(0, 200)}`);
      results.failed++;
      results.errors.push({ description, expected: expectedStatus, got: result.status, response: result.data });
    }
  } catch (error) {
    console.log(`❌ ${description} - Error: ${error.message}`);
    results.failed++;
    results.errors.push({ description, error: error.message });
  }
  return null;
}

async function runTests() {
  console.log('==========================================');
  console.log('HealthTrack API Comprehensive Testing');
  console.log('==========================================\n');

  // 1. AUTHENTICATION TESTS
  console.log('1. AUTHENTICATION');
  console.log('------------------------------------------');
  
  // Skip register test if user already exists (400 or 401 is OK)
  const registerResult = await makeRequest('POST', '/auth/register', {
    name: 'Test User 2',
    email: 'testuser2@example.com',
    password: 'test123',
    role: 'Healthcare Staff'
  });
  if (registerResult.status === 201) {
    console.log(`✅ POST /auth/register - Status: ${registerResult.status}`);
    results.passed++;
  } else if (registerResult.status === 400 || registerResult.status === 401) {
    console.log(`⚠️  POST /auth/register - User may already exist (Status: ${registerResult.status})`);
  } else {
    console.log(`❌ POST /auth/register - Expected: 201, Got: ${registerResult.status}`);
    results.failed++;
  }

  const loginResult = await makeRequest('POST', '/auth/login', {
    email: 'admin@healthtrack.app',
    password: 'admin123',
    role: 'Admin'
  });
  
  if (loginResult && (loginResult.status === 200 || loginResult.status === 201) && loginResult.data && loginResult.data.access_token) {
    AUTH_TOKEN = loginResult.data.access_token;
    console.log(`✅ POST /auth/login - Status: ${loginResult.status} - Token obtained: ${AUTH_TOKEN.substring(0, 20)}...`);
    results.passed++;
  } else {
    console.log(`❌ POST /auth/login - Failed`);
    console.log(`   Status: ${loginResult?.status}, Response: ${JSON.stringify(loginResult?.data || loginResult).substring(0, 200)}`);
    results.failed++;
    // Exit early if login fails
    console.log('\n⚠️  Cannot continue tests without authentication token');
    process.exit(1);
  }

  await test('GET /auth/profile', 'GET', '/auth/profile', null, 200, true);

  // 2. PROGRAMS TESTS
  console.log('\n2. PROGRAMS');
  console.log('------------------------------------------');
  
  await test('GET /programs', 'GET', '/programs', null, 200, true);
  
  PROGRAM_ID = await test('POST /programs', 'POST', '/programs', {
    name: 'Test Program',
    type: 'Mental Health',
    description: 'Test description',
    sessionFreq: 'weekly'
  }, 201, true, true);

  if (PROGRAM_ID) {
    await test('GET /programs/:id', 'GET', `/programs/${PROGRAM_ID}`, null, 200, true);
  }

  // 3. PATIENTS TESTS
  console.log('\n3. PATIENTS');
  console.log('------------------------------------------');
  
  await test('GET /patients', 'GET', '/patients', null, 200, true);
  
  PATIENT_ID = await test('POST /patients', 'POST', '/patients', {
    fullName: 'Test Patient',
    dateOfBirth: '1990-01-15',
    gender: 'Male',
    contactNumber: '+250700000000',
    email: 'patient@test.com'
  }, 201, true, true);

  if (PATIENT_ID) {
    await test('GET /patients/:id', 'GET', `/patients/${PATIENT_ID}`, null, 200, true);
    await test('GET /patients/:id/stats', 'GET', `/patients/${PATIENT_ID}/stats`, null, 200, true);
    
    if (PROGRAM_ID) {
      await test('POST /patients/:id/enroll', 'POST', `/patients/${PATIENT_ID}/enroll`, {
        patientId: PATIENT_ID,
        programId: PROGRAM_ID,
        enrollmentDate: new Date().toISOString().split('T')[0]
      }, 201, true);
    }
  }

  // 4. MEDICATIONS TESTS
  console.log('\n4. MEDICATIONS');
  console.log('------------------------------------------');
  
  await test('GET /medications', 'GET', '/medications', null, 200, true);
  
  MEDICATION_ID = await test('POST /medications', 'POST', '/medications', {
    name: 'Test Medication',
    dosage: '100mg',
    frequency: 'Daily',
    status: 'Active'
  }, 201, true, true);

  if (MEDICATION_ID) {
    await test('GET /medications/:id', 'GET', `/medications/${MEDICATION_ID}`, null, 200, true);
  }

  // 5. DISPENSATIONS TESTS
  console.log('\n5. DISPENSATIONS');
  console.log('------------------------------------------');
  
  await test('GET /dispensations', 'GET', '/dispensations', null, 200, true);
  await test('GET /dispensations/pending', 'GET', '/dispensations/pending', null, 200, true);
  await test('GET /dispensations/overdue/count', 'GET', '/dispensations/overdue/count', null, 200, true);

  if (PATIENT_ID && MEDICATION_ID && PROGRAM_ID) {
    const dispData = {
      patientId: PATIENT_ID,
      medicationId: MEDICATION_ID,
      programId: PROGRAM_ID,
      dispensedAt: new Date().toISOString()
    };
    
    DISPENSATION_ID = await test('POST /dispensations', 'POST', '/dispensations', dispData, 201, true, true);
    
    // Test duplicate prevention (should fail)
    await test('POST /dispensations (duplicate)', 'POST', '/dispensations', dispData, 400, true);
    
    if (PATIENT_ID) {
      await test('GET /dispensations/patient/:id/history', 'GET', `/dispensations/patient/${PATIENT_ID}/history`, null, 200, true);
    }
  }

  // 6. SESSIONS TESTS
  console.log('\n6. SESSIONS');
  console.log('------------------------------------------');
  
  await test('GET /sessions', 'GET', '/sessions', null, 200, true);

  if (PROGRAM_ID) {
    const sessionDate = new Date();
    sessionDate.setDate(sessionDate.getDate() + 7);
    
    SESSION_ID = await test('POST /sessions', 'POST', '/sessions', {
      programId: PROGRAM_ID,
      scheduledDate: sessionDate.toISOString(),
      frequency: 'weekly',
      location: 'Room 101'
    }, 201, true, true);

    if (SESSION_ID) {
      await test('GET /sessions/:id', 'GET', `/sessions/${SESSION_ID}`, null, 200, true);
    }
  }

  // 7. ATTENDANCE TESTS
  console.log('\n7. ATTENDANCE');
  console.log('------------------------------------------');
  
  await test('GET /attendance', 'GET', '/attendance', null, 200, true);
  await test('GET /attendance/statistics', 'GET', '/attendance/statistics', null, 200, true);

  if (SESSION_ID && PATIENT_ID) {
    await test('POST /attendance', 'POST', '/attendance', {
      sessionId: SESSION_ID,
      attendances: [{
        patientId: PATIENT_ID,
        status: 'Present',
        checkInTime: new Date().toISOString()
      }]
    }, 201, true);
  }

  // 8. DASHBOARD TESTS
  console.log('\n8. DASHBOARD');
  console.log('------------------------------------------');
  
  await test('GET /dashboard/metrics', 'GET', '/dashboard/metrics', null, 200, true);
  await test('GET /dashboard/programs-overview', 'GET', '/dashboard/programs-overview', null, 200, true);
  await test('GET /dashboard/attendance-data', 'GET', '/dashboard/attendance-data', null, 200, true);
  await test('GET /dashboard/adherence-rate', 'GET', '/dashboard/adherence-rate', null, 200, true);

  // 9. ACTIVITY LOGS TESTS
  console.log('\n9. ACTIVITY LOGS');
  console.log('------------------------------------------');
  
  await test('GET /activity-logs', 'GET', '/activity-logs', null, 200, true);

  // 10. REPORTS TESTS (Admin only)
  console.log('\n10. REPORTS (Admin Only)');
  console.log('------------------------------------------');
  
  await test('GET /reports/patient', 'GET', '/reports/patient', null, 200, true);
  await test('GET /reports/program', 'GET', '/reports/program', null, 200, true);
  await test('GET /reports/medication', 'GET', '/reports/medication', null, 200, true);
  await test('GET /reports/attendance', 'GET', '/reports/attendance', null, 200, true);
  await test('GET /reports/user', 'GET', '/reports/user', null, 200, true);

  // 11. USERS TESTS (Admin only)
  console.log('\n11. USERS (Admin Only)');
  console.log('------------------------------------------');
  
  await test('GET /users', 'GET', '/users', null, 200, true);
  
  USER_ID = await test('POST /users', 'POST', '/users', {
    name: 'New Staff Member',
    email: `newstaff${Date.now()}@example.com`,
    password: 'password123',
    role: 'Healthcare Staff'
  }, 201, true, true);

  if (USER_ID) {
    await test('GET /users/:id', 'GET', `/users/${USER_ID}`, null, 200, true);
  }

  // SUMMARY
  console.log('\n==========================================');
  console.log('TEST SUMMARY');
  console.log('==========================================');
  console.log(`✅ Tests Passed: ${results.passed}`);
  console.log(`❌ Tests Failed: ${results.failed}`);
  console.log(`Total Tests: ${results.passed + results.failed}`);
  
  if (results.errors.length > 0) {
    console.log('\nErrors:');
    results.errors.forEach(err => {
      console.log(`  - ${err.description}: ${err.error || `Expected ${err.expected}, got ${err.got}`}`);
    });
  }
  
  console.log('\n==========================================');
  
  process.exit(results.failed > 0 ? 1 : 0);
}

// Run tests
setTimeout(() => {
  runTests().catch(console.error);
}, 2000);

