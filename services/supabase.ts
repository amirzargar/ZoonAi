
import { createClient } from '@supabase/supabase-js';

// These should be set in Vercel Dashboard: 
// VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://tuwaaovxrrdozuqojcvq.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR1d2Fhb3Z4cnJkb3p1cW9qY3ZxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQxNzMzMDMsImV4cCI6MjA3OTc0OTMwM30.WSnrKIsFChs_Fp2uG6zufUp18GJ1FrMt9eDmRSrObLg';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
