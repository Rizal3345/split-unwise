import { createClient } from '@supabase/supabase-js';

const cleanEnvVar = (val: any) => {
  if (typeof val !== 'string') return '';
  // Remove all whitespace characters (spaces, newlines, tabs) and outer quotes
  return val.replace(/\s+/g, '').replace(/^['"]|['"]$/g, '');
};

const supabaseUrl = cleanEnvVar(import.meta.env.VITE_SUPABASE_URL);
const supabaseAnonKey = cleanEnvVar(import.meta.env.VITE_SUPABASE_ANON_KEY);

const isValidUrl = (url: string) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// Check if Supabase has been properly configured (not using placeholders or empty values)
export const isSupabaseConfigured = 
  supabaseUrl !== '' && 
  supabaseAnonKey !== '' && 
  supabaseUrl !== 'https://placeholder.supabase.co' && 
  supabaseAnonKey !== 'placeholder' &&
  isValidUrl(supabaseUrl);

if (!isSupabaseConfigured) {
  console.warn('Supabase credentials missing or invalid. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your Vercel/environment configuration.');
}

export const supabase = createClient(
  isSupabaseConfigured ? supabaseUrl : 'https://placeholder.supabase.co',
  isSupabaseConfigured ? supabaseAnonKey : 'placeholder'
);


