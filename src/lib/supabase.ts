import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabaseInstance: SupabaseClient | null = null;

export const getSupabase = () => {
  if (supabaseInstance) return supabaseInstance;

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('ERROR: Supabase credentials are missing. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your Secrets.');
    throw new Error('Supabase configuration missing');
  }

  supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);
  return supabaseInstance;
};

/**
 * SQL SCRIPT FOR SUPABASE:
 * 
 * CREATE TABLE test_results (
 *   id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
 *   created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
 *   nombre TEXT NOT NULL,
 *   apellido TEXT NOT NULL,
 *   curso TEXT NOT NULL,
 *   seccion TEXT NOT NULL,
 *   scores JSONB NOT NULL,
 *   primary_areas TEXT[] NOT NULL,
 *   answers JSONB NOT NULL,
 *   approved BOOLEAN DEFAULT FALSE
 * );
 */
