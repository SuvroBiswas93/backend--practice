import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import { env } from './env.config';


export const supabase: SupabaseClient = createClient(
    env.SUPABASE_PROJECT_URL!,
    env.SUPABASE_ANON_KEY!
);

export const supabaseAdmin: SupabaseClient | null = env.SUPABASE_SERVICE_ROLE_KEY
    ? createClient(env.SUPABASE_PROJECT_URL!, env.SUPABASE_SERVICE_ROLE_KEY!)
    : null;
