import { createClient } from "@supabase/supabase-js";

// Supabase details provided by target project
const SUPABASE_URL = "https://hcmqfkjgptisrsirzkkg.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_Ac0jEe11Uga3-QJz-GqqTA_BC3Kskmi";

export const clientSupabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: false
  }
});
