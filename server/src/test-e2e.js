const BASE_URL = 'http://localhost:5000/api';

async function req(url, options = {}) {
  const fullUrl = `${BASE_URL}${url}`;
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  const res = await fetch(fullUrl, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(`${res.status} ${res.statusText} -> ${JSON.stringify(data)}`);
  }
  return data;
}

async function runTests() {
  console.log('🧪 Starting CR Connect Full-Stack Verification Suite with Native Fetch...\n');

  try {
    // 1. Health Check
    console.log('1. Testing Health Endpoint:');
    const health = await req('/health');
    console.log('   ✅ Health OK:', health.status);

    // 2. Auth - Super Admin Login
    console.log('\n2. Testing Super Admin Login:');
    const adminLogin = await req('/auth/admin/login', {
      method: 'POST',
      body: {
        username: 'admin',
        password: 'admin123',
      },
    });
    console.log('   ✅ Super Admin Authenticated! Token:', adminLogin.token.slice(0, 15) + '...');
    const adminToken = adminLogin.token;

    // 3. Auth - Class Representative (CR) Login
    console.log('\n3. Testing Class Representative (CR) Login:');
    const crLogin = await req('/auth/login', {
      method: 'POST',
      body: {
        rollNo: '22COMP101',
        password: 'password123',
      },
    });
    console.log('   ✅ CR Authenticated! Name:', crLogin.user.name, 'Role:', crLogin.user.role);
    const crToken = crLogin.token;

    // 4. Auth - Ladies Representative (LR) Login
    console.log('\n4. Testing Ladies Representative (LR) Login:');
    const lrLogin = await req('/auth/login', {
      method: 'POST',
      body: {
        rollNo: '22COMP102',
        password: 'password123',
      },
    });
    console.log('   ✅ LR Authenticated! Name:', lrLogin.user.name, 'Gender:', lrLogin.user.gender);
    const lrToken = lrLogin.token;

    // 5. Auth - First-Time Student Login (DOB as password)
    console.log('\n5. Testing First-Time Student Login (DOB format):');
    const firstLoginRes = await req('/auth/login', {
      method: 'POST',
      body: {
        rollNo: '22COMP103',
        password: '10/01/2005',
      },
    });
    console.log('   ✅ Student Authenticated! isFirstLogin:', firstLoginRes.user.isFirstLogin);
    const studentToken = firstLoginRes.token;

    // 6. Admin Hierarchy Stats
    console.log('\n6. Testing Admin Stats & Hierarchy:');
    const statsRes = await req('/admin/stats', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    console.log('   ✅ Admin Stats:', statsRes.stats);

    // 7. Study Notes API
    console.log('\n7. Testing Notes & Subjects API:');
    const notesRes = await req('/notes', {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    console.log(`   ✅ Fetched ${notesRes.notes.length} Study Notes.`);

    // 8. Announcements API
    console.log('\n8. Testing Announcements API:');
    const annRes = await req('/announcements', {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    console.log(`   ✅ Fetched ${annRes.announcements.length} Announcements.`);

    // 9. Assignments API
    console.log('\n9. Testing Assignments API:');
    const assignRes = await req('/assignments', {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    console.log(`   ✅ Fetched ${assignRes.assignments.length} Assignments.`);

    // 10. Polls API & Voting
    console.log('\n10. Testing Polls API:');
    const pollsRes = await req('/polls', {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    console.log(`   ✅ Fetched ${pollsRes.polls.length} Polls.`);
    if (pollsRes.polls.length > 0) {
      const firstPoll = pollsRes.polls[0];
      const voteRes = await req(`/polls/${firstPoll._id}/vote`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${studentToken}` },
        body: { optionIndexes: [0] },
      });
      console.log('   ✅ Voted in poll successfully. Updated Total Votes:', voteRes.poll.totalVotes);
    }

    // 11. Events API
    console.log('\n11. Testing Events API:');
    const eventsRes = await req('/events', {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    console.log(`   ✅ Fetched ${eventsRes.events.length} Events.`);

    // 12. Lost & Found API
    console.log('\n12. Testing Lost & Found API:');
    const lostRes = await req('/lost-found', {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    console.log(`   ✅ Fetched ${lostRes.items.length} Lost/Found Items.`);

    // 13. Complaints / Suggestions API
    console.log('\n13. Testing Confidential Complaints API:');
    const compRes = await req('/complaints', {
      headers: { Authorization: `Bearer ${crToken}` },
    });
    console.log(`   ✅ Fetched ${compRes.complaints.length} Complaints.`);

    // 14. Resources API
    console.log('\n14. Testing Resources Library API:');
    const resRes = await req('/resources', {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    console.log(`   ✅ Fetched ${resRes.resources.length} Learning Resources.`);

    // 15. Queries API (Private & Discussion)
    console.log('\n15. Testing Queries & Discussion API:');
    const discRes = await req('/queries/discussions', {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    console.log(`   ✅ Fetched ${discRes.discussions.length} Public Discussions.`);

    console.log('\n======================================================');
    console.log('🎉 ALL 15 CR CONNECT TEST SUITES PASSED FLAWLESSLY!');
    console.log('======================================================\n');
  } catch (error) {
    console.error('❌ Test Suite Error:', error.message);
  }
}

runTests();
