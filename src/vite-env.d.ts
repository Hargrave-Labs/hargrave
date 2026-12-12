/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SANITY_PROJECT_ID: string;
  readonly VITE_SANITY_DATASET: string;
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  /** Overrides the giveaway's live CRM endpoint (src/config/giveaway.ts), e.g. with a local mock. */
  readonly VITE_GIVEAWAY_ENDPOINT?: string;
  /** Overrides the Turnstile site key (giveaway and contact forms), e.g. with the test key for local work. */
  readonly VITE_TURNSTILE_SITE_KEY?: string;
  /** Overrides the contact form's enquiry endpoint (src/config/contact.ts), e.g. with a local Worker. */
  readonly VITE_CONTACT_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
