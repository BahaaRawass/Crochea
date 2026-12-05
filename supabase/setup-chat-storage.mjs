// Run once for an approved hosted target with server credentials in the environment.
import { createClient } from "@supabase/supabase-js";

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY for the target.");
}
const storage = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
}).storage;
const bucket = "chat-images";
const options = { public: false, allowedMimeTypes: ["image/jpeg", "image/png"], fileSizeLimit: 8388608 };
const { data: buckets, error } = await storage.listBuckets();
if (error) throw error;
const existing = buckets.find((entry) => entry.id === bucket);
if (existing?.public) {
  throw new Error("Existing chat-images bucket is public. Review its contents before changing visibility.");
}
const result = existing
  ? await storage.updateBucket(bucket, options)
  : await storage.createBucket(bucket, options);
if (result.error) throw result.error;
const verified = await storage.getBucket(bucket);
if (verified.error || verified.data.public) throw new Error("Private bucket verification failed.");
console.log("Verified private chat-images bucket at", new URL(SUPABASE_URL).host);
