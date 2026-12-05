/* Your connection settings. Fill these in once (see SETUP-GUIDE.md, steps 3 and 6).
   Everything here is SAFE to be public: the Supabase "publishable / anon" key is meant
   to be seen by browsers. Your database rules (setup/1-database.sql) are what protect the data.
   NEVER paste a "service_role" or "secret" key into this file. */
window.HWS_CONFIG = {
  // Supabase > Project Settings > API > Project URL, e.g. "https://abcdxyz.supabase.co"
  SUPABASE_URL: "https://pnuqfrpstfidrkxjymov.supabase.co",

  // Supabase > Project Settings > API > "Publishable key" (or the older "anon public" key)
  SUPABASE_ANON_KEY: "sb_publishable_Et3nNkW84n4vfe0Jx1nh1g_uFyKyNLu",

  // Google Analytics 4 > Admin > Data streams > your stream > "Measurement ID", e.g. "G-ABC123XYZ9"
  GA_MEASUREMENT_ID: "G-VD03Y1YXDJ",

  // true  = work out each visitor's country with the free service ipapi.co if Supabase can't tell us.
  // false = never contact any other service (countries may then show as "Unknown").
  GEO_LOOKUP: true,

  // Optional: paste a Google Looker Studio "Embed" link to show your Google Analytics report
  // inside the admin Analytics tab. Must start with https://lookerstudio.google.com/
  LOOKER_STUDIO_EMBED_URL: ""
};
