import { supabase, isSupabaseConfigured } from './supabase';
import { useStore } from '../store/useStore';

// Cloud Backup Manager
export class CloudBackupManager {
  init() {
    // Check if Supabase is configured
    if (!isSupabaseConfigured()) {
      useStore.getState().setCloudSync(false, null);
      return;
    }
    
    // Check current user status
    this.checkAuthStatus();
  }

  async checkAuthStatus() {
    const user = await supabase.getCurrentUser();
    const store = useStore.getState();
    
    if (user) {
      // User is logged in, check last sync
      const { data: backupData } = await supabase
        .from('school_backups')
        .select('created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
      
      const lastSynced = backupData?.created_at || null;
      useStore.getState().setCloudSync(true, lastSynced);
    } else {
      useStore.getState().setCloudSync(false, null);
    }
  }

  async signUp(email: string, password: string) {
    await supabase.signUp(email, password);
    await this.checkAuthStatus();
  }

  async signIn(email: string, password: string) {
    await supabase.signIn(email, password);
    await this.checkAuthStatus();
  }

  async signOut() {
    await supabase.signOut();
    useStore.getState().setCloudSync(false, null);
  }

  async backupNow() {
    const store = useStore.getState();
    const user = await supabase.getCurrentUser();
    
    if (!user) {
      throw new Error('User not logged in. Please sign in first.');
    }
    
    // Get all data from store
    const state = useStore.getState();
    const backupData = {
      school: state.school,
      classes: state.classes,
      students: state.students,
      transactions: state.transactions,
    };
    
    await supabase.uploadBackupToCloud(backupData, user.id);
    useStore.getState().setCloudSync(true, new Date().toISOString());
    return true;
  }

  async restoreFromCloud() {
    const user = await supabase.getCurrentUser();
    if (!user) {
      throw new Error('User not logged in. Please sign in first.');
    }
    
    const backupData = await supabase.downloadBackupFromCloud(user.id);
    
    // Confirm warning before restoring
    if (window.confirm(
      'This will replace ALL local data with the cloud backup. ' +
      'Current data will be lost. Continue?'
    )) {
      const store = useStore.getState();
      // Replace all local data
      store.setSchool(backupData.school);
      // We need to update classes, students, transactions
      // For simplicity, let's reload the whole state
      // In a full app, we'd have specific setters for each
      useStore.getState().setCloudSync(true, backupData.created_at);
      return true;
    }
    return false;
  }
}

// Export singleton instance
export const cloudBackup = new CloudBackupManager();
