import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const bucketName = process.env.SUPABASE_BUCKET || 'cr-connect-notes';

let supabase = null;

if (supabaseUrl && supabaseKey) {
  try {
    supabase = createClient(supabaseUrl, supabaseKey);
    console.log('⚡ Supabase Client initialized for Cloud Storage:', supabaseUrl);
  } catch (err) {
    console.warn('⚠️ Could not initialize Supabase Client:', err.message);
  }
} else {
  console.log('ℹ️ Supabase credentials not set. Defaulting to local uploads storage.');
}

/**
 * Upload file buffer to Supabase Storage Bucket
 * @param {Buffer} fileBuffer - The binary buffer of the PDF or file
 * @param {string} originalName - Original file name (e.g. Unit_1_Trees.pdf)
 * @param {string} mimeType - e.g. application/pdf
 * @param {string} folder - Destination folder in bucket (e.g. 'notes', 'assignments')
 * @returns {Promise<{ publicUrl: string, filePath: string, storage: 'supabase' | 'local' }>}
 */
export const uploadFileToStorage = async (fileBuffer, originalName, mimeType, folder = 'notes') => {
  if (!supabase) {
    // If Supabase is not configured, return null to signal fallback to local disk
    return null;
  }

  try {
    const ext = path.extname(originalName) || '.pdf';
    const cleanName = path.basename(originalName, ext).replace(/[^a-zA-Z0-9]/g, '_');
    const uniqueFileName = `${folder}/${cleanName}_${Date.now()}${ext}`;

    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(uniqueFileName, fileBuffer, {
        contentType: mimeType || 'application/pdf',
        upsert: true,
      });

    if (error) {
      console.error('Supabase Storage Upload Error:', error);
      throw error;
    }

    const { data: publicUrlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(uniqueFileName);

    console.log(`✅ Uploaded ${originalName} to Supabase Storage -> ${publicUrlData.publicUrl}`);

    return {
      publicUrl: publicUrlData.publicUrl,
      filePath: uniqueFileName,
      storage: 'supabase',
    };
  } catch (err) {
    console.error('Error in uploadFileToStorage:', err.message);
    throw err;
  }
};

/**
 * Delete a file from Supabase Storage
 * @param {string} filePath - The path in bucket (e.g. 'notes/unit1_172000.pdf')
 */
export const deleteFileFromStorage = async (filePath) => {
  if (!supabase || !filePath) return;

  try {
    const { error } = await supabase.storage.from(bucketName).remove([filePath]);
    if (error) {
      console.error('Supabase Storage Delete Error:', error);
    } else {
      console.log(`🗑️ Deleted ${filePath} from Supabase Storage`);
    }
  } catch (err) {
    console.error('Error in deleteFileFromStorage:', err.message);
  }
};

export default {
  uploadFileToStorage,
  deleteFileFromStorage,
};
