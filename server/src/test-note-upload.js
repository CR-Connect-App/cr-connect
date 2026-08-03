import dotenv from 'dotenv';
dotenv.config();

async function testUploadNoteToSupabase() {
  console.log('🚀 Testing Note Upload to Supabase Storage via CR Connect API...');

  // 1. Authenticate as CR
  const loginRes = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rollNo: '22COMP101', password: 'password123' }),
  });
  const loginData = await loginRes.json();
  const token = loginData.token;
  console.log('✅ Logged in as CR:', loginData.user.name);

  // 2. Fetch a subject
  const subRes = await fetch('http://localhost:5000/api/notes/subjects', {
    headers: { Authorization: `Bearer ${token}` },
  });
  const subData = await subRes.json();
  const subjectId = subData.subjects[0]._id;
  console.log('✅ Target Subject:', subData.subjects[0].name);

  // 3. Create FormData with dummy PDF note
  const formData = new FormData();
  formData.append('title', 'Unit 3: Cloud & Distributed Systems Complete Guide');
  formData.append('description', 'Comprehensive lecture notes and university PYQs on Cloud Architectures.');
  formData.append('semester', '4');
  formData.append('subjectId', subjectId);
  formData.append('unit', '3');
  formData.append('tags', 'Cloud, Distributed Systems, Supabase, Unit3');

  const dummyPdfBlob = new Blob(['%PDF-1.4 Mock PDF content for CR Connect Supabase storage test'], { type: 'application/pdf' });
  formData.append('file', dummyPdfBlob, 'Unit_3_Cloud_Systems_2026.pdf');

  const uploadRes = await fetch('http://localhost:5000/api/notes', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  const uploadData = await uploadRes.json();
  console.log('\n📄 Note Upload API Response:', uploadData);

  if (uploadData.success && uploadData.note) {
    console.log('\n🎉 SUCCESS! Note saved in MongoDB with live Supabase Storage URL:');
    console.log('   Note ID:', uploadData.note._id);
    console.log('   Title:', uploadData.note.title);
    console.log('   Cloud File URL:', uploadData.note.fileUrl);
  } else {
    console.error('❌ Upload failed:', uploadData);
  }
}

testUploadNoteToSupabase();
