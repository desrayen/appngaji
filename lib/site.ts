export const SITE_URL = "https://appngaji.com";
export const SITE_NAME = "Baca Al Qur'an Digital hanya di AppNgaji";
export const SITE_DESCRIPTION = "Baca Al Qur'an Digital Terjemahan & Latin di AppNgaji";
export const SHORT_NAME = "AppNgaji";
export const THEME_COLOR = "#036709";

// Kode verifikasi Google Search Console dari situs lama (properti baru diverifikasi lewat DNS).
export const GOOGLE_SITE_VERIFICATION = "JjtsgGuSF-fl7CB5oW3uhXLR-TehZm6Ndcbu1mTCaWg";

// Google tag untuk properti GA4 "appngaji.com" (Measurement ID G-ECCF7M17QR).
export const GOOGLE_TAG_ID = process.env.NEXT_PUBLIC_GOOGLE_TAG_ID ?? "GTM-5RVTLNGJ";

// Supabase (project "TOL", dipakai bersama) untuk login, bookmark, dan terakhir baca.
// Kunci publishable aman di sisi browser; akses data dijaga Row Level Security.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://zalchkcfotymlahuxbfd.supabase.co";
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_KEY ?? "sb_publishable_DCA37GcwXoQ9G8zPMFsL-A_wDf3s6in";

// OAuth client ID (Web) Google Cloud untuk Sign in with Google. Bukan rahasia.
export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "413869433848-sish5591gk80sls9s6071b9o0fd2hr2q.apps.googleusercontent.com";
