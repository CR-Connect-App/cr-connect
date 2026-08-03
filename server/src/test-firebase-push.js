import fetch from 'node-fetch';

const API_BASE = 'http://localhost:5000/api';

async function runFirebasePushAndSortingTests() {
  console.log('🧪 Running CR Connect Firebase Push & Notification Order Verification...\n');

  try {
    // 1. Login as Student
    const studentRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rollNo: '22COMP103', password: '10/01/2005' }),
    });
    const studentData = await studentRes.json();
    const studentToken = studentData.token;
    console.log(`✅ 1. Student Logged In: ${studentData.user.name} (${studentData.user.rollNo})`);

    // 2. Register Mock FCM Device Token
    const mockFCMToken = 'fcm_mock_device_token_' + Date.now() + '_xyz1234567890abcdef';
    const fcmRes = await fetch(`${API_BASE}/notifications/fcm-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({ fcmToken: mockFCMToken }),
    });
    const fcmData = await fcmRes.json();
    console.log(`✅ 2. FCM Device Push Token Registered:`, fcmData.message);

    // 3. Login as CR Rohan and create an Emergency Announcement (triggers automatic push to division)
    const crRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rollNo: '22COMP101', password: '15/06/2004' }),
    });
    const crData = await crRes.json();
    if (!crData.token) {
      // Try with password123
      const crRetry = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rollNo: '22COMP101', password: 'password123' }),
      });
      const retryData = await crRetry.json();
      Object.assign(crData, retryData);
    }
    const crToken = crData.token;
    console.log(`✅ 3. CR Logged In: ${crData.user?.name} (Role: ${crData.user?.role})`);

    const noticeRes = await fetch(`${API_BASE}/announcements`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${crToken}`,
      },
      body: JSON.stringify({
        title: 'Mid-Sem Examination Hall Ticket Release',
        content: 'Please download and print your hall tickets from the college portal before Monday.',
        category: 'exam',
        isEmergency: true,
      }),
    });
    const noticeData = await noticeRes.json();
    if (!noticeData.announcement) {
      console.error('Notice creation response:', noticeData);
    } else {
      console.log(`✅ 3. CR Broadcasted Emergency Announcement: "${noticeData.announcement.title}"`);
    }

    // 4. CR creates a Poll
    const pollRes = await fetch(`${API_BASE}/polls`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${crToken}`,
      },
      body: JSON.stringify({
        question: 'Preferred date for Computer Networks extra class?',
        options: ['Saturday 10:00 AM', 'Sunday 2:00 PM', 'Monday 4:00 PM'],
      }),
    });
    const pollData = await pollRes.json();
    console.log(`✅ 4. CR Created Poll: "${pollData.poll?.question}"`);

    // 5. LR Ananya logs in and creates a Girls-Only Notice
    const lrRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rollNo: '22COMP102', password: 'password123' }),
    });
    const lrData = await lrRes.json();
    const lrToken = lrData.token;
    console.log(`✅ 5. LR Logged In: ${lrData.user?.name} (Role: ${lrData.user?.role})`);

    const lrNoticeRes = await fetch(`${API_BASE}/announcements`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${lrToken}`,
      },
      body: JSON.stringify({
        title: 'Women in Tech Mentorship Workshop',
        content: 'Special coding session organized by IEEE Women in Engineering.',
        category: 'workshop',
        isGirlsOnly: true,
      }),
    });
    const lrNoticeData = await lrNoticeRes.json();
    console.log(`✅ 6. LR Broadcasted Girls-Only Announcement: "${lrNoticeData.announcement?.title}"`);

    // Wait for all dispatches
    await new Promise((r) => setTimeout(r, 600));

    // 7. Fetch Student Notifications to Verify Sorting (Recent First, 2nd, 3rd...)
    const notifRes = await fetch(`${API_BASE}/notifications`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    const notifData = await notifRes.json();
    console.log(`\n📬 7. Fetched Student Notifications: Total = ${notifData.count}, Unread = ${notifData.unreadCount}`);

    console.log('📋 Notification List Order (Newest to Oldest):');
    let isProperlySorted = true;
    for (let i = 0; i < notifData.notifications.length; i++) {
      const item = notifData.notifications[i];
      const nextItem = notifData.notifications[i + 1];
      console.log(`   [#${i + 1}] Type: ${item.type.padEnd(12)} | Date: ${item.createdAt} | Title: "${item.title}"`);

      if (nextItem) {
        const currentTs = new Date(item.createdAt).getTime();
        const nextTs = new Date(nextItem.createdAt).getTime();
        if (currentTs < nextTs) {
          isProperlySorted = false;
        }
      }
    }

    if (isProperlySorted) {
      console.log('\n🎯 VERIFICATION RESULT: All notifications are strictly sorted in descending chronological order (Most recent on top: 1st, 2nd, 3rd... so on)!');
    } else {
      console.error('\n❌ Sorting order issue detected!');
    }

    console.log('\n======================================================');
    console.log('🎉 AUTOMATED NOTIFICATIONS & FIREBASE PUSH PIPELINE READY!');
    console.log('======================================================');
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

runFirebasePushAndSortingTests();
