import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const bucketName = process.env.SUPABASE_BUCKET || 'cr-connect-notes';

async function testSupabase() {
  console.log('⚡ Testing Supabase Storage Connection...');
  console.log('   URL:', supabaseUrl);
  console.log('   Bucket:', bucketName);

  const supabase = createClient(supabaseUrl, supabaseKey);

  try {
    // 1. Check & try create bucket
    const { data: createData, error: createErr } = await supabase.storage.createBucket(bucketName, {
      public: true,
      fileSizeLimit: 52428800, // 50MB
    });
    if (createErr) {
      console.log('   createBucket status:', createErr.message);
    } else {
      console.log('   ✅ Successfully created bucket:', bucketName);
    }

    // 2. Test upload a small dummy buffer
    const testContent = Buffer.from('CR Connect Sample Study Note PDF content for testing Supabase Cloud Storage.');
    const testFileName = `test/test_note_${Date.now()}.txt`;

    console.log(`\n📤 Attempting upload to bucket '${bucketName}' -> ${testFileName}...`);
    const { data: uploadData, error: uploadErr } = await supabase.storage
      .from(bucketName)
      .upload(testFileName, testContent, {
        contentType: 'text/plain',
        upsert: true,
      });

    if (uploadErr) {
      console.log('❌ Supabase Upload Notice:', uploadErr.message);
      console.log('💡 Note: If the bucket does not exist yet, please ensure a public bucket named "cr-connect-notes" is created in your Supabase dashboard at Storage -> New Bucket (Public).');
    } else {
      console.log('✅ Upload Successful!', uploadData);

      const { data: publicUrlData } = supabase.storage
        .from(bucketName)
        .getPublicUrl(testFileName);

      console.log('🔗 Public Access URL:', publicUrlData.publicUrl);

      // Clean up test file
      await supabase.storage.from(bucketName).remove([testFileName]);
      console.log('🧹 Cleaned up test file.');
    }
  } catch (err) {
    console.error('❌ Supabase Test Error:', err.message);
  }
}

testSupabase();
