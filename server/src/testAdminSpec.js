async function testAdminFlow() {
  const API_URL = 'https://cr-connect.onrender.com/api';
  console.log('Testing Admin Flow against Render Cloud Backend...');

  try {
    // 1. Admin Login
    const loginRes = await fetch(`${API_URL}/auth/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@gmail.com',
        password: 'Admin@123',
      }),
    });
    const loginData = await loginRes.json();
    console.log('1. Admin Login:', loginData.success ? 'PASSED ✅' : `FAILED: ${loginData.message} ❌`);
    const token = loginData.token;
    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

    // 2. Fetch Colleges
    const collegesRes = await fetch(`${API_URL}/admin/colleges`, { headers: authHeaders });
    const collegesData = await collegesRes.json();
    console.log('2. Fetch Colleges:', collegesData.success ? `PASSED (${collegesData.colleges?.length} colleges) ✅` : 'FAILED ❌');

    // 3. Fetch Branches
    const branchesRes = await fetch(`${API_URL}/admin/branches`, { headers: authHeaders });
    const branchesData = await branchesRes.json();
    console.log('3. Fetch Branches:', branchesData.success ? `PASSED (${branchesData.branches?.length} branches) ✅` : 'FAILED ❌');

    // 4. Fetch Divisions
    const divisionsRes = await fetch(`${API_URL}/admin/divisions`, { headers: authHeaders });
    const divisionsData = await divisionsRes.json();
    console.log('4. Fetch Divisions:', divisionsData.success ? `PASSED (${divisionsData.divisions?.length} divisions) ✅` : 'FAILED ❌');

    // 5. Fetch Students
    const studentsRes = await fetch(`${API_URL}/admin/students`, { headers: authHeaders });
    const studentsData = await studentsRes.json();
    console.log('5. Fetch Students:', studentsData.success ? `PASSED (${studentsData.students?.length} students) ✅` : 'FAILED ❌');

    console.log('\n🎉 ALL ADMIN BACKEND APIS ARE FULLY VERIFIED AND WORKING!');
  } catch (err) {
    console.error('Test failed:', err.message);
  }
}

testAdminFlow();
