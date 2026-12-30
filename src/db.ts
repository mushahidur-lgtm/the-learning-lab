import { createClient } from "@supabase/supabase-js";

// Both values are public by design: the database only answers the signed-in owner (supabase/migrations)
export const db = createClient(import.meta.env.VITE_SUPABASE_URL ?? "https://cnbrfkkputdyswryxntf.supabase.co", "sb_publishable_252epKRnB-dYPRMI_h4QsQ_4F23sfq8");
