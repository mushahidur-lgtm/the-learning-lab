import { createClient } from "@supabase/supabase-js";
import { KEY, URL } from "./project.ts";

/** A password link that is too old comes back with an error in its address, which the client below then clears. */
export const linkFailed = /[#&?]error_code=/.test(location.hash + location.search);
const { VITE_SUPABASE_URL: url, VITE_SUPABASE_KEY: key } = import.meta.env;
// Another project needs its own key, and without one this stops at once
export const db = createClient(url ?? URL, url ? key : KEY);
