import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Initialize Supabase client
// In production, these would come from environment variables
// VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

// Check if Supabase is configured
export const isSupabaseConfigured = () => {
  return supabaseUrl !== 'https://your-project.supabase.co' && 
         supabaseAnonKey !== 'your-anon-key';
};

// Sign up new user
export const signUp = async (email: string, password: string) => {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase not configured');
  }
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  return data;
};

// Sign in user
export const signIn = async (email: string, password: string) => {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase not configured');
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
};

// Sign out user
export const signOut = async () => {
  if (!isSupabaseConfigured()) {
    return { error: new Error('Supabase not configured') };
  }
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
  return { error: null };
};

// Get current user
export const getCurrentUser = async () => {
  if (!isSupabaseConfigured()) {
    return null;
  }
  const { data: { user} } = await supabase.auth.getUser();
  return user;
};

// Upload backup to cloud
export const uploadBackupToCloud = async (backupData: any, userId: string) => {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase not configured');
  }
  const { error } = await supabase
    .from('school_backups')
    .insert({
      user_id: userId,
      backup_data: backupData,
      created_at: new Date().toISOString(),
    });
  if (error) throw error;
};

// Download backup from cloud
export const downloadBackupFromCloud = async (userId: string) => {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase not configured');
  }
  const { data, error } = await supabase
    .from('school_backups')
    .select('backup_data, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();
  if (error) throw error;
  return data;
};

export default supabase;

// Setup function to initialize Supabase services
// Returns the supabase client for use across the app
export const setupSupabase = () => {
  return supabase;
};
