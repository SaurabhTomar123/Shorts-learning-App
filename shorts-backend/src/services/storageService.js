const path = require("path");
const { v4: uuidv4 } = require("uuid");
const supabase = require("../config/supabase");

function getSupabasePublicUrl(storagePath) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET;
  return `${supabaseUrl}/storage/v1/object/public/${bucket}/${storagePath}`;
}

async function uploadVideoToSupabase({ fileBuffer, mimeType, originalName, userId }) {
  if (!supabase) {
    const err = new Error("Supabase storage is not configured");
    err.status = 500;
    throw err;
  }

  const bucket = process.env.SUPABASE_STORAGE_BUCKET;
  if (!bucket) {
    const err = new Error("SUPABASE_STORAGE_BUCKET is missing");
    err.status = 500;
    throw err;
  }

  const ext = path.extname(originalName || "").toLowerCase() || ".mp4";
  const storagePath = `videos/${userId}/${Date.now()}-${uuidv4()}${ext}`;

  const { error } = await supabase.storage
    .from(bucket)
    .upload(storagePath, fileBuffer, {
      contentType: mimeType || "video/mp4",
      upsert: false,
    });

  if (error) {
    const err = new Error(`Supabase upload failed: ${error.message}`);
    err.status = 500;
    throw err;
  }

  return {
    storagePath,
    publicUrl: getSupabasePublicUrl(storagePath),
  };
}

module.exports = { uploadVideoToSupabase };

