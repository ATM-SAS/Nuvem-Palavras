import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://kdfaptxwgaahvzktabch.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_-DCUNRBaYXSw0onfKIVbig_gCNxb9BR';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);