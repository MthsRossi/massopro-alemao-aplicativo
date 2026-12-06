import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || "https://pliqwvlkeoubiewskjpw.supabase.co";
const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_lm66hvIY0exdeU_w0dEAfg_qapU1jJf";

export const SALES_PAGE_URL =
  import.meta.env.VITE_SALES_PAGE_URL ||
  "https://massopro-alemao-pagina-vendas.vercel.app";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
