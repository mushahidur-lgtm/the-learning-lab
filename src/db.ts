import { createClient } from "@supabase/supabase-js";
import { KEY, URL } from "./project.ts";

/** A password link that is too old comes back with an error in its address, which the client below then clears. */
export const linkFailed = /[#&?]error_code=/.test(location.hash + location.search);
export const db = createClient(import.meta.env.VITE_SUPABASE_URL ?? URL, KEY);
