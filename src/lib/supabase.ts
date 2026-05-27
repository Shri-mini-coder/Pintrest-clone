import { createClient } from '@supabase/supabase-js';

// ✅ Environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

// 🚨 Safety check (only during dev)
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

// ✅ SINGLE Supabase client (VERY IMPORTANT)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);